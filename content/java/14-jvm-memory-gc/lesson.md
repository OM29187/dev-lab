# JVM internals: memory, class loading and garbage collection

"Explain JVM memory", "how does GC work?" and "how would you debug an OutOfMemoryError in production?" are standard questions once you have a year of experience. You don't need to know the JVM source, but you do need a clear mental picture.

## The big picture

```
 .java ──javac──▶ .class (bytecode) ──▶ ┌──────────── JVM ────────────┐
                                         │ Class loader subsystem      │
                                         │ Runtime data areas (memory) │
                                         │ Execution engine:           │
                                         │   interpreter + JIT + GC    │
                                         └─────────────────────────────┘
```

The **JIT** (just-in-time) compiler watches which methods run often ("hot spots", hence the name *HotSpot* JVM) and compiles them to native machine code. That's why Java code gets faster after it has been running for a while (warm-up).

## Class loading

A class is loaded **lazily**, the first time it's used (`new`, a static method call, a static field access), not when the program starts.

1. **Loading:** find the `.class` bytes and create a `Class` object.
2. **Linking:** *verify* the bytecode is safe, *prepare* static fields with default values, *resolve* references to other classes.
3. **Initialization:** run static initializers and `static { }` blocks, once.

The three built-in class loaders:

| Loader | Loads |
|---|---|
| **Bootstrap** | core classes (`java.lang.String`, `java.util.*`); written in native code, shows up as `null` |
| **Platform** | other JDK modules (`java.sql`, …) |
| **Application** (system) | your classes and the jars on the classpath |

**Parent delegation:** a class loader first asks its parent to load a class, and only loads it itself if the parent can't. So nobody can replace `java.lang.String` with their own version. A class is identified by its name **and** its loader, which is how app servers can run two versions of a library side by side.

## Runtime memory areas

| Area | Shared? | Holds | Error when full |
|---|---|---|---|
| **Heap** | all threads | every object and array (`new`), including static field values | `OutOfMemoryError: Java heap space` |
| **Stack** | one per thread | frames: local variables, parameters, partial results of each method call | `StackOverflowError` |
| **Metaspace** | all threads | class metadata (methods, bytecode, constant pools); native memory | `OutOfMemoryError: Metaspace` |
| **PC register** | one per thread | the address of the current instruction | — |
| **Native method stack** | one per thread | frames for native (C) code | — |
| **Code cache** | all threads | machine code produced by the JIT | — |

> **Note:** Before Java 8, class metadata lived in a fixed-size heap area called **PermGen** (`OutOfMemoryError: PermGen space`). Java 8 replaced it with **Metaspace**, in native memory, which grows as needed (limit it with `-XX:MaxMetaspaceSize`).

### Inside the heap: generations

```
┌───────────── Young generation ─────────────┬──── Old generation ────┐
│  Eden  │ Survivor S0 │ Survivor S1         │  long-lived objects    │
└────────────────────────────────────────────┴────────────────────────┘
```

The **generational hypothesis**: most objects die young (request DTOs, temporary strings, iterators).

1. New objects are created in **Eden**.
2. When Eden fills up, a **minor GC** copies the surviving objects to a survivor space. Dead objects aren't touched at all, so this is fast.
3. Objects that survive several minor GCs are **promoted** to the old generation.
4. When the old generation fills, a **major/full GC** happens: slower, and historically the cause of long pauses.

## How garbage collection decides what's garbage

Java does **not** use reference counting. GC starts from the **GC roots**:

- local variables and parameters on every thread's stack
- static fields of loaded classes
- active threads, JNI references

Everything reachable from a root is alive; everything else is garbage, **even cycles** (A → B → A with nothing pointing at them).

Basic algorithm: **mark** (find live objects), **sweep** (free the rest), and often **compact** (move live objects together to avoid fragmentation). **Stop-the-world** pauses freeze application threads for some phases; modern collectors keep them short.

### The collectors

| Collector | Flag | Good for |
|---|---|---|
| Serial | `-XX:+UseSerialGC` | tiny heaps, single core |
| Parallel | `-XX:+UseParallelGC` | throughput: batch jobs where pauses don't matter |
| **G1** (default since Java 9) | `-XX:+UseG1GC` | balanced: heap split into regions, aims for a pause target (`-XX:MaxGCPauseMillis=200`) |
| **ZGC** / Shenandoah | `-XX:+UseZGC` | very low pauses (≈1 ms), even with huge heaps |

> **Interview:** "Can you force GC?" No. `System.gc()` is only a request, and the JVM may ignore it. "Can Java have memory leaks?" Yes: objects that are still **reachable** but never used again. GC can only free unreachable objects.

## Typical memory leaks in Java

- A `static` collection (a "cache" `Map`) that only grows, with no size limit or eviction
- Listeners or callbacks that are registered and never removed
- `ThreadLocal` values not removed in pooled threads
- Unclosed resources (streams, connections), so use try-with-resources
- Keys with a broken `hashCode`/`equals`, so `remove` never finds them and duplicates pile up
- Inner (non-static) classes holding a hidden reference to a large outer object

### Reference types

| Type | Collected when | Used for |
|---|---|---|
| Strong (normal) | never, while reachable | everything |
| `SoftReference` | memory is low | memory-sensitive caches |
| `WeakReference` | at the next GC, if only weakly reachable | `WeakHashMap`, metadata keyed by objects you don't own |
| `PhantomReference` | after finalization, for cleanup | `Cleaner` (replacement for `finalize`) |

## OutOfMemoryError: the variants

| Message | Usual cause |
|---|---|
| `Java heap space` | a leak, or the heap is too small for the data (e.g. loading a huge result set into a list) |
| `GC overhead limit exceeded` | the JVM spends >98% of its time in GC and frees <2%: almost-full heap |
| `Metaspace` | too many classes: class loader leaks on redeploys, heavy runtime proxy generation |
| `unable to create native thread` | too many platform threads (e.g. a thread per request) |
| `Requested array size exceeds VM limit` | trying to allocate an enormous array |

`StackOverflowError` is different: usually deep or **infinite recursion**. Each call adds a frame to the thread's stack (`-Xss` sets its size).

## Debugging memory in production

1. **Before it happens:** run with `-XX:+HeapDumpOnOutOfMemoryError -XX:HeapDumpPath=/dumps`.
2. **Look at the dump** in Eclipse MAT or VisualVM: find the biggest objects and their **path to a GC root**. That path tells you who's holding on to them.
3. **Watch GC behaviour:** GC logs (`-Xlog:gc*`), `jstat -gcutil <pid>`, Java Flight Recorder (JFR), or your monitoring (Micrometer/Prometheus/Grafana).
4. **For hangs:** `jstack <pid>` (or `jcmd <pid> Thread.print`) shows what every thread is doing, and flags deadlocks.

| Flag / tool | Purpose |
|---|---|
| `-Xms512m -Xmx2g` | initial and maximum heap size (production often sets both equal) |
| `-Xss1m` | stack size per thread |
| `jps` | list running Java processes |
| `jcmd <pid> GC.heap_info` / `jmap -dump` | heap information / heap dump |
| `jstack <pid>` | thread dump |

> **Warning:** "Just increase `-Xmx`" isn't a fix for a leak; it only delays the crash. First find out *what* is filling the heap.

> **Remember:** Objects → heap. Local variables and calls → stack (one per thread). Class metadata → Metaspace. GC frees what's unreachable from GC roots, and most objects die young in Eden.
