package mx.edu.utez.sipre.model.dto;

import lombok.*;

import java.time.LocalDate;

@Getter
@Setter
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class DtoTransfer {
    private Long id;
    @jakarta.validation.constraints.Size(min = 0, max = 255, message = "debe tener entre 0 y 255 caracteres")
    private String descripcion;
    private LocalDate fecha;
    // private Long nuTransferencia;
    private String status;
    @jakarta.validation.constraints.Positive(message = "debe ser mayor a cero") @jakarta.validation.constraints.Max(999999999)
    private double monto;
    private Long idWorker;
    private Long idDivision;
}
