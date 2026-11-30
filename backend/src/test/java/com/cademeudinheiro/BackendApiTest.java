package com.cademeudinheiro;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.cademeudinheiro.controller.AuthController;
import com.cademeudinheiro.controller.CategoriaController;
import com.cademeudinheiro.controller.HealthController;
import com.cademeudinheiro.controller.TransacaoController;
import com.cademeudinheiro.dto.AuthResponse;
import com.cademeudinheiro.dto.CategoriaResponse;
import com.cademeudinheiro.dto.TransacaoResponse;
import com.cademeudinheiro.dto.UsuarioResponse;
import com.cademeudinheiro.model.TipoMovimento;
import com.cademeudinheiro.security.CurrentUser;
import com.cademeudinheiro.security.JwtAuthenticationFilter;
import com.cademeudinheiro.security.JwtService;
import com.cademeudinheiro.security.SecurityConfig;
import com.cademeudinheiro.service.AuthService;
import com.cademeudinheiro.service.CategoriaService;
import com.cademeudinheiro.service.TransacaoService;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.List;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.WebMvcTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

@WebMvcTest(controllers = {
        HealthController.class,
        AuthController.class,
        CategoriaController.class,
        TransacaoController.class
})
@Import({SecurityConfig.class, JwtAuthenticationFilter.class, JwtService.class, CurrentUser.class})
class BackendApiTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private JwtService jwtService;

    @MockitoBean
    private AuthService authService;

    @MockitoBean
    private CategoriaService categoriaService;

    @MockitoBean
    private TransacaoService transacaoService;

    @Test
    void healthEndpointRespondeOk() throws Exception {
        mockMvc.perform(get("/api/health"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.status").value("ok"));
    }

    @Test
    void autenticacaoERotasProtegidasFuncionam() throws Exception {
        UsuarioResponse userResp = new UsuarioResponse(
                1, "Estudante", "estudante@email.com", false, OffsetDateTime.now(), OffsetDateTime.now()
        );
        String token = jwtService.generateToken(1, "estudante@email.com");
        when(authService.login(any())).thenReturn(new AuthResponse(token, userResp));

        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"estudante@email.com\",\"senha\":\"1234\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token").value(token))
                .andExpect(jsonPath("$.usuario.email").value("estudante@email.com"));

        mockMvc.perform(get("/api/transacoes"))
                .andExpect(status().isForbidden());

        TransacaoResponse txResp = new TransacaoResponse(
                10L, 1, 1, "Alimentação", "coffee", "#9B76F2",
                TipoMovimento.despesa, new BigDecimal("42.50"), "Almoço",
                LocalDate.of(2026, 11, 29), OffsetDateTime.now(), OffsetDateTime.now()
        );
        when(transacaoService.listar(eq(1), any(), any(), any(), any(), any())).thenReturn(List.of(txResp));
        when(transacaoService.criar(eq(1), any())).thenReturn(txResp);
        when(transacaoService.atualizar(eq(1), eq(10L), any())).thenReturn(txResp);

        mockMvc.perform(get("/api/transacoes").header("Authorization", "Bearer " + token))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].descricao").value("Almoço"));

        mockMvc.perform(post("/api/transacoes")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"categoriaNome\":\"Alimentação\",\"tipo\":\"despesa\",\"valor\":42.50,\"descricao\":\"Almoço\",\"dataTransacao\":\"2026-11-29\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(10));

        mockMvc.perform(put("/api/transacoes/10")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"categoriaNome\":\"Alimentação\",\"tipo\":\"despesa\",\"valor\":45.00,\"descricao\":\"Almoço RU\",\"dataTransacao\":\"2026-11-29\"}"))
                .andExpect(status().isOk());

        mockMvc.perform(delete("/api/transacoes/10").header("Authorization", "Bearer " + token))
                .andExpect(status().isNoContent());

        CategoriaResponse catResp = new CategoriaResponse(
                20, 1, "Livros", TipoMovimento.despesa, "book", "#6D38E8", true, false, OffsetDateTime.now()
        );
        when(categoriaService.criar(eq(1), any())).thenReturn(catResp);

        mockMvc.perform(post("/api/categorias")
                        .header("Authorization", "Bearer " + token)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nome\":\"Livros\",\"tipo\":\"despesa\",\"icone\":\"book\",\"cor\":\"#6D38E8\"}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.nome").value("Livros"));
    }
}
