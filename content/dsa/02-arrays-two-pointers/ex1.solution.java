import java.util.Arrays;

public class Main {
    static int[] pairWithSum(int[] nums, int target) {
        int left = 0;
        int right = nums.length - 1;
        while (left < right) {
            int sum = nums[left] + nums[right];
            if (sum == target) return new int[]{left, right};
            if (sum < target) left++;
            else right--;
        }
        return new int[]{-1, -1};
    }

    public static void main(String[] args) {
        System.out.println(Arrays.toString(pairWithSum(new int[]{1, 3, 4, 6, 9}, 10)));
        System.out.println(Arrays.toString(pairWithSum(new int[]{2, 7, 11, 15}, 9)));
        System.out.println(Arrays.toString(pairWithSum(new int[]{1, 2, 3}, 100)));
        System.out.println(Arrays.toString(pairWithSum(new int[]{-4, -1, 0, 5}, -5)));
    }
}
