package cl.pixelplay.backend.service;

import cl.pixelplay.backend.dto.Dtos.ProductoDTO;
import cl.pixelplay.backend.model.Producto;
import cl.pixelplay.backend.repository.ProductoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ProductoService {

    private final ProductoRepository repo;

    @Transactional(readOnly = true)
    public List<ProductoDTO> listar() {
        return repo.findAll().stream().map(this::toDTO).toList();
    }

    @Transactional(readOnly = true)
    public ProductoDTO obtener(Long id) {
        return toDTO(buscar(id));
    }

    @Transactional
    public ProductoDTO crear(ProductoDTO dto) {
        return toDTO(repo.save(aplicar(new Producto(), dto)));
    }

    @Transactional
    public ProductoDTO actualizar(Long id, ProductoDTO dto) {
        return toDTO(repo.save(aplicar(buscar(id), dto)));
    }

    @Transactional
    public void eliminar(Long id) {
        repo.delete(buscar(id));
    }

    private Producto buscar(Long id) {
        return repo.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto no encontrado"));
    }

    private Producto aplicar(Producto p, ProductoDTO d) {
        p.setTitle(d.title());
        p.setDescription(d.description());
        p.setPrice(d.price());
        p.setStock(d.stock());
        p.setCategory(d.category());
        p.setFeatured(Boolean.TRUE.equals(d.featured()));
        p.setImage(d.image());
        p.setVideo(d.video());
        p.getImages().clear();
        if (d.images() != null) p.getImages().addAll(d.images());
        return p;
    }

    private ProductoDTO toDTO(Producto p) {
        return new ProductoDTO(p.getId(), p.getTitle(), p.getDescription(), p.getPrice(), p.getStock(),
                p.getCategory(), p.isFeatured(), p.getImage(), new ArrayList<>(p.getImages()), p.getVideo());
    }
}