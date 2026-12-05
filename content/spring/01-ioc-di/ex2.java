import java.util.*;
import java.util.function.Supplier;

public class Main {
    static int created = 0;

    public static void main(String[] args) {
        MiniContainer ctx = new MiniContainer();
        ctx.register("repo", "singleton", Repo::new);
        ctx.register("cart", "prototype", Cart::new);

        Object r1 = ctx.getBean("repo");
        Object r2 = ctx.getBean("repo");
        Object c1 = ctx.getBean("cart");
        Object c2 = ctx.getBean("cart");

        System.out.println(r1 == r2);
        System.out.println(c1 == c2);
        System.out.println("objects created: " + created);
    }
}

class Repo { Repo() { Main.created++; } }
class Cart { Cart() { Main.created++; } }

class MiniContainer {
    private final Map<String, Supplier<Object>> factories = new HashMap<>();
    private final Map<String, String> scopes = new HashMap<>();
    private final Map<String, Object> singletons = new HashMap<>();

    void register(String name, String scope, Supplier<Object> factory) {
        factories.put(name, factory);
        scopes.put(name, scope);
    }

    Object getBean(String name) {
        if (scopes.get(name).equals("singleton")) {
            return singletons.computeIfAbsent(name, n -> factories.get(n).get());
        }
        return factories.get(name).get();
    }
}
