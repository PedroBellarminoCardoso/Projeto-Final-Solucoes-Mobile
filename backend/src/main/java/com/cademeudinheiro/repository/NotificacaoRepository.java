package com.cademeudinheiro.repository;

import com.cademeudinheiro.model.Notificacao;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface NotificacaoRepository extends JpaRepository<Notificacao, Long> {

    @Query("""
        SELECT n FROM Notificacao n
        LEFT JOIN FETCH n.categoria c
        LEFT JOIN FETCH n.transacao t
        WHERE n.usuario.id = :usuarioId
        ORDER BY n.criadaEm DESC, n.id DESC
        """)
    List<Notificacao> listarTodasPorUsuario(@Param("usuarioId") Integer usuarioId);

    @Query("""
        SELECT n FROM Notificacao n
        LEFT JOIN FETCH n.categoria c
        LEFT JOIN FETCH n.transacao t
        WHERE n.usuario.id = :usuarioId
          AND n.lida = :lida
        ORDER BY n.criadaEm DESC, n.id DESC
        """)
    List<Notificacao> listarPorUsuarioELida(@Param("usuarioId") Integer usuarioId, @Param("lida") boolean lida);

    @Query("""
        SELECT n FROM Notificacao n
        LEFT JOIN FETCH n.categoria c
        LEFT JOIN FETCH n.transacao t
        WHERE n.id = :id AND n.usuario.id = :usuarioId
        """)
    Optional<Notificacao> findByIdAndUsuarioId(@Param("id") Long id, @Param("usuarioId") Integer usuarioId);

    boolean existsByUsuarioIdAndChave(Integer usuarioId, String chave);

    @Modifying
    @Query("""
        UPDATE Notificacao n
        SET n.lida = true, n.lidaEm = :agora
        WHERE n.usuario.id = :usuarioId AND n.lida = false
        """)
    int marcarTodasComoLidas(@Param("usuarioId") Integer usuarioId, @Param("agora") OffsetDateTime agora);

    @Modifying
    @Query("""
        UPDATE Notificacao n
        SET n.lida = true, n.lidaEm = :agora
        WHERE n.usuario.id = :usuarioId AND n.id IN :ids AND n.lida = false
        """)
    int marcarSelecionadasComoLidas(
            @Param("usuarioId") Integer usuarioId,
            @Param("ids") List<Long> ids,
            @Param("agora") OffsetDateTime agora
    );
}
