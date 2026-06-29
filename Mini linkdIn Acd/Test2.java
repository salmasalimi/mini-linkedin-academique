import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
public class Test2 {
    public static void main(String[] args) {
        BCryptPasswordEncoder encoder = new BCryptPasswordEncoder();
        System.out.println("admin2030=" + encoder.encode("admin2030"));
        System.out.println("admin123=" + encoder.encode("admin123"));
        System.out.println("admin=" + encoder.encode("admin"));
        System.out.println("matches admin2030=" + encoder.matches("admin2030", "$2a$10$oYVp36YqK9A8e9hH.M1Ztuc20o9luB2.V8T47v8W8Y57lG7dFwH/O"));
        System.out.println("matches admin123=" + encoder.matches("admin123", "$2a$10$oYVp36YqK9A8e9hH.M1Ztuc20o9luB2.V8T47v8W8Y57lG7dFwH/O"));
        System.out.println("matches admin=" + encoder.matches("admin", "$2a$10$oYVp36YqK9A8e9hH.M1Ztuc20o9luB2.V8T47v8W8Y57lG7dFwH/O"));
    }
}
