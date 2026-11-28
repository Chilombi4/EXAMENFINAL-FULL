package cl.pixelplay.backend.controller;

import cl.pixelplay.backend.dto.Dtos.*;
import cl.pixelplay.backend.service.PedidoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/pedidos")
@RequiredArgsConstructor
public class PedidoController {

    private final PedidoService service;

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public PedidoDTO crear(Authentication auth, @Valid @RequestBody PedidoRequest req) {
        return service.crear(auth.getName(), req);
    }

    @GetMapping("/mios")
    public List<PedidoDTO> mios(Authentication auth) { return service.mios(auth.getName()); }
}