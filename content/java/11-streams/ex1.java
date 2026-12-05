import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        Stream<String> words = Stream.of("kiwi", "fig", "banana", "plum", "cherry")
                .filter(w -> {
                    System.out.println("filter " + w);
                    return w.length() > 3;
                })
                .map(w -> {
                    System.out.println("map " + w);
                    return w.toUpperCase();
                });
        System.out.println("nothing has run yet");

        List<String> firstTwo = words.limit(2).toList();
        System.out.println(firstTwo);

        try {
            words.count();
        } catch (IllegalStateException e) {
            System.out.println("stream already used");
        }
    }
}
