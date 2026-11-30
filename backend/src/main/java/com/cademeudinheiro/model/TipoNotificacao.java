package com.cademeudinheiro.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum TipoNotificacao {
    limite_excedido,
    limite_proximo,
    receita_recebida,
    dica;

    @JsonValue
    public String toValue() {
        return name();
    }

    @JsonCreator
    public static TipoNotificacao fromValue(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim().toLowerCase();
        for (TipoNotificacao tipo : values()) {
            if (tipo.name().equals(normalized)) {
                return tipo;
            }
        }
        throw new IllegalArgumentException("Tipo de notificação inválido: " + value);
    }
}
