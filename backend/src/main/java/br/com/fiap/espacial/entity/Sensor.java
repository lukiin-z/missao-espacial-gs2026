package br.com.fiap.espacial.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Representa um sensor ou módulo computacional da missão espacial.
 */
@Entity
@Table(name = "sensores")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class Sensor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank(message = "O nome do sensor é obrigatório")
    @Column(nullable = false, length = 100)
    private String nome;

    @NotBlank(message = "O tipo do sensor é obrigatório")
    @Column(nullable = false, length = 50)
    private String tipo;

    // Ex.: "ATIVO", "INATIVO", "FALHA", "STANDBY"
    @Column(nullable = false, length = 20)
    @Builder.Default
    private String status = "ATIVO";

    // Leitura atual do sensor (valor numérico genérico)
    private Double valorAtual;

    // Unidade de medida: °C, bar, V, Hz, etc.
    @Column(length = 20)
    private String unidade;

    // Localização física na nave: "Módulo A", "Compartimento B2"
    @Column(length = 100)
    private String localizacao;

    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime criadoEm = LocalDateTime.now();

    private LocalDateTime atualizadoEm;

    @PreUpdate
    public void preUpdate() {
        this.atualizadoEm = LocalDateTime.now();
    }
}
