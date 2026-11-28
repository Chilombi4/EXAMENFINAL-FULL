package cl.pixelplay.backend.service;

import cl.pixelplay.backend.dto.Dtos.*;
import cl.pixelplay.backend.model.*;
import cl.pixelplay.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
public class PedidoService {

    private final PedidoRepository pedidos;
    private final ProductoRepository productos;
    private final UsuarioRepository usuarios;

    @Transactional
    public PedidoDTO crear(String email, PedidoRequest req) {
        Usuario u = usuarios.findByEmail(email).orElseThrow();
        Pedido pedido = Pedido.builder().usuario(u).fecha(LocalDateTime.now()).items(new ArrayList<>()).build();
        double total = 0;
        for (ItemRequest it : req.items()) {
            Producto p = productos.findById(it.productoId()).orElseThrow(() ->
                    new ResponseStatusException(HttpStatus.NOT_FOUND, "Producto " + it.productoId() + " no existe"));
            if (p.getStock() < it.cantidad()) {
                throw new ResponseStatusException(HttpStatus.CONFLICT, "Stock insuficiente para " + p.getTitle());
            }
            p.setStock(p.getStock() - it.cantidad());
            pedido.getItems().add(PedidoItem.builder()
                    .pedido(pedido).producto(p).cantidad(it.cantidad()).precioUnitario(p.getPrice()).build());
            total += p.getPrice() * it.cantidad();
        }
        pedido.setTotal(total);
        return toDTO(pedidos.save(pedido));
    }

    @Transactional(readOnly = true)
    public List<PedidoDTO> mios(String email) {
        Usuario u = usuarios.findByEmail(email).orElseThrow();
        return pedidos.findByUsuarioOrderByFechaDesc(u).stream().map(this::toDTO).toList();
    }

    private PedidoDTO toDTO(Pedido p) {
        List<ItemDTO> items = p.getItems().stream()
                .map(i -> new ItemDTO(i.getProducto().getId(), i.getProducto().getTitle(), i.getCantidad(), i.getPrecioUnitario()))
                .toList();
        return new PedidoDTO(p.getId(), p.getFecha(), p.getTotal(), items);
    }
}