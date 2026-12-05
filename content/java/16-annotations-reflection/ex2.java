import java.lang.annotation.*;
import java.lang.reflect.Method;
import java.util.Arrays;
import java.util.Comparator;

public class Main {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface Audit {
        String value();
        boolean logArgs() default false;
    }

    @Retention(RetentionPolicy.CLASS)
    @Target(ElementType.METHOD)
    @interface Internal { }

    static class UserService {
        @Audit("CREATE")
        public void create() { }

        @Audit(value = "DELETE", logArgs = true)
        public void delete() { }

        @Internal
        public void cleanup() { }

        public void find() { }
    }

    public static void main(String[] args) {
        Method[] methods = UserService.class.getDeclaredMethods();
        Arrays.sort(methods, Comparator.comparing(Method::getName));

        for (Method m : methods) {
            Audit audit = m.getAnnotation(Audit.class);
            boolean internal = m.isAnnotationPresent(Internal.class);
            if (audit != null) {
                System.out.println(m.getName() + ": audit " + audit.value() + ", logArgs=" + audit.logArgs());
            } else {
                System.out.println(m.getName() + ": no audit, internal visible=" + internal);
            }
        }
    }
}
