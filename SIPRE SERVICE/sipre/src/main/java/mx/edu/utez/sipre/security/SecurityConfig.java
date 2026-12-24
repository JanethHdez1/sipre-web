package mx.edu.utez.sipre.security;

import java.util.List;
import org.springframework.context.annotation.*;
import org.springframework.http.HttpMethod;
import org.springframework.security.authorization.AuthorizationDecision;
import org.springframework.security.authorization.AuthorizationManager;
import org.springframework.security.config.Customizer;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.server.resource.authentication.JwtAuthenticationConverter;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.access.intercept.RequestAuthorizationContext;

@Configuration
public class SecurityConfig {

    // Solo el dueño del id (y con el rol indicado) puede pasar
    private AuthorizationManager<RequestAuthorizationContext> owner(String role) {
        return (auth, ctx) -> new AuthorizationDecision(
                auth.get().getAuthorities().stream().anyMatch(a -> a.getAuthority().equals(role))
                && auth.get().getName().equals(ctx.getVariables().get("id")));
    }

    @Bean
    SecurityFilterChain chain(HttpSecurity http, TokenService tokens) throws Exception {
        var converter = new JwtAuthenticationConverter();
        converter.setJwtGrantedAuthoritiesConverter(jwt -> "access".equals(jwt.getClaimAsString("use"))
                ? jwt.getClaimAsStringList("roles").stream()
                    .map(r -> (org.springframework.security.core.GrantedAuthority) new SimpleGrantedAuthority(r)).toList()
                : List.of());

        return http.csrf(c -> c.disable()).cors(Customizer.withDefaults())
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(a -> a
                .requestMatchers("/error", "/reset-password/**", "/reset-password-worker/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/admin/login", "/worker/login").permitAll()
                .requestMatchers(HttpMethod.PUT, "/admin/update-password", "/worker/update-password").permitAll()
                .requestMatchers("/admin/{id}/update-username", "/admin/{id}/update-password").access(owner("ADMIN"))
                .requestMatchers(HttpMethod.GET, "/admin/**").hasAuthority("ADMIN")
                .requestMatchers("/admin/**").hasAuthority("SUPERADMIN")
                .requestMatchers("/worker/{id}/details", "/worker/{id}/username", "/worker/{id}/password").access(owner("WORKER"))
                .requestMatchers("/buys/all/{id}", "/transfer/all/{id}").access(owner("WORKER"))
                .requestMatchers(HttpMethod.POST, "/buys/register", "/transfer/register").hasAnyAuthority("ADMIN", "WORKER")
                .anyRequest().hasAuthority("ADMIN"))
            .oauth2ResourceServer(o -> o.jwt(j -> j.decoder(tokens.decoder()).jwtAuthenticationConverter(converter)))
            .build();
    }
}
