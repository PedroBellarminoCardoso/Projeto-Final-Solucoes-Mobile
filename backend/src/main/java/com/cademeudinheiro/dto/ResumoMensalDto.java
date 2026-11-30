package com.cademeudinheiro.dto;

import java.math.BigDecimal;

public record ResumoMensalDto(
        Integer usuarioId,
        Integer ano,
        Integer mes,
        BigDecimal receitas,
        BigDecimal despesas,
        BigDecimal saldo,
        Long qtdLancamentos
) {
}
