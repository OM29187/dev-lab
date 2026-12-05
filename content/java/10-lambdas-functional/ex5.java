import java.util.*;
import java.util.function.*;

public class Main {
    // This works, but every new discount type means editing this if/else chain.
    // TODO: replace the chain with a Map<String, ...> of lambdas (one entry per type),
    //       and look the rule up by type. Unknown types: throw IllegalArgumentException("unknown discount: " + type).
    //   "NONE"     -> price unchanged
    //   "FESTIVE"  -> 10% off
    //   "FLAT100"  -> 100 off, but never below 0
    //   "BOGO"     -> half price
    static double finalPrice(String type, double price) {
        if (type.equals("NONE")) {
            return price;
        } else if (type.equals("FESTIVE")) {
            return price * 0.9;
        } else if (type.equals("FLAT100")) {
            return Math.max(0, price - 100);
        }
        return price;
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
