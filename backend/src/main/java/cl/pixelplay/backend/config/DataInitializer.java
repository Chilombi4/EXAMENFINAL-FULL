package cl.pixelplay.backend.config;

import cl.pixelplay.backend.model.*;
import cl.pixelplay.backend.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;


@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UsuarioRepository usuarios;
    private final ProductoRepository productos;
    private final PasswordEncoder encoder;

    @Override
    public void run(String... args) {
        if (usuarios.count() == 0) {
            usuarios.save(Usuario.builder().nombre("Administrador").email("admin@duoc.cl")
                    .password(encoder.encode("Admin123!")).rol(Rol.ADMIN).build());
            usuarios.save(Usuario.builder().nombre("Cliente Demo").email("cliente@duoc.cl")
                    .password(encoder.encode("Cliente123!")).rol(Rol.CLIENTE).build());
        }
        if (productos.count() == 0) {
            productos.save(prod("Global Warning",
                    "Disfruta con tus amigos colaborando por un mundo más sano",
                    15990, 10, "Juegos de mesa", true,
                    "/assets/img/JuegoTabla3.jpg", null,
                    "/assets/img/JuegoTabla1.jpg", "/assets/img/JuegoTabla2.jpg", "/assets/img/JuegoTabla3.jpg"));
            productos.save(prod("Playmat",
                    "Maximiza la precisión de tu ratón y protege tu escritorio",
                    12990, 20, "Accesorios de escritorio", true,
                    "/assets/img/Playmat1.png", "/assets/vid/PlaymatVideo1.mp4",
                    "/assets/img/Playmat1.png", "/assets/img/Playmat2.png", "/assets/img/Playmat3.png"));
            productos.save(prod("Porta Lápices",
                    "Mantén ordenado tu escritorio, y luce a la moda",
                    5990, 15, "Accesorios de escritorio", false,
                    "/assets/img/Portalapices1.png", null,
                    "/assets/img/Portalapices1.png", "/assets/img/Portalapices2.png", "/assets/img/Portalapices3.png"));
        }
    }

    private Producto prod(String title, String desc, double price, int stock, String cat,
                          boolean featured, String image, String video, String... images) {
        return Producto.builder().title(title).description(desc).price(price).stock(stock)
                .category(cat).featured(featured).image(image).video(video)
                .images(new ArrayList<>(List.of(images))).build();
    }
}