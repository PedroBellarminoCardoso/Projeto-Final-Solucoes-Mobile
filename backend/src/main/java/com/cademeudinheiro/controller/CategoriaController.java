package com.cademeudinheiro.controller;

import com.cademeudinheiro.dto.CategoriaRequest;
import com.cademeudinheiro.dto.CategoriaResponse;
import com.cademeudinheiro.model.TipoMovimento;
import com.cademeudinheiro.security.CurrentUser;
import com.cademeudinheiro.service.CategoriaService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/categorias")
public class CategoriaController {

    private final CategoriaService service;
    private final CurrentUser usuarioAutenticado;

    public CategoriaController(CategoriaService service, CurrentUser usuarioAutenticado) {
        this.service = service;
        this.usuarioAutenticado = usuarioAutenticado;
    }

    @GetMapping
    public List<CategoriaResponse> listarCategorias(
            @RequestParam(required = false) String tipo,
            @RequestParam(defaultValue = "false") boolean incluirInativas
    ) {
        TipoMovimento filtroTipo = tipo != null && !tipo.isBlank() ? TipoMovimento.fromValue(tipo) : null;
        return service.listar(usuarioAutenticado.getId(), filtroTipo, incluirInativas);
    }

    @GetMapping("/{categoriaId}")
    public CategoriaResponse detalharCategoria(@PathVariable Integer categoriaId) {
        return service.buscarPorId(usuarioAutenticado.getId(), categoriaId);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public CategoriaResponse cadastrarCategoria(@Valid @RequestBody CategoriaRequest dados) {
        return service.criar(usuarioAutenticado.getId(), dados);
    }

    @PutMapping("/{categoriaId}")
    public CategoriaResponse editarCategoria(
            @PathVariable Integer categoriaId,
            @Valid @RequestBody CategoriaRequest dados
    ) {
        return service.atualizar(usuarioAutenticado.getId(), categoriaId, dados);
    }

    @DeleteMapping("/{categoriaId}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void removerCategoria(
            @PathVariable Integer categoriaId,
            @RequestParam(defaultValue = "false") boolean permanente
    ) {
        service.excluir(usuarioAutenticado.getId(), categoriaId, permanente);
    }
}
