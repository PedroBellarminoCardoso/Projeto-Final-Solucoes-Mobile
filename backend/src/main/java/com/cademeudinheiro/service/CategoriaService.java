package com.cademeudinheiro.service;

import com.cademeudinheiro.dto.CategoriaRequest;
import com.cademeudinheiro.dto.CategoriaResponse;
import com.cademeudinheiro.exception.BusinessException;
import com.cademeudinheiro.exception.ResourceNotFoundException;
import com.cademeudinheiro.model.Categoria;
import com.cademeudinheiro.model.TipoMovimento;
import com.cademeudinheiro.model.Usuario;
import com.cademeudinheiro.repository.CategoriaRepository;
import com.cademeudinheiro.repository.OrcamentoCategoriaRepository;
import com.cademeudinheiro.repository.TransacaoRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CategoriaService {

    private final CategoriaRepository categoriaRepository;
    private final TransacaoRepository transacaoRepository;
    private final OrcamentoCategoriaRepository orcamentoCategoriaRepository;
    private final UsuarioService usuarioService;

    public CategoriaService(
            CategoriaRepository categoriaRepository,
            TransacaoRepository transacaoRepository,
            OrcamentoCategoriaRepository orcamentoCategoriaRepository,
            UsuarioService usuarioService
    ) {
        this.categoriaRepository = categoriaRepository;
        this.transacaoRepository = transacaoRepository;
        this.orcamentoCategoriaRepository = orcamentoCategoriaRepository;
        this.usuarioService = usuarioService;
    }

    @Transactional(readOnly = true)
    public List<CategoriaResponse> listar(Integer usuarioId, TipoMovimento tipo, boolean incluirInativas) {
        List<Categoria> lista = tipo == null
                ? categoriaRepository.listarTodasDisponiveis(usuarioId, incluirInativas)
                : categoriaRepository.listarPorTipoDisponiveis(usuarioId, tipo, incluirInativas);
        return lista.stream()
                .map(CategoriaService::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public CategoriaResponse buscarPorId(Integer usuarioId, Integer id) {
        Categoria categoria = categoriaRepository.findByIdAcessivel(id, usuarioId)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
        return toResponse(categoria);
    }

    @Transactional
    public CategoriaResponse criar(Integer usuarioId, CategoriaRequest request) {
        String nome = request.nome().trim();
        if (categoriaRepository.existsDuplicadaNova(usuarioId, request.tipo(), nome)) {
            throw new BusinessException("Você já possui uma categoria com este nome e tipo.", HttpStatus.CONFLICT);
        }

        Usuario usuario = usuarioService.buscarEntidade(usuarioId);
        Categoria categoria = new Categoria();
        categoria.setUsuario(usuario);
        categoria.setNome(nome);
        categoria.setTipo(request.tipo());
        categoria.setIcone(request.icone() != null && !request.icone().isBlank() ? request.icone().trim() : "tag");
        categoria.setCor(request.cor() != null && !request.cor().isBlank() ? request.cor().trim() : "#6D38E8");
        categoria.setAtiva(request.ativa() != null ? request.ativa() : true);

        return toResponse(categoriaRepository.saveAndFlush(categoria));
    }

    @Transactional
    public CategoriaResponse atualizar(Integer usuarioId, Integer id, CategoriaRequest request) {
        Categoria categoria = buscarPersonalizadaDoUsuario(usuarioId, id);
        String nome = request.nome().trim();

        if (!categoria.getTipo().equals(request.tipo())) {
            throw new BusinessException("Não é permitido alterar o tipo de uma categoria existente.");
        }

        if (categoriaRepository.existsDuplicadaEdicao(usuarioId, categoria.getTipo(), nome, categoria.getId())) {
            throw new BusinessException("Você já possui uma categoria com este nome e tipo.", HttpStatus.CONFLICT);
        }

        categoria.setNome(nome);
        if (request.icone() != null && !request.icone().isBlank()) {
            categoria.setIcone(request.icone().trim());
        }
        if (request.cor() != null && !request.cor().isBlank()) {
            categoria.setCor(request.cor().trim());
        }
        if (request.ativa() != null) {
            categoria.setAtiva(request.ativa());
        }

        return toResponse(categoriaRepository.saveAndFlush(categoria));
    }

    @Transactional
    public void excluir(Integer usuarioId, Integer id, boolean permanente) {
        Categoria categoria = buscarPersonalizadaDoUsuario(usuarioId, id);
        boolean emUso = transacaoRepository.existsByCategoriaId(id)
                || orcamentoCategoriaRepository.existsByCategoriaId(id);

        if (permanente && !emUso) {
            categoriaRepository.delete(categoria);
            return;
        }

        categoria.setAtiva(false);
        categoriaRepository.saveAndFlush(categoria);
    }

    public Categoria resolverCategoria(Integer usuarioId, Integer categoriaId, String categoriaNome, TipoMovimento tipo) {
        Categoria categoria;
        if (categoriaId != null) {
            categoria = categoriaRepository.findByIdAcessivel(categoriaId, usuarioId)
                    .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
        } else if (categoriaNome != null && !categoriaNome.isBlank()) {
            List<Categoria> encontradas = categoriaRepository.findByNomeETipoAcessivel(usuarioId, tipo, categoriaNome.trim());
            if (encontradas.isEmpty()) {
                throw new ResourceNotFoundException("Categoria não encontrada: " + categoriaNome);
            }
            categoria = encontradas.get(0);
        } else {
            throw new BusinessException("Informe a categoria.");
        }

        if (!Boolean.TRUE.equals(categoria.getAtiva())) {
            throw new BusinessException("A categoria selecionada está inativa.");
        }
        if (!categoria.getTipo().equals(tipo)) {
            throw new BusinessException("A categoria selecionada não corresponde ao tipo informado.");
        }
        return categoria;
    }

    private Categoria buscarPersonalizadaDoUsuario(Integer usuarioId, Integer id) {
        Categoria categoria = categoriaRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Categoria não encontrada."));
        if (categoria.getUsuario() == null) {
            throw new BusinessException("Categorias padrão do sistema não podem ser alteradas ou excluídas.", HttpStatus.FORBIDDEN);
        }
        if (!categoria.getUsuario().getId().equals(usuarioId)) {
            throw new BusinessException("Acesso negado a esta categoria.", HttpStatus.FORBIDDEN);
        }
        return categoria;
    }

    public static CategoriaResponse toResponse(Categoria categoria) {
        Integer donoId = categoria.getUsuario() != null ? categoria.getUsuario().getId() : null;
        return new CategoriaResponse(
                categoria.getId(),
                donoId,
                categoria.getNome(),
                categoria.getTipo(),
                categoria.getIcone(),
                categoria.getCor(),
                categoria.getAtiva(),
                donoId == null,
                categoria.getCriadoEm()
        );
    }
}
