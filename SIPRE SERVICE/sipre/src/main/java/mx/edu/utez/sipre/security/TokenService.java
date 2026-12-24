package mx.edu.utez.sipre.security;

import java.time.Duration;
import java.time.Instant;
import java.util.List;
import javax.crypto.spec.SecretKeySpec;
import com.nimbusds.jose.jwk.source.ImmutableSecret;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.*;
import org.springframework.stereotype.Service;

@Service
public class TokenService {
    private final JwtEncoder encoder;
    private final JwtDecoder decoder;

    public TokenService(@Value("${app.jwt.secret}") String secret) {
        if (secret.getBytes().length < 32) throw new IllegalStateException("JWT_SECRET necesita 32 caracteres o más");
        var key = new SecretKeySpec(secret.getBytes(), "HmacSHA256");
        encoder = new NimbusJwtEncoder(new ImmutableSecret<>(key));
        decoder = NimbusJwtDecoder.withSecretKey(key).macAlgorithm(MacAlgorithm.HS256).build();
    }

    private String sign(JwtClaimsSet.Builder claims, Duration ttl) {
        var now = Instant.now();
        return encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(),
                claims.issuedAt(now).expiresAt(now.plus(ttl)).build())).getTokenValue();
    }

    public String access(Long id, String... roles) {
        return sign(JwtClaimsSet.builder().subject(id.toString()).claim("use", "access")
                .claim("roles", List.of(roles)), Duration.ofHours(8));
    }

    // "fp" liga el enlace a la contraseña actual: al cambiarla, deja de servir
    public String reset(String email, String type, String hash) {
        return sign(JwtClaimsSet.builder().subject(email).claim("use", "reset-" + type)
                .claim("fp", hash.substring(hash.length() - 16)), Duration.ofMinutes(15));
    }

    public boolean validReset(Jwt jwt, String type, String hash) {
        return ("reset-" + type).equals(jwt.getClaimAsString("use"))
                && hash.endsWith(jwt.getClaimAsString("fp"));
    }

    public JwtDecoder decoder() { return decoder; }
}
