import java.util.*;
import java.util.stream.*;

public class Main {
    // TODO: solve each one with streams.

    // 1. How often each character appears, in order of FIRST appearance. Ignore spaces.
    //    "hello world" -> {h=1, e=1, l=3, o=2, w=1, r=1, d=1}
    static Map<Character, Long> charFrequency(String s) {
        return Map.of();
    }

    // 2. The first character that appears exactly once, or '_' if none.
    //    "swiss" -> 'w'
    static char firstUnique(String s) {
        return '_';
    }

    // 3. The numbers that appear more than once, sorted ascending.
    static List<Integer> duplicates(List<Integer> nums) {
        return List.of();
    }

    // 4. The words in a sentence that are longer than 3 letters, capitalised,
    //    joined with a single space.  "the quick brown fox" -> "Quick Brown"
    static String capitaliseLongWords(String sentence) {
        return sentence;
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
