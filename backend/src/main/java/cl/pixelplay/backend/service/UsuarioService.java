package cl.pixelplay.backend.service;

import cl.pixelplay.backend.dto.Dtos.*;
import cl.pixelplay.backend.model.Usuario;
import cl.pixelplay.backend.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class UsuarioService {

    private final UsuarioRepository repo;

    public UsuarioDTO perfil(String email) {
        return toDTO(repo.findByEmail(email).orElseThrow());
    }

    public UsuarioDTO actualizar(String email, PerfilUpdateRequest req) {
        Usuario u = repo.findByEmail(email).orElseThrow();
        u.setNombre(req.nombre());
        u.setTelefono(req.telefono());
        u.setDireccion(req.direccion());
        return toDTO(repo.save(u));
    }

    private UsuarioDTO toDTO(Usuario u) {
        return new UsuarioDTO(u.getId(), u.getNombre(), u.getEmail(), u.getTelefono(), u.getDireccion(), u.getRol().name());
    }
}