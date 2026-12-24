package mx.edu.utez.sipre.security;

import lombok.RequiredArgsConstructor;
import mx.edu.utez.sipre.model.repositories.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class PasswordMigration implements CommandLineRunner {
    private final RepoAdmin admins;
    private final RepoWorker workers;

    @Override
    public void run(String... args) {
        admins.findAll().forEach(a -> {
            var hash = Passwords.hashIfNeeded(a.getPassword());
            if (!hash.equals(a.getPassword())) { a.setPassword(hash); admins.save(a); }
        });
        workers.findAll().forEach(w -> {
            var hash = Passwords.hashIfNeeded(w.getPassword());
            if (!hash.equals(w.getPassword())) { w.setPassword(hash); workers.save(w); }
        });
    }
}
