package com.cademeudinheiro.repository;

import com.cademeudinheiro.model.OrcamentoMensal;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrcamentoMensalRepository extends JpaRepository<OrcamentoMensal, Integer> {

    Optional<OrcamentoMensal> findByUsuarioIdAndAnoAndMes(Integer usuarioId, Short ano, Short mes);

    Optional<OrcamentoMensal> findByIdAndUsuarioId(Integer id, Integer usuarioId);

    List<OrcamentoMensal> findByUsuarioIdOrderByAnoDescMesDesc(Integer usuarioId);

    @Query(value = "SELECT fn_garantir_orcamento(:usuarioId, :ano, :mes)", nativeQuery = true)
    Integer garantirOrcamento(
            @Param("usuarioId") Integer usuarioId,
            @Param("ano") Integer ano,
            @Param("mes") Integer mes
    );
}
