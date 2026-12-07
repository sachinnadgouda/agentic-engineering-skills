# Agentic Engineering Skills

Reusable instructions and reference material for coding agents. Each skill is
packaged as a directory with a `SKILL.md` entry point; references are loaded
when relevant rather than included in every task.

## Layout

```text
skills/
  ultimate-go-engineer/
    SKILL.md             # Go engineering and review guidance
  java-concurrency-engineer/
    SKILL.md             # Skill metadata and workflow
    agents/openai.yaml   # Codex display metadata
    references/          # Focused technical playbooks
    eval.json            # skill-eval configuration
    evals/               # Bug fixtures and deterministic checks
```

## Available skills

| Skill | Purpose |
| --- | --- |
| [Ultimate Go Engineer](skills/ultimate-go-engineer/SKILL.md) | Generate and review Go code with explicit ownership, error handling, and concurrency guidance. |
| [Java Concurrency Engineer](skills/java-concurrency-engineer/SKILL.md) | Implement and review Java 17/21/25 and Spring Boot concurrency with evidence-based tests and review. |

## Installation and use

Copy the whole skill directory, including its references, to an agent's skill
directory. For example, from the repository root:

```sh
# Codex / OpenAI skills (user scope)
mkdir -p "$HOME/.agents/skills"
cp -R skills/java-concurrency-engineer "$HOME/.agents/skills/"
cp -R skills/ultimate-go-engineer "$HOME/.agents/skills/"

# Claude Code (project scope)
mkdir -p .claude/skills
cp -R skills/java-concurrency-engineer .claude/skills/
cp -R skills/ultimate-go-engineer .claude/skills/

# Cursor (project scope)
mkdir -p .cursor/skills
cp -R skills/java-concurrency-engineer .cursor/skills/
cp -R skills/ultimate-go-engineer .cursor/skills/
```

Alternatively use the agent's documented user- or project-scoped skill directory.
Start or refresh the agent as needed, then ask it to use
`java-concurrency-engineer` for Java concurrency work or
`ultimate-go-engineer` for Go work. These commands create copies, so repeat the
copy after updates.

## Validation and evaluation

Build [`skill-eval`](https://github.com/sachinnadgouda/agent-skill-evaluator)
using its installation instructions and put the executable on your `PATH`.
From this repository root, with Node.js 20+ and a JDK supporting `--release 17`:

```sh
skill-eval validate skills/java-concurrency-engineer
skill-eval security scan skills/java-concurrency-engineer --strict
skill-eval evaluate skills/java-concurrency-engineer --allow-host-execution
```

The evaluation executes the trusted commands in `eval.json` without a shell.
Current versions require the explicit host-execution flag; without it the
functional and baseline checks are skipped and evaluation is incomplete.
They check the skill's metadata and references, compile intentionally buggy
Java fixtures, and validate the corresponding review rubrics. Reports are
written under an ignored `reports/` directory (at the invocation directory or
inside the skill, depending on evaluator version). The configured baseline
reruns the same integrity checks from a separate working directory; it is not
an independent skill or a measurement of agent performance. This evaluator
does not invoke an agent during these checks; use the prompts and rubrics in
`evals/rubric.json` for a separate, human-reviewed agent assessment.
The Spring annotations used to compile the async fixture are local stubs, not
a Spring runtime or a substitute for an integration test. Set `JAVA_HOME` when
`javac` is not available in a standard location.
