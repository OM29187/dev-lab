import java.util.List;
import java.util.Optional;

public class Main {
    // TODO 1: add a compact constructor that throws IllegalArgumentException("name is required")
    //         when name is null or blank.
    record User(long id, String name, String email) { }

    static final List<User> USERS = List.of(
            new User(1, "Asha", "asha@shop.com"),
            new User(2, "Ravi", null),
            new User(3, "Meena", "meena@gmail.com"));

    static Optional<User> findById(long id) {
        for (User u : USERS) {
            if (u.id() == id) return Optional.of(u);
        }
        return Optional.empty();
    }

    // TODO 2: return the part of the user's email after '@',
    //         or "unknown" when the user doesn't exist OR has no email.
    //         Use map / orElse. No isPresent(), no get(), no if/else on null.
    static String emailDomain(long id) {
        return "";
    }

    public static void main(String[] args) {
        System.out.println(emailDomain(1));
        System.out.println(emailDomain(2));
        System.out.println(emailDomain(3));
        System.out.println(emailDomain(99));

        try {
            new User(4, "  ", "x@y.com");
            System.out.println("created a user with a blank name!");
        } catch (IllegalArgumentException e) {
            System.out.println("rejected: " + e.getMessage());
        }
    }
}
