public class Main {
    // 1234 -> 10. Hint: n % 10 is the last digit, n / 10 drops it.
    static int sumOfDigits(int n) {
        int sum = 0;
        while (n > 0) {
            sum += n % 10;
            n /= 10;
        }
        return sum;
    }

    // 1234 -> 4321, 120 -> 21. Assume n >= 0.
    static int reverseNumber(int n) {
        int reversed = 0;
        while (n > 0) {
            reversed = reversed * 10 + n % 10;
            n /= 10;
        }
        return reversed;
    }

    // 121 -> true, 123 -> false. Negative numbers are never palindromes.
    static boolean isPalindrome(int n) {
        if (n < 0) return false;
        return reverseNumber(n) == n;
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
