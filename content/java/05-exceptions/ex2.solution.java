public class Main {
    static int parseAge(String text) {
        int age;
        try {
            age = Integer.parseInt(text);
        } catch (NumberFormatException e) {
            throw new InvalidAgeException("not a number: " + text, e);
        }
        if (age < 0 || age > 150) {
            throw new InvalidAgeException("out of range: " + age);
        }
        return age;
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

class InvalidAgeException extends RuntimeException {
    InvalidAgeException(String message) {
        super(message);
    }

    InvalidAgeException(String message, Throwable cause) {
        super(message, cause);
    }
}
