package mx.edu.utez.sipre.security;

import mx.edu.utez.sipre.model.bean.*;
import mx.edu.utez.sipre.model.repositories.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;

@Component
public class DataSeeder implements CommandLineRunner {
    private final RepoAdmin admins;
    private final RepoWorker workers;
    private final RepoDivision divisions;

    @Value("${app.seed.admin-password:}")
    private String adminPassword;
    @Value("${app.seed.worker-password:}")
    private String workerPassword;

    public DataSeeder(RepoAdmin admins, RepoWorker workers, RepoDivision divisions) {
        this.admins = admins;
        this.workers = workers;
        this.divisions = divisions;
    }

    @Override
    public void run(String... args) {
        if (!adminPassword.isBlank()
                && admins.findByUserAdmin("admin").isEmpty()
                && admins.findByEmail("admin@sipre.local").isEmpty()) {
            BeanAdmin admin = new BeanAdmin();
            admin.setName("Admin");
            admin.setApellido("SIPRE");
            admin.setEmail("admin@sipre.local");
            admin.setUserAdmin("admin");
            admin.setPassword(adminPassword);
            admin.setStatus(true);
            admin.setRole(2);
            admins.save(admin);
        }

        if (!workerPassword.isBlank()
                && workers.findByUserWorker("trabajador").isEmpty()
                && workers.findByEmail("trabajador@sipre.local").isEmpty()) {
            BeanDivision division = divisions.findAll().stream().findFirst()
                    .orElseGet(() -> divisions.save(BeanDivision.builder()
                            .name("General").siglas("GEN").status(true)
                            .saldo(0.0).saldototal(0.0).build()));

            workers.save(BeanWorker.builder()
                    .name("Trabajador").lastname("Prueba")
                    .email("trabajador@sipre.local")
                    .userWorker("trabajador")
                    .password(workerPassword)
                    .status(true).saldo(0).saldototal(0)
                    .telefono("7770000000").direccion("Sin dirección")
                    .nuCuenta("0000000001")
                    .division(division)
                    .build());
        }
    }
}