package com.cademeudinheiro.service;

import com.cademeudinheiro.dto.GastoCategoriaMensalDto;
import com.cademeudinheiro.dto.OrcamentoMensalResponse;
import com.cademeudinheiro.dto.ResumoMensalDto;
import com.cademeudinheiro.repository.RelatorioRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class RelatorioService {

    private final RelatorioRepository relatorioRepository;
    private final OrcamentoService orcamentoService;

    public RelatorioService(RelatorioRepository relatorioRepository, OrcamentoService orcamentoService) {
        this.relatorioRepository = relatorioRepository;
        this.orcamentoService = orcamentoService;
    }

    @Transactional(readOnly = true)
    public ResumoMensalDto resumoMensal(Integer usuarioId, int ano, int mes) {
        return relatorioRepository.buscarResumoMensal(usuarioId, ano, mes)
                .orElse(new ResumoMensalDto(usuarioId, ano, mes, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, 0L));
    }

    @Transactional(readOnly = true)
    public List<GastoCategoriaMensalDto> gastosPorCategoria(Integer usuarioId, int ano, int mes) {
        return relatorioRepository.buscarGastosCategoriaMensal(usuarioId, ano, mes);
    }

    @Transactional
    public OrcamentoMensalResponse orcamentoStatus(Integer usuarioId, int ano, int mes) {
        return orcamentoService.buscarOuGarantirMes(usuarioId, ano, mes);
    }
}
