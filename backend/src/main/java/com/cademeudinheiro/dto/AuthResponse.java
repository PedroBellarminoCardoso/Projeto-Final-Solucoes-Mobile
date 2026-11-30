package com.cademeudinheiro.dto;

public record AuthResponse(
        String token,
        UsuarioResponse usuario
) {
}
