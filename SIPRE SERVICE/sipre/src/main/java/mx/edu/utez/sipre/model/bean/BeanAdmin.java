package mx.edu.utez.sipre.model.bean;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
@Entity
@Table(name = "admin")
public class BeanAdmin {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    @Column(name = "name", length = 100, nullable = false)
    @jakarta.validation.constraints.Size(min = 2, max = 100, message = "debe tener entre 2 y 100 caracteres")
    private String name;
    @Column(name = "apellido", length = 100, nullable = false)
    @jakarta.validation.constraints.Size(min = 2, max = 100, message = "debe tener entre 2 y 100 caracteres")
    private String apellido;
    @Column(name = "email", length = 100, nullable = false, unique = true)
    @jakarta.validation.constraints.Email(message = "no es un correo válido") @jakarta.validation.constraints.Size(min = 5, max = 100, message = "debe tener entre 5 y 100 caracteres")
    private String email;
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.WRITE_ONLY)
    @Column(name = "password", length = 100, nullable = false)
    @jakarta.validation.constraints.Size(min = 8, max = 72, message = "debe tener entre 8 y 72 caracteres")
    private String password;
    @Column(name = "userAdmin", length = 100, nullable = false, unique = true)
    @jakarta.validation.constraints.Size(min = 5, max = 25, message = "debe tener entre 5 y 25 caracteres")
    private String userAdmin;
    @Column(name = "status")
    private Boolean status;
    @Column(name = "role", length = 3, nullable = false)
    private int role;

    public void setPassword(String password) {
        if (password != null && !password.isBlank()) this.password = password;
    }

    @jakarta.persistence.PrePersist
    @jakarta.persistence.PreUpdate
    private void hashPassword() {
        password = mx.edu.utez.sipre.security.Passwords.hashIfNeeded(password);
    }
}
