package com.cademeudinheiro.controller;

import com.cademeudinheiro.dto.OrcamentoCategoriaRequest;
import com.cademeudinheiro.dto.OrcamentoMensalRequest;
import com.cademeudinheiro.dto.OrcamentoMensalResponse;
import com.cademeudinheiro.security.CurrentUser;
import com.cademeudinheiro.service.OrcamentoService;
import jakarta.validation.Valid;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orcamentos")
public class OrcamentoController {

    private final OrcamentoService service;
    private final CurrentUser usuarioAutenticado;

    public OrcamentoController(OrcamentoService service, CurrentUser usuarioAutenticado) {
        this.service = service;
        this.usuarioAutenticado = usuarioAutenticado;
    }

    @GetMapping
    public OrcamentoMensalResponse consultarPlanoMensal(
            @RequestParam(required = false) Integer ano,
            @RequestParam(required = false) Integer mes
    ) {
        LocalDate hoje = LocalDate.now();
        int anoRef = ano != null ? ano : hoje.getYear();
        int mesRef = mes != null ? mes : hoje.getMonthValue();
        return service.buscarOuGarantirMes(usuarioAutenticado.getId(), anoRef, mesRef);
    }

    @GetMapping("/todos")
    public List<OrcamentoMensalResponse> listarHistoricoPlanos() {
        return service.listarTodos(usuarioAutenticado.getId());
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrcamentoMensalResponse criarPlanoMensal(@Valid @RequestBody OrcamentoMensalRequest dados) {
        return service.salvarMensal(usuarioAutenticado.getId(), dados);
    }

    @PutMapping("/mensal")
    public OrcamentoMensalResponse ajustarTetoMensal(@Valid @RequestBody OrcamentoMensalRequest dados) {
        return service.salvarMensal(usuarioAutenticado.getId(), dados);
    }

    @PutMapping("/{orcamentoId}")
    public OrcamentoMensalResponse atualizarTetoPorId(
            @PathVariable Integer orcamentoId,
            @RequestBody Map<String, BigDecimal> payload
    ) {
        return service.atualizarMensalPorId(usuarioAutenticado.getId(), orcamentoId, payload.get("limiteGeral"));
    }

    @DeleteMapping("/{orcamentoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerPlanoMensal(@PathVariable Integer orcamentoId) {
        service.excluirMensal(usuarioAutenticado.getId(), orcamentoId);
    }

    @PostMapping("/{orcamentoId}/categorias")
    @ResponseStatus(HttpStatus.CREATED)
    public OrcamentoMensalResponse vincularMetaCategoria(
            @PathVariable Integer orcamentoId,
            @Valid @RequestBody OrcamentoCategoriaRequest dados
    ) {
        return service.salvarLimiteCategoriaNoOrcamento(usuarioAutenticado.getId(), orcamentoId, dados);
    }

    @PutMapping("/categorias")
    public OrcamentoMensalResponse definirMetaCategoria(@Valid @RequestBody OrcamentoCategoriaRequest dados) {
        return service.definirLimiteCategoria(usuarioAutenticado.getId(), dados);
    }

    @PutMapping("/categorias/{itemId}")
    public OrcamentoMensalResponse alterarMetaCategoriaPorId(
            @PathVariable Integer itemId,
            @RequestBody Map<String, BigDecimal> payload
    ) {
        return service.atualizarLimiteCategoriaPorId(usuarioAutenticado.getId(), itemId, payload.get("limite"));
    }

    @DeleteMapping("/categorias/{itemId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void excluirMetaCategoria(@PathVariable Integer itemId) {
        service.excluirLimiteCategoria(usuarioAutenticado.getId(), itemId);
    }
}
