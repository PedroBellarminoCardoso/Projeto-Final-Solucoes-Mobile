package com.cademeudinheiro.dto;

import jakarta.validation.constraints.NotNull;

public record OcultarValoresRequest(
        @NotNull(message = "Informe o valor de ocultarValores.")
        Boolean ocultarValores
) {
}
