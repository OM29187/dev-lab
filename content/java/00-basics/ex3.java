public class Main {
    public static void main(String[] args) {
        int i = 5;
        int a = i++;
        int b = ++i;
        System.out.println(a + " " + b + " " + i);

        int day = 2;
        switch (day) {
            case 1:
                System.out.println("Mon");
            case 2:
                System.out.println("Tue");
            case 3:
                System.out.println("Wed");
                break;
            default:
                System.out.println("Other");
        }

        int[] nums = {1, 2, 3};
        for (int n : nums) {
            n = n * 10;
        }
        System.out.println(nums[0]);

        int count = 0;
        for (int x = 0; x < 10; x++) {
            if (x % 2 == 0) continue;
            if (x > 7) break;
            count++;
        }
        System.out.println(count);
    }
}
