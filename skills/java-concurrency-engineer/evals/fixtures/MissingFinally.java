import java.util.concurrent.locks.ReentrantLock;

final class MissingFinally {
    private final ReentrantLock lock = new ReentrantLock();

    int parse(String value) {
        lock.lock();
        int result = Integer.parseInt(value);
        lock.unlock();
        return result;
    }
}
