package br.com.fiap.espacial.repository;

import br.com.fiap.espacial.entity.Sensor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SensorRepository extends JpaRepository<Sensor, Long> {
    List<Sensor> findByStatus(String status);
    List<Sensor> findByTipo(String tipo);
    List<Sensor> findByNomeContainingIgnoreCase(String nome);
}
