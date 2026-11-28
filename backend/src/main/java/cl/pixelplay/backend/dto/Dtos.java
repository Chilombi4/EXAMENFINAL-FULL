package cl.pixelplay.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import java.time.LocalDateTime;
import java.util.List;

public class Dtos {

    public record LoginRequest(
            @NotBlank(message = "El email es obligatorio") @Email(message = "Email inválido") String email,
            @NotBlank(message = "La contraseña es obligatoria") String password) {}

    public record RegisterRequest(
            @NotBlank(message = "El nombre es obligatorio") @Size(min = 2, max = 60) String nombre,
            @NotBlank(message = "El email es obligatorio") @Email(message = "Email inválido") String email,
            @NotBlank @Size(min = 6, max = 50, message = "La contraseña debe tener entre 6 y 50 caracteres") String password) {}

    public record AuthResponse(String token, Long id, String nombre, String email, String rol) {}

    public record ProductoDTO(
            Long id,
            @NotBlank(message = "El título es obligatorio") String title,
            @Size(max = 1000) String description,
            @NotNull(message = "El precio es obligatorio") @PositiveOrZero(message = "El precio no puede ser negativo") Double price,
            @NotNull(message = "El stock es obligatorio") @PositiveOrZero(message = "El stock no puede ser negativo") Integer stock,
            @NotBlank(message = "La categoría es obligatoria") String category,
            Boolean featured,
            String image,
            List<String> images,
            String video) {}

    public record UsuarioDTO(Long id, String nombre, String email, String telefono, String direccion, String rol) {}

    public record PerfilUpdateRequest(
            @NotBlank(message = "El nombre es obligatorio") String nombre,
            String telefono,
            String direccion) {}

    public record ItemRequest(
            @NotNull Long productoId,
            @NotNull @Min(value = 1, message = "La cantidad mínima es 1") Integer cantidad) {}

    public record PedidoRequest(@NotEmpty(message = "El pedido no tiene ítems") List<@Valid ItemRequest> items) {}

    public record ItemDTO(Long productoId, String title, Integer cantidad, Double precioUnitario) {}

    public record PedidoDTO(Long id, LocalDateTime fecha, Double total, List<ItemDTO> items) {}
}