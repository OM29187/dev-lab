public class Main {
    static int secondLargest(int[] nums) {
        long first = Long.MIN_VALUE;
        long second = Long.MIN_VALUE;
        for (int x : nums) {
            if (x > first) {
                second = first;
                first = x;
            } else if (x < first && x > second) {
                second = x;
            }
        }
        return second == Long.MIN_VALUE ? -1 : (int) second;
    }

    public static void main(String[] args) {
        System.out.println(secondLargest(new int[]{3, 9, 1, 9, 7}));
        System.out.println(secondLargest(new int[]{5, 5, 5}));
        System.out.println(secondLargest(new int[]{-2, -8, -5}));
        System.out.println(secondLargest(new int[]{42}));
        System.out.println(secondLargest(new int[]{1, 2}));
    }
}
