public class Main {
    public static void main(String[] args) {
        Animal a = new Dog();
        Dog d = new Dog();
        System.out.println(a.sound());
        System.out.println(a.name);
        System.out.println(a.type());
        System.out.println(d.name);
    }
}

class Animal {
    String name = "animal";
    String sound() { return "..."; }
    static String type() { return "Animal type"; }
}

class Dog extends Animal {
    String name = "dog";
    @Override
    String sound() { return "Woof"; }
    static String type() { return "Dog type"; }
}
