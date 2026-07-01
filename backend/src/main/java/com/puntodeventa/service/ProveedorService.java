package com.puntodeventa.service;

import com.puntodeventa.entity.Proveedor;
import com.puntodeventa.repository.ProveedorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProveedorService {

    private final ProveedorRepository proveedorRepository;

    public List<Proveedor> findAll() {
        return proveedorRepository.findByActivoTrueOrderByNombreAsc();
    }

    public Proveedor findById(Long id) {
        return proveedorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Proveedor no encontrado con id: " + id));
    }

    public Proveedor save(Proveedor proveedor) {
        return proveedorRepository.save(proveedor);
    }

    public Proveedor update(Long id, Proveedor datos) {
        Proveedor existing = findById(id);
        existing.setNombre(datos.getNombre());
        existing.setRut(datos.getRut());
        existing.setTelefono(datos.getTelefono());
        existing.setEmail(datos.getEmail());
        existing.setDireccion(datos.getDireccion());
        return proveedorRepository.save(existing);
    }

    public void delete(Long id) {
        Proveedor proveedor = findById(id);
        proveedor.setActivo(false);
        proveedorRepository.save(proveedor);
    }
}
