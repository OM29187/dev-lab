import java.util.*;
import java.util.function.Function;
import java.util.stream.*;

public class Main {
    // TODO: solve each one with streams.

    // 1. How often each character appears, in order of FIRST appearance. Ignore spaces.
    //    "hello world" -> {h=1, e=1, l=3, o=2, w=1, r=1, d=1}
    static Map<Character, Long> charFrequency(String s) {
        return s.chars()
                .filter(c -> c != ' ')
                .mapToObj(c -> (char) c)
                .collect(Collectors.groupingBy(Function.identity(), LinkedHashMap::new, Collectors.counting()));
    }

    // 2. The first character that appears exactly once, or '_' if none.
    //    "swiss" -> 'w'
    static char firstUnique(String s) {
        return charFrequency(s).entrySet().stream()
                .filter(e -> e.getValue() == 1)
                .map(Map.Entry::getKey)
                .findFirst()
                .orElse('_');
    }

    // 3. The numbers that appear more than once, sorted ascending.
    static List<Integer> duplicates(List<Integer> nums) {
        return nums.stream()
                .collect(Collectors.groupingBy(Function.identity(), Collectors.counting()))
                .entrySet().stream()
                .filter(e -> e.getValue() > 1)
                .map(Map.Entry::getKey)
                .sorted()
                .toList();
    }

    // 4. The words in a sentence that are longer than 3 letters, capitalised,
    //    joined with a single space.  "the quick brown fox" -> "Quick Brown"
    static String capitaliseLongWords(String sentence) {
        return Arrays.stream(sentence.split(" "))
                .filter(w -> w.length() > 3)
                .map(w -> Character.toUpperCase(w.charAt(0)) + w.substring(1))
                .collect(Collectors.joining(" "));
    }

    public static void main(String[] args) {
        System.out.println(charFrequency("hello world"));
        System.out.println(firstUnique("swiss"));
        System.out.println(firstUnique("aabb"));
        System.out.println(duplicates(List.of(4, 1, 7, 4, 9, 1, 4)));
        System.out.println(duplicates(List.of(1, 2, 3)));
        System.out.println(capitaliseLongWords("the quick brown fox jumps over a lazy dog"));
    }
}
