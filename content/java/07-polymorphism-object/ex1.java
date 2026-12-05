public class Main {
    static void show(long x)    { System.out.println("long"); }
    static void show(Integer x) { System.out.println("Integer"); }
    static void show(Object x)  { System.out.println("Object"); }
    static void show(int... x)  { System.out.println("int..."); }

    static void pick(String s)  { System.out.println("String"); }
    static void pick(Object o)  { System.out.println("Object"); }

    public static void main(String[] args) {
        int i = 5;
        Integer boxed = 5;
        byte b = 1;

        show(i);
        show(boxed);
        show(b);
        show("hi");
        show();
        pick(null);
    }
}
