import java.util.*;

public class Main {
    public static void main(String[] args) {
        Set<Employee> team = new HashSet<>();
        team.add(new Employee(1, "Asha"));
        team.add(new Employee(1, "Asha"));
        team.add(new Employee(2, "Ravi"));
        System.out.println("size: " + team.size());
        System.out.println("contains Asha: " + team.contains(new Employee(1, "Asha")));
    }
}

class Employee {
    private final int id;
    private final String name;

    Employee(int id, String name) {
        this.id = id;
        this.name = name;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Employee other)) return false;
        return id == other.id;
    }

    @Override
    public int hashCode() {
        return Integer.hashCode(id);
    }
}
