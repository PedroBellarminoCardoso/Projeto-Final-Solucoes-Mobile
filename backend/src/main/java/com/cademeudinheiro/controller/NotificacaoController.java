package com.cademeudinheiro.controller;

import com.cademeudinheiro.dto.MarcarLidasRequest;
import com.cademeudinheiro.dto.NotificacaoRequest;
import com.cademeudinheiro.dto.NotificacaoResponse;
import com.cademeudinheiro.security.CurrentUser;
import com.cademeudinheiro.service.NotificacaoService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/notificacoes")
public class NotificacaoController {

    private final NotificacaoService service;
    private final CurrentUser usuarioAutenticado;

    public NotificacaoController(NotificacaoService service, CurrentUser usuarioAutenticado) {
        this.service = service;
        this.usuarioAutenticado = usuarioAutenticado;
    }

    @GetMapping
    public List<NotificacaoResponse> listarAlertas(@RequestParam(required = false) Boolean lida) {
        return service.listar(usuarioAutenticado.getId(), lida);
    }

    @GetMapping("/{notificacaoId}")
    public NotificacaoResponse consultarAlerta(@PathVariable Long notificacaoId) {
        return service.buscarPorId(usuarioAutenticado.getId(), notificacaoId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public NotificacaoResponse registrarAlerta(@Valid @RequestBody NotificacaoRequest dados) {
        return service.criar(usuarioAutenticado.getId(), dados);
    }

    @PutMapping("/{notificacaoId}")
    public NotificacaoResponse editarAlerta(
            @PathVariable Long notificacaoId,
            @Valid @RequestBody NotificacaoRequest dados
    ) {
        return service.atualizar(usuarioAutenticado.getId(), notificacaoId, dados);
    }

    @PatchMapping("/{notificacaoId}/lida")
    public NotificacaoResponse confirmarLeitura(@PathVariable Long notificacaoId) {
        return service.marcarComoLida(usuarioAutenticado.getId(), notificacaoId);
    }

    @PatchMapping("/marcar-lidas")
    public Map<String, Integer> confirmarLeituraLote(
            @RequestBody(required = false) MarcarLidasRequest dados
    ) {
        List<Long> ids = dados != null ? dados.ids() : null;
        int total = service.marcarLidas(usuarioAutenticado.getId(), ids);
        return Map.of("atualizadas", total);
    }

    @DeleteMapping("/{notificacaoId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void apagarAlerta(@PathVariable Long notificacaoId) {
        service.excluir(usuarioAutenticado.getId(), notificacaoId);
    }
}
