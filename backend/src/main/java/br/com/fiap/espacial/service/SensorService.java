package br.com.fiap.espacial.service;

import br.com.fiap.espacial.entity.Sensor;
import br.com.fiap.espacial.repository.SensorRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SensorService {

    private final SensorRepository sensorRepository;

    public List<Sensor> listarTodos() {
        return sensorRepository.findAll();
    }

    public Optional<Sensor> buscarPorId(Long id) {
        return sensorRepository.findById(id);
    }

    public List<Sensor> buscarPorStatus(String status) {
        return sensorRepository.findByStatus(status.toUpperCase());
    }

    public List<Sensor> buscarPorTipo(String tipo) {
        return sensorRepository.findByTipo(tipo);
    }

    public Sensor salvar(Sensor sensor) {
        if (sensor.getStatus() != null) {
            sensor.setStatus(sensor.getStatus().toUpperCase());
        }
        return sensorRepository.save(sensor);
    }

    public Optional<Sensor> atualizar(Long id, Sensor dadosAtualizados) {
        return sensorRepository.findById(id).map(sensor -> {
            sensor.setNome(dadosAtualizados.getNome());
            sensor.setTipo(dadosAtualizados.getTipo());
            sensor.setStatus(dadosAtualizados.getStatus() != null
                    ? dadosAtualizados.getStatus().toUpperCase() : sensor.getStatus());
            sensor.setValorAtual(dadosAtualizados.getValorAtual());
            sensor.setUnidade(dadosAtualizados.getUnidade());
            sensor.setLocalizacao(dadosAtualizados.getLocalizacao());
            return sensorRepository.save(sensor);
        });
    }

    public boolean deletar(Long id) {
        if (sensorRepository.existsById(id)) {
            sensorRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
