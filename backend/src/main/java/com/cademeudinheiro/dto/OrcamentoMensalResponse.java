package com.cademeudinheiro.dto;

import java.math.BigDecimal;
import java.util.List;

public record OrcamentoMensalResponse(
        Integer id,
        Integer ano,
        Integer mes,
        BigDecimal limiteGeralCustomizado,
        BigDecimal limiteEfetivo,
        BigDecimal gasto,
        BigDecimal restante,
        BigDecimal percentual,
        List<OrcamentoCategoriaStatusDto> categorias
) {
}
