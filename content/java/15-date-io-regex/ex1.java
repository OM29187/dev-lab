import java.time.*;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.util.Locale;

public class Main {
    public static void main(String[] args) {
        LocalDate d = LocalDate.of(2024, 1, 31);
        d.plusDays(1);
        System.out.println(d);
        System.out.println(d.plusMonths(1));
        System.out.println(d.plusMonths(1).isLeapYear());

        LocalDate start = LocalDate.of(2023, 11, 20);
        LocalDate end = LocalDate.of(2025, 2, 25);
        Period p = Period.between(start, end);
        System.out.println(p.getYears() + "y " + p.getMonths() + "m " + p.getDays() + "d");
        System.out.println(ChronoUnit.DAYS.between(LocalDate.of(2026, 12, 1), LocalDate.of(2026, 12, 25)));

        System.out.println(LocalDate.of(2026, 12, 5).getDayOfWeek());

        DateTimeFormatter fmt = DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm", Locale.ENGLISH);
        System.out.println(fmt.format(LocalDateTime.of(2026, 3, 7, 18, 5)));

        Duration call = Duration.ofSeconds(4000);
        System.out.println(call.toHours() + "h " + call.toMinutesPart() + "m");
    }
}
