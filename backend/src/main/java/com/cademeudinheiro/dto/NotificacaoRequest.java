package com.cademeudinheiro.dto;

import com.cademeudinheiro.model.TipoNotificacao;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public record NotificacaoRequest(
        @Size(max = 120, message = "A chave deve ter no máximo 120 caracteres.")
        String chave,
        @NotNull(message = "Informe o tipo da notificação.")
        TipoNotificacao tipo,
        @NotBlank(message = "Informe o título.")
        @Size(max = 150, message = "O título deve ter no máximo 150 caracteres.")
        String titulo,
        @NotBlank(message = "Informe a mensagem.")
        @Size(max = 500, message = "A mensagem deve ter no máximo 500 caracteres.")
        String mensagem,
        Integer categoriaId,
        Long transacaoId,
        Boolean lida
) {
}
