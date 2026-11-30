package com.cademeudinheiro.model;

import com.fasterxml.jackson.annotation.JsonCreator;
import com.fasterxml.jackson.annotation.JsonValue;

public enum TipoMovimento {
    despesa,
    receita;

    @JsonValue
    public String toValue() {
        return name();
    }

    @JsonCreator
    public static TipoMovimento fromValue(String value) {
        if (value == null) {
            return null;
        }
        String normalized = value.trim().toLowerCase();
        return switch (normalized) {
            case "despesa", "expense" -> despesa;
            case "receita", "income" -> receita;
            default -> throw new IllegalArgumentException("Tipo de movimento inválido: " + value);
        };
    }
}
