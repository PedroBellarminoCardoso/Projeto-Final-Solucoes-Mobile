package com.cademeudinheiro.controller;

import com.cademeudinheiro.dto.GastoCategoriaMensalDto;
import com.cademeudinheiro.dto.OrcamentoMensalResponse;
import com.cademeudinheiro.dto.ResumoMensalDto;
import com.cademeudinheiro.security.CurrentUser;
import com.cademeudinheiro.service.RelatorioService;
import java.time.LocalDate;
import java.util.List;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/relatorios")
public class RelatorioController {

    private final RelatorioService service;
    private final CurrentUser usuarioAutenticado;

    public RelatorioController(RelatorioService service, CurrentUser usuarioAutenticado) {
        this.service = service;
        this.usuarioAutenticado = usuarioAutenticado;
    }

    @GetMapping("/resumo-mensal")
    public ResumoMensalDto obterResumoMensal(
            @RequestParam(required = false) Integer ano,
            @RequestParam(required = false) Integer mes
    ) {
        LocalDate hoje = LocalDate.now();
        int anoRef = ano != null ? ano : hoje.getYear();
        int mesRef = mes != null ? mes : hoje.getMonthValue();
        return service.resumoMensal(usuarioAutenticado.getId(), anoRef, mesRef);
    }

    @GetMapping("/gastos-categoria")
    public List<GastoCategoriaMensalDto> obterGastosCategoria(
            @RequestParam(required = false) Integer ano,
            @RequestParam(required = false) Integer mes
    ) {
        LocalDate hoje = LocalDate.now();
        int anoRef = ano != null ? ano : hoje.getYear();
        int mesRef = mes != null ? mes : hoje.getMonthValue();
        return service.gastosPorCategoria(usuarioAutenticado.getId(), anoRef, mesRef);
    }

    @GetMapping("/orcamento-status")
    public OrcamentoMensalResponse obterStatusOrcamento(
            @RequestParam(required = false) Integer ano,
            @RequestParam(required = false) Integer mes
    ) {
        LocalDate hoje = LocalDate.now();
        int anoRef = ano != null ? ano : hoje.getYear();
        int mesRef = mes != null ? mes : hoje.getMonthValue();
        return service.orcamentoStatus(usuarioAutenticado.getId(), anoRef, mesRef);
    }
}
