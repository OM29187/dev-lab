import java.util.ArrayList;
import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<String> skills = new ArrayList<>(List.of("Java", "SQL"));
        Employee e = new Employee("Asha", skills);

        // Someone changes the list they passed in...
        skills.add("Hacking");
        System.out.println("after outside change: " + e.getSkills());

        // ...or tries to change the list the getter returns.
        try {
            e.getSkills().add("Cheating");
            System.out.println("getter list changed: " + e.getSkills());
        } catch (UnsupportedOperationException ex) {
            System.out.println("getter list is read-only");
        }

        System.out.println(e.getName() + " " + e.getSkills());
    }
}

// TODO: make Employee truly immutable.
// After your fix, nothing done in main() may change an Employee.
final class Employee {
    private final String name;
    private final List<String> skills;

    Employee(String name, List<String> skills) {
        this.name = name;
        this.skills = List.copyOf(skills);   // defensive copy, and unmodifiable
    }

    String getName() {
        return name;
    }

    List<String> getSkills() {
        return skills;                       // already unmodifiable, safe to return
    }
}
