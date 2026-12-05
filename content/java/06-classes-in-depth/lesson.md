# Classes in depth: static, access, constructors and immutability

The OOP lesson covered the four pillars. This one covers the keywords and rules you use every day in Spring code, and the "what prints first?" questions interviewers love.

## Instance vs `static`

- An **instance** field belongs to each object. Every `new` gets its own copy.
- A **static** field belongs to the **class**. There is exactly one copy, shared by all objects.

```java
class Counter {
    static int total = 0;   // shared by all Counters
    int mine = 0;           // one per Counter

    void click() {
        total++;
        mine++;
    }
}

Counter a = new Counter(), b = new Counter();
a.click(); a.click(); b.click();
System.out.println(a.mine + " " + b.mine + " " + Counter.total); // 2 1 3
```

**Static methods** belong to the class too, so you call them as `Math.max(...)` without an object. Inside a static method there is no `this`, so it **can't use instance fields or methods directly**:

```java
class Util {
    int x = 5;
    static void show() {
        System.out.println(x);   // compile error: which object's x?
    }
}
```

> **Interview:** "Why is `main` static?" So the JVM can call it before any object exists. "Can you override a static method?" No. A static method with the same signature in a subclass **hides** the parent's method; the call is decided by the reference type at compile time, not by the object.

Use static for things that don't depend on an object: constants (`static final int MAX = 10;`), utility methods, counters and factory methods.

## Access modifiers

| Modifier | Same class | Same package | Subclass (other package) | Everywhere |
|---|---|---|---|---|
| `private` | ✅ | ❌ | ❌ | ❌ |
| *(none, "package-private")* | ✅ | ✅ | ❌ | ❌ |
| `protected` | ✅ | ✅ | ✅ | ❌ |
| `public` | ✅ | ✅ | ✅ | ✅ |

- A top-level class can only be `public` or package-private.
- A `.java` file can contain only one `public` top-level class, and its name must match the file name.
- Default rule: make fields `private`, and open things up only when you need to.

> **Note:** `protected` also gives access to the **same package**, not just to subclasses. People often forget this.

## Constructors

```java
class User {
    private final String name;
    private final int age;

    User(String name, int age) {    // no return type, same name as the class
        this.name = name;            // this.name is the field, name is the parameter
        this.age = age;
    }

    User(String name) {
        this(name, 18);              // calls the other constructor; must be the first line
    }
}
```

- If you write **no** constructor, Java adds a default no-argument one. As soon as you write any constructor, that default disappears.
- `this(...)` calls another constructor of the same class. `super(...)` calls the parent's constructor. Either one must be the **first** statement, so you can't use both.
- If you don't write `super(...)`, Java inserts `super()` for you. If the parent has no no-arg constructor, that's a compile error.

## Initialization order

```java
class Parent {
    static { System.out.println("1. Parent static block"); }
    { System.out.println("3. Parent instance block"); }
    Parent() { System.out.println("4. Parent constructor"); }
}

class Child extends Parent {
    static { System.out.println("2. Child static block"); }
    { System.out.println("5. Child instance block"); }
    Child() { System.out.println("6. Child constructor"); }
}

new Child();   // prints 1 to 6 in order
new Child();   // prints only 3 to 6: static blocks run once, when the class is loaded
```

Rules to remember:

1. **Static** blocks and static field initializers run **once**, when the class is first loaded. Parent class first.
2. For each `new`: the parent part is built fully first (instance blocks, then constructor), then the child part.
3. Within a class, field initializers and `{ }` instance blocks run in source order, **before** the constructor body.

## `final` in three places

| Where | Meaning |
|---|---|
| `final` variable | Can be assigned only once |
| `final` method | Subclasses can't override it |
| `final` class | Nobody can extend it (`String`, `Integer`) |

## Nested classes

| Kind | How it looks | Has access to the outer object? | Typical use |
|---|---|---|---|
| **Static nested** | `static class Node { }` inside a class | No | Helpers like `Node` in a linked list, `Builder` |
| **Inner** | `class Entry { }` (no static) | Yes, needs an outer instance | Iterators over the outer object's data |
| **Local** | Declared inside a method | Yes, plus effectively final locals | Rare |
| **Anonymous** | `new Comparator<>() { ... }` | Yes | Old-style callbacks, mostly replaced by lambdas |

```java
class LinkedList {
    private Node head;

    private static class Node {   // doesn't need the outer list, so make it static
        int value;
        Node next;
        Node(int value) { this.value = value; }
    }
}
```

> **Tip:** Prefer **static** nested classes. An inner class quietly keeps a reference to its outer object, which can cause memory leaks.

## Packages and imports

- A package is a folder-based namespace: `package com.shop.order;` must be the first line, and the file lives in `com/shop/order/`.
- `import java.util.List;` lets you write `List` instead of `java.util.List`. `java.lang` (`String`, `Math`, `Integer`) is imported automatically.
- `import static java.lang.Math.max;` lets you call `max(a, b)` directly.
- Typical Spring layout: `controller`, `service`, `repository`, `model`/`entity`, `dto`, `config`, `exception`.

## Object lifecycle

1. **Created** with `new`: memory on the heap, fields get defaults, then initializers and constructor run.
2. **In use** while at least one reachable reference points to it.
3. **Eligible for GC** when nothing reachable references it (`obj = null`, the variable goes out of scope, or it's only reachable from other unreachable objects).
4. **Collected** at some point the JVM chooses. You can't force it; `System.gc()` is only a hint.

`finalize()` is deprecated. To clean up resources (files, connections), use `try`-with-resources and `AutoCloseable`.

## Designing an immutable class

Immutable objects can't change after construction. They're thread-safe for free and safe as `HashMap` keys. This is a very common interview task.

```java
public final class Employee {                        // 1. final: no subclass can add mutable state
    private final String name;                        // 2. private final fields
    private final List<String> skills;

    public Employee(String name, List<String> skills) {
        this.name = name;
        this.skills = List.copyOf(skills);            // 3. defensive copy IN
    }

    public String getName() { return name; }
    public List<String> getSkills() { return skills; } // 4. List.copyOf is already unmodifiable
                                                       // 5. no setters
}
```

Without step 3, the caller can keep a reference to the original list and change your "immutable" object later. With a mutable field type (like `Date` or `ArrayList`) you also need a **defensive copy out** in the getter.

> **Remember:** A `record` (`record Point(int x, int y) {}`) gives you final fields, a constructor, getters, `equals`, `hashCode` and `toString` in one line. It's covered in the enums and records lesson. You still need `List.copyOf` for list components.
