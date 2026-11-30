package com.cademeudinheiro.repository;

import com.cademeudinheiro.model.Categoria;
import com.cademeudinheiro.model.TipoMovimento;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface CategoriaRepository extends JpaRepository<Categoria, Integer> {

    @Query("""
        SELECT c FROM Categoria c
        WHERE (c.usuario IS NULL OR c.usuario.id = :usuarioId)
          AND (:incluirInativas = true OR c.ativa = true)
        ORDER BY CASE WHEN c.usuario IS NULL THEN 0 ELSE 1 END, c.id ASC
        """)
    List<Categoria> listarTodasDisponiveis(
            @Param("usuarioId") Integer usuarioId,
            @Param("incluirInativas") boolean incluirInativas
    );

    @Query("""
        SELECT c FROM Categoria c
        WHERE (c.usuario IS NULL OR c.usuario.id = :usuarioId)
          AND (:incluirInativas = true OR c.ativa = true)
          AND c.tipo = :tipo
        ORDER BY CASE WHEN c.usuario IS NULL THEN 0 ELSE 1 END, c.id ASC
        """)
    List<Categoria> listarPorTipoDisponiveis(
            @Param("usuarioId") Integer usuarioId,
            @Param("tipo") TipoMovimento tipo,
            @Param("incluirInativas") boolean incluirInativas
    );

    @Query("""
        SELECT c FROM Categoria c
        WHERE c.id = :id AND (c.usuario IS NULL OR c.usuario.id = :usuarioId)
        """)
    Optional<Categoria> findByIdAcessivel(@Param("id") Integer id, @Param("usuarioId") Integer usuarioId);

    @Query("""
        SELECT c FROM Categoria c
        WHERE (c.usuario IS NULL OR c.usuario.id = :usuarioId)
          AND c.tipo = :tipo
          AND lower(c.nome) = lower(:nome)
          AND c.ativa = true
        ORDER BY CASE WHEN c.usuario IS NOT NULL THEN 0 ELSE 1 END
        """)
    List<Categoria> findByNomeETipoAcessivel(
            @Param("usuarioId") Integer usuarioId,
            @Param("tipo") TipoMovimento tipo,
            @Param("nome") String nome
    );

    @Query("""
        SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END FROM Categoria c
        WHERE c.usuario.id = :usuarioId
          AND c.tipo = :tipo
          AND lower(c.nome) = lower(:nome)
        """)
    boolean existsDuplicadaNova(
            @Param("usuarioId") Integer usuarioId,
            @Param("tipo") TipoMovimento tipo,
            @Param("nome") String nome
    );

    @Query("""
        SELECT CASE WHEN COUNT(c) > 0 THEN true ELSE false END FROM Categoria c
        WHERE c.usuario.id = :usuarioId
          AND c.tipo = :tipo
          AND lower(c.nome) = lower(:nome)
          AND c.id <> :ignoreId
        """)
    boolean existsDuplicadaEdicao(
            @Param("usuarioId") Integer usuarioId,
            @Param("tipo") TipoMovimento tipo,
            @Param("nome") String nome,
            @Param("ignoreId") Integer ignoreId
    );
}
