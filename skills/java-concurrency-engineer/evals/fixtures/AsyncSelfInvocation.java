import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

@Service
class AsyncSelfInvocation {
    public void submit() {
        notifyCustomer();
    }

    @Async
    public void notifyCustomer() {
        // Represents the asynchronous work.
    }
}
