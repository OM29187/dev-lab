public class Main {
    public static void main(String[] args) {
        System.out.println("main starts");
        new Child();
        System.out.println("---");
        new Child();
    }
}

class Parent {
    static {
        System.out.println("Parent static");
    }

    {
        System.out.println("Parent instance block");
    }

    Parent() {
        System.out.println("Parent constructor");
    }
}

class Child extends Parent {
    static {
        System.out.println("Child static");
    }

    private String label = log("Child field");

    {
        System.out.println("Child instance block");
    }

    Child() {
        System.out.println("Child constructor");
    }

    static String log(String s) {
        System.out.println(s);
        return s;
    }
}
