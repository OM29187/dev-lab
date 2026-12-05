import java.util.Arrays;
import java.util.regex.*;

public class Main {
    public static void main(String[] args) {
        System.out.println("abc123".matches("\\d+"));
        System.out.println(Pattern.compile("\\d+").matcher("abc123").find());

        System.out.println("Order 66 shipped in 3 days".replaceAll("\\d+", "N"));
        System.out.println(Arrays.toString("a, b,,c".split(",\\s*")));
        System.out.println("v1.2.3".split(".").length);

        Matcher m = Pattern.compile("(\\w+)@(\\w+)\\.com").matcher("mail asha@shop.com or ravi@corp.com");
        while (m.find()) {
            System.out.println(m.group(1) + " at " + m.group(2));
        }

        System.out.println("2026-12-05".replaceAll("(\\d{4})-(\\d{2})-(\\d{2})", "$3/$2/$1"));
    }
}
