package com.puntodeventa.service;

import com.puntodeventa.dto.DetalleVentaRequest;
import com.puntodeventa.dto.VentaRequest;
import com.puntodeventa.entity.DetalleVenta;
import com.puntodeventa.entity.Producto;
import com.puntodeventa.entity.Venta;
import com.puntodeventa.repository.ProductoRepository;
import com.puntodeventa.repository.VentaRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class VentaService {

    private final VentaRepository ventaRepository;
    private final ProductoRepository productoRepository;

    @Transactional
    public Venta crearVenta(VentaRequest request) {
        if (request.getDetalles() == null || request.getDetalles().isEmpty()) {
            throw new RuntimeException("La venta debe tener al menos un producto");
        }

        Venta venta = new Venta();
        venta.setFecha(LocalDateTime.now());

        List<DetalleVenta> detalles = new ArrayList<>();
        BigDecimal total = BigDecimal.ZERO;

        for (DetalleVentaRequest dr : request.getDetalles()) {
            Producto producto = productoRepository.findById(dr.getProductoId())
                    .orElseThrow(() -> new RuntimeException("Producto no encontrado: " + dr.getProductoId()));

            if (producto.getStock() < dr.getCantidad()) {
                throw new RuntimeException(
                    "Stock insuficiente para: " + producto.getNombre() +
                    ". Disponible: " + producto.getStock() +
                    ", solicitado: " + dr.getCantidad()
                );
            }

            BigDecimal subtotal = producto.getPrecioVenta()
                    .multiply(BigDecimal.valueOf(dr.getCantidad()));

            DetalleVenta detalle = new DetalleVenta();
            detalle.setVenta(venta);
            detalle.setProducto(producto);
            detalle.setCantidad(dr.getCantidad());
            detalle.setPrecioUnitario(producto.getPrecioVenta());
            detalle.setSubtotal(subtotal);

            total = total.add(subtotal);
            detalles.add(detalle);

            producto.setStock(producto.getStock() - dr.getCantidad());
            productoRepository.save(producto);
        }

        venta.setTotal(total);
        venta.setDetalles(detalles);
        return ventaRepository.save(venta);
    }

    public List<Venta> findAll() {
        return ventaRepository.findAllByOrderByFechaDesc();
    }

    public List<Venta> findByRango(LocalDateTime inicio, LocalDateTime fin) {
        return ventaRepository.findByFechaBetweenOrderByFechaDesc(inicio, fin);
    }

    public Venta findById(Long id) {
        return ventaRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Venta no encontrada con id: " + id));
    }
}
