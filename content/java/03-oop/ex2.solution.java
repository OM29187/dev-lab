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
    private final double r;

    Circle(double r) { this.r = r; }

    @Override
    double area() { return Math.PI * r * r; }

    @Override
    String name() { return "Circle"; }
}

class Rectangle extends Shape {
    private final double w;
    private final double h;

    Rectangle(double w, double h) {
        this.w = w;
        this.h = h;
    }

    @Override
    double area() { return w * h; }

    @Override
    String name() { return "Rectangle"; }
}
