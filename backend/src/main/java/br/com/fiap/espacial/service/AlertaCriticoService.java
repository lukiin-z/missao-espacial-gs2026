package br.com.fiap.espacial.service;

import br.com.fiap.espacial.entity.AlertaCritico;
import br.com.fiap.espacial.repository.AlertaCriticoRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@RequiredArgsConstructor
public class AlertaCriticoService {

    private final AlertaCriticoRepository alertaRepository;

    public List<AlertaCritico> listarTodos() {
        return alertaRepository.findAll();
    }

    public List<AlertaCritico> listarAbertos() {
        return alertaRepository.findBySituacaoOrderByGeradoEmDesc("ABERTO");
    }

    public List<AlertaCritico> buscarPorNivel(String nivel) {
        return alertaRepository.findByNivel(nivel.toUpperCase());
    }

    public Optional<AlertaCritico> buscarPorId(Long id) {
        return alertaRepository.findById(id);
    }

    public AlertaCritico registrar(AlertaCritico alerta) {
        alerta.setNivel(alerta.getNivel().toUpperCase());
        alerta.setSituacao("ABERTO");
        alerta.setGeradoEm(LocalDateTime.now());
        return alertaRepository.save(alerta);
    }

    public Optional<AlertaCritico> resolver(Long id, String resolvidoPor) {
        return alertaRepository.findById(id).map(alerta -> {
            alerta.setSituacao("RESOLVIDO");
            alerta.setResolvidoEm(LocalDateTime.now());
            alerta.setResolvidoPor(resolvidoPor);
            return alertaRepository.save(alerta);
        });
    }

    public Optional<AlertaCritico> atualizar(Long id, AlertaCritico dadosAtualizados) {
        return alertaRepository.findById(id).map(alerta -> {
            alerta.setNivel(dadosAtualizados.getNivel() != null
                    ? dadosAtualizados.getNivel().toUpperCase() : alerta.getNivel());
            alerta.setTitulo(dadosAtualizados.getTitulo());
            alerta.setDescricao(dadosAtualizados.getDescricao());
            alerta.setOrigem(dadosAtualizados.getOrigem());
            alerta.setSituacao(dadosAtualizados.getSituacao() != null
                    ? dadosAtualizados.getSituacao().toUpperCase() : alerta.getSituacao());
            return alertaRepository.save(alerta);
        });
    }

    public boolean deletar(Long id) {
        if (alertaRepository.existsById(id)) {
            alertaRepository.deleteById(id);
            return true;
        }
        return false;
    }
}
