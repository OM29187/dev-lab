public class Main {
    static int depth = 0;

    static void dive() {
        depth++;
        dive();
    }

    public static void main(String[] args) {
        System.out.println("main started");
        System.out.println(Config.NAME);
        System.out.println(Config.NAME);

        System.out.println(String.class.getClassLoader());

        try {
            dive();
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError after more than 1000 calls: " + (depth > 1000));
        }

        Object a = new Object();
        Object b = a;
        a = null;
        System.out.println("still reachable through b: " + (b != null));
    }
}

class Config {
    static final String NAME = loadName();

    static {
        System.out.println("Config loaded");
    }

    static String loadName() {
        System.out.println("reading name");
        return "dev-lab";
    }
}
