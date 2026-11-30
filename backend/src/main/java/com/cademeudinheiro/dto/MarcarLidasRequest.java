package com.cademeudinheiro.dto;

import java.util.List;

public record MarcarLidasRequest(
        List<Long> ids
) {
}
