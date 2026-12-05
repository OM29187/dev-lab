public class Main {
    public static void main(String[] args) {
        String a = "java";
        String b = "java";
        String c = new String("java");
        System.out.println(a == b);
        System.out.println(a == c);
        System.out.println(a.equals(c));

        String s = "dev";
        s.concat("lab");
        System.out.println(s);

        String d = "ja" + "va";
        System.out.println(a == d);
    }
}
