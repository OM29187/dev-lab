import java.util.*;

public class Main {
    public static void main(String[] args) {
        List<Integer> list = new ArrayList<>(List.of(10, 20, 1, 30));
        list.remove(1);
        System.out.println(list);

        Set<String> set = new TreeSet<>(List.of("pear", "apple", "pear", "mango"));
        System.out.println(set);

        Map<String, Integer> map = new HashMap<>();
        map.put("a", 1);
        System.out.println(map.put("a", 2));
        System.out.println(map);
    }
}
