package mx.edu.utez.sipre.controller;

import lombok.RequiredArgsConstructor;
import mx.edu.utez.sipre.model.dto.PasswordResetRequestDto;
import mx.edu.utez.sipre.service.ServiceEmail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/reset-password-worker")
@CrossOrigin(origins = {"*"})
@RequiredArgsConstructor
public class PasswordRecoveryWorkerController {

    @org.springframework.beans.factory.annotation.Value("${app.frontend-url:http://localhost:5173}")
    private String frontendUrl;
    private final ServiceEmail emailService;
    private final mx.edu.utez.sipre.model.repositories.RepoWorker users;
    private final mx.edu.utez.sipre.security.TokenService tokens;

    @PostMapping("/enviar-correo-worker")
    public ResponseEntity<?> sendRecoveryEmail(@RequestBody PasswordResetRequestDto requestDto) {
        String to = requestDto.getEmail();
        users.findByEmail(to).ifPresent(user -> emailService.sendResetPasswordEmail(to,
                frontendUrl + "/cambiar-contra-trabajador?token=" + tokens.reset(to, "worker", user.getPassword())));

        return ResponseEntity.ok("Correo de recuperación enviado.");
    }
}
