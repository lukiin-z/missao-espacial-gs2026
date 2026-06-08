import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SensorApi, SistemaApi, AlertaApi } from '../api/api';

interface DashboardData {
  totalSensores: number;
  sensoresAtivos: number;
  totalSistemas: number;
  sistemasCriticos: number;
  alertasAbertos: number;
  alertasEmergencia: number;
}

export default function HomeScreen() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const carregarDashboard = async () => {
    try {
      const [sensores, sistemas, alertas] = await Promise.all([
        SensorApi.listarTodos(),
        SistemaApi.listarTodos(),
        AlertaApi.listarAbertos(),
      ]);

      const sensoresAtivos = sensores.data.filter((s) => s.status === 'ATIVO').length;
      const sistemasCriticos = sistemas.data.filter(
        (s) => s.statusOperacional === 'CRITICO' || s.statusOperacional === 'OFFLINE'
      ).length;
      const alertasEmergencia = alertas.data.filter((a) => a.nivel === 'EMERGENCIA').length;

      setData({
        totalSensores: sensores.data.length,
        sensoresAtivos,
        totalSistemas: sistemas.data.length,
        sistemasCriticos,
        alertasAbertos: alertas.data.length,
        alertasEmergencia,
      });
    } catch (err) {
      console.error('Erro ao carregar dashboard:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    carregarDashboard();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    carregarDashboard();
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#4FC3F7" />
        <Text style={styles.loadingText}>Conectando ao Centro de Missão...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4FC3F7" />}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>🚀 Centro de Missão Espacial</Text>
        <Text style={styles.headerSubtitle}>Sistema de Controle — VisionEPI Space</Text>
      </View>

      {/* Status geral */}
      <View style={styles.statusBadge}>
        <Ionicons name="radio-button-on" size={12} color="#4CAF50" />
        <Text style={styles.statusText}>MISSÃO EM ANDAMENTO</Text>
      </View>

      {/* Cards */}
      <Text style={styles.sectionTitle}>Visão Geral</Text>

      <View style={styles.row}>
        <Card
          icon="hardware-chip"
          color="#4FC3F7"
          label="Sensores"
          value={`${data?.sensoresAtivos ?? 0}/${data?.totalSensores ?? 0}`}
          sublabel="ativos"
        />
        <Card
          icon="settings"
          color="#81C784"
          label="Sistemas"
          value={String(data?.totalSistemas ?? 0)}
          sublabel="monitorados"
        />
      </View>

      <View style={styles.row}>
        <Card
          icon="warning"
          color={data && data.alertasAbertos > 0 ? '#FFB74D' : '#81C784'}
          label="Alertas"
          value={String(data?.alertasAbertos ?? 0)}
          sublabel="em aberto"
        />
        <Card
          icon="alert-circle"
          color={data && data.alertasEmergencia > 0 ? '#EF5350' : '#81C784'}
          label="Emergências"
          value={String(data?.alertasEmergencia ?? 0)}
          sublabel="ativas"
        />
      </View>

      {/* Avisos */}
      {data && data.sistemasCriticos > 0 && (
        <View style={[styles.alertBox, { borderColor: '#EF5350' }]}>
          <Ionicons name="alert-circle" size={20} color="#EF5350" />
          <Text style={styles.alertBoxText}>
            {data.sistemasCriticos} sistema(s) em estado crítico ou offline
          </Text>
        </View>
      )}

      {data && data.alertasEmergencia > 0 && (
        <View style={[styles.alertBox, { borderColor: '#FF7043' }]}>
          <Ionicons name="flame" size={20} color="#FF7043" />
          <Text style={styles.alertBoxText}>
            {data.alertasEmergencia} alerta(s) de emergência requerem atenção imediata
          </Text>
        </View>
      )}

      <View style={styles.footer}>
        <Text style={styles.footerText}>FIAP — Engenharia de Computação — 3ECR</Text>
        <Text style={styles.footerText}>Global Solution 2026.1</Text>
      </View>
    </ScrollView>
  );
}

// ── Card Component ──────────────────────────────────────────
interface CardProps {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  label: string;
  value: string;
  sublabel: string;
}

function Card({ icon, color, label, value, sublabel }: CardProps) {
  return (
    <View style={[styles.card, { borderTopColor: color }]}>
      <Ionicons name={icon} size={28} color={color} />
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
      <Text style={styles.cardSublabel}>{sublabel}</Text>
    </View>
  );
}

// ── Styles ──────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0A0E1A' },
  loadingText: { color: '#4FC3F7', marginTop: 12, fontSize: 14 },
  header: { padding: 24, paddingTop: 48 },
  headerTitle: { fontSize: 22, fontWeight: 'bold', color: '#E3F2FD' },
  headerSubtitle: { fontSize: 13, color: '#607D8B', marginTop: 4 },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 24,
    marginBottom: 24,
    backgroundColor: '#0D1B2A',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    alignSelf: 'flex-start',
    gap: 6,
  },
  statusText: { color: '#4CAF50', fontSize: 12, fontWeight: '600', letterSpacing: 1 },
  sectionTitle: { color: '#90A4AE', fontSize: 13, marginHorizontal: 24, marginBottom: 12, letterSpacing: 1 },
  row: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 12, gap: 12 },
  card: {
    flex: 1,
    backgroundColor: '#0D1B2A',
    borderRadius: 12,
    padding: 20,
    borderTopWidth: 3,
    alignItems: 'center',
    gap: 4,
  },
  cardValue: { fontSize: 28, fontWeight: 'bold', color: '#E3F2FD', marginTop: 8 },
  cardLabel: { fontSize: 14, color: '#90A4AE', fontWeight: '600' },
  cardSublabel: { fontSize: 11, color: '#546E7A' },
  alertBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0D1B2A',
    borderRadius: 10,
    borderWidth: 1,
    marginHorizontal: 16,
    marginBottom: 10,
    padding: 14,
    gap: 10,
  },
  alertBoxText: { flex: 1, color: '#CFD8DC', fontSize: 13 },
  footer: { padding: 24, alignItems: 'center', gap: 4, marginTop: 8 },
  footerText: { color: '#37474F', fontSize: 11 },
});
