package com.cademeudinheiro.controller;

import com.cademeudinheiro.dto.TransacaoRequest;
import com.cademeudinheiro.dto.TransacaoResponse;
import com.cademeudinheiro.model.TipoMovimento;
import com.cademeudinheiro.security.CurrentUser;
import com.cademeudinheiro.service.TransacaoService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/transacoes")
public class TransacaoController {

    private final TransacaoService service;
    private final CurrentUser usuarioAutenticado;

    public TransacaoController(TransacaoService service, CurrentUser usuarioAutenticado) {
        this.service = service;
        this.usuarioAutenticado = usuarioAutenticado;
    }

    @GetMapping
    public List<TransacaoResponse> consultarExtrato(
            @RequestParam(required = false) Integer ano,
            @RequestParam(required = false) Integer mes,
            @RequestParam(required = false) String tipo,
            @RequestParam(required = false) Integer categoriaId,
            @RequestParam(required = false) String busca
    ) {
        TipoMovimento filtroTipo = tipo != null && !tipo.isBlank() ? TipoMovimento.fromValue(tipo) : null;
        return service.listar(usuarioAutenticado.getId(), ano, mes, filtroTipo, categoriaId, busca);
    }

    @GetMapping("/{transacaoId}")
    public TransacaoResponse detalharLancamento(@PathVariable Long transacaoId) {
        return service.buscarPorId(usuarioAutenticado.getId(), transacaoId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public TransacaoResponse registrarLancamento(@Valid @RequestBody TransacaoRequest dados) {
        return service.criar(usuarioAutenticado.getId(), dados);
    }

    @PutMapping("/{transacaoId}")
    public TransacaoResponse alterarLancamento(
            @PathVariable Long transacaoId,
            @Valid @RequestBody TransacaoRequest dados
    ) {
        return service.atualizar(usuarioAutenticado.getId(), transacaoId, dados);
    }

    @DeleteMapping("/{transacaoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void apagarLancamento(@PathVariable Long transacaoId) {
        service.excluir(usuarioAutenticado.getId(), transacaoId);
    }
}
