public class Main {
    static void greet(Animal a) { System.out.println("greet(Animal)"); }
    static void greet(Dog d)    { System.out.println("greet(Dog)"); }

    public static void main(String[] args) {
        Animal a = new Dog();
        System.out.println("---");

        a.sound();
        greet(a);
        System.out.println(a.name);
        System.out.println(((Dog) a).name);

        if (a instanceof Dog d) {
            greet(d);
        }
    }
}

class Animal {
    String name = "animal";

    Animal() {
        sound();
    }

    void sound() {
        System.out.println("...");
    }
}

class Dog extends Animal {
    String name = "dog";
    private String noise = "Woof";

    @Override
    void sound() {
        System.out.println("Dog says " + noise);
    }
}
