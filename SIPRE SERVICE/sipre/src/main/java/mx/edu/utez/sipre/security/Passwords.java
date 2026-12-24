package mx.edu.utez.sipre.security;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

public final class Passwords {
    private static final BCryptPasswordEncoder ENCODER = new BCryptPasswordEncoder();

    public static String hashIfNeeded(String value) {
        if (value == null || value.matches("^\\$2[aby]\\$\\d\\d\\$.{53}$")) return value;
        return ENCODER.encode(value);
    }

    public static boolean matches(String raw, String hash) {
        return raw != null && hash != null && ENCODER.matches(raw, hash);
    }
}
