package com.cademeudinheiro.repository;

import com.cademeudinheiro.model.Transacao;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransacaoRepository extends JpaRepository<Transacao, Long> {

    @Query("""
        SELECT t FROM Transacao t
        JOIN FETCH t.categoria c
        WHERE t.usuario.id = :usuarioId
        ORDER BY t.dataTransacao DESC, t.id DESC
        """)
    List<Transacao> listarTodasPorUsuario(@Param("usuarioId") Integer usuarioId);

    @Query("""
        SELECT t FROM Transacao t
        JOIN FETCH t.categoria c
        WHERE t.usuario.id = :usuarioId
          AND t.dataTransacao >= :inicio
          AND t.dataTransacao < :fim
        ORDER BY t.dataTransacao DESC, t.id DESC
        """)
    List<Transacao> listarPorPeriodo(
            @Param("usuarioId") Integer usuarioId,
            @Param("inicio") LocalDate inicio,
            @Param("fim") LocalDate fim
    );

    @Query("""
        SELECT t FROM Transacao t
        JOIN FETCH t.categoria c
        WHERE t.id = :id AND t.usuario.id = :usuarioId
        """)
    Optional<Transacao> findByIdAndUsuarioId(@Param("id") Long id, @Param("usuarioId") Integer usuarioId);

    boolean existsByCategoriaId(Integer categoriaId);
}
