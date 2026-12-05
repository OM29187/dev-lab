import java.util.*;
import java.util.stream.*;

public class Main {
    record Employee(String name, String dept, int salary) { }

    static final List<Employee> EMPS = List.of(
            new Employee("Asha", "HR", 70000),
            new Employee("Ravi", "IT", 90000),
            new Employee("Zoya", "IT", 120000),
            new Employee("Neha", "HR", 85000),
            new Employee("Arun", "IT", 90000),
            new Employee("Kiran", "Sales", 60000));

    // TODO: solve each one with a single stream pipeline.

    // 1. Names of IT employees earning MORE than 85000, sorted A to Z.
    static List<String> wellPaidInIt() {
        return EMPS.stream()
                .filter(e -> e.dept().equals("IT") && e.salary() > 85000)
                .map(Employee::name)
                .sorted()
                .toList();
    }

    // 2. Average salary per department, as a TreeMap (sorted by department).
    static Map<String, Double> averageByDept() {
        return EMPS.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new,
                        Collectors.averagingInt(Employee::salary)));
    }

    // 3. Name of the highest-paid employee in each department, as a TreeMap.
    //    (Zoya for IT, Neha for HR, Kiran for Sales.)
    static Map<String, String> topEarnerByDept() {
        return EMPS.stream()
                .collect(Collectors.groupingBy(Employee::dept, TreeMap::new,
                        Collectors.collectingAndThen(
                                Collectors.maxBy(Comparator.comparingInt(Employee::salary)),
                                top -> top.get().name())));
    }

    // 4. The second highest DISTINCT salary, or -1 if there isn't one.
    static int secondHighestSalary() {
        return EMPS.stream()
                .map(Employee::salary)
                .distinct()
                .sorted(Comparator.reverseOrder())
                .skip(1)
                .findFirst()
                .orElse(-1);
    }

    // 5. Total salary of everyone, as an int.
    static int payroll() {
        return EMPS.stream().mapToInt(Employee::salary).sum();
    }

    public static void main(String[] args) {
        System.out.println(wellPaidInIt());
        System.out.println(averageByDept());
        System.out.println(topEarnerByDept());
        System.out.println(secondHighestSalary());
        System.out.println(payroll());
    }
}
