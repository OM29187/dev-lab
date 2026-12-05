import java.util.*;
import java.util.function.*;

public class Main {
    public static void main(String[] args) {
        Function<Integer, Integer> plus2 = x -> x + 2;
        Function<Integer, Integer> times3 = x -> x * 3;
        System.out.println(plus2.andThen(times3).apply(4));
        System.out.println(plus2.compose(times3).apply(4));

        Predicate<String> longWord = s -> s.length() > 4;
        Predicate<String> startsWithA = s -> s.startsWith("a");
        List<String> words = List.of("apple", "ant", "banana", "avocado", "fig");
        List<String> kept = new ArrayList<>();
        for (String w : words) {
            if (longWord.and(startsWithA.negate()).test(w)) kept.add(w);
        }
        System.out.println(kept);

        Supplier<List<String>> maker = ArrayList::new;
        List<String> a = maker.get();
        List<String> b = maker.get();
        System.out.println(a == b);

        BinaryOperator<Integer> add = Integer::sum;
        UnaryOperator<String> shout = String::toUpperCase;
        System.out.println(add.apply(2, 3) + shout.apply("ok"));

        Consumer<String> log = s -> System.out.print("[" + s + "]");
        log.andThen(s -> System.out.println(s.length())).accept("hey");
    }
}
