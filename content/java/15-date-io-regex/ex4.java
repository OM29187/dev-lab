import java.time.*;
import java.time.temporal.ChronoUnit;

public class Main {
    // "Today" is fixed so the output is the same every day.
    static final LocalDate TODAY = LocalDate.of(2026, 12, 5);   // a Saturday

    // TODO 1: full years between birth and TODAY.
    static int age(LocalDate birth) {
        return 0;
    }

    // TODO 2: days from TODAY until the next birthday (0 if it's today).
    //         Careful: if this year's birthday has passed, use next year's.
    static long daysToNextBirthday(LocalDate birth) {
        return 0;
    }

    // TODO 3: the date that is `workingDays` working days after `from`,
    //         skipping Saturdays and Sundays.  Friday + 1 working day = Monday.
    static LocalDate addWorkingDays(LocalDate from, int workingDays) {
        return from;
    }

    public static void main(String[] args) {
        System.out.println(age(LocalDate.of(1998, 3, 15)));
        System.out.println(age(LocalDate.of(2000, 12, 6)));
        System.out.println(daysToNextBirthday(LocalDate.of(1998, 12, 25)));
        System.out.println(daysToNextBirthday(LocalDate.of(1998, 3, 15)));
        System.out.println(daysToNextBirthday(LocalDate.of(1990, 12, 5)));
        System.out.println(addWorkingDays(LocalDate.of(2026, 12, 4), 1));
        System.out.println(addWorkingDays(TODAY, 5));
    }
}
