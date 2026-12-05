import java.util.Optional;

public class Main {
    record Point(int x, int y) { }

    static String loadDefault() {
        System.out.println("loading default...");
        return "default";
    }

    public static void main(String[] args) {
        Point p1 = new Point(1, 2);
        Point p2 = new Point(1, 2);
        System.out.println(p1);
        System.out.println(p1 == p2);
        System.out.println(p1.equals(p2));
        System.out.println(p1.x() + p2.y());

        Optional<String> name = Optional.of("asha");
        System.out.println(name.orElse(loadDefault()));
        System.out.println(name.orElseGet(() -> loadDefault()));

        Optional<String> empty = Optional.empty();
        System.out.println(empty.map(String::toUpperCase).orElse("nobody"));
        System.out.println(name.map(String::toUpperCase).filter(n -> n.startsWith("B")).isPresent());
    }
}
