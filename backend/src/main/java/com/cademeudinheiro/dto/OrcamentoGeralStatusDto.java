package com.cademeudinheiro.dto;

import java.math.BigDecimal;

public record OrcamentoGeralStatusDto(
        Integer ano,
        Integer mes,
        BigDecimal limite,
        BigDecimal gasto,
        BigDecimal restante,
        BigDecimal percentual
) {
}
