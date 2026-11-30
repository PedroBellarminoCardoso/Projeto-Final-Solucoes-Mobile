package com.cademeudinheiro.dto;

import com.cademeudinheiro.model.TipoMovimento;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.OffsetDateTime;

public record TransacaoResponse(
        Long id,
        Integer usuarioId,
        Integer categoriaId,
        String categoriaNome,
        String categoriaIcone,
        String categoriaCor,
        TipoMovimento tipo,
        BigDecimal valor,
        String descricao,
        LocalDate dataTransacao,
        OffsetDateTime criadoEm,
        OffsetDateTime atualizadoEm
) {
}
