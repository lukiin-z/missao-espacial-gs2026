package br.com.fiap.espacial.controller;

import br.com.fiap.espacial.entity.AlertaCritico;
import br.com.fiap.espacial.service.AlertaCriticoService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * Controller REST para gerenciamento de alertas críticos da missão.
 *
 * Endpoints:
 *   GET    /api/alertas               — lista todos
 *   GET    /api/alertas/abertos       — lista alertas em aberto
 *   GET    /api/alertas/{id}          — busca por ID
 *   GET    /api/alertas?nivel=CRITICO — filtra por nível
 *   POST   /api/alertas               — registra novo alerta
 *   PUT    /api/alertas/{id}          — atualiza alerta
 *   PATCH  /api/alertas/{id}/resolver — resolve um alerta
 *   DELETE /api/alertas/{id}          — remove alerta
 */
@RestController
@RequestMapping("/api/alertas")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class AlertaCriticoController {

    private final AlertaCriticoService alertaService;

    @GetMapping
    public ResponseEntity<List<AlertaCritico>> listar(
            @RequestParam(required = false) String nivel) {

        if (nivel != null) {
            return ResponseEntity.ok(alertaService.buscarPorNivel(nivel));
        }
        return ResponseEntity.ok(alertaService.listarTodos());
    }

    @GetMapping("/abertos")
    public ResponseEntity<List<AlertaCritico>> listarAbertos() {
        return ResponseEntity.ok(alertaService.listarAbertos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<AlertaCritico> buscarPorId(@PathVariable Long id) {
        return alertaService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<AlertaCritico> registrar(
            @Valid @RequestBody AlertaCritico alerta) {
        AlertaCritico salvo = alertaService.registrar(alerta);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<AlertaCritico> atualizar(
            @PathVariable Long id,
            @Valid @RequestBody AlertaCritico alerta) {
        return alertaService.atualizar(id, alerta)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PatchMapping("/{id}/resolver")
    public ResponseEntity<AlertaCritico> resolver(
            @PathVariable Long id,
            @RequestBody Map<String, String> body) {
        String operador = body.getOrDefault("resolvidoPor", "Operador Desconhecido");
        return alertaService.resolver(id, operador)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (alertaService.deletar(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
