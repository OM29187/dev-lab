public class Main {
    static String reverseWords(String sentence) {
        String[] words = sentence.split(" ");
        StringBuilder out = new StringBuilder();
        for (int i = 0; i < words.length; i++) {
            if (i > 0) out.append(' ');
            out.append(new StringBuilder(words[i]).reverse());
        }
        return out.toString();
    }

    public static void main(String[] args) {
        System.out.println(reverseWords("I love Java"));
        System.out.println(reverseWords("hello"));
        System.out.println(reverseWords("Spring Boot rocks"));
    }
}
