package com.cademeudinheiro.service;

import com.cademeudinheiro.dto.TransacaoRequest;
import com.cademeudinheiro.dto.TransacaoResponse;
import com.cademeudinheiro.exception.ResourceNotFoundException;
import com.cademeudinheiro.model.Categoria;
import com.cademeudinheiro.model.TipoMovimento;
import com.cademeudinheiro.model.Transacao;
import com.cademeudinheiro.model.Usuario;
import com.cademeudinheiro.repository.OrcamentoMensalRepository;
import com.cademeudinheiro.repository.TransacaoRepository;
import java.time.LocalDate;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class TransacaoService {

    private final TransacaoRepository transacaoRepository;
    private final OrcamentoMensalRepository orcamentoMensalRepository;
    private final CategoriaService categoriaService;
    private final UsuarioService usuarioService;

    public TransacaoService(
            TransacaoRepository transacaoRepository,
            OrcamentoMensalRepository orcamentoMensalRepository,
            CategoriaService categoriaService,
            UsuarioService usuarioService
    ) {
        this.transacaoRepository = transacaoRepository;
        this.orcamentoMensalRepository = orcamentoMensalRepository;
        this.categoriaService = categoriaService;
        this.usuarioService = usuarioService;
    }

    @Transactional(readOnly = true)
    public List<TransacaoResponse> listar(
            Integer usuarioId,
            Integer ano,
            Integer mes,
            TipoMovimento tipo,
            Integer categoriaId,
            String busca
    ) {
        List<Transacao> base;
        if (ano != null && mes != null) {
            LocalDate inicio = LocalDate.of(ano, mes, 1);
            LocalDate fim = inicio.plusMonths(1);
            base = transacaoRepository.listarPorPeriodo(usuarioId, inicio, fim);
        } else {
            base = transacaoRepository.listarTodasPorUsuario(usuarioId);
        }

        String termo = busca != null && !busca.isBlank() ? busca.trim().toLowerCase() : null;

        return base.stream()
                .filter(t -> tipo == null || t.getTipo().equals(tipo))
                .filter(t -> categoriaId == null || t.getCategoria().getId().equals(categoriaId))
                .filter(t -> termo == null
                        || t.getDescricao().toLowerCase().contains(termo)
                        || t.getCategoria().getNome().toLowerCase().contains(termo))
                .map(TransacaoService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public TransacaoResponse buscarPorId(Integer usuarioId, Long id) {
        Transacao transacao = transacaoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada."));
        return toResponse(transacao);
    }

    @Transactional
    public TransacaoResponse criar(Integer usuarioId, TransacaoRequest request) {
        Usuario usuario = usuarioService.buscarEntidade(usuarioId);
        Categoria categoria = categoriaService.resolverCategoria(
                usuarioId,
                request.categoriaId(),
                request.categoriaNome(),
                request.tipo()
        );

        orcamentoMensalRepository.garantirOrcamento(
                usuarioId,
                request.dataTransacao().getYear(),
                request.dataTransacao().getMonthValue()
        );

        Transacao transacao = new Transacao();
        transacao.setUsuario(usuario);
        transacao.setCategoria(categoria);
        transacao.setTipo(request.tipo());
        transacao.setValor(request.valor());
        transacao.setDescricao(request.descricao().trim());
        transacao.setDataTransacao(request.dataTransacao());

        Transacao salva = transacaoRepository.saveAndFlush(transacao);
        return toResponse(salva);
    }

    @Transactional
    public TransacaoResponse atualizar(Integer usuarioId, Long id, TransacaoRequest request) {
        Transacao transacao = transacaoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada."));
        Categoria categoria = categoriaService.resolverCategoria(
                usuarioId,
                request.categoriaId(),
                request.categoriaNome(),
                request.tipo()
        );

        orcamentoMensalRepository.garantirOrcamento(
                usuarioId,
                request.dataTransacao().getYear(),
                request.dataTransacao().getMonthValue()
        );

        transacao.setCategoria(categoria);
        transacao.setTipo(request.tipo());
        transacao.setValor(request.valor());
        transacao.setDescricao(request.descricao().trim());
        transacao.setDataTransacao(request.dataTransacao());

        Transacao salva = transacaoRepository.saveAndFlush(transacao);
        return toResponse(salva);
    }

    @Transactional
    public void excluir(Integer usuarioId, Long id) {
        Transacao transacao = transacaoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada."));
        transacaoRepository.delete(transacao);
    }

    public static TransacaoResponse toResponse(Transacao transacao) {
        Categoria categoria = transacao.getCategoria();
        return new TransacaoResponse(
                transacao.getId(),
                transacao.getUsuario().getId(),
                categoria.getId(),
                categoria.getNome(),
                categoria.getIcone(),
                categoria.getCor(),
                transacao.getTipo(),
                transacao.getValor(),
                transacao.getDescricao(),
                transacao.getDataTransacao(),
                transacao.getCriadoEm(),
                transacao.getAtualizadoEm()
        );
    }
}
