package com.puntodeventa.dto;

import lombok.Data;

@Data
public class DetalleVentaRequest {
    private Long productoId;
    private Integer cantidad;
}
