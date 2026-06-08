package br.com.fiap.espacial.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

/**
 * Representa um alerta crítico gerado durante a operação da missão.
 */
@Entity
@Table(name = "alertas_criticos")
@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AlertaCritico {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    // INFO, AVISO, CRITICO, EMERGENCIA
    @Column(nullable = false, length = 20)
    @NotBlank(message = "O nível do alerta é obrigatório")
    private String nivel;

    @NotBlank(message = "O título do alerta é obrigatório")
    @Column(nullable = false, length = 200)
    private String titulo;

    @Column(nullable = false, length = 1000)
    private String descricao;

    // Origem: ID do sensor ou sistema que gerou o alerta
    @Column(length = 100)
    private String origem;

    // ABERTO, EM_TRATAMENTO, RESOLVIDO, IGNORADO
    @Column(nullable = false, length = 20)
    @Builder.Default
    private String situacao = "ABERTO";

    // Código de referência para o operador
    @Column(length = 50)
    private String codigoReferencia;

    @Column(nullable = false, updatable = false)
    @Builder.Default
    private LocalDateTime geradoEm = LocalDateTime.now();

    private LocalDateTime resolvidoEm;

    // Operador que tratou o alerta
    @Column(length = 100)
    private String resolvidoPor;
}
