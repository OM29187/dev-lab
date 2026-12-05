public class Main {
    static int test(int x) {
        try {
            System.out.println("try");
            return 10 / x;
        } catch (ArithmeticException e) {
            System.out.println("catch");
            return -1;
        } finally {
            System.out.println("finally");
        }
    }

    public static void main(String[] args) {
        System.out.println(test(2));
        System.out.println(test(0));
    }
}
