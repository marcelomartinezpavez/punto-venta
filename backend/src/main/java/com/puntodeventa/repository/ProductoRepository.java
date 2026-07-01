package com.puntodeventa.repository;

import com.puntodeventa.entity.Producto;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.Optional;

public interface ProductoRepository extends JpaRepository<Producto, Long> {
    List<Producto> findByActivoTrueOrderByNombreAsc();
    Optional<Producto> findByCodigoAndActivoTrue(String codigo);
    List<Producto> findByNombreContainingIgnoreCaseAndActivoTrue(String nombre);
    List<Producto> findByStockLessThanEqualAndActivoTrue(Integer stockMinimo);
}
