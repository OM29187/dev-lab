import java.lang.annotation.*;
import java.lang.reflect.*;
import java.util.*;

public class Main {
    @Retention(RetentionPolicy.RUNTIME)
    @Target(ElementType.METHOD)
    @interface Test { }

    // The "tests" to run. A test fails if it throws an exception.
    public static class CalculatorTests {
        public CalculatorTests() { }

        @Test
        public void addsNumbers() {
            check(2 + 2 == 4, "2 + 2 should be 4");
        }

        @Test
        public void dividesNumbers() {
            check(10 / 4 == 2.5, "10 / 4 should be 2.5");   // a bug: integer division
        }

        @Test
        public void handlesNegatives() {
            check(Math.abs(-7) == 7, "abs(-7) should be 7");
        }

        public void helperNotATest() {
            throw new IllegalStateException("must never run");
        }

        static void check(boolean ok, String message) {
            if (!ok) throw new AssertionError(message);
        }
    }

    // TODO: a tiny JUnit. For every method of testClass annotated with @Test, sorted by name:
    //   - create a NEW instance of testClass for each test (like JUnit does)
    //   - invoke the method
    //   - print "PASS <name>" or "FAIL <name>: <message of the exception the test threw>"
    // At the end print "<passed> passed, <failed> failed".
    // Hint: method.invoke(...) wraps the test's exception in an InvocationTargetException.
    static void runTests(Class<?> testClass) throws Exception {
        System.out.println("0 passed, 0 failed");
    }

    public static void main(String[] args) throws Exception {
        runTests(CalculatorTests.class);
    }
}
