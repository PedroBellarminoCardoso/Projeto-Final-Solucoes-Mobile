package com.cademeudinheiro.repository;

import com.cademeudinheiro.model.OrcamentoCategoria;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface OrcamentoCategoriaRepository extends JpaRepository<OrcamentoCategoria, Integer> {

    @Query("""
        SELECT oc FROM OrcamentoCategoria oc
        JOIN FETCH oc.categoria c
        WHERE oc.orcamento.id = :orcamentoId
        ORDER BY c.id ASC
        """)
    List<OrcamentoCategoria> findByOrcamentoIdWithCategoria(@Param("orcamentoId") Integer orcamentoId);

    Optional<OrcamentoCategoria> findByOrcamentoIdAndCategoriaId(Integer orcamentoId, Integer categoriaId);

    @Query("""
        SELECT oc FROM OrcamentoCategoria oc
        JOIN FETCH oc.orcamento o
        JOIN FETCH oc.categoria c
        WHERE oc.id = :id AND o.usuario.id = :usuarioId
        """)
    Optional<OrcamentoCategoria> findByIdAndUsuarioId(@Param("id") Integer id, @Param("usuarioId") Integer usuarioId);

    boolean existsByCategoriaId(Integer categoriaId);
}
