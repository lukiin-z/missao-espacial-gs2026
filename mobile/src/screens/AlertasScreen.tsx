import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AlertaApi } from '../api/api';
import { AlertaCritico, NivelAlerta } from '../types';

const NIVEL_COLORS: Record<NivelAlerta, string> = {
  INFO: '#4FC3F7',
  AVISO: '#FFB74D',
  CRITICO: '#EF5350',
  EMERGENCIA: '#FF1744',
};

const NIVEL_ICONS: Record<NivelAlerta, keyof typeof Ionicons.glyphMap> = {
  INFO: 'information-circle',
  AVISO: 'warning',
  CRITICO: 'alert-circle',
  EMERGENCIA: 'flame',
};

const NIVEIS: NivelAlerta[] = ['INFO', 'AVISO', 'CRITICO', 'EMERGENCIA'];

export default function AlertasScreen() {
  const [alertas, setAlertas] = useState<AlertaCritico[]>([]);
  const [loading, setLoading] = useState(true);
  const [soAbertos, setSoAbertos] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [nivel, setNivel] = useState<NivelAlerta>('AVISO');
  const [titulo, setTitulo] = useState('');
  const [descricao, setDescricao] = useState('');
  const [origem, setOrigem] = useState('');
  const [codigo, setCodigo] = useState('');

  // Modal de resolução (substitui Alert.prompt — iOS-only)
  const [resolverModalVisible, setResolverModalVisible] = useState(false);
  const [alertaParaResolver, setAlertaParaResolver] = useState<number | null>(null);
  const [nomeOperador, setNomeOperador] = useState('');

  const carregar = async () => {
    try {
      const res = soAbertos
        ? await AlertaApi.listarAbertos()
        : await AlertaApi.listarTodos();
      setAlertas(res.data);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar os alertas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, [soAbertos]);

  const handleSalvar = async () => {
    if (!titulo.trim() || !descricao.trim()) {
      Alert.alert('Atenção', 'Título e descrição são obrigatórios.');
      return;
    }
    setSaving(true);
    try {
      await AlertaApi.registrar({
        nivel,
        titulo: titulo.trim(),
        descricao: descricao.trim(),
        origem: origem.trim() || undefined,
        codigoReferencia: codigo.trim() || undefined,
      });
      setModalVisible(false);
      resetForm();
      await carregar();
      Alert.alert('Alerta registrado', 'O alerta foi gerado com sucesso.');
    } catch {
      Alert.alert('Erro', 'Falha ao registrar alerta.');
    } finally {
      setSaving(false);
    }
  };

  const handleResolver = (id: number) => {
    setAlertaParaResolver(id);
    setNomeOperador('');
    setResolverModalVisible(true);
  };

  const confirmarResolucao = async () => {
    if (!nomeOperador.trim()) {
      Alert.alert('Atenção', 'Informe o nome do operador.');
      return;
    }
    try {
      await AlertaApi.resolver(alertaParaResolver!, nomeOperador.trim());
      setResolverModalVisible(false);
      setAlertaParaResolver(null);
      await carregar();
      Alert.alert('Resolvido', 'Alerta marcado como resolvido.');
    } catch {
      Alert.alert('Erro', 'Não foi possível resolver o alerta.');
    }
  };

  const resetForm = () => {
    setNivel('AVISO'); setTitulo(''); setDescricao('');
    setOrigem(''); setCodigo('');
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return '';
    const d = new Date(dateStr);
    return d.toLocaleString('pt-BR');
  };

  const renderAlerta = ({ item }: { item: AlertaCritico }) => {
    const cor = NIVEL_COLORS[item.nivel as NivelAlerta] ?? '#607D8B';
    const icone = NIVEL_ICONS[item.nivel as NivelAlerta] ?? 'alert-circle';
    const aberto = item.situacao === 'ABERTO';

    return (
      <View style={[styles.card, { borderLeftColor: cor }]}>
        <View style={styles.cardHeader}>
          <Ionicons name={icone} size={18} color={cor} />
          <Text style={[styles.nivelText, { color: cor }]}>{item.nivel}</Text>
          <View style={[styles.situacaoBadge, { backgroundColor: aberto ? '#EF535033' : '#4CAF5033' }]}>
            <Text style={[styles.situacaoText, { color: aberto ? '#EF5350' : '#4CAF50' }]}>
              {item.situacao}
            </Text>
          </View>
        </View>

        <Text style={styles.cardTitulo}>{item.titulo}</Text>
        <Text style={styles.cardDescricao}>{item.descricao}</Text>

        {item.origem && <Text style={styles.cardMeta}>Origem: {item.origem}</Text>}
        {item.codigoReferencia && <Text style={styles.cardMeta}>Cód: {item.codigoReferencia}</Text>}
        <Text style={styles.cardMeta}>Gerado em: {formatDate(item.geradoEm)}</Text>

        {aberto && (
          <TouchableOpacity style={styles.resolverBtn} onPress={() => handleResolver(item.id!)}>
            <Ionicons name="checkmark-circle-outline" size={16} color="#4CAF50" />
            <Text style={styles.resolverText}>Marcar como Resolvido</Text>
          </TouchableOpacity>
        )}
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Alertas Críticos</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={22} color="#0A0E1A" />
        </TouchableOpacity>
      </View>

      {/* Filtro */}
      <View style={styles.filtroRow}>
        <TouchableOpacity
          style={[styles.filtroBtn, !soAbertos && styles.filtroBtnActive]}
          onPress={() => setSoAbertos(false)}
        >
          <Text style={[styles.filtroText, !soAbertos && styles.filtroTextActive]}>Todos</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.filtroBtn, soAbertos && styles.filtroBtnActive]}
          onPress={() => setSoAbertos(true)}
        >
          <Text style={[styles.filtroText, soAbertos && styles.filtroTextActive]}>Em Aberto</Text>
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#EF5350" style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          data={alertas}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderAlerta}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhum alerta encontrado.</Text>}
          onRefresh={carregar}
          refreshing={loading}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Registrar Alerta</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>Nível do Alerta</Text>
              <View style={styles.nivelRow}>
                {NIVEIS.map((n) => (
                  <TouchableOpacity
                    key={n}
                    style={[styles.nivelChip, nivel === n && { backgroundColor: NIVEL_COLORS[n] }]}
                    onPress={() => setNivel(n)}
                  >
                    <Text style={[styles.nivelChipText, nivel === n && { color: '#0A0E1A', fontWeight: '700' }]}>{n}</Text>
                  </TouchableOpacity>
                ))}
              </View>
              <InputField label="Título *" value={titulo} onChangeText={setTitulo} placeholder="Ex.: Falha no sistema de refrigeração" />
              <InputField label="Descrição *" value={descricao} onChangeText={setDescricao} placeholder="Descreva o evento em detalhes" multiline />
              <InputField label="Origem" value={origem} onChangeText={setOrigem} placeholder="Ex.: Sensor-TMP-A1 / Sistema de Propulsão" />
              <InputField label="Código de Referência" value={codigo} onChangeText={setCodigo} placeholder="Ex.: ALT-2026-001" />
            </ScrollView>
            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.btnCancel} onPress={() => { setModalVisible(false); resetForm(); }}>
                <Text style={styles.btnCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnSave, { backgroundColor: NIVEL_COLORS[nivel] }]} onPress={handleSalvar} disabled={saving}>
                {saving ? <ActivityIndicator color="#0A0E1A" /> : <Text style={styles.btnSaveText}>Registrar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Modal de resolução — cross-platform (Alert.prompt é iOS-only) */}
      <Modal visible={resolverModalVisible} animationType="fade" transparent>
        <View style={styles.resolverOverlay}>
          <View style={styles.resolverBox}>
            <Text style={styles.modalTitle}>Resolver Alerta</Text>
            <Text style={styles.resolverSubtitle}>Informe seu nome ou ID de operador</Text>
            <TextInput
              style={[styles.input, { marginTop: 12 }]}
              value={nomeOperador}
              onChangeText={setNomeOperador}
              placeholder="Ex.: Lucas Zolla / OP-001"
              placeholderTextColor="#37474F"
              autoFocus
            />
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.btnCancel}
                onPress={() => { setResolverModalVisible(false); setAlertaParaResolver(null); }}
              >
                <Text style={styles.btnCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.btnSave, { backgroundColor: '#4CAF50' }]} onPress={confirmarResolucao}>
                <Text style={styles.btnSaveText}>Confirmar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

function InputField({ label, value, onChangeText, placeholder, multiline }: {
  label: string; value: string; onChangeText: (t: string) => void;
  placeholder?: string; multiline?: boolean;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={[styles.input, multiline && { height: 80, textAlignVertical: 'top' }]}
        value={value} onChangeText={onChangeText}
        placeholder={placeholder} placeholderTextColor="#37474F" multiline={multiline}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16 },
  topBarTitle: { color: '#E3F2FD', fontSize: 20, fontWeight: 'bold' },
  addBtn: { backgroundColor: '#EF5350', borderRadius: 22, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  filtroRow: { flexDirection: 'row', paddingHorizontal: 16, marginBottom: 8, gap: 8 },
  filtroBtn: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, borderWidth: 1, borderColor: '#1A2744' },
  filtroBtnActive: { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  filtroText: { color: '#607D8B', fontSize: 13 },
  filtroTextActive: { color: '#E3F2FD', fontWeight: '600' },
  card: { backgroundColor: '#0D1B2A', borderRadius: 12, padding: 16, marginBottom: 12, borderLeftWidth: 4 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 },
  nivelText: { fontWeight: '700', fontSize: 12, letterSpacing: 0.5 },
  situacaoBadge: { marginLeft: 'auto', paddingHorizontal: 10, paddingVertical: 3, borderRadius: 20 },
  situacaoText: { fontSize: 11, fontWeight: '600' },
  cardTitulo: { color: '#E3F2FD', fontSize: 15, fontWeight: '600', marginBottom: 6 },
  cardDescricao: { color: '#90A4AE', fontSize: 13, marginBottom: 8 },
  cardMeta: { color: '#546E7A', fontSize: 11, marginBottom: 2 },
  resolverBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: '#1A2744' },
  resolverText: { color: '#4CAF50', fontSize: 13, fontWeight: '600' },
  emptyText: { color: '#37474F', textAlign: 'center', marginTop: 48, fontSize: 15 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalBox: { backgroundColor: '#0D1B2A', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalTitle: { color: '#E3F2FD', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  inputLabel: { color: '#90A4AE', fontSize: 12, marginBottom: 6, letterSpacing: 0.5 },
  input: { backgroundColor: '#0A0E1A', borderRadius: 10, padding: 14, color: '#E3F2FD', fontSize: 14, borderWidth: 1, borderColor: '#1A2744' },
  nivelRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 16 },
  nivelChip: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8, backgroundColor: '#0A0E1A', borderWidth: 1, borderColor: '#1A2744' },
  nivelChipText: { color: '#90A4AE', fontSize: 12 },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  btnCancel: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#1A2744' },
  btnCancelText: { color: '#90A4AE', fontWeight: '600' },
  btnSave: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center' },
  btnSaveText: { color: '#0A0E1A', fontWeight: '700' },
  resolverOverlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.75)', padding: 24 },
  resolverBox: { backgroundColor: '#0D1B2A', borderRadius: 16, padding: 24, width: '100%' },
  resolverSubtitle: { color: '#90A4AE', fontSize: 13, marginTop: 4 },
});
