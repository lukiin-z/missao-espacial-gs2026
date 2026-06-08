package br.com.fiap.espacial.controller;

import br.com.fiap.espacial.entity.SistemaMonitorado;
import br.com.fiap.espacial.service.SistemaMonitoradoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller REST para gerenciamento de sistemas monitorados e eventos operacionais.
 *
 * Endpoints:
 *   GET    /api/sistemas              — lista todos
 *   GET    /api/sistemas/{id}         — busca por ID
 *   GET    /api/sistemas?status=...   — filtra por status operacional
 *   GET    /api/sistemas/criticos     — sistemas com saúde < 50%
 *   POST   /api/sistemas              — cadastra novo
 *   PUT    /api/sistemas/{id}         — atualiza
 *   DELETE /api/sistemas/{id}         — remove
 */
@RestController
@RequestMapping("/api/sistemas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SistemaMonitoradoController {

    private final SistemaMonitoradoService sistemaService;

    @GetMapping
    public ResponseEntity<List<SistemaMonitorado>> listar(
            @RequestParam(required = false) String status) {

        if (status != null) {
            return ResponseEntity.ok(sistemaService.buscarPorStatus(status));
        }
        return ResponseEntity.ok(sistemaService.listarTodos());
    }

    @GetMapping("/criticos")
    public ResponseEntity<List<SistemaMonitorado>> listarCriticos() {
        return ResponseEntity.ok(sistemaService.buscarSistemasCriticos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SistemaMonitorado> buscarPorId(@PathVariable Long id) {
        return sistemaService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<SistemaMonitorado> cadastrar(
            @Valid @RequestBody SistemaMonitorado sistema) {
        SistemaMonitorado salvo = sistemaService.salvar(sistema);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<SistemaMonitorado> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody SistemaMonitorado sistema) {
        return sistemaService.atualizar(id, sistema)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (sistemaService.deletar(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
