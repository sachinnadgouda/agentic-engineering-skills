import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

final class RegistrationIndex {
    private final ConcurrentHashMap<String, String> users = new ConcurrentHashMap<>();
    private final AtomicInteger count = new AtomicInteger();

    boolean register(String id, String name) {
        if (!users.containsKey(id)) {
            users.put(id, name);
            count.incrementAndGet();
            return true;
        }
        return false;
    }

    int count() {
        return count.get();
    }
}
