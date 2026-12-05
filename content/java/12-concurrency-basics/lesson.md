# Concurrency part 1: threads, synchronized and executors

Every Spring Boot request runs on its own thread, so your singleton beans **are** shared between threads, whether you planned for it or not. That's why interviewers ask about concurrency even for "simple" backend roles.

## Process vs thread

| | Process | Thread |
|---|---|---|
| What | A running program (one JVM) | A path of execution inside a process |
| Memory | Its own memory | **Shares the heap** with other threads in the process; has its own stack |
| Cost | Heavy to create | Lighter |
| Talking to others | Sockets, files, pipes | Shared objects (fast, but needs care) |

**Concurrency** means several tasks make progress during the same period (maybe by taking turns on one core). **Parallelism** means they actually run at the same instant on different cores.

## Creating and starting threads

```java
Runnable task = () -> System.out.println("hi from " + Thread.currentThread().getName());

Thread t = new Thread(task, "worker-1");
t.start();      // creates a NEW thread, which then calls run()
t.join();       // wait here until t has finished
```

> **Interview:** "`start()` vs `run()`?" `start()` creates a new thread, which then calls `run()`. Calling `run()` yourself is an ordinary method call **on the current thread**: no new thread is created. Calling `start()` twice throws `IllegalThreadStateException`.

Other ways to create threads: `class Worker extends Thread` (rarely used, because Java has single inheritance), or an executor (best, see below).

### Thread states

`NEW` → `RUNNABLE` → (`BLOCKED` waiting for a lock / `WAITING` / `TIMED_WAITING` in `sleep`, `join`, `wait`) → `TERMINATED`.

Useful methods: `Thread.sleep(ms)` (pauses the current thread, keeps its locks), `join()`, `interrupt()` (politely asks a thread to stop; blocking calls then throw `InterruptedException`).

## The race condition

```java
class Counter {
    private int count = 0;
    void increment() { count++; }
    int get() { return count; }
}
```

Run `increment()` 100,000 times from each of 4 threads and you'll usually get **less** than 400,000. `count++` is **three** steps: read `count`, add 1, write it back. Two threads can both read 41, both write 42, and one increment is lost.

A **race condition** is when the result depends on how threads happen to interleave. The code that touches shared data is a **critical section**.

## `synchronized`

```java
class Counter {
    private int count = 0;

    synchronized void increment() { count++; }   // locks `this`
    synchronized int get() { return count; }
}
```

- Every object has one **intrinsic lock** (monitor). A `synchronized` method takes the lock of `this` (or of the `Class` object, for a static method).
- Only one thread can hold a lock at a time; others **block** until it's released.
- It also guarantees **visibility**: changes made inside the lock are seen by the next thread that takes the same lock.
- Locks are **reentrant**: a thread that holds a lock can enter other `synchronized` code on the same lock.

A `synchronized` **block** locks only the part that needs it, often on a private lock object:

```java
private final Object lock = new Object();

void addOrder(Order o) {
    validate(o);                 // no lock needed
    synchronized (lock) {
        orders.add(o);           // only this part is protected
    }
}
```

> **Warning:** All threads must use the **same** lock. Two different `Counter` objects have two different locks, and `synchronized` on a local `new Object()` protects nothing.

## Deadlock

```java
// Thread 1                      // Thread 2
synchronized (accountA) {        synchronized (accountB) {
    synchronized (accountB) {        synchronized (accountA) {
        ...                              ...
```

Each thread holds one lock and waits forever for the other. Ways to prevent it:

1. **Lock ordering:** always take locks in the same global order (e.g. lower account id first).
2. Use `tryLock` with a timeout (`ReentrantLock`, next lesson).
3. Hold fewer locks for less time.

## Executors: don't create threads by hand

Creating a thread per task is expensive, and creating unlimited threads can crash the app. A **thread pool** reuses a fixed set of threads:

```java
ExecutorService pool = Executors.newFixedThreadPool(4);

Future<Integer> f = pool.submit(() -> expensiveCalculation());   // a Callable: returns a value
pool.submit(() -> sendEmail());                                  // a Runnable: no value

Integer result = f.get();      // blocks until the result is ready (or throws ExecutionException)

pool.shutdown();               // stop accepting tasks, finish the queued ones
pool.awaitTermination(10, TimeUnit.SECONDS);
```

| | `Runnable` | `Callable<V>` |
|---|---|---|
| Method | `void run()` | `V call() throws Exception` |
| Returns a value | No | Yes, through a `Future<V>` |
| Can throw checked exceptions | No | Yes |

A `Future` represents a result that isn't ready yet: `get()` (waits), `get(timeout, unit)`, `isDone()`, `cancel(true)`. If the task threw an exception, `get()` throws `ExecutionException` wrapping it.

> **Tip:** Always `shutdown()` a pool you created, or its non-daemon threads keep the JVM alive. Use try-with-resources on Java 19+: `ExecutorService` is `AutoCloseable`, and `close()` shuts it down and waits.

### Common pools

| Factory | Use |
|---|---|
| `newFixedThreadPool(n)` | n threads, unbounded queue: CPU work (n ≈ number of cores) |
| `newCachedThreadPool()` | grows as needed: many short tasks (dangerous under heavy load) |
| `newSingleThreadExecutor()` | tasks run one at a time, in order |
| `newScheduledThreadPool(n)` | run later or periodically |
| `newVirtualThreadPerTaskExecutor()` | Java 21: one cheap virtual thread per task, for I/O-heavy work (next lesson) |

In Spring, you'd configure a `ThreadPoolTaskExecutor` bean and use `@Async`, instead of calling `Executors` directly.

## Thread-safe building blocks

Before writing `synchronized` yourself, check if the JDK already has it:

- `ConcurrentHashMap` instead of `HashMap` (or `Collections.synchronizedMap`)
- `AtomicInteger` / `AtomicLong` for counters
- `CopyOnWriteArrayList` for lists that are read often and changed rarely
- `BlockingQueue` (`ArrayBlockingQueue`, `LinkedBlockingQueue`) for producer–consumer

> **Remember:** Shared + mutable = needs protection. The easiest fix is to share nothing (local variables, method parameters), or share only immutable objects. Spring singletons should be stateless: no mutable instance fields per request.
