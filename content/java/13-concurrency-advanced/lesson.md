# Concurrency part 2: memory model, atomics, CompletableFuture, virtual threads

Part 1 covered threads, `synchronized` and executors. This lesson covers the tools you'll use in modern code and the theory behind "why doesn't my thread see the update?".

## The Java Memory Model (JMM) in plain words

For speed, each CPU core caches values, and the compiler and CPU may **reorder** instructions. Within one thread you never notice. Across threads, two problems appear:

1. **Visibility:** thread B may keep seeing an old value that thread A already changed.
2. **Reordering:** thread B may see A's writes in a different order than A made them.

```java
class Worker {
    private boolean running = true;        // no volatile

    void stop() { running = false; }       // called from thread A

    void loop() {                          // runs in thread B
        while (running) { /* work */ }     // B may never see running = false and loop forever
    }
}
```

The JMM defines **happens-before** rules: if action X happens-before Y, then Y is guaranteed to see X's effects. The main ones:

- Releasing a lock happens-before the next acquisition of **the same** lock.
- A write to a `volatile` variable happens-before every later read of it.
- `thread.start()` happens-before anything in the started thread; everything in a thread happens-before another thread's `join()` on it returns.

## `volatile`: visibility, not atomicity

```java
private volatile boolean running = true;   // now the loop sees the change
```

`volatile` guarantees that reads and writes go to main memory and are not reordered around it. It does **not** make compound actions atomic: `volatile int count; count++;` is still a race (read, add and write are still three steps).

| | `volatile` | `synchronized` | `AtomicInteger` |
|---|---|---|---|
| Visibility | ✅ | ✅ | ✅ |
| Atomic `count++` | ❌ | ✅ | ✅ |
| Blocks other threads | No | Yes | No (uses CAS) |
| Good for | flags, publishing a reference | multi-step updates to several fields | counters, single-value updates |

> **Interview:** The classic use of `volatile` is double-checked locking for a lazy singleton: `private static volatile Config instance;`. Without `volatile`, another thread could see a non-null reference to an object whose constructor hasn't finished (because of reordering).

## Atomics and compare-and-swap (CAS)

```java
AtomicInteger hits = new AtomicInteger();
hits.incrementAndGet();          // atomic ++, returns the new value
hits.addAndGet(5);
hits.updateAndGet(x -> x * 2);   // atomic update with a function
hits.compareAndSet(10, 0);       // set to 0 only if it is currently 10
```

Atomics use the CPU's **compare-and-swap** instruction: "set the value to B only if it's still A; otherwise tell me it failed", retried in a loop. No thread ever blocks, which is why they're called **lock-free**. Under very heavy contention, `LongAdder` is faster for counters (it spreads the count over several cells).

## `ReentrantLock`: a more flexible lock

```java
private final ReentrantLock lock = new ReentrantLock();

void transfer() {
    lock.lock();
    try {
        // critical section
    } finally {
        lock.unlock();           // ALWAYS in finally: a forgotten unlock blocks everyone forever
    }
}
```

What it adds over `synchronized`: `tryLock()` and `tryLock(timeout)` (give up instead of waiting forever, which helps avoid deadlock), interruptible waiting, an optional *fair* mode (longest-waiting thread goes first), and several `Condition`s. `ReadWriteLock` allows many readers **or** one writer.

Use `synchronized` by default (simpler, can't forget to unlock); use `ReentrantLock` when you need those extra features.

## ConcurrentHashMap and "check-then-act"

```java
// BROKEN even with ConcurrentHashMap: two threads can both see "absent" and both put
if (!map.containsKey(word)) {
    map.put(word, 1);
} else {
    map.put(word, map.get(word) + 1);
}

// CORRECT: one atomic operation
map.merge(word, 1, Integer::sum);
map.computeIfAbsent(userId, id -> new ArrayList<>()).add(order);
```

Each method of `ConcurrentHashMap` is thread-safe, but **a sequence of calls is not**. Use the atomic compound methods: `merge`, `compute`, `computeIfAbsent`, `putIfAbsent`. Internally it locks per bucket (not the whole map), and reads don't lock at all. Unlike `HashMap`, it doesn't allow `null` keys or values.

## CompletableFuture: async pipelines

`Future.get()` just blocks. `CompletableFuture` lets you describe **what to do when the result arrives**:

```java
CompletableFuture<User> userF = CompletableFuture.supplyAsync(() -> userService.load(id));
CompletableFuture<List<Order>> ordersF = CompletableFuture.supplyAsync(() -> orderService.load(id));

CompletableFuture<Dashboard> dash = userF
        .thenCombine(ordersF, (user, orders) -> new Dashboard(user, orders))  // both in parallel
        .exceptionally(ex -> Dashboard.empty());                               // fallback

Dashboard d = dash.join();   // like get(), but throws an unchecked CompletionException
```

| Method | Use when the next step… |
|---|---|
| `thenApply(f)` | transforms the result (like `map`) |
| `thenAccept(c)` | consumes it, returns nothing |
| `thenCompose(f)` | starts *another* async call (like `flatMap`) |
| `thenCombine(other, f)` | needs the results of two futures |
| `allOf(f1, f2, …)` | waits for all of them |
| `exceptionally(f)` / `handle(f)` | recovers from an error |

> **Warning:** Without an executor argument, `supplyAsync` runs on the shared `ForkJoinPool.commonPool()`. For blocking I/O (HTTP calls, DB), pass your own executor: `supplyAsync(task, ioPool)`.

## Virtual threads (Java 21)

A normal (**platform**) thread maps to an OS thread: ~1 MB of stack, and you can have a few thousand. A **virtual thread** is managed by the JVM: very cheap, and you can have **millions**. When a virtual thread blocks on I/O, the JVM parks it and uses the OS thread (the *carrier*) for another virtual thread.

```java
try (ExecutorService ex = Executors.newVirtualThreadPerTaskExecutor()) {
    for (int i = 0; i < 10_000; i++) {
        ex.submit(() -> callSlowHttpApi());       // 10,000 concurrent blocking calls, no problem
    }
}   // close() waits for all tasks

Thread.ofVirtual().start(() -> System.out.println("hi"));
```

- ✅ Great for **I/O-bound** work: many requests waiting on HTTP, DB or files. Spring Boot 3.2+: `spring.threads.virtual.enabled=true`.
- ❌ No help for **CPU-bound** work: there are still only as many cores as before.
- Don't pool them; create one per task. Be careful with `ThreadLocal` caches (millions of threads → millions of copies).
- Before JDK 24, blocking inside `synchronized` **pinned** the virtual thread to its carrier; `ReentrantLock` avoided that. JDK 24 removed most pinning.

## ThreadLocal

`ThreadLocal<T>` gives each thread its own copy of a variable. Spring uses it to keep the current transaction and the `SecurityContext` per request thread. Always `remove()` it when done: pool threads are reused, so stale values can leak into the next request.

> **Remember:** `volatile` = visibility. Atomics = lock-free single-variable updates. Locks = multi-step critical sections. `ConcurrentHashMap` = use `merge`/`compute`, never check-then-act. `CompletableFuture` = async pipelines. Virtual threads = cheap threads for blocking I/O.
