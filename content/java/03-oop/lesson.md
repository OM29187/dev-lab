# OOP: the four pillars

Interviewers don't want textbook definitions. They want to hear **why** each idea matters, with an example from your own code. Spring Boot is built entirely on these ideas.

## 1. Encapsulation: hide data, expose behaviour

Keep fields `private` and let the class guard its own rules.

```java
public class BankAccount {
    private double balance;            // nobody outside can set this directly

    public void withdraw(double amount) {
        if (amount <= 0 || amount > balance) {
            throw new IllegalArgumentException("Invalid amount");
        }
        balance -= amount;             // the rule lives in one place
    }

    public double getBalance() { return balance; }
}
```

If `balance` were public, any code could set it to `-5000`. Encapsulation keeps objects valid.

## 2. Inheritance: an "is-a" relationship

```java
class Employee {
    protected String name;
    double salary() { return 50000; }
}

class Manager extends Employee {        // a Manager IS an Employee
    @Override
    double salary() { return 90000; }
}
```

- Java classes have **single inheritance**: one `extends`, but any number of `implements`.
- Every class extends `Object` (which gives `equals`, `hashCode` and `toString`).

> **Tip:** Prefer **composition** ("has-a") over inheritance when the "is-a" relation is weak. A `Car` *has an* `Engine`; it doesn't *extend* it.

## 3. Polymorphism: one interface, many forms

**Runtime polymorphism (overriding):** the method that runs depends on the **actual object**, not the variable type.

```java
Employee e = new Manager();
System.out.println(e.salary()); // 90000: Manager's version runs
```

**Compile-time polymorphism (overloading):** same method name, different parameters.

```java
int add(int a, int b) { return a + b; }
double add(double a, double b) { return a + b; }
```

| | Overloading | Overriding |
|---|---|---|
| Where | Same class | Subclass |
| Parameters | Must differ | Must be the same |
| Decided at | Compile time | Runtime |
| Applies to `static` methods? | Yes | No: static methods are *hidden*, not overridden |

> **Warning:** **Fields are not polymorphic.** If parent and child both declare a field `name`, which one you read depends on the **variable's** type, not the object.

## 4. Abstraction: show what, hide how

```java
interface PaymentService {             // WHAT can be done
    void pay(double amount);
}

class UpiPayment implements PaymentService {   // HOW it's done
    public void pay(double amount) { System.out.println("UPI: " + amount); }
}
```

Your Spring controllers depend on interfaces like `PaymentService`, and Spring injects the implementation. That's abstraction plus polymorphism working together.

## Abstract class or interface?

| | Abstract class | Interface |
|---|---|---|
| State (fields) | Yes | Only constants |
| Constructors | Yes | No |
| Multiple inheritance | No (extend one) | Yes (implement many) |
| Methods | abstract and concrete | abstract, `default`, `static`, `private` |
| Use when | Related classes share code and state | Unrelated classes share a capability (`Comparable`, `Runnable`) |

> **Interview:** "Why use an interface when Java 8 interfaces can have default methods?" Interfaces define a **contract** that any class can implement, even classes that already extend something else. Abstract classes are for sharing **state and code** within one family.
