package com.cademeudinheiro.dto;

import com.cademeudinheiro.model.TipoNotificacao;
import java.time.OffsetDateTime;

public record NotificacaoResponse(
        Long id,
        Integer usuarioId,
        String chave,
        TipoNotificacao tipo,
        String titulo,
        String mensagem,
        Integer categoriaId,
        String categoriaNome,
        Long transacaoId,
        Boolean lida,
        OffsetDateTime criadaEm,
        OffsetDateTime lidaEm
) {
}
