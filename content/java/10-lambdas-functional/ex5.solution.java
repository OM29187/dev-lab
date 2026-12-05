import java.util.*;
import java.util.function.*;

public class Main {
    private static final Map<String, UnaryOperator<Double>> RULES = Map.of(
            "NONE", price -> price,
            "FESTIVE", price -> price * 0.9,
            "FLAT100", price -> Math.max(0, price - 100),
            "BOGO", price -> price / 2);

    static double finalPrice(String type, double price) {
        UnaryOperator<Double> rule = RULES.get(type);
        if (rule == null) {
            throw new IllegalArgumentException("unknown discount: " + type);
        }
        return rule.apply(price);
    }

    public static void main(String[] args) {
        System.out.println(finalPrice("NONE", 500));
        System.out.println(finalPrice("FESTIVE", 500));
        System.out.println(finalPrice("FLAT100", 500));
        System.out.println(finalPrice("FLAT100", 60));
        System.out.println(finalPrice("BOGO", 500));
        try {
            System.out.println(finalPrice("BLACKFRIDAY", 500));
        } catch (IllegalArgumentException e) {
            System.out.println(e.getMessage());
        }
    }
}
