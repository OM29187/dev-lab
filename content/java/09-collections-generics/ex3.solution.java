import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public class Main {
    record Employee(String name, String dept, int salary) { }

    // TODO: sort the list IN PLACE by
    //   1. dept, A to Z
    //   2. then salary, HIGHEST first
    //   3. then name, A to Z
    static void sortForReport(List<Employee> list) {
        list.sort(Comparator.comparing(Employee::dept)
                .thenComparing(Employee::salary, Comparator.reverseOrder())
                .thenComparing(Employee::name));
    }

    public static void main(String[] args) {
        List<Employee> list = new ArrayList<>(List.of(
                new Employee("Ravi", "IT", 90000),
                new Employee("Asha", "HR", 70000),
                new Employee("Zoya", "IT", 120000),
                new Employee("Arun", "IT", 90000),
                new Employee("Neha", "HR", 85000)));

        sortForReport(list);
        for (Employee e : list) {
            System.out.println(e.dept() + " " + e.salary() + " " + e.name());
        }
    }
}
