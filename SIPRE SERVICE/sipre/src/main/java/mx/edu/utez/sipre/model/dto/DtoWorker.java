package mx.edu.utez.sipre.model.dto;

import lombok.*;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoWorker {
    private long id;
    @jakarta.validation.constraints.Size(min = 2, max = 100, message = "debe tener entre 2 y 100 caracteres")
    private String name;
    @jakarta.validation.constraints.Size(min = 2, max = 100, message = "debe tener entre 2 y 100 caracteres")
    private String lastname;
    @jakarta.validation.constraints.Email(message = "no es un correo válido") @jakarta.validation.constraints.Size(min = 5, max = 100, message = "debe tener entre 5 y 100 caracteres")
    private String email;
    @jakarta.validation.constraints.Size(min = 8, max = 72, message = "debe tener entre 8 y 72 caracteres")
    private String password;
    private Boolean status;
    @jakarta.validation.constraints.Size(min = 5, max = 25, message = "debe tener entre 5 y 25 caracteres")
    private String userWorker;
    @jakarta.validation.constraints.PositiveOrZero(message = "no puede ser negativo") @jakarta.validation.constraints.Max(999999999)
    private double saldo;
    @jakarta.validation.constraints.PositiveOrZero(message = "no puede ser negativo") @jakarta.validation.constraints.Max(999999999)
    private double saldototal;
    @jakarta.validation.constraints.Pattern(regexp = "\\d{10}", message = "debe tener 10 dígitos")
    private String telefono;
    @jakarta.validation.constraints.Size(min = 5, max = 150, message = "debe tener entre 5 y 150 caracteres")
    private String direccion;
    @jakarta.validation.constraints.Size(min = 5, max = 30, message = "debe tener entre 5 y 30 caracteres")
    private String nuCuenta;
    private long idDivision;
}
