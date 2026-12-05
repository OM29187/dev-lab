import java.util.Arrays;

public class Main {
    // Largest value in the array. Assume at least one element.
    static int max(int[] arr) {
        int best = arr[0];
        for (int i = 1; i < arr.length; i++) {
            if (arr[i] > best) best = arr[i];
        }
        return best;
    }

    // Reverse the SAME array (no new array). [1,2,3] -> [3,2,1]
    static void reverseInPlace(int[] arr) {
        int left = 0, right = arr.length - 1;
        while (left < right) {
            int tmp = arr[left];
            arr[left] = arr[right];
            arr[right] = tmp;
            left++;
            right--;
        }
    }

    // Second largest DISTINCT value, or -1 if there isn't one.
    // [5, 1, 5, 3] -> 3,  [4, 4] -> -1.  Do it in ONE pass, without sorting.
    static int secondLargest(int[] arr) {
        long first = Long.MIN_VALUE, second = Long.MIN_VALUE;
        for (int n : arr) {
            if (n > first) {
                second = first;
                first = n;
            } else if (n < first && n > second) {
                second = n;
            }
        }
        return second == Long.MIN_VALUE ? -1 : (int) second;
    }

    public static void main(String[] args) {
        System.out.println(max(new int[]{3, 9, -2, 7}));
        System.out.println(max(new int[]{-5, -1, -9}));

        int[] a = {1, 2, 3, 4, 5};
        reverseInPlace(a);
        System.out.println(Arrays.toString(a));
        int[] b = {1, 2};
        reverseInPlace(b);
        System.out.println(Arrays.toString(b));

        System.out.println(secondLargest(new int[]{5, 1, 5, 3}));
        System.out.println(secondLargest(new int[]{4, 4}));
        System.out.println(secondLargest(new int[]{-3, -7, -1}));
    }
}
