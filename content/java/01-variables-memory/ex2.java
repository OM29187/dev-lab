public class Main {
    static void update(StringBuilder s, int n) {
        s.append(" World");
        s = new StringBuilder("Bye");
        n = 50;
    }

    public static void main(String[] args) {
        StringBuilder msg = new StringBuilder("Hello");
        int num = 10;
        update(msg, num);
        System.out.println(msg);
        System.out.println(num);

        String p = new String("java");
        String q = new String("java");
        System.out.println(p == q);
        System.out.println(p.equals(q));
    }
}
