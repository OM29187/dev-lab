import java.util.List;

public class Main {
    public static void main(String[] args) {
        List<Shape> shapes = List.of(new Circle(1), new Rectangle(2, 3), new Circle(2.5));
        for (Shape s : shapes) {
            System.out.printf("%s: %.2f%n", s.name(), s.area());
        }
    }
}

abstract class Shape {
    abstract double area();
    abstract String name();
}

class Circle extends Shape {
    // TODO: add a field for the radius

    Circle(double r) {
        // TODO
    }

    @Override
    double area() { return 0; } // TODO

    @Override
    String name() { return "?"; } // TODO
}

class Rectangle extends Shape {
    // TODO: add fields for width and height

    Rectangle(double w, double h) {
        // TODO
    }

    @Override
    double area() { return 0; } // TODO

    @Override
    String name() { return "?"; } // TODO
}
