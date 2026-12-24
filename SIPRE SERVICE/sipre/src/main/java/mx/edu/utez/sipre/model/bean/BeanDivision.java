package mx.edu.utez.sipre.model.bean;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;

import java.util.List;

@Builder
@AllArgsConstructor
@NoArgsConstructor
@Getter
@Setter
@Entity
@Table(name = "division")
public class BeanDivision {
    @Id
    @GeneratedValue(strategy = jakarta.persistence.GenerationType.IDENTITY)
    private Long id;
    @Column(name = "name", length = 100, nullable = false, unique = true)
    @jakarta.validation.constraints.Size(min = 2, max = 100, message = "debe tener entre 2 y 100 caracteres")
    private String name;
    @Column(name = "status")
    private Boolean status;
    @Column(name = "siglas", length = 100, nullable = false, unique = true)
    @jakarta.validation.constraints.Size(min = 2, max = 10, message = "debe tener entre 2 y 10 caracteres")
    private String siglas;
    @Column(name = "saldo", length = 9, nullable = false)
    @jakarta.validation.constraints.PositiveOrZero(message = "no puede ser negativo") @jakarta.validation.constraints.Max(999999999)
    private Double saldo;
    @Column(name = "saldototal", length = 9)
    @jakarta.validation.constraints.PositiveOrZero(message = "no puede ser negativo") @jakarta.validation.constraints.Max(999999999)
    private Double saldototal;
    @OneToMany(mappedBy = "division")
    @JsonIgnore
    private List<BeanWorker> workers;

    @OneToMany(mappedBy = "beanDivision")
    @JsonIgnore
    private List<BeanBuys> buys;
}
