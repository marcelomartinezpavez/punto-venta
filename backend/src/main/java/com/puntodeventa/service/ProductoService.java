package com.puntodeventa.service;

import com.puntodeventa.entity.Producto;
import com.puntodeventa.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository productoRepository;

    @Value("${file.upload-dir}")
    private String uploadDir;

    public List<Producto> findAll() {
        return productoRepository.findByActivoTrueOrderByNombreAsc();
    }

    public Producto findById(Long id) {
        return productoRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Producto no encontrado con id: " + id));
    }

    public Optional<Producto> findByCodigo(String codigo) {
        return productoRepository.findByCodigoAndActivoTrue(codigo);
    }

    public List<Producto> searchByNombre(String nombre) {
        return productoRepository.findByNombreContainingIgnoreCaseAndActivoTrue(nombre);
    }

    public List<Producto> findStockBajo(Integer minimo) {
        return productoRepository.findByStockLessThanEqualAndActivoTrue(minimo);
    }

    public String saveImage(MultipartFile file) throws IOException {
        Path uploadPath = Paths.get(uploadDir);
        if (!Files.exists(uploadPath)) {
            Files.createDirectories(uploadPath);
        }
        String ext = "";
        String original = file.getOriginalFilename();
        if (original != null && original.contains(".")) {
            ext = original.substring(original.lastIndexOf("."));
        }
        String fileName = UUID.randomUUID() + ext;
        Path filePath = uploadPath.resolve(fileName);
        Files.copy(file.getInputStream(), filePath);
        return "/uploads/" + fileName;
    }

    public Producto save(Producto producto) {
        return productoRepository.save(producto);
    }

    public Producto update(Long id, Producto datos) {
        Producto existing = findById(id);
        existing.setNombre(datos.getNombre());
        existing.setDescripcion(datos.getDescripcion());
        existing.setStock(datos.getStock());
        existing.setPrecioCompra(datos.getPrecioCompra());
        existing.setPrecioVenta(datos.getPrecioVenta());
        existing.setCodigo(datos.getCodigo());
        existing.setProveedor(datos.getProveedor());
        if (datos.getImagen() != null && !datos.getImagen().isBlank()) {
            existing.setImagen(datos.getImagen());
        }
        return productoRepository.save(existing);
    }

    public void ajustarStock(Long id, Integer nuevoStock) {
        Producto producto = findById(id);
        producto.setStock(nuevoStock);
        productoRepository.save(producto);
    }

    public void delete(Long id) {
        Producto producto = findById(id);
        producto.setActivo(false);
        productoRepository.save(producto);
    }
}
