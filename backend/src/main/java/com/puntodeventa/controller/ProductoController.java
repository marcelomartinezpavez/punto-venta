package com.puntodeventa.controller;

import com.puntodeventa.entity.Producto;
import com.puntodeventa.repository.ProveedorRepository;
import com.puntodeventa.service.ProductoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/productos")
@RequiredArgsConstructor
public class ProductoController {

    private final ProductoService productoService;
    private final ProveedorRepository proveedorRepository;

    @GetMapping
    public List<Producto> getAll() {
        return productoService.findAll();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Producto> getById(@PathVariable Long id) {
        return ResponseEntity.ok(productoService.findById(id));
    }

    @GetMapping("/codigo/{codigo}")
    public ResponseEntity<Producto> getByCodigo(@PathVariable String codigo) {
        return productoService.findByCodigo(codigo)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/search")
    public List<Producto> search(@RequestParam String nombre) {
        return productoService.searchByNombre(nombre);
    }

    @GetMapping("/stock-bajo")
    public List<Producto> stockBajo(@RequestParam(defaultValue = "5") Integer minimo) {
        return productoService.findStockBajo(minimo);
    }

    @PostMapping
    public ResponseEntity<Producto> create(
            @RequestParam String nombre,
            @RequestParam(required = false) String descripcion,
            @RequestParam Integer stock,
            @RequestParam(required = false) String precioCompra,
            @RequestParam String precioVenta,
            @RequestParam(required = false) String codigo,
            @RequestParam(required = false) Long proveedorId,
            @RequestParam(required = false) MultipartFile imagen) throws IOException {

        Producto producto = buildProducto(null, nombre, descripcion, stock,
                precioCompra, precioVenta, codigo, proveedorId, imagen);
        return ResponseEntity.ok(productoService.save(producto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<Producto> update(
            @PathVariable Long id,
            @RequestParam String nombre,
            @RequestParam(required = false) String descripcion,
            @RequestParam Integer stock,
            @RequestParam(required = false) String precioCompra,
            @RequestParam String precioVenta,
            @RequestParam(required = false) String codigo,
            @RequestParam(required = false) Long proveedorId,
            @RequestParam(required = false) MultipartFile imagen) throws IOException {

        Producto producto = buildProducto(null, nombre, descripcion, stock,
                precioCompra, precioVenta, codigo, proveedorId, imagen);
        return ResponseEntity.ok(productoService.update(id, producto));
    }

    @PatchMapping("/{id}/stock")
    public ResponseEntity<Void> ajustarStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        productoService.ajustarStock(id, body.get("stock"));
        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        productoService.delete(id);
        return ResponseEntity.noContent().build();
    }

    private Producto buildProducto(Long id, String nombre, String descripcion, Integer stock,
            String precioCompra, String precioVenta, String codigo,
            Long proveedorId, MultipartFile imagen) throws IOException {

        Producto producto = new Producto();
        producto.setNombre(nombre);
        producto.setDescripcion(descripcion);
        producto.setStock(stock);
        if (precioCompra != null && !precioCompra.isBlank()) {
            producto.setPrecioCompra(new BigDecimal(precioCompra));
        }
        producto.setPrecioVenta(new BigDecimal(precioVenta));
        producto.setCodigo(codigo);

        if (proveedorId != null) {
            proveedorRepository.findById(proveedorId).ifPresent(producto::setProveedor);
        }

        if (imagen != null && !imagen.isEmpty()) {
            String imagenUrl = productoService.saveImage(imagen);
            producto.setImagen(imagenUrl);
        }

        return producto;
    }
}
