package com.cademeudinheiro.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.Size;

public record UsuarioUpdateRequest(
        @Size(min = 1, max = 100, message = "O nome deve ter entre 1 e 100 caracteres.")
        String nome,
        @Email(message = "Informe um e-mail válido.")
        @Size(max = 150, message = "O e-mail deve ter no máximo 150 caracteres.")
        String email,
        @Size(min = 4, max = 100, message = "A senha deve ter entre 4 e 100 caracteres.")
        String senha,
        Boolean ocultarValores
) {
}
