package cl.pixelplay.backend.service;

import cl.pixelplay.backend.dto.Dtos.*;
import cl.pixelplay.backend.model.Rol;
import cl.pixelplay.backend.model.Usuario;
import cl.pixelplay.backend.repository.UsuarioRepository;
import cl.pixelplay.backend.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthResponse login(LoginRequest req) {
        Usuario u = usuarios.findByEmail(req.email())
                .filter(x -> encoder.matches(req.password(), x.getPassword()))
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Credenciales inválidas"));
        return respuesta(u);
    }

    public AuthResponse register(RegisterRequest req) {
        if (usuarios.existsByEmail(req.email())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Ya existe una cuenta con ese email");
        }
        Usuario u = usuarios.save(Usuario.builder()
                .nombre(req.nombre())
                .email(req.email())
                .password(encoder.encode(req.password()))
                .rol(Rol.CLIENTE)
                .build());
        return respuesta(u);
    }

    private AuthResponse respuesta(Usuario u) {
        return new AuthResponse(jwt.generar(u), u.getId(), u.getNombre(), u.getEmail(), u.getRol().name());
    }
}