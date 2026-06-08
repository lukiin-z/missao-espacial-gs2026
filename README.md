<div align="center">

# 🚀 Controle de Missão Espacial

[![Java](https://img.shields.io/badge/Java-17-orange?style=flat-square&logo=openjdk)](https://openjdk.org/)
[![Spring Boot](https://img.shields.io/badge/Spring_Boot-3.2.5-6DB33F?style=flat-square&logo=spring)](https://spring.io/projects/spring-boot)
[![React Native](https://img.shields.io/badge/React_Native-0.74-61DAFB?style=flat-square&logo=react)](https://reactnative.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.3-3178C6?style=flat-square&logo=typescript)](https://www.typescriptlang.org/)
[![Expo](https://img.shields.io/badge/Expo_SDK-51-000020?style=flat-square&logo=expo)](https://expo.dev/)
[![H2](https://img.shields.io/badge/H2_Database-file_mode-1D4B8F?style=flat-square)](https://www.h2database.com/)

**Global Solution 2026.1 — FIAP — Engenharia de Computação — 3ECR**  
**Disciplina:** Advanced Programming And Mobile Dev

</div>

---

## 👥 Integrantes

| Nome | RM |
|---|---|
| Lucas Baraldi | 555407 |
| Lucas Zolla | 557952 |
| Vitor Pantarotto | 554961 |

---

## 📋 Descrição do Projeto

Sistema integrado de **Controle de Missão Espacial** para monitoramento em tempo real de uma nave. A solução é composta por um **backend REST em Java/Spring Boot** com persistência em banco H2 (modo file) e um **aplicativo mobile em React Native + TypeScript** que consome a API via requisições HTTP.

O sistema gerencia três domínios críticos da missão:

- 🔩 **Sensores e módulos computacionais** — temperatura, pressão, tensão, radiação e outros
- 🛰️ **Sistemas monitorados** — propulsão, suporte de vida, comunicação, navegação, energia e estrutura
- 🚨 **Alertas críticos** — geração, acompanhamento e resolução de incidentes operacionais

---

## 🏗️ Arquitetura

```
missao-espacial/
├── backend/                  # API REST — Spring Boot + H2 File
│   ├── src/main/java/
│   │   └── br/com/fiap/espacial/
│   │       ├── entity/       # Sensor, SistemaMonitorado, AlertaCritico
│   │       ├── repository/   # Spring Data JPA Repositories
│   │       ├── service/      # Regras de negócio
│   │       └── controller/   # Endpoints REST (@CrossOrigin *)
│   └── src/main/resources/
│       └── application.properties
│
└── mobile/                   # App — React Native + TypeScript + Expo
    └── src/
        ├── api/              # Axios — SensorApi, SistemaApi, AlertaApi
        ├── types/            # Interfaces e tipos TypeScript
        ├── screens/          # HomeScreen, Sensores, Sistemas, Alertas
        └── navigation/       # Bottom Tab Navigator
```

---

## ⚙️ Backend — Spring Boot

### Pré-requisitos
- Java 17+
- Maven 3.8+

### Como executar

```bash
cd backend
./mvnw spring-boot:run
```

A API sobe em **`http://localhost:8080`**

| Recurso | URL |
|---|---|
| H2 Console | `http://localhost:8080/h2-console` |
| JDBC URL | `jdbc:h2:file:./data/missao-espacial` |
| Usuário | `sa` |
| Senha | *(vazia)* |

> O banco é criado automaticamente na primeira execução. Os dados persistem em `./data/missao-espacial.mv.db`.

---

### 📡 Endpoints REST

#### `GET /api/sensores` — lista todos os sensores
```json
[
  {
    "id": 1,
    "nome": "Sensor de Temperatura A1",
    "tipo": "TEMPERATURA",
    "status": "ATIVO",
    "valorAtual": 23.5,
    "unidade": "°C",
    "localizacao": "Módulo A — Compartimento 3",
    "criadoEm": "2026-06-08T14:00:00"
  }
]
```

#### `POST /api/sensores` — cadastra novo sensor
```json
{
  "nome": "Sensor de Pressão B2",
  "tipo": "PRESSAO",
  "status": "ATIVO",
  "valorAtual": 101.3,
  "unidade": "kPa",
  "localizacao": "Módulo B — Compartimento 2"
}
```

#### `GET /api/sistemas/criticos` — sistemas com saúde abaixo de 50%
```json
[
  {
    "id": 3,
    "nome": "Sistema de Propulsão Principal",
    "categoria": "PROPULSAO",
    "statusOperacional": "CRITICO",
    "saudePercentual": 32,
    "ultimoEvento": "Falha na válvula de combustível"
  }
]
```

#### `POST /api/alertas` — registra alerta crítico
```json
{
  "nivel": "CRITICO",
  "titulo": "Sobreaquecimento no Módulo de Propulsão",
  "descricao": "Temperatura acima do limite seguro detectada pelo sensor TMP-A1",
  "origem": "Sensor-TMP-A1",
  "codigoReferencia": "ALT-2026-001"
}
```

#### `PATCH /api/alertas/{id}/resolver` — resolve um alerta em aberto
```json
{ "resolvidoPor": "Lucas Zolla — OP-001" }
```

<details>
<summary><strong>Ver todos os endpoints</strong></summary>

#### Sensores — `/api/sensores`
| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/sensores` | Lista todos |
| GET | `/api/sensores?status=ATIVO` | Filtra por status |
| GET | `/api/sensores?tipo=TEMPERATURA` | Filtra por tipo |
| GET | `/api/sensores/{id}` | Busca por ID |
| POST | `/api/sensores` | Cadastra novo |
| PUT | `/api/sensores/{id}` | Atualiza |
| DELETE | `/api/sensores/{id}` | Remove |

#### Sistemas Monitorados — `/api/sistemas`
| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/sistemas` | Lista todos |
| GET | `/api/sistemas?status=CRITICO` | Filtra por status |
| GET | `/api/sistemas/criticos` | Saúde < 50% |
| GET | `/api/sistemas/{id}` | Busca por ID |
| POST | `/api/sistemas` | Cadastra novo |
| PUT | `/api/sistemas/{id}` | Atualiza |
| DELETE | `/api/sistemas/{id}` | Remove |

#### Alertas Críticos — `/api/alertas`
| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/alertas` | Lista todos |
| GET | `/api/alertas/abertos` | Somente em aberto |
| GET | `/api/alertas?nivel=CRITICO` | Filtra por nível |
| GET | `/api/alertas/{id}` | Busca por ID |
| POST | `/api/alertas` | Registra novo alerta |
| PUT | `/api/alertas/{id}` | Atualiza |
| PATCH | `/api/alertas/{id}/resolver` | Resolve o alerta |
| DELETE | `/api/alertas/{id}` | Remove |

</details>

---

## 📱 Mobile — React Native + TypeScript

### Pré-requisitos
- Node.js 18+
- Expo Go no dispositivo físico, **ou** Android Emulator / iOS Simulator

### Como executar

```bash
cd mobile
npm install
npx expo start
```

Pressione `a` para Android Emulator, `i` para iOS Simulator, ou escaneie o QR Code com o app **Expo Go**.

### ⚙️ Configuração da URL da API

Edite `src/api/api.ts` conforme o ambiente:

```typescript
// Android Emulator (padrão no projeto)
const BASE_URL = 'http://10.0.2.2:8080/api';

// iOS Simulator
const BASE_URL = 'http://localhost:8080/api';

// Dispositivo físico (use o IP da sua máquina na rede local)
const BASE_URL = 'http://192.168.x.x:8080/api';
```

### 🖥️ Telas

| Tela | Tab | Funcionalidades |
|---|---|---|
| **Missão** | 🚀 Home | Dashboard com contadores: sensores ativos, sistemas monitorados, alertas em aberto e emergências. Refresh automático via pull-to-refresh. Avisos visuais em vermelho quando há sistemas críticos ou emergências ativas. |
| **Sensores** | 🔩 Sensores | Lista todos os sensores com status colorido (verde/amarelo/vermelho/cinza), leitura atual e localização. Botão `+` abre formulário modal para cadastro (POST). |
| **Sistemas** | ⚙️ Sistemas | Lista sistemas com barra de saúde percentual, badge de status operacional e último evento registrado. Categorias selecionáveis via chips horizontais. |
| **Alertas** | ⚠️ Alertas | Lista com filtro Todos / Em Aberto. Ícone e cor variam por nível (INFO / AVISO / CRÍTICO / EMERGÊNCIA). Botão de resolução abre modal cross-platform com campo de nome do operador. |

---

## 🔗 Repositório

**https://github.com/lukiin-z/missao-espacial-gs2026**

---

## 📌 Decisões Técnicas

| Ponto | Decisão | Motivo |
|---|---|---|
| Banco de dados | H2 modo file (`./data/`) | Requisito do enunciado; sem dependência de banco externo |
| `ddl-auto` | `update` | Tabelas criadas automaticamente; dados persistem entre reinicializações |
| CORS | `@CrossOrigin(origins = "*")` | Permite integração direta com o emulador sem configuração extra |
| HTTP client | Axios + interceptors | Log automático de requests/responses; facilita debug |
| `Alert.prompt` | Substituído por modal próprio | `Alert.prompt` é iOS-only; solução funciona em Android e iOS |
| Navegação | Bottom Tabs | Acesso direto a todos os domínios com um toque |

---

<div align="center">
FIAP — Faculdade de Informática e Administração Paulista<br>
Engenharia de Computação — 3ECR — 2026
</div>
