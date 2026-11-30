package com.cademeudinheiro.dto;

import java.time.OffsetDateTime;

public record UsuarioResponse(
        Integer id,
        String nome,
        String email,
        Boolean ocultarValores,
        OffsetDateTime criadoEm,
        OffsetDateTime atualizadoEm
) {
}
