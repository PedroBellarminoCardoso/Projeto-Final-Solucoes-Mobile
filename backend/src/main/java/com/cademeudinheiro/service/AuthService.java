package com.cademeudinheiro.service;

import com.cademeudinheiro.dto.AuthLoginRequest;
import com.cademeudinheiro.dto.AuthRegisterRequest;
import com.cademeudinheiro.dto.AuthResponse;
import com.cademeudinheiro.dto.UsuarioResponse;
import com.cademeudinheiro.exception.BusinessException;
import com.cademeudinheiro.model.Usuario;
import com.cademeudinheiro.repository.OrcamentoMensalRepository;
import com.cademeudinheiro.repository.UsuarioRepository;
import com.cademeudinheiro.security.JwtService;
import java.time.LocalDate;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarioRepository;
    private final OrcamentoMensalRepository orcamentoMensalRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UsuarioRepository usuarioRepository,
            OrcamentoMensalRepository orcamentoMensalRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.orcamentoMensalRepository = orcamentoMensalRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    @Transactional
    public AuthResponse register(AuthRegisterRequest request) {
        String email = request.email().trim().toLowerCase();
        if (usuarioRepository.existsByEmailIgnoreCase(email)) {
            throw new BusinessException("Já existe uma conta cadastrada com este e-mail.", HttpStatus.CONFLICT);
        }

        Usuario usuario = new Usuario();
        usuario.setNome(request.nome().trim());
        usuario.setEmail(email);
        usuario.setSenhaHash(passwordEncoder.encode(request.senha()));
        usuario.setOcultarValores(false);

        Usuario salvo = usuarioRepository.saveAndFlush(usuario);
        LocalDate hoje = LocalDate.now();
        orcamentoMensalRepository.garantirOrcamento(salvo.getId(), hoje.getYear(), hoje.getMonthValue());

        String token = jwtService.generateToken(salvo.getId(), salvo.getEmail());
        return new AuthResponse(token, toResponse(salvo));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(AuthLoginRequest request) {
        String email = request.email().trim().toLowerCase();
        Usuario usuario = usuarioRepository.findByEmailIgnoreCase(email)
                .orElseThrow(() -> new BusinessException("E-mail ou senha inválidos.", HttpStatus.UNAUTHORIZED));

        if (!passwordEncoder.matches(request.senha(), usuario.getSenhaHash())) {
            throw new BusinessException("E-mail ou senha inválidos.", HttpStatus.UNAUTHORIZED);
        }

        String token = jwtService.generateToken(usuario.getId(), usuario.getEmail());
        return new AuthResponse(token, toResponse(usuario));
    }

    public static UsuarioResponse toResponse(Usuario usuario) {
        return new UsuarioResponse(
                usuario.getId(),
                usuario.getNome(),
                usuario.getEmail(),
                usuario.getOcultarValores(),
                usuario.getCriadoEm(),
                usuario.getAtualizadoEm()
        );
    }
}
