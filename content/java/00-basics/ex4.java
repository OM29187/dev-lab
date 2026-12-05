public class Main {
    // 1234 -> 10. Hint: n % 10 is the last digit, n / 10 drops it.
    static int sumOfDigits(int n) {
        // TODO
        return 0;
    }

    // 1234 -> 4321, 120 -> 21. Assume n >= 0.
    static int reverseNumber(int n) {
        // TODO
        return 0;
    }

    // 121 -> true, 123 -> false. Negative numbers are never palindromes.
    static boolean isPalindrome(int n) {
        // TODO
        return false;
    }

    public static void main(String[] args) {
        System.out.println(sumOfDigits(1234));
        System.out.println(sumOfDigits(0));
        System.out.println(reverseNumber(1234));
        System.out.println(reverseNumber(120));
        System.out.println(isPalindrome(121));
        System.out.println(isPalindrome(123));
        System.out.println(isPalindrome(-121));
        System.out.println(isPalindrome(7));
    }
}
