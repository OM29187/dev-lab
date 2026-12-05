public class Main {
    static class Node {
        int value;
        Node next;

        Node(int value, Node next) {
            this.value = value;
            this.next = next;
        }
    }

    // TODO: this recursive version needs one stack frame per node,
    //       so a long list causes a StackOverflowError.
    //       Rewrite it with a loop, so it works for any length.
    static long sum(Node node) {
        long total = 0;
        for (Node cur = node; cur != null; cur = cur.next) {
            total += cur.value;
        }
        return total;
    }

    public static void main(String[] args) {
        Node small = new Node(1, new Node(2, new Node(3, null)));
        System.out.println(sum(small));

        Node head = null;
        for (int i = 1; i <= 1_000_000; i++) {
            head = new Node(i, head);
        }
        try {
            System.out.println(sum(head));
        } catch (StackOverflowError e) {
            System.out.println("StackOverflowError: too many frames on the stack");
        }
    }
}
