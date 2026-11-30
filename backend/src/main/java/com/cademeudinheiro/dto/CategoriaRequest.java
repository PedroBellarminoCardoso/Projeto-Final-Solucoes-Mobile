package com.cademeudinheiro.dto;

import com.cademeudinheiro.model.TipoMovimento;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record CategoriaRequest(
        @NotBlank(message = "Informe o nome da categoria.")
        @Size(max = 60, message = "O nome deve ter no máximo 60 caracteres.")
        String nome,
        @NotNull(message = "Informe o tipo da categoria.")
        TipoMovimento tipo,
        @Size(max = 40, message = "O ícone deve ter no máximo 40 caracteres.")
        String icone,
        @Pattern(regexp = "^#[0-9A-Fa-f]{6}$", message = "A cor deve estar no formato hexadecimal #RRGGBB.")
        String cor,
        Boolean ativa
) {
}
