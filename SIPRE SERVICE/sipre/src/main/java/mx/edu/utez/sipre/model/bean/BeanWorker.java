package mx.edu.utez.sipre.model.bean;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Getter
@Setter
@Entity
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "worker")
public class BeanWorker {
    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;
    @Column(name = "name", length = 100, nullable = false)
    private String name;
    @Column(name = "lastname", length = 100, nullable = false)
    private String lastname;
    @Column(name = "email", length = 100, nullable = false, unique = true)
    private String email;
    @com.fasterxml.jackson.annotation.JsonProperty(access = com.fasterxml.jackson.annotation.JsonProperty.Access.WRITE_ONLY)
    @Column(name = "password", length = 100, nullable = false)
    private String password;
    @Column(name = "status", length = 1, nullable = false)
    private Boolean status;
    @Column(name = "userWorker", length = 100, nullable = false, unique = true)
    private String userWorker;
    @Column(name = "saldo", length = 9, nullable = false)
    private double saldo;
    @Column(name = "saldototal", length = 9, nullable = false)
    private double saldototal;
    @Column(name = "telefono", length = 10, nullable = false)
    private String telefono;
    @Column(name = "direccion", length = 150, nullable = false)
    private String direccion;
    @Column(name = "nuCuenta", length = 150, nullable = false)
    private String nuCuenta;

    @ManyToOne
    @JoinColumn(name = "idDivision", nullable = false)

    private BeanDivision division;

    @OneToMany(mappedBy = "beanWorker")
    @JsonIgnore
    private List<BeanBuys> buys;

    public void setPassword(String password) {
        if (password != null && !password.isBlank()) this.password = password;
    }

    @jakarta.persistence.PrePersist
    @jakarta.persistence.PreUpdate
    private void hashPassword() {
        password = mx.edu.utez.sipre.security.Passwords.hashIfNeeded(password);
    }
}
