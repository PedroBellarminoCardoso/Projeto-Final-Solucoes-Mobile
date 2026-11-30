package com.cademeudinheiro.dto;

import java.math.BigDecimal;

public record OrcamentoCategoriaStatusDto(
        Integer id,
        Integer categoriaId,
        String categoria,
        String icone,
        String cor,
        BigDecimal limite,
        BigDecimal gasto,
        BigDecimal restante,
        BigDecimal percentual,
        String status
) {
}
