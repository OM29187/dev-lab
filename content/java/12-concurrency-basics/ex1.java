public class Main {
    public static void main(String[] args) throws InterruptedException {
        Runnable task = () -> System.out.println("running in " + Thread.currentThread().getName());
        Thread t = new Thread(task, "worker");

        System.out.println(t.getState());
        t.run();
        System.out.println(t.getState());

        t.start();
        t.join();
        System.out.println(t.getState());

        try {
            t.start();
        } catch (IllegalThreadStateException e) {
            System.out.println("cannot start twice");
        }
    }
}
