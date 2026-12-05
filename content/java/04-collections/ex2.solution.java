import java.util.*;

public class Main {
    static Map<String, Integer> countWords(String text) {
        Map<String, Integer> counts = new TreeMap<>();
        for (String word : text.toLowerCase().split(" ")) {
            counts.merge(word, 1, Integer::sum);
        }
        return counts;
    }

    public static void main(String[] args) {
        System.out.println(countWords("the cat and the hat"));
        System.out.println(countWords("Java java JAVA spring"));
        System.out.println(countWords("one"));
    }
}
