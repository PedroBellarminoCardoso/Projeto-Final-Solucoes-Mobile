package com.cademeudinheiro.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import java.math.BigDecimal;

public record OrcamentoCategoriaRequest(
        @Min(value = 2000, message = "Ano inválido.")
        @Max(value = 2100, message = "Ano inválido.")
        Integer ano,
        @Min(value = 1, message = "Mês inválido.")
        @Max(value = 12, message = "Mês inválido.")
        Integer mes,
        Integer categoriaId,
        String categoriaNome,
        @NotNull(message = "Informe o limite da categoria.")
        @DecimalMin(value = "0.01", message = "O limite deve ser maior que zero.")
        BigDecimal limite
) {
}
