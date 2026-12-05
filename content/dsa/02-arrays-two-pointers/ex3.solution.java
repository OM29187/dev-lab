public class Main {
    static int maxWindowSum(int[] nums, int k) {
        int window = 0;
        int best = Integer.MIN_VALUE;
        for (int right = 0; right < nums.length; right++) {
            window += nums[right];
            if (right >= k) window -= nums[right - k];
            if (right >= k - 1) best = Math.max(best, window);
        }
        return best;
    }

    public static void main(String[] args) {
        System.out.println(maxWindowSum(new int[]{2, 1, 5, 1, 3, 2}, 3));
        System.out.println(maxWindowSum(new int[]{1, 9, -1, -2, 7, 3, -1, 2}, 4));
        System.out.println(maxWindowSum(new int[]{-3, -1, -2}, 1));
        System.out.println(maxWindowSum(new int[]{4, 4}, 2));
    }
}
