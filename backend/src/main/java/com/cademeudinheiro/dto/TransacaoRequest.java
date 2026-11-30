package com.cademeudinheiro.dto;

import com.cademeudinheiro.model.TipoMovimento;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.math.BigDecimal;
import java.time.LocalDate;

public record TransacaoRequest(
        Integer categoriaId,
        String categoriaNome,
        @NotNull(message = "Informe o tipo da transação.")
        TipoMovimento tipo,
        @NotNull(message = "Informe o valor da transação.")
        @DecimalMin(value = "0.01", message = "O valor deve ser maior que zero.")
        BigDecimal valor,
        @NotBlank(message = "Informe a descrição.")
        @Size(max = 255, message = "A descrição deve ter no máximo 255 caracteres.")
        String descricao,
        @NotNull(message = "Informe a data da transação.")
        LocalDate dataTransacao
) {
}
