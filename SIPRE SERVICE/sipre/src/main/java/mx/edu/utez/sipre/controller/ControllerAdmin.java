package mx.edu.utez.sipre.controller;

import lombok.RequiredArgsConstructor;
import mx.edu.utez.sipre.model.bean.BeanAdmin;
import mx.edu.utez.sipre.service.ServiceAdmin;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/admin")
@CrossOrigin(origins = {"*"})
@RequiredArgsConstructor
public class ControllerAdmin {

    @org.springframework.beans.factory.annotation.Autowired
    private mx.edu.utez.sipre.security.TokenService tokens;

    @org.springframework.beans.factory.annotation.Autowired
    private mx.edu.utez.sipre.model.repositories.RepoAdmin repoAdmin;
    private final ServiceAdmin serviceAdmin;

    @GetMapping("/")
    public ResponseEntity<?> getAll(){
        return ResponseEntity.ok(serviceAdmin.getAllAdmins());
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getById(@PathVariable("id") Long id){
        return ResponseEntity.ok(serviceAdmin.getAdminById(id));
    }

    @PostMapping("/")
    public ResponseEntity<?> save(@jakarta.validation.Valid @RequestBody BeanAdmin admin){
        return ResponseEntity.ok(serviceAdmin.save(admin));
    }


    @CrossOrigin(origins = {"*"})
    @PutMapping("/{id}")
    public ResponseEntity<?> update(@jakarta.validation.Valid @RequestBody BeanAdmin admin){
        return ResponseEntity.ok(serviceAdmin.update(admin));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable("id")Long id){
        return serviceAdmin.deleteAdmin(id);
    }



    // ENDPOINT PARA EL LOGIN (NOIZEY)
    @PostMapping("/login")
    public ResponseEntity<Map<String, String>> login(@RequestBody BeanAdmin admin) {
        return serviceAdmin.authenticate(admin);
    }

    //Cambios adan
    @PutMapping("/{id}/update-username")
    public ResponseEntity<?> updateUsername(@PathVariable("id") Long id, @RequestParam String newUsername) {
        return serviceAdmin.updateUsername(id, newUsername);
    }

    @PutMapping("/{id}/update-password")
    public ResponseEntity<?> updatePassword(@PathVariable("id") Long id, @RequestParam String currentPassword,
                                            @RequestParam String newPassword) {
        var admin = repoAdmin.findById(id).orElse(null);
        if (admin == null || newPassword.length() < 8
                || !mx.edu.utez.sipre.security.Passwords.matches(currentPassword, admin.getPassword())) {
            return ResponseEntity.badRequest().body("La contraseña actual no es correcta o la nueva es muy corta");
        }
        return serviceAdmin.updatePassword(id, newPassword);
    }

    @CrossOrigin(origins = {"*"})
    @PutMapping("/update-password")
    public ResponseEntity<?> updateByEmail(@org.springframework.web.bind.annotation.RequestBody java.util.Map<String, String> body) {
        try {
            var jwt = tokens.decoder().decode(body.get("token"));
            var user = repoAdmin.findByEmail(jwt.getSubject()).orElseThrow();
            var password = body.get("newPassword");
            if (password != null && password.length() >= 8 && tokens.validReset(jwt, "admin", user.getPassword())) {
                return serviceAdmin.updateByEmail(user.getEmail(), password);
            }
        } catch (RuntimeException e) {
            // token inválido, vencido o sin cuenta: misma respuesta
        }
        return ResponseEntity.badRequest().body("El enlace no es válido o ya venció");
    }

}

