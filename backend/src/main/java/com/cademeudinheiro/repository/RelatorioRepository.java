package com.cademeudinheiro.repository;

import com.cademeudinheiro.dto.GastoCategoriaMensalDto;
import com.cademeudinheiro.dto.OrcamentoCategoriaStatusDto;
import com.cademeudinheiro.dto.OrcamentoGeralStatusDto;
import com.cademeudinheiro.dto.ResumoMensalDto;
import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class RelatorioRepository {

    private final JdbcTemplate jdbcTemplate;

    public RelatorioRepository(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public Optional<ResumoMensalDto> buscarResumoMensal(Integer usuarioId, int ano, int mes) {
        String sql = """
            SELECT usuario_id, ano, mes, receitas, despesas, saldo, qtd_lancamentos
            FROM vw_resumo_mensal
            WHERE usuario_id = ? AND ano = ? AND mes = ?
            """;
        List<ResumoMensalDto> results = jdbcTemplate.query(sql, (rs, rowNum) -> new ResumoMensalDto(
                rs.getInt("usuario_id"),
                rs.getInt("ano"),
                rs.getInt("mes"),
                rs.getBigDecimal("receitas"),
                rs.getBigDecimal("despesas"),
                rs.getBigDecimal("saldo"),
                rs.getLong("qtd_lancamentos")
        ), usuarioId, ano, mes);
        return results.stream().findFirst();
    }

    public List<GastoCategoriaMensalDto> buscarGastosCategoriaMensal(Integer usuarioId, int ano, int mes) {
        String sql = """
            SELECT categoria_id, categoria, icone, cor, total, qtd, media, percentual
            FROM vw_gastos_categoria_mensal
            WHERE usuario_id = ? AND ano = ? AND mes = ?
            ORDER BY total DESC
            """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> new GastoCategoriaMensalDto(
                rs.getInt("categoria_id"),
                rs.getString("categoria"),
                rs.getString("icone"),
                rs.getString("cor"),
                rs.getBigDecimal("total"),
                rs.getLong("qtd"),
                rs.getBigDecimal("media"),
                rs.getBigDecimal("percentual")
        ), usuarioId, ano, mes);
    }

    public List<OrcamentoCategoriaStatusDto> buscarOrcamentoCategoriaStatus(Integer usuarioId, int ano, int mes) {
        String sql = """
            SELECT oc.id AS orcamento_categoria_id,
                   s.categoria_id,
                   s.categoria,
                   s.icone,
                   s.cor,
                   s.limite,
                   s.gasto,
                   s.restante,
                   s.percentual,
                   s.status
            FROM vw_orcamento_categoria_status s
            JOIN orcamentos_mensais o
              ON o.usuario_id = s.usuario_id AND o.ano = s.ano AND o.mes = s.mes
            JOIN orcamentos_categoria oc
              ON oc.orcamento_id = o.id AND oc.categoria_id = s.categoria_id
            WHERE s.usuario_id = ? AND s.ano = ? AND s.mes = ?
            ORDER BY oc.id ASC
            """;
        return jdbcTemplate.query(sql, (rs, rowNum) -> new OrcamentoCategoriaStatusDto(
                rs.getInt("orcamento_categoria_id"),
                rs.getInt("categoria_id"),
                rs.getString("categoria"),
                rs.getString("icone"),
                rs.getString("cor"),
                rs.getBigDecimal("limite"),
                rs.getBigDecimal("gasto"),
                rs.getBigDecimal("restante"),
                rs.getBigDecimal("percentual"),
                rs.getString("status")
        ), usuarioId, ano, mes);
    }

    public Optional<OrcamentoGeralStatusDto> buscarOrcamentoGeralStatus(Integer usuarioId, int ano, int mes) {
        String sql = """
            SELECT ano, mes, limite, gasto, restante, percentual
            FROM vw_orcamento_geral_status
            WHERE usuario_id = ? AND ano = ? AND mes = ?
            """;
        List<OrcamentoGeralStatusDto> results = jdbcTemplate.query(sql, (rs, rowNum) -> new OrcamentoGeralStatusDto(
                rs.getInt("ano"),
                rs.getInt("mes"),
                rs.getBigDecimal("limite"),
                rs.getBigDecimal("gasto"),
                rs.getBigDecimal("restante"),
                rs.getBigDecimal("percentual")
        ), usuarioId, ano, mes);
        return results.stream().findFirst();
    }

    public void gerarNotificacoes(Integer usuarioId, int ano, int mes) {
        jdbcTemplate.execute((java.sql.Connection conn) -> {
            try (var ps = conn.prepareStatement("SELECT fn_gerar_notificacoes(?, ?, ?)")) {
                ps.setInt(1, usuarioId);
                ps.setInt(2, ano);
                ps.setInt(3, mes);
                ps.execute();
                return null;
            }
        });
    }

    public BigDecimal somarDespesasMes(Integer usuarioId, int ano, int mes) {
        String sql = """
            SELECT COALESCE(SUM(valor), 0)
            FROM transacoes
            WHERE usuario_id = ?
              AND tipo = 'despesa'
              AND EXTRACT(YEAR FROM data_transacao) = ?
              AND EXTRACT(MONTH FROM data_transacao) = ?
            """;
        BigDecimal total = jdbcTemplate.queryForObject(sql, BigDecimal.class, usuarioId, ano, mes);
        return total != null ? total : BigDecimal.ZERO;
    }
}
