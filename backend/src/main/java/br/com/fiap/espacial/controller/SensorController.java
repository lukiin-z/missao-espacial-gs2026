package br.com.fiap.espacial.controller;

import br.com.fiap.espacial.entity.Sensor;
import br.com.fiap.espacial.service.SensorService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Controller REST para gerenciamento de sensores e módulos computacionais.
 *
 * Endpoints:
 *   GET    /api/sensores              — lista todos
 *   GET    /api/sensores/{id}         — busca por ID
 *   GET    /api/sensores?status=ATIVO — filtra por status
 *   GET    /api/sensores?tipo=TEMP    — filtra por tipo
 *   POST   /api/sensores              — cadastra novo
 *   PUT    /api/sensores/{id}         — atualiza
 *   DELETE /api/sensores/{id}         — remove
 */
@RestController
@RequestMapping("/api/sensores")
@RequiredArgsConstructor
@CrossOrigin(origins = "*")
public class SensorController {

    private final SensorService sensorService;

    @GetMapping
    public ResponseEntity<List<Sensor>> listar(
            @RequestParam(required = false) String status,
            @RequestParam(required = false) String tipo) {

        if (status != null) {
            return ResponseEntity.ok(sensorService.buscarPorStatus(status));
        }
        if (tipo != null) {
            return ResponseEntity.ok(sensorService.buscarPorTipo(tipo));
        }
        return ResponseEntity.ok(sensorService.listarTodos());
    }

    @GetMapping("/{id}")
    public ResponseEntity<Sensor> buscarPorId(@PathVariable Long id) {
        return sensorService.buscarPorId(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping
    public ResponseEntity<Sensor> cadastrar(@Valid @RequestBody Sensor sensor) {
        Sensor salvo = sensorService.salvar(sensor);
        return ResponseEntity.status(HttpStatus.CREATED).body(salvo);
    }

    @PutMapping("/{id}")
    public ResponseEntity<Sensor> atualizar(@PathVariable Long id,
                                             @Valid @RequestBody Sensor sensor) {
        return sensorService.atualizar(id, sensor)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletar(@PathVariable Long id) {
        if (sensorService.deletar(id)) {
            return ResponseEntity.noContent().build();
        }
        return ResponseEntity.notFound().build();
    }
}
