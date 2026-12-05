import java.util.*;
import java.util.stream.*;

public class Main {
    public static void main(String[] args) {
        List<List<Integer>> nested = List.of(List.of(1, 2), List.of(3), List.of(4, 5, 6));
        List<Integer> flat = nested.stream().flatMap(List::stream).toList();
        System.out.println(flat);

        int sumOfSquares = flat.stream().map(n -> n * n).reduce(0, Integer::sum);
        System.out.println(sumOfSquares);

        Map<Boolean, List<Integer>> evenOdd = flat.stream()
                .collect(Collectors.partitioningBy(n -> n % 2 == 0));
        System.out.println(evenOdd);

        String joined = Stream.of("java", "sql", "spring")
                .map(s -> s.substring(0, 1).toUpperCase() + s.substring(1))
                .collect(Collectors.joining(" | ", "<", ">"));
        System.out.println(joined);

        Map<Integer, Long> byLength = Stream.of("a", "bb", "cc", "ddd", "e")
                .collect(Collectors.groupingBy(String::length, TreeMap::new, Collectors.counting()));
        System.out.println(byLength);

        System.out.println(IntStream.rangeClosed(1, 5).filter(n -> n % 2 == 1).sum());
        System.out.println(Stream.of(3, 8, 1).anyMatch(n -> n > 5) + " " + Stream.of(3, 8, 1).allMatch(n -> n > 0));
    }
}
