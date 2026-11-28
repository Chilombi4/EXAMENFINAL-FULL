package cl.pixelplay.backend.repository;

import cl.pixelplay.backend.model.Producto;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ProductoRepository extends JpaRepository<Producto, Long> { }