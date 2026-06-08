package br.com.fiap.espacial.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Representa um sistema monitorado da missão (propulsão, suporte de vida, comunicação, etc.)
 * e seus eventos operacionais.
 */
@Entity
@Table(name = "sistemas_monitorados")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SistemaMonitorado {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "O nome do sistema é obrigatório")
    @Column(nullable = false, length = 100)
    private String nome;

    // PROPULSAO, SUPORTE_VIDA, COMUNICACAO, NAVEGACAO, ENERGIA, ESTRUTURAL
    @Column(nullable = false, length = 50)
    private String categoria;

    // OPERACIONAL, DEGRADADO, CRITICO, OFFLINE
    @Column(nullable = false, length = 20)
    @Builder.Default
    private String statusOperacional = "OPERACIONAL";

    // Percentual de saúde do sistema (0-100)
    @Builder.Default
    private Integer saudePercentual = 100;

    @Column(length = 500)
    private String descricao;

    // Último evento registrado
    @Column(length = 300)
    private String ultimoEvento;

    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime criadoEm = LocalDateTime.now();

    private LocalDateTime ultimaAtualizacao;

    @PreUpdate
    public void preUpdate() {
        this.ultimaAtualizacao = LocalDateTime.now();
    }
}
