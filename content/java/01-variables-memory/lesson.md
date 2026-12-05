# Variables and memory

Every Java bug about "why did my list change?" comes from this lesson. Learn it well once and you will stop guessing.

## Two kinds of types

| Kind | Examples | The variable holds… |
|---|---|---|
| Primitive | `int`, `long`, `double`, `boolean`, `char`, `byte`, `short`, `float` | the **value itself** |
| Reference | `String`, `int[]`, `List`, `User`, any object | a **reference** (an address) to an object |

Java has exactly 8 primitives. Everything else is an object.

## Stack and heap

- **Stack:** each method call gets a small frame holding its local variables. When the method returns, the frame is gone.
- **Heap:** every object created with `new` lives here. The garbage collector deletes objects once nothing references them.

```java
void demo() {
    int count = 3;                 // count (the value 3) is on the stack
    int[] nums = new int[]{1, 2};  // nums (a reference) is on the stack,
                                   // the array itself is on the heap
}
```

## Copying a primitive copies the value

```java
int a = 10;
int b = a;   // b gets its own copy of 10
b = 20;
System.out.println(a); // 10
```

## Copying a reference shares the object

```java
int[] x = {1, 2, 3};
int[] y = x;         // copies the address, not the array
y[0] = 99;
System.out.println(x[0]); // 99, because x and y point to the same array

int[] z = x.clone(); // a new array with the same values
z[0] = 5;
System.out.println(x[0]); // still 99
```

Think of a reference as a house key. `y = x` makes a second key to the **same house**. `clone()` builds a new house.

## Java is always pass-by-value

When you call a method, Java copies each argument into the parameter.

- For a primitive, the copy is the value, so the method can't change the caller's variable.
- For an object, the copy is **the reference**. The method can change the object's contents, but reassigning the parameter only changes the local copy.

```java
static void change(int[] arr, int n) {
    arr[0] = 100;          // changes the caller's array: same object
    arr = new int[]{7};    // only repoints the local copy
    n = 50;                // only changes the local copy
}
```

> **Interview:** "Is Java pass-by-reference?" No. Java is **always pass-by-value**. For objects, the value being passed is a reference. That's why a method can modify an object's contents but can't make the caller's variable point to a new object.

## `==` versus `.equals()`

- `==` on primitives compares values.
- `==` on objects compares **references**: are these the same object?
- `.equals()` compares **content**, if the class implements it (`String`, `Integer` and `List` do).

```java
String p = new String("java");
String q = new String("java");
System.out.println(p == q);      // false: two different objects
System.out.println(p.equals(q)); // true: same content
```

> **Warning:** Always compare Strings with `.equals()`. Using `==` is one of the most common bugs in real code.

## `final` doesn't mean frozen

```java
final List<String> names = new ArrayList<>();
names.add("Asha");          // OK: changing the object's contents
names = new ArrayList<>();  // compile error: can't repoint a final variable
```

`final` locks the **variable**, not the object.

## Default values

Fields get defaults (`0`, `false`, `null`). **Local variables don't**: you must assign them before use, or the code won't compile.

> **Tip:** When something "magically" changes, ask: *how many objects are there, and which variables point to each?* Draw boxes and arrows on paper.
