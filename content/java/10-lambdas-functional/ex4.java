import java.util.*;
import java.util.function.*;

public class Main {
    // TODO 1: return f applied twice: f(f(x))
    static <T> T applyTwice(Function<T, T> f, T x) {
        return x;
    }

    // TODO 2: return a NEW list with only the items that match the rule. No streams.
    static <T> List<T> keep(List<T> items, Predicate<T> rule) {
        return items;
    }

    // TODO 3: return a function that multiplies its input by n.
    static Function<Integer, Integer> multiplier(int n) {
        return x -> x;
    }

    // TODO 4: combine all the functions into one that runs them left to right.
    //         With an empty list, return a function that returns its input unchanged.
    static <T> Function<T, T> pipeline(List<Function<T, T>> steps) {
        return x -> x;
    }

    public static void main(String[] args) {
        System.out.println(applyTwice(x -> x * 10, 3));
        System.out.println(applyTwice(s -> s + "!", "hi"));

        System.out.println(keep(List.of(5, 12, 7, 20), n -> n > 6));
        System.out.println(keep(List.of("a", "", "b"), s -> !s.isEmpty()));

        Function<Integer, Integer> triple = multiplier(3);
        System.out.println(triple.apply(7));

        Function<String, String> clean = pipeline(List.of(String::trim, String::toLowerCase, s -> s.replace(' ', '-')));
        System.out.println(clean.apply("  Hello Big World  "));
        System.out.println(pipeline(List.<Function<String, String>>of()).apply("same"));
    }
}
