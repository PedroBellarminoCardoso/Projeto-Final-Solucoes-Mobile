package com.cademeudinheiro.service;

import com.cademeudinheiro.dto.NotificacaoRequest;
import com.cademeudinheiro.dto.NotificacaoResponse;
import com.cademeudinheiro.exception.BusinessException;
import com.cademeudinheiro.exception.ResourceNotFoundException;
import com.cademeudinheiro.model.Categoria;
import com.cademeudinheiro.model.Notificacao;
import com.cademeudinheiro.model.Transacao;
import com.cademeudinheiro.model.Usuario;
import com.cademeudinheiro.repository.CategoriaRepository;
import com.cademeudinheiro.repository.NotificacaoRepository;
import com.cademeudinheiro.repository.TransacaoRepository;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class NotificacaoService {

    private final NotificacaoRepository notificacaoRepository;
    private final CategoriaRepository categoriaRepository;
    private final TransacaoRepository transacaoRepository;
    private final UsuarioService usuarioService;

    public NotificacaoService(
            NotificacaoRepository notificacaoRepository,
            CategoriaRepository categoriaRepository,
            TransacaoRepository transacaoRepository,
            UsuarioService usuarioService
    ) {
        this.notificacaoRepository = notificacaoRepository;
        this.categoriaRepository = categoriaRepository;
        this.transacaoRepository = transacaoRepository;
        this.usuarioService = usuarioService;
    }

    @Transactional(readOnly = true)
    public List<NotificacaoResponse> listar(Integer usuarioId, Boolean lida) {
        List<Notificacao> lista = lida == null
                ? notificacaoRepository.listarTodasPorUsuario(usuarioId)
                : notificacaoRepository.listarPorUsuarioELida(usuarioId, lida);
        return lista.stream()
                .map(NotificacaoService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public NotificacaoResponse buscarPorId(Integer usuarioId, Long id) {
        Notificacao notificacao = notificacaoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Notificação não encontrada."));
        return toResponse(notificacao);
    }

    @Transactional
    public NotificacaoResponse criar(Integer usuarioId, NotificacaoRequest request) {
        Usuario usuario = usuarioService.buscarEntidade(usuarioId);
        String chave = request.chave() != null && !request.chave().isBlank()
                ? request.chave().trim()
                : request.tipo().name() + ":" + UUID.randomUUID();

        if (notificacaoRepository.existsByUsuarioIdAndChave(usuarioId, chave)) {
            throw new BusinessException("Já existe uma notificação com esta chave.", HttpStatus.CONFLICT);
        }

        Categoria categoria = null;
        if (request.categoriaId() != null) {
            categoria = categoriaRepository.findByIdAcessivel(request.categoriaId(), usuarioId)
                    .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
        }

        Transacao transacao = null;
        if (request.transacaoId() != null) {
            transacao = transacaoRepository.findByIdAndUsuarioId(request.transacaoId(), usuarioId)
                    .orElseThrow(() -> new ResourceNotFoundException("Transação não encontrada."));
        }

        Notificacao notificacao = new Notificacao();
        notificacao.setUsuario(usuario);
        notificacao.setChave(chave);
        notificacao.setTipo(request.tipo());
        notificacao.setTitulo(request.titulo().trim());
        notificacao.setMensagem(request.mensagem().trim());
        notificacao.setCategoria(categoria);
        notificacao.setTransacao(transacao);
        boolean lida = Boolean.TRUE.equals(request.lida());
        notificacao.setLida(lida);
        notificacao.setLidaEm(lida ? OffsetDateTime.now() : null);

        return toResponse(notificacaoRepository.saveAndFlush(notificacao));
    }

    @Transactional
    public NotificacaoResponse atualizar(Integer usuarioId, Long id, NotificacaoRequest request) {
        Notificacao notificacao = notificacaoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Notificação não encontrada."));

        notificacao.setTipo(request.tipo());
        notificacao.setTitulo(request.titulo().trim());
        notificacao.setMensagem(request.mensagem().trim());

        if (request.lida() != null) {
            notificacao.setLida(request.lida());
            notificacao.setLidaEm(request.lida() ? OffsetDateTime.now() : null);
        }

        return toResponse(notificacaoRepository.saveAndFlush(notificacao));
    }

    @Transactional
    public NotificacaoResponse marcarComoLida(Integer usuarioId, Long id) {
        Notificacao notificacao = notificacaoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Notificação não encontrada."));
        if (!Boolean.TRUE.equals(notificacao.getLida())) {
            notificacao.setLida(true);
            notificacao.setLidaEm(OffsetDateTime.now());
            notificacaoRepository.saveAndFlush(notificacao);
        }
        return toResponse(notificacao);
    }

    @Transactional
    public int marcarLidas(Integer usuarioId, List<Long> ids) {
        OffsetDateTime agora = OffsetDateTime.now();
        if (ids == null || ids.isEmpty()) {
            return notificacaoRepository.marcarTodasComoLidas(usuarioId, agora);
        }
        return notificacaoRepository.marcarSelecionadasComoLidas(usuarioId, ids, agora);
    }

    @Transactional
    public void excluir(Integer usuarioId, Long id) {
        Notificacao notificacao = notificacaoRepository.findByIdAndUsuarioId(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Notificação não encontrada."));
        notificacaoRepository.delete(notificacao);
    }

    public static NotificacaoResponse toResponse(Notificacao notificacao) {
        Categoria categoria = notificacao.getCategoria();
        Transacao transacao = notificacao.getTransacao();
        return new NotificacaoResponse(
                notificacao.getId(),
                notificacao.getUsuario().getId(),
                notificacao.getChave(),
                notificacao.getTipo(),
                notificacao.getTitulo(),
                notificacao.getMensagem(),
                categoria != null ? categoria.getId() : null,
                categoria != null ? categoria.getNome() : null,
                transacao != null ? transacao.getId() : null,
                notificacao.getLida(),
                notificacao.getCriadaEm(),
                notificacao.getLidaEm()
        );
    }
}
