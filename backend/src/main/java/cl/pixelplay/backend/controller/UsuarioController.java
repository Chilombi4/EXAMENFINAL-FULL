package cl.pixelplay.backend.controller;

import cl.pixelplay.backend.dto.Dtos.*;
import cl.pixelplay.backend.service.UsuarioService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/usuarios")
@RequiredArgsConstructor
public class UsuarioController {

    private final UsuarioService service;

    @GetMapping("/me")
    public UsuarioDTO perfil(Authentication auth) { return service.perfil(auth.getName()); }

    @PutMapping("/me")
    public UsuarioDTO actualizar(Authentication auth, @Valid @RequestBody PerfilUpdateRequest req) {
        return service.actualizar(auth.getName(), req);
    }
}