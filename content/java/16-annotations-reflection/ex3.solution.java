import java.lang.annotation.*;
import java.lang.reflect.Field;
import java.util.*;

public class Main {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.FIELD)
    @interface NotBlank { }

    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.FIELD)
    @interface Min {
        int value();
    }

    static class SignupForm {
        @NotBlank
        private String name;
        @NotBlank
        private String email;
        @Min(18)
        private int age;
        private String referralCode;   // no rules

        SignupForm(String name, String email, int age, String referralCode) {
            this.name = name;
            this.email = email;
            this.age = age;
            this.referralCode = referralCode;
        }
    }

    // TODO: a tiny Bean Validation. Using reflection, check every declared field of obj:
    //   @NotBlank on a String field: error "<field> must not be blank" if null or blank
    //   @Min(n) on an int field:     error "<field> must be at least <n>" if the value is smaller
    // Return the errors sorted alphabetically.
    static List<String> validate(Object obj) throws IllegalAccessException {
        List<String> errors = new ArrayList<>();
        for (Field field : obj.getClass().getDeclaredFields()) {
            field.setAccessible(true);
            Object value = field.get(obj);

            if (field.isAnnotationPresent(NotBlank.class)) {
                if (value == null || value.toString().isBlank()) {
                    errors.add(field.getName() + " must not be blank");
                }
            }

            Min min = field.getAnnotation(Min.class);
            if (min != null && field.getInt(obj) < min.value()) {
                errors.add(field.getName() + " must be at least " + min.value());
            }
        }
        Collections.sort(errors);
        return errors;
    }

    public static void main(String[] args) throws Exception {
        System.out.println(validate(new SignupForm("Asha", "asha@shop.com", 25, null)));
        System.out.println(validate(new SignupForm("  ", null, 16, "XYZ")));
        System.out.println(validate(new SignupForm(null, "a@b.com", 18, "")));
    }
}
