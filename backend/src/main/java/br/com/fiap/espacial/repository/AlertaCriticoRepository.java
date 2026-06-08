package br.com.fiap.espacial.repository;

import br.com.fiap.espacial.entity.AlertaCritico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface AlertaCriticoRepository extends JpaRepository<AlertaCritico, Long> {
    List<AlertaCritico> findBySituacao(String situacao);
    List<AlertaCritico> findByNivel(String nivel);
    List<AlertaCritico> findByNivelAndSituacao(String nivel, String situacao);
    List<AlertaCritico> findBySituacaoOrderByGeradoEmDesc(String situacao);
}
