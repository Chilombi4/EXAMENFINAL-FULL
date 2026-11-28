package cl.pixelplay.backend;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.TestPropertySource;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@TestPropertySource(properties = {
        "spring.datasource.url=jdbc:sqlite:target/pixelplay-test.db",
        "spring.jpa.hibernate.ddl-auto=create-drop"
})
class ApiSecurityTest {

    @Autowired MockMvc mvc;

    private static final String PRODUCTO = """
        {"title":"Test","description":"d","price":1000,"stock":5,"category":"Accesorios de escritorio",
         "featured":false,"image":"/assets/img/x.png","images":["/assets/img/x.png"]}""";

    private String token(String email, String pass) throws Exception {
        String body = mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"" + email + "\",\"password\":\"" + pass + "\"}"))
                .andExpect(status().isOk()).andReturn().getResponse().getContentAsString();
        return JsonPath.read(body, "$.token");
    }

    @Test
    void loginCorrectoDevuelveToken() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@duoc.cl\",\"password\":\"Admin123!\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").exists())
                .andExpect(jsonPath("$.rol").value("ADMIN"));
    }

    @Test
    void loginIncorrectoDa401() throws Exception {
        mvc.perform(post("/api/auth/login").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@duoc.cl\",\"password\":\"mala\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void catalogoEsPublico() throws Exception {
        mvc.perform(get("/api/productos")).andExpect(status().isOk()).andExpect(jsonPath("$").isArray());
    }

    @Test
    void rutaPrivadaSinTokenDa401() throws Exception {
        mvc.perform(get("/api/usuarios/me")).andExpect(status().isUnauthorized());
    }

    @Test
    void clienteNoPuedeCrearProductoDa403() throws Exception {
        String t = token("cliente@duoc.cl", "Cliente123!");
        mvc.perform(post("/api/productos").header("Authorization", "Bearer " + t)
                        .contentType(MediaType.APPLICATION_JSON).content(PRODUCTO))
                .andExpect(status().isForbidden());
    }

    @Test
    void adminHaceCrudCompleto() throws Exception {
        String h = "Bearer " + token("admin@duoc.cl", "Admin123!");

        String creado = mvc.perform(post("/api/productos").header("Authorization", h)
                        .contentType(MediaType.APPLICATION_JSON).content(PRODUCTO))
                .andExpect(status().isCreated()).andReturn().getResponse().getContentAsString();
        int id = JsonPath.read(creado, "$.id");

        mvc.perform(put("/api/productos/" + id).header("Authorization", h)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(PRODUCTO.replace("\"Test\"", "\"Editado\"")))
                .andExpect(status().isOk()).andExpect(jsonPath("$.title").value("Editado"));

        mvc.perform(delete("/api/productos/" + id).header("Authorization", h))
                .andExpect(status().isNoContent());

        mvc.perform(get("/api/productos/" + id)).andExpect(status().isNotFound());
    }

    @Test
    void productoInvalidoDa400() throws Exception {
        String h = "Bearer " + token("admin@duoc.cl", "Admin123!");
        mvc.perform(post("/api/productos").header("Authorization", h)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"\",\"price\":-5,\"stock\":1,\"category\":\"x\"}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void clienteCreaPedidoYSeCalculaElTotal() throws Exception {
        String h = "Bearer " + token("cliente@duoc.cl", "Cliente123!");
        mvc.perform(post("/api/pedidos").header("Authorization", h)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"items\":[{\"productoId\":1,\"cantidad\":2}]}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.total").value(31980.0));
    }
}