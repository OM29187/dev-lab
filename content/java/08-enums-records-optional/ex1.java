public class Main {
    enum Size {
        SMALL("S"), MEDIUM("M"), LARGE("L");

        private final String code;

        Size(String code) {
            this.code = code;
        }

        String code() {
            return code;
        }
    }

    public static void main(String[] args) {
        Size s = Size.valueOf("MEDIUM");
        System.out.println(s + " " + s.code() + " " + s.ordinal());
        System.out.println(s == Size.MEDIUM);
        System.out.println(Size.SMALL.compareTo(Size.LARGE) < 0);

        StringBuilder all = new StringBuilder();
        for (Size size : Size.values()) {
            all.append(size.code());
        }
        System.out.println(all);

        String label = switch (s) {
            case SMALL -> "tiny";
            case MEDIUM -> "regular";
            case LARGE -> "big";
        };
        System.out.println(label);

        try {
            Size.valueOf("medium");
        } catch (IllegalArgumentException e) {
            System.out.println("no constant called medium");
        }
    }
}
