public class Main {
    // BAD: builds SQL by joining strings with user input.
    static String findUserSql(String username) {
        return "SELECT * FROM users WHERE name = '" + username + "'";
    }

    // What a PreparedStatement sends: the SQL text never contains the input.
    static String preparedSql() {
        return "SELECT * FROM users WHERE name = ?";
    }

    public static void main(String[] args) {
        System.out.println(findUserSql("asha"));
        System.out.println(findUserSql("x' OR '1'='1"));
        System.out.println(findUserSql("x'; DROP TABLE users; --"));
        System.out.println(preparedSql() + "   [param 1 = x' OR '1'='1]");
    }
}
