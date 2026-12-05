import java.util.Arrays;

public class Main {
    // Double every element of arr itself.
    static void doubleInPlace(int[] arr) {
        // TODO
    }

    // Return a NEW array with doubled values. Do not change arr.
    static int[] doubledCopy(int[] arr) {
        // TODO
        return arr;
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
