import java.util.*;

public class Main {
    public static void main(String[] args) {
        Deque<String> stack = new ArrayDeque<>();
        stack.push("a");
        stack.push("b");
        stack.push("c");
        System.out.println(stack.pop() + stack.peek());

        Deque<String> queue = new ArrayDeque<>();
        queue.offer("a");
        queue.offer("b");
        queue.offer("c");
        System.out.println(queue.poll() + queue.peek());

        PriorityQueue<Integer> heap = new PriorityQueue<>(Comparator.reverseOrder());
        heap.addAll(List.of(4, 9, 1, 7));
        System.out.println(heap.poll() + " " + heap.poll());

        TreeSet<Integer> scores = new TreeSet<>(List.of(50, 10, 40, 30, 10));
        System.out.println(scores + " " + scores.ceiling(35) + " " + scores.floor(35));

        Set<String> seen = new LinkedHashSet<>(List.of("x", "b", "x", "a"));
        System.out.println(seen);

        List<Integer> fixed = Arrays.asList(1, 2, 3);
        fixed.set(0, 100);
        try {
            fixed.add(4);
        } catch (UnsupportedOperationException e) {
            System.out.println("cannot add: " + fixed);
        }
    }
}
