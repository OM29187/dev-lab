# Polymorphism in depth and the Object class

The OOP lesson showed *what* overloading and overriding are. This lesson covers *how Java decides* which method runs. That's what tricky interview questions test, and it's the reason `equals` bugs show up in real code.

## Two decisions, at two different times

```java
Animal a = new Dog();
a.speak();
```

1. **Compile time:** the compiler looks at the **declared type** (`Animal`). It checks that `speak()` exists, and if there are overloads, it **picks the signature**.
2. **Runtime:** the JVM looks at the **actual object** (`Dog`) and runs that class's **override** of the chosen signature.

So: **overloading is chosen by the variable's type at compile time; overriding is chosen by the object at runtime.** Almost every "which method runs?" question comes down to this rule.

## Static vs dynamic binding

| Bound at compile time (static binding) | Bound at runtime (dynamic binding) |
|---|---|
| `static` methods | Normal instance methods |
| `private` methods | |
| `final` methods | |
| Choosing between overloads | Choosing between overrides |
| Field access | |

```java
class Printer {
    void print(Animal a) { System.out.println("animal"); }
    void print(Dog d)    { System.out.println("dog"); }
}

Animal a = new Dog();
new Printer().print(a);   // "animal": the overload is chosen by the declared type
```

## How the compiler picks an overload

When several overloads could match, Java tries these phases in order and stops at the first phase that finds a match:

1. **Exact match or widening** of primitives (`int` → `long` → `float` → `double`), and subclass → superclass.
2. **Boxing / unboxing** (`int` ↔ `Integer`).
3. **Varargs** (`int...`).

```java
static void f(long x)    { System.out.println("long"); }
static void f(Integer x) { System.out.println("Integer"); }
static void f(int... x)  { System.out.println("varargs"); }

f(5);   // "long": widening (phase 1) beats boxing (phase 2)
```

Within a phase, the **most specific** type wins: `f(String)` beats `f(Object)`. `f(null)` with both `f(String)` and `f(Integer)` is a compile error (ambiguous).

## Rules for a valid override

| Rule | Allowed | Not allowed |
|---|---|---|
| Name and parameters | Exactly the same | Different parameters (that's an overload!) |
| Return type | Same, or a **subtype** (covariant return) | A different, unrelated type |
| Access | Same or **wider** (`protected` → `public`) | Narrower (`public` → `protected`) |
| Checked exceptions | Same, narrower, or none | New or broader checked exceptions |
| `static`, `private`, `final` methods | — | Can't be overridden |

> **Tip:** Always write `@Override`. If you get the signature slightly wrong (`equals(Employee o)` instead of `equals(Object o)`), the compiler catches it instead of silently creating an overload.

Use `super.method()` to call the parent version from inside an override:

```java
@Override
double salary() {
    return super.salary() + bonus;
}
```

## Trap: calling an overridable method from a constructor

```java
class Parent {
    Parent() { describe(); }               // runs the CHILD's override...
    void describe() { System.out.println("parent"); }
}

class Child extends Parent {
    private String name = "child";
    @Override
    void describe() { System.out.println("name = " + name); }
}

new Child();   // name = null: the Child field isn't initialized yet
```

The parent constructor runs **before** the child's fields are initialized, but dynamic dispatch already calls the child's method. Don't call overridable methods from a constructor.

## Upcasting, downcasting and `instanceof`

```java
Animal a = new Dog();     // upcast: always safe, automatic
Dog d = (Dog) a;          // downcast: you promise it's a Dog; checked at runtime
Cat c = (Cat) a;          // compiles, but throws ClassCastException at runtime
```

Check before downcasting. Since Java 16, `instanceof` can bind a variable for you (**pattern matching**):

```java
if (a instanceof Dog dog) {
    dog.fetch();               // dog is already cast
}

// Java 21: switch with type patterns
String label = switch (shape) {
    case Circle c    -> "circle r=" + c.radius();
    case Square s    -> "square side=" + s.side();
    default          -> "unknown";
};
```

> **Note:** A long `if (x instanceof A) ... else if (x instanceof B)` chain in business code is often a sign that the logic should be an overridden method instead.

## The `Object` class

Every class extends `java.lang.Object` directly or indirectly. These methods come up in interviews:

| Method | Default behaviour | Override it when |
|---|---|---|
| `toString()` | `ClassName@hexHash` | Almost always: logs and debugging |
| `equals(Object o)` | Same as `==` (same object) | Two objects with the same data should count as equal |
| `hashCode()` | Usually based on identity | **Always** together with `equals` |
| `getClass()` | The runtime class | (final, can't override) |
| `clone()` | Shallow copy, needs `Cloneable` | Rarely: prefer copy constructors |
| `wait()`, `notify()`, `notifyAll()` | Thread coordination | (final) |

### The `equals` contract

1. **Reflexive:** `x.equals(x)` is true.
2. **Symmetric:** if `x.equals(y)`, then `y.equals(x)`.
3. **Transitive:** `x.equals(y)` and `y.equals(z)` → `x.equals(z)`.
4. **Consistent:** same answer every time, unless the data changes.
5. `x.equals(null)` is **false** (never throws).

And the `hashCode` contract: **equal objects must have equal hash codes.** Unequal objects *may* share a hash code (that's a collision), but fewer collisions means faster `HashMap`s.

### A correct `equals` and `hashCode`

```java
final class Money {
    private final long paise;
    private final String currency;

    Money(long paise, String currency) {
        this.paise = paise;
        this.currency = currency;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;                         // same object
        if (!(o instanceof Money other)) return false;      // null or another type
        return paise == other.paise && currency.equals(other.currency);
    }

    @Override
    public int hashCode() {
        return Objects.hash(paise, currency);               // same fields as equals
    }

    @Override
    public String toString() {
        return currency + " " + paise / 100 + "." + String.format("%02d", paise % 100);
    }
}
```

> **Interview:** "`getClass() != o.getClass()` or `instanceof` in `equals`?" `getClass()` is strict: a subclass is never equal to its parent, which keeps the contract symmetric. `instanceof` lets subclasses be equal to the parent, which is fine when the class is `final` (as above) or the subclass adds no fields. Hibernate entities often need `instanceof`, because Hibernate creates proxy subclasses.

> **Remember:** Overload = compile time, declared type. Override = runtime, actual object. Fields, static, private and final are all compile time.
