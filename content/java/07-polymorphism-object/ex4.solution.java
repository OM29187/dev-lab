import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Objects;
import java.util.Set;

public class Main {
    public static void main(String[] args) {
        Money a = new Money(12050, "INR");
        Money b = new Money(12050, "INR");
        Money c = new Money(12050, "USD");

        System.out.println(a);
        System.out.println(a.equals(b));
        System.out.println(a.equals(c));
        System.out.println(a.equals(null));
        System.out.println(a.equals("INR 120.50"));

        Set<Money> set = new HashSet<>();
        set.add(a);
        set.add(b);
        set.add(c);
        System.out.println("set size: " + set.size());

        Map<Money, String> owner = new HashMap<>();
        owner.put(a, "Asha");
        System.out.println("owner of b: " + owner.get(b));
    }
}

// TODO: override toString, equals and hashCode.
//  - toString: "INR 120.50"  (currency, space, rupees, dot, two-digit paise)
//  - two Money objects are equal when paise AND currency are equal
final class Money {
    private final long paise;
    private final String currency;

    Money(long paise, String currency) {
        this.paise = paise;
        this.currency = currency;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Money other)) return false;
        return paise == other.paise && currency.equals(other.currency);
    }

    @Override
    public int hashCode() {
        return Objects.hash(paise, currency);
    }

    @Override
    public String toString() {
        return currency + " " + paise / 100 + "." + String.format("%02d", paise % 100);
    }
}
