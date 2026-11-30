package com.cademeudinheiro.service;

import com.cademeudinheiro.dto.OrcamentoCategoriaRequest;
import com.cademeudinheiro.dto.OrcamentoCategoriaStatusDto;
import com.cademeudinheiro.dto.OrcamentoGeralStatusDto;
import com.cademeudinheiro.dto.OrcamentoMensalRequest;
import com.cademeudinheiro.dto.OrcamentoMensalResponse;
import com.cademeudinheiro.exception.BusinessException;
import com.cademeudinheiro.exception.ResourceNotFoundException;
import com.cademeudinheiro.model.Categoria;
import com.cademeudinheiro.model.OrcamentoCategoria;
import com.cademeudinheiro.model.OrcamentoMensal;
import com.cademeudinheiro.model.TipoMovimento;
import com.cademeudinheiro.repository.OrcamentoCategoriaRepository;
import com.cademeudinheiro.repository.OrcamentoMensalRepository;
import com.cademeudinheiro.repository.RelatorioRepository;
import java.math.BigDecimal;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class OrcamentoService {

    private final OrcamentoMensalRepository orcamentoMensalRepository;
    private final OrcamentoCategoriaRepository orcamentoCategoriaRepository;
    private final RelatorioRepository relatorioRepository;
    private final CategoriaService categoriaService;

    public OrcamentoService(
            OrcamentoMensalRepository orcamentoMensalRepository,
            OrcamentoCategoriaRepository orcamentoCategoriaRepository,
            RelatorioRepository relatorioRepository,
            CategoriaService categoriaService
    ) {
        this.orcamentoMensalRepository = orcamentoMensalRepository;
        this.orcamentoCategoriaRepository = orcamentoCategoriaRepository;
        this.relatorioRepository = relatorioRepository;
        this.categoriaService = categoriaService;
    }

    @Transactional
    public OrcamentoMensalResponse buscarOuGarantirMes(Integer usuarioId, int ano, int mes) {
        validarPeriodo(ano, mes);
        Integer orcamentoId = orcamentoMensalRepository.garantirOrcamento(usuarioId, ano, mes);
        OrcamentoMensal orcamento = orcamentoMensalRepository.findById(orcamentoId)
                .orElseThrow(() -> new ResourceNotFoundException("Orçamento não encontrado."));
        return montarResponse(usuarioId, orcamento);
    }

    @Transactional(readOnly = true)
    public List<OrcamentoMensalResponse> listarTodos(Integer usuarioId) {
        return orcamentoMensalRepository.findByUsuarioIdOrderByAnoDescMesDesc(usuarioId)
                .stream()
                .map(orcamento -> montarResponse(usuarioId, orcamento))
                .toList();
    }

    @Transactional
    public OrcamentoMensalResponse salvarMensal(Integer usuarioId, OrcamentoMensalRequest request) {
        validarPeriodo(request.ano(), request.mes());
        Integer orcamentoId = orcamentoMensalRepository.garantirOrcamento(usuarioId, request.ano(), request.mes());
        OrcamentoMensal orcamento = orcamentoMensalRepository.findById(orcamentoId)
                .orElseThrow(() -> new ResourceNotFoundException("Orçamento não encontrado."));
        orcamento.setLimiteGeral(request.limiteGeral());
        orcamentoMensalRepository.saveAndFlush(orcamento);
        return montarResponse(usuarioId, orcamento);
    }

    @Transactional
    public OrcamentoMensalResponse atualizarMensalPorId(Integer usuarioId, Integer id, BigDecimal limiteGeral) {
        OrcamentoMensal orcamento = orcamentoMensalRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Orçamento não encontrado."));
        if (limiteGeral != null && limiteGeral.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("O limite geral deve ser maior que zero.");
        }
        orcamento.setLimiteGeral(limiteGeral);
        orcamentoMensalRepository.saveAndFlush(orcamento);
        return montarResponse(usuarioId, orcamento);
    }

    @Transactional
    public void excluirMensal(Integer usuarioId, Integer id) {
        OrcamentoMensal orcamento = orcamentoMensalRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Orçamento não encontrado."));
        orcamentoMensalRepository.delete(orcamento);
    }

    @Transactional
    public OrcamentoMensalResponse definirLimiteCategoria(Integer usuarioId, OrcamentoCategoriaRequest request) {
        if (request.ano() == null || request.mes() == null) {
            throw new BusinessException("Informe o ano e o mês do orçamento.");
        }
        validarPeriodo(request.ano(), request.mes());
        Integer orcamentoId = orcamentoMensalRepository.garantirOrcamento(usuarioId, request.ano(), request.mes());
        return salvarLimiteCategoriaNoOrcamento(usuarioId, orcamentoId, request);
    }

    @Transactional
    public OrcamentoMensalResponse salvarLimiteCategoriaNoOrcamento(
            Integer usuarioId,
            Integer orcamentoId,
            OrcamentoCategoriaRequest request
    ) {
        OrcamentoMensal orcamento = orcamentoMensalRepository.findByIdAndUsuarioId(orcamentoId, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Orçamento não encontrado."));

        Categoria categoria = categoriaService.resolverCategoria(
                usuarioId,
                request.categoriaId(),
                request.categoriaNome(),
                TipoMovimento.despesa
        );

        OrcamentoCategoria item = orcamentoCategoriaRepository
                .findByOrcamentoIdAndCategoriaId(orcamento.getId(), categoria.getId())
                .orElseGet(() -> {
                    OrcamentoCategoria novo = new OrcamentoCategoria();
                    novo.setOrcamento(orcamento);
                    novo.setCategoria(categoria);
                    novo.setTipo(TipoMovimento.despesa);
                    return novo;
                });

        item.setLimite(request.limite());
        orcamentoCategoriaRepository.saveAndFlush(item);

        relatorioRepository.gerarNotificacoes(usuarioId, orcamento.getAno(), orcamento.getMes());
        return montarResponse(usuarioId, orcamento);
    }

    @Transactional
    public OrcamentoMensalResponse atualizarLimiteCategoriaPorId(Integer usuarioId, Integer id, BigDecimal limite) {
        if (limite == null || limite.compareTo(BigDecimal.ZERO) <= 0) {
            throw new BusinessException("O limite deve ser maior que zero.");
        }
        OrcamentoCategoria item = orcamentoCategoriaRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Limite de categoria não encontrado."));
        item.setLimite(limite);
        orcamentoCategoriaRepository.saveAndFlush(item);

        OrcamentoMensal orcamento = item.getOrcamento();
        relatorioRepository.gerarNotificacoes(usuarioId, orcamento.getAno(), orcamento.getMes());
        return montarResponse(usuarioId, orcamento);
    }

    @Transactional
    public void excluirLimiteCategoria(Integer usuarioId, Integer id) {
        OrcamentoCategoria item = orcamentoCategoriaRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Limite de categoria não encontrado."));
        orcamentoCategoriaRepository.delete(item);
    }

    private OrcamentoMensalResponse montarResponse(Integer usuarioId, OrcamentoMensal orcamento) {
        int ano = orcamento.getAno();
        int mes = orcamento.getMes();
        OrcamentoGeralStatusDto geral = relatorioRepository.buscarOrcamentoGeralStatus(usuarioId, ano, mes)
                .orElse(new OrcamentoGeralStatusDto(ano, mes, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO, BigDecimal.ZERO));
        List<OrcamentoCategoriaStatusDto> categorias = relatorioRepository.buscarOrcamentoCategoriaStatus(usuarioId, ano, mes);
        return new OrcamentoMensalResponse(
                orcamento.getId(),
                ano,
                mes,
                orcamento.getLimiteGeral(),
                geral.limite(),
                geral.gasto(),
                geral.restante(),
                geral.percentual(),
                categorias
        );
    }

    private void validarPeriodo(int ano, int mes) {
        if (ano < 2000 || ano > 2100) {
            throw new BusinessException("Ano deve estar entre 2000 e 2100.");
        }
        if (mes < 1 || mes > 12) {
            throw new BusinessException("Mês deve estar entre 1 e 12.");
        }
    }
}
