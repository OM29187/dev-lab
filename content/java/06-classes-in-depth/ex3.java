public class Main {
    public static void main(String[] args) {
        Counter a = new Counter();
        Counter b = new Counter();
        a.click();
        a.click();
        b.click();
        System.out.println(a.mine + " " + b.mine + " " + Counter.total);

        Animal pet = new Dog();
        pet.speak();
        pet.describe();
    }
}

class Counter {
    static int total = 0;
    int mine = 0;

    void click() {
        total++;
        mine++;
    }
}

class Animal {
    static void describe() {
        System.out.println("Animal.describe");
    }

    void speak() {
        System.out.println("Animal.speak");
    }
}

class Dog extends Animal {
    static void describe() {
        System.out.println("Dog.describe");
    }

    @Override
    void speak() {
        System.out.println("Dog.speak");
    }
}
