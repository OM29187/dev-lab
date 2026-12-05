import java.util.Arrays;

public class Main {
    // Double every element of arr itself.
    static void doubleInPlace(int[] arr) {
        for (int i = 0; i < arr.length; i++) {
            arr[i] = arr[i] * 2;
        }
    }

    // Return a NEW array with doubled values. Do not change arr.
    static int[] doubledCopy(int[] arr) {
        int[] result = new int[arr.length];
        for (int i = 0; i < arr.length; i++) {
            result[i] = arr[i] * 2;
        }
        return result;
    }

    public static void main(String[] args) {
        int[] a = {1, 2, 3};
        doubleInPlace(a);
        System.out.println("after doubleInPlace: " + Arrays.toString(a));

        int[] b = {5, 10};
        int[] c = doubledCopy(b);
        System.out.println("original: " + Arrays.toString(b));
        System.out.println("copy:     " + Arrays.toString(c));
        System.out.println("same object? " + (b == c));
    }
}
