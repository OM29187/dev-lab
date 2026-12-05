public class Main {
    static int parseAge(String text) {
        // TODO: parse, validate, throw InvalidAgeException when invalid
        return 0;
    }

    public static void main(String[] args) {
        String[] inputs = {"25", "abc", "-3", "200", "150"};
        for (String in : inputs) {
            try {
                System.out.println("ok: " + parseAge(in));
            } catch (InvalidAgeException e) {
                System.out.println("error: " + e.getMessage());
            }
        }
    }
}

// Unchecked, because it extends RuntimeException.
class InvalidAgeException extends RuntimeException {
    // TODO: add a constructor that takes a String message and passes it to super(...)
}
