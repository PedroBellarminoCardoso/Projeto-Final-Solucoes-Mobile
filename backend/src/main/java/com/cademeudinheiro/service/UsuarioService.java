package com.cademeudinheiro.service;

import com.cademeudinheiro.dto.UsuarioResponse;
import com.cademeudinheiro.dto.UsuarioUpdateRequest;
import com.cademeudinheiro.exception.BusinessException;
import com.cademeudinheiro.exception.ResourceNotFoundException;
import com.cademeudinheiro.model.Usuario;
import com.cademeudinheiro.repository.UsuarioRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class UsuarioService {

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;

    public UsuarioService(UsuarioRepository usuarioRepository, PasswordEncoder passwordEncoder) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
    }

    @Transactional(readOnly = true)
    public UsuarioResponse buscarAtual(Integer usuarioId) {
        Usuario usuario = buscarEntidade(usuarioId);
        return AuthService.toResponse(usuario);
    }

    @Transactional(readOnly = true)
    public List<UsuarioResponse> listar(Integer usuarioId) {
        return List.of(buscarAtual(usuarioId));
    }

    @Transactional(readOnly = true)
    public UsuarioResponse buscarPorId(Integer usuarioId, Integer id) {
        validarAcesso(usuarioId, id);
        return AuthService.toResponse(buscarEntidade(id));
    }

    @Transactional
    public UsuarioResponse atualizar(Integer usuarioId, Integer id, UsuarioUpdateRequest request) {
        validarAcesso(usuarioId, id);
        Usuario usuario = buscarEntidade(id);

        if (request.nome() != null && !request.nome().isBlank()) {
            usuario.setNome(request.nome().trim());
        }

        if (request.email() != null && !request.email().isBlank()) {
            String novoEmail = request.email().trim().toLowerCase();
            if (!novoEmail.equalsIgnoreCase(usuario.getEmail()) && usuarioRepository.existsByEmailIgnoreCase(novoEmail)) {
                throw new BusinessException("Já existe uma conta cadastrada com este e-mail.", HttpStatus.CONFLICT);
            }
            usuario.setEmail(novoEmail);
        }

        if (request.senha() != null && !request.senha().isBlank()) {
            usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        }

        if (request.ocultarValores() != null) {
            usuario.setOcultarValores(request.ocultarValores());
        }

        return AuthService.toResponse(usuarioRepository.saveAndFlush(usuario));
    }

    @Transactional
    public UsuarioResponse atualizarOcultarValores(Integer usuarioId, Boolean ocultarValores) {
        Usuario usuario = buscarEntidade(usuarioId);
        usuario.setOcultarValores(Boolean.TRUE.equals(ocultarValores));
        return AuthService.toResponse(usuarioRepository.saveAndFlush(usuario));
    }

    @Transactional
    public void excluir(Integer usuarioId, Integer id) {
        validarAcesso(usuarioId, id);
        Usuario usuario = buscarEntidade(id);
        usuarioRepository.delete(usuario);
    }

    public Usuario buscarEntidade(Integer id) {
        return usuarioRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Usuário não encontrado."));
    }

    private void validarAcesso(Integer usuarioId, Integer alvoId) {
        if (!usuarioId.equals(alvoId)) {
            throw new BusinessException("Acesso negado a este usuário.", HttpStatus.FORBIDDEN);
        }
    }
}
