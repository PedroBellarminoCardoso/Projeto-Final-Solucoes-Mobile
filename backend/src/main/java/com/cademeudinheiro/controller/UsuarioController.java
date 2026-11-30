package com.cademeudinheiro.controller;

import com.cademeudinheiro.dto.OcultarValoresRequest;
import com.cademeudinheiro.dto.UsuarioResponse;
import com.cademeudinheiro.dto.UsuarioUpdateRequest;
import com.cademeudinheiro.security.CurrentUser;
import com.cademeudinheiro.service.UsuarioService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/usuarios")
public class UsuarioController {

    private final UsuarioService usuarioService;
    private final CurrentUser currentUser;

    public UsuarioController(UsuarioService usuarioService, CurrentUser currentUser) {
        this.usuarioService = usuarioService;
        this.currentUser = currentUser;
    }

    @GetMapping("/me")
    public ResponseEntity<UsuarioResponse> me() {
        return ResponseEntity.ok(usuarioService.buscarAtual(currentUser.getId()));
    }

    @PutMapping("/me")
    public ResponseEntity<UsuarioResponse> updateMe(@Valid @RequestBody UsuarioUpdateRequest request) {
        Integer id = currentUser.getId();
        return ResponseEntity.ok(usuarioService.atualizar(id, id, request));
    }

    @PatchMapping("/me/ocultar-valores")
    public ResponseEntity<UsuarioResponse> toggleOcultar(@Valid @RequestBody OcultarValoresRequest request) {
        return ResponseEntity.ok(usuarioService.atualizarOcultarValores(currentUser.getId(), request.ocultarValores()));
    }

    @GetMapping
    public ResponseEntity<List<UsuarioResponse>> list() {
        return ResponseEntity.ok(usuarioService.listar(currentUser.getId()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UsuarioResponse> getById(@PathVariable Integer id) {
        return ResponseEntity.ok(usuarioService.buscarPorId(currentUser.getId(), id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UsuarioResponse> update(@PathVariable Integer id, @Valid @RequestBody UsuarioUpdateRequest request) {
        return ResponseEntity.ok(usuarioService.atualizar(currentUser.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        usuarioService.excluir(currentUser.getId(), id);
        return ResponseEntity.noContent().build();
    }
}
