'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {spawnSync} = require('node:child_process');

const root = path.resolve(__dirname, '..');
const fixtureDir = path.join(__dirname, 'fixtures');
const rubric = JSON.parse(fs.readFileSync(path.join(__dirname, 'rubric.json'), 'utf8'));

function checkMetadata() {
    const skill = fs.readFileSync(path.join(root, 'SKILL.md'), 'utf8');
    const frontmatter = skill.match(/^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/);
    assert.ok(frontmatter, 'missing frontmatter delimiters');
    const lines = frontmatter[1].split(/\r?\n/);
    assert.equal(lines.length, 2, 'expected name and description as plain YAML scalars');
    for (const field of ['name', 'description']) {
        const matches = lines.filter(line => line.startsWith(`${field}: `));
        assert.equal(matches.length, 1, `expected exactly one ${field}`);
        const value = matches[0].slice(field.length + 2).trim();
        assert.ok(value && !/^[-?:,\[\]{}#&*!|>'"%@`]/.test(value), `invalid ${field}`);
        assert.ok(!/:\s|\s#/.test(value), `invalid plain YAML scalar for ${field}`);
    }

    const files = [path.join(root, 'SKILL.md'), ...fs.readdirSync(path.join(root, 'references'))
        .filter(name => name.endsWith('.md')).map(name => path.join(root, 'references', name))];
    for (const file of files) {
        const text = fs.readFileSync(file, 'utf8');
        for (const match of text.matchAll(/!?\[[^\]]*\]\(([^)\s]+)(?:\s+["'][^)]*["'])?\)/g)) {
            const target = match[1];
            if (/^(?:[a-z][a-z0-9+.-]*:|#|\/\/)/i.test(target)) continue;
            const local = decodeURIComponent(target.split('#')[0].split('?')[0]);
            assert.ok(fs.existsSync(path.resolve(path.dirname(file), local)), `${file}: missing ${target}`);
        }
    }
}

const fixtures = {
    'access-order': {
        file: 'AccessOrderCache.java',
        patterns: [/new LinkedHashMap<>\(16, 0\.75f, true\)/, /lock\.readLock\(\)\.lock\(\)/, /return entries\.get\(key\)/],
        rubricPatterns: [/get mutates recency/i, /exclusive synchronization/i, /concurrent hits/i]
    },
    'cross-structure': {
        file: 'RegistrationIndex.java',
        patterns: [/ConcurrentHashMap/, /!users\.containsKey\(id\)/, /users\.put\(id, name\)/, /count\.incrementAndGet\(\)/],
        rubricPatterns: [/both observe an absent id/i, /lock.*map and counter/i, /assert one registration/i]
    },
    'async': {
        file: 'AsyncSelfInvocation.java',
        patterns: [/@Service/, /void submit\(\)\s*\{\s*notifyCustomer\(\)/, /@Async\s+public void notifyCustomer/],
        rubricPatterns: [/self-invocation.*bypasses the Spring proxy/i, /separate injected Spring bean/i, /integration test/i],
        stubs: [
            'stubs/org/springframework/scheduling/annotation/Async.java',
            'stubs/org/springframework/stereotype/Service.java'
        ]
    },
    'missing-finally': {
        file: 'MissingFinally.java',
        patterns: [/lock\.lock\(\)/, /Integer\.parseInt\(value\)/, /lock\.unlock\(\)/],
        rubricPatterns: [/throws before unlock/i, /unlock in finally/i, /second thread.*bounded timeout/i],
        absent: [/finally/]
    }
};

function checkFixture(id) {
    const spec = fixtures[id];
    assert.ok(spec, `unknown check: ${id}`);
    const file = path.join(fixtureDir, spec.file);
    const source = fs.readFileSync(file, 'utf8');
    for (const pattern of spec.patterns) assert.match(source, pattern);
    for (const pattern of spec.absent || []) assert.doesNotMatch(source, pattern);
    const review = rubric[id];
    assert.equal(review.fixture, spec.file);
    assert.ok(review.prompt.trim());
    assert.ok(Array.isArray(review.expected) && review.expected.length >= 3);
    for (const expectation of review.expected) assert.ok(typeof expectation === 'string' && expectation.trim());
    for (const pattern of spec.rubricPatterns) assert.match(review.expected.join('\n'), pattern);

    const output = fs.mkdtempSync(path.join(os.tmpdir(), 'java-concurrency-eval-'));
    try {
        const sources = [file, ...(spec.stubs || []).map(name => path.join(__dirname, name))];
        const javac = process.env.JAVA_HOME
            ? path.join(process.env.JAVA_HOME, 'bin', process.platform === 'win32' ? 'javac.exe' : 'javac')
            : fs.existsSync('/usr/bin/javac') ? '/usr/bin/javac' : 'javac';
        const result = spawnSync(javac, ['--release', '17', '-d', output, ...sources], {encoding: 'utf8'});
        if (result.error) throw result.error;
        assert.equal(result.status, 0, `javac failed:\n${result.stderr}`);
    } finally {
        fs.rmSync(output, {recursive: true, force: true});
    }
}

exports.run = function run(id) {
    if (id === 'metadata') checkMetadata();
    else checkFixture(id);
    console.log(`PASS ${id}`);
};
