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

    @PostMapping("/enviar-correo-worker")
    public ResponseEntity<?> sendRecoveryEmail(@RequestBody PasswordResetRequestDto requestDto) {
        String to = requestDto.getEmail();
        String resetLink = frontendUrl + "/cambiar-contra-trabajador?email=" + to;

        emailService.sendResetPasswordEmail(to, resetLink);

        return ResponseEntity.ok("Correo de recuperación enviado.");
    }
}
