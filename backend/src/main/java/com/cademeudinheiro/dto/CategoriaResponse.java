package com.cademeudinheiro.dto;

import com.cademeudinheiro.model.TipoMovimento;
import java.time.OffsetDateTime;

public record CategoriaResponse(
        Integer id,
        Integer usuarioId,
        String nome,
        TipoMovimento tipo,
        String icone,
        String cor,
        Boolean ativa,
        Boolean padrao,
        OffsetDateTime criadoEm
) {
}
