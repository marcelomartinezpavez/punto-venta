package com.puntodeventa.dto;

import lombok.Data;
import java.util.List;

@Data
public class VentaRequest {
    private List<DetalleVentaRequest> detalles;
}
