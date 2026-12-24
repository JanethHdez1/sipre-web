package mx.edu.utez.sipre.controller;

import java.lang.reflect.Type;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import lombok.RequiredArgsConstructor;
import mx.edu.utez.sipre.model.bean.*;
import mx.edu.utez.sipre.model.dto.DtoWorker;
import mx.edu.utez.sipre.model.repositories.*;
import org.springframework.core.MethodParameter;
import org.springframework.http.*;
import org.springframework.http.converter.HttpMessageConverter;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.servlet.mvc.method.annotation.RequestBodyAdviceAdapter;
import org.springframework.web.server.ResponseStatusException;

@RestControllerAdvice
@RequiredArgsConstructor
public class UniqueAdvice extends RequestBodyAdviceAdapter {
    private final RepoAdmin admins;
    private final RepoWorker workers;

    @Override
    public boolean supports(MethodParameter p, Type t, Class<? extends HttpMessageConverter<?>> c) {
        return !p.getMethod().getName().equals("login");
    }

    @Override
    public Object afterBodyRead(Object body, HttpInputMessage in, MethodParameter p, Type t,
                                Class<? extends HttpMessageConverter<?>> c) {
        if (body instanceof DtoWorker w) {
            noSpaces(w.getPassword());
            var all = workers.findAll();
            var own = all.stream().filter(x -> Objects.equals(x.getId(), w.getId())).findFirst().orElse(null);
            unique(all, own, BeanWorker::getUserWorker, w.getUserWorker(), "El usuario ya existe");
            unique(all, own, BeanWorker::getEmail, w.getEmail(), "El correo ya está registrado");
            unique(all, own, BeanWorker::getTelefono, w.getTelefono(), "El teléfono ya está registrado");
        } else if (body instanceof BeanAdmin a) {
            noSpaces(a.getPassword());
            var all = admins.findAll();
            var own = all.stream().filter(x -> Objects.equals(x.getId(), a.getId())).findFirst().orElse(null);
            unique(all, own, BeanAdmin::getUserAdmin, a.getUserAdmin(), "El usuario ya existe");
            unique(all, own, BeanAdmin::getEmail, a.getEmail(), "El correo ya está registrado");
        } else if (body instanceof Map<?, ?> map && map.get("newPassword") instanceof String password) {
            noSpaces(password);
        }
        return body;
    }

    static void noSpaces(String password) {
        if (password != null && password.matches("(?s).*\\s.*")) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "La contraseña no debe tener espacios");
        }
    }

    private <T> void unique(java.util.List<T> all, T own, Function<T, String> get, String value, String message) {
        if (value == null || (own != null && value.equalsIgnoreCase(get.apply(own)))) return;
        if (all.stream().anyMatch(x -> x != own && value.equalsIgnoreCase(get.apply(x)))) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, message);
        }
    }

    @ExceptionHandler(ResponseStatusException.class)
    public ResponseEntity<String> handle(ResponseStatusException e) {
        return ResponseEntity.status(e.getStatusCode()).body(e.getReason());
    }
}
