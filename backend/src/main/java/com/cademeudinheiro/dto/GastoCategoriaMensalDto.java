package com.cademeudinheiro.dto;

import java.math.BigDecimal;

public record GastoCategoriaMensalDto(
        Integer categoriaId,
        String categoria,
        String icone,
        String cor,
        BigDecimal total,
        Long qtd,
        BigDecimal media,
        BigDecimal percentual
) {
}
