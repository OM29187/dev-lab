import java.util.Arrays;

public class Main {
    static void moveZeroes(int[] nums) {
        int slow = 0;
        for (int fast = 0; fast < nums.length; fast++) {
            if (nums[fast] != 0) {
                nums[slow] = nums[fast];
                slow++;
            }
        }
        while (slow < nums.length) {
            nums[slow] = 0;
            slow++;
        }
    }

    public static void main(String[] args) {
        int[][] tests = {
            {0, 1, 0, 3, 12},
            {0, 0, 1},
            {4, 2, 1},
            {0},
        };
        for (int[] t : tests) {
            moveZeroes(t);
            System.out.println(Arrays.toString(t));
        }
    }
}
