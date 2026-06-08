package br.com.fiap.espacial.repository;

import br.com.fiap.espacial.entity.SistemaMonitorado;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SistemaMonitoradoRepository extends JpaRepository<SistemaMonitorado, Long> {
    List<SistemaMonitorado> findByStatusOperacional(String statusOperacional);
    List<SistemaMonitorado> findByCategoria(String categoria);
    List<SistemaMonitorado> findBySaudePercentualLessThan(Integer percentual);
}
