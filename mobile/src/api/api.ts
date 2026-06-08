import axios from 'axios';
import { Sensor, SistemaMonitorado, AlertaCritico } from '../types';

// ==========================================================
//  Configuração da API
//  Altere BASE_URL para o IP da sua máquina ao testar
//  no dispositivo físico ou emulador Android
// ==========================================================
const BASE_URL = 'http://10.0.2.2:8080/api'; // Android Emulator → localhost
// const BASE_URL = 'http://localhost:8080/api'; // iOS Simulator

const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ── Interceptor de log ────────────────────────────────────
api.interceptors.request.use((config) => {
  console.log(`[API] ${config.method?.toUpperCase()} ${config.url}`);
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('[API Error]', error?.response?.data || error.message);
    return Promise.reject(error);
  }
);

// ==========================================================
//  Sensores
// ==========================================================
export const SensorApi = {
  listarTodos: () => api.get<Sensor[]>('/sensores'),
  buscarPorId: (id: number) => api.get<Sensor>(`/sensores/${id}`),
  buscarPorStatus: (status: string) => api.get<Sensor[]>(`/sensores?status=${status}`),
  cadastrar: (sensor: Omit<Sensor, 'id' | 'criadoEm' | 'atualizadoEm'>) =>
    api.post<Sensor>('/sensores', sensor),
  atualizar: (id: number, sensor: Partial<Sensor>) =>
    api.put<Sensor>(`/sensores/${id}`, sensor),
  deletar: (id: number) => api.delete(`/sensores/${id}`),
};

// ==========================================================
//  Sistemas Monitorados
// ==========================================================
export const SistemaApi = {
  listarTodos: () => api.get<SistemaMonitorado[]>('/sistemas'),
  buscarPorId: (id: number) => api.get<SistemaMonitorado>(`/sistemas/${id}`),
  listarCriticos: () => api.get<SistemaMonitorado[]>('/sistemas/criticos'),
  cadastrar: (sistema: Omit<SistemaMonitorado, 'id' | 'criadoEm' | 'ultimaAtualizacao'>) =>
    api.post<SistemaMonitorado>('/sistemas', sistema),
  atualizar: (id: number, sistema: Partial<SistemaMonitorado>) =>
    api.put<SistemaMonitorado>(`/sistemas/${id}`, sistema),
  deletar: (id: number) => api.delete(`/sistemas/${id}`),
};

// ==========================================================
//  Alertas Críticos
// ==========================================================
export const AlertaApi = {
  listarTodos: () => api.get<AlertaCritico[]>('/alertas'),
  listarAbertos: () => api.get<AlertaCritico[]>('/alertas/abertos'),
  buscarPorId: (id: number) => api.get<AlertaCritico>(`/alertas/${id}`),
  buscarPorNivel: (nivel: string) => api.get<AlertaCritico[]>(`/alertas?nivel=${nivel}`),
  registrar: (alerta: Omit<AlertaCritico, 'id' | 'geradoEm' | 'situacao'>) =>
    api.post<AlertaCritico>('/alertas', alerta),
  atualizar: (id: number, alerta: Partial<AlertaCritico>) =>
    api.put<AlertaCritico>(`/alertas/${id}`, alerta),
  resolver: (id: number, resolvidoPor: string) =>
    api.patch<AlertaCritico>(`/alertas/${id}/resolver`, { resolvidoPor }),
  deletar: (id: number) => api.delete(`/alertas/${id}`),
};

export default api;
