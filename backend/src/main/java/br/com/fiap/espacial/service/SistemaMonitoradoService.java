package br.com.fiap.espacial.service;

import br.com.fiap.espacial.entity.SistemaMonitorado;
import br.com.fiap.espacial.repository.SistemaMonitoradoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class SistemaMonitoradoService {

    private final SistemaMonitoradoRepository sistemaRepository;

    public List<SistemaMonitorado> listarTodos() {
        return sistemaRepository.findAll();
    }

    public Optional<SistemaMonitorado> buscarPorId(Long id) {
        return sistemaRepository.findById(id);
    }

    public List<SistemaMonitorado> buscarPorStatus(String status) {
        return sistemaRepository.findByStatusOperacional(status.toUpperCase());
    }

    public List<SistemaMonitorado> buscarSistemasCriticos() {
        return sistemaRepository.findBySaudePercentualLessThan(50);
    }

    public SistemaMonitorado salvar(SistemaMonitorado sistema) {
        sistema.setUltimaAtualizacao(LocalDateTime.now());
        return sistemaRepository.save(sistema);
    }

    public Optional<SistemaMonitorado> atualizar(Long id, SistemaMonitorado dadosAtualizados) {
        return sistemaRepository.findById(id).map(sistema -> {
            sistema.setNome(dadosAtualizados.getNome());
            sistema.setCategoria(dadosAtualizados.getCategoria());
            sistema.setStatusOperacional(dadosAtualizados.getStatusOperacional() != null
                    ? dadosAtualizados.getStatusOperacional().toUpperCase()
                    : sistema.getStatusOperacional());
            sistema.setSaudePercentual(dadosAtualizados.getSaudePercentual());
            sistema.setDescricao(dadosAtualizados.getDescricao());
            sistema.setUltimoEvento(dadosAtualizados.getUltimoEvento());
            sistema.setUltimaAtualizacao(LocalDateTime.now());
            return sistemaRepository.save(sistema);
        });
    }

    public boolean deletar(Long id) {
        if (sistemaRepository.existsById(id)) {
            sistemaRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
