import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity,
  TextInput, Modal, ActivityIndicator, Alert,
  KeyboardAvoidingView, Platform, ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SistemaApi } from '../api/api';
import { SistemaMonitorado, StatusOperacional } from '../types';

const STATUS_COLORS: Record<StatusOperacional, string> = {
  OPERACIONAL: '#4CAF50',
  DEGRADADO: '#FFB74D',
  CRITICO: '#EF5350',
  OFFLINE: '#607D8B',
};

const CATEGORIAS = ['PROPULSAO', 'SUPORTE_VIDA', 'COMUNICACAO', 'NAVEGACAO', 'ENERGIA', 'ESTRUTURAL'];
const STATUS_OPTIONS: StatusOperacional[] = ['OPERACIONAL', 'DEGRADADO', 'CRITICO', 'OFFLINE'];

export default function SistemasScreen() {
  const [sistemas, setSistemas] = useState<SistemaMonitorado[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  const [nome, setNome] = useState('');
  const [categoria, setCategoria] = useState(CATEGORIAS[0]);
  const [status, setStatus] = useState<StatusOperacional>('OPERACIONAL');
  const [saude, setSaude] = useState('100');
  const [descricao, setDescricao] = useState('');
  const [ultimoEvento, setUltimoEvento] = useState('');

  const carregar = async () => {
    try {
      const res = await SistemaApi.listarTodos();
      setSistemas(res.data);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar os sistemas.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { carregar(); }, []);

  const handleSalvar = async () => {
    if (!nome.trim()) {
      Alert.alert('Atenção', 'O nome do sistema é obrigatório.');
      return;
    }
    setSaving(true);
    try {
      await SistemaApi.cadastrar({
        nome: nome.trim(),
        categoria,
        statusOperacional: status,
        saudePercentual: parseInt(saude) || 100,
        descricao: descricao.trim() || undefined,
        ultimoEvento: ultimoEvento.trim() || undefined,
      });
      setModalVisible(false);
      resetForm();
      await carregar();
      Alert.alert('Sucesso', 'Sistema cadastrado!');
    } catch {
      Alert.alert('Erro', 'Falha ao cadastrar sistema.');
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setNome(''); setCategoria(CATEGORIAS[0]); setStatus('OPERACIONAL');
    setSaude('100'); setDescricao(''); setUltimoEvento('');
  };

  const renderSistema = ({ item }: { item: SistemaMonitorado }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <Text style={styles.cardNome}>{item.nome}</Text>
        <View style={[styles.badge, { backgroundColor: STATUS_COLORS[item.statusOperacional as StatusOperacional] + '22' }]}>
          <Text style={[styles.badgeText, { color: STATUS_COLORS[item.statusOperacional as StatusOperacional] }]}>
            {item.statusOperacional}
          </Text>
        </View>
      </View>
      <Text style={styles.cardCategoria}>{item.categoria.replace('_', ' ')}</Text>

      {/* Barra de saúde */}
      <View style={styles.saudeRow}>
        <Text style={styles.saudeLabel}>Saúde do Sistema</Text>
        <Text style={[styles.saudeValue, {
          color: item.saudePercentual > 70 ? '#4CAF50' : item.saudePercentual > 40 ? '#FFB74D' : '#EF5350',
        }]}>{item.saudePercentual}%</Text>
      </View>
      <View style={styles.saudeBar}>
        <View style={[styles.saudeFill, {
          width: `${item.saudePercentual}%` as any,
          backgroundColor: item.saudePercentual > 70 ? '#4CAF50' : item.saudePercentual > 40 ? '#FFB74D' : '#EF5350',
        }]} />
      </View>

      {item.ultimoEvento && (
        <Text style={styles.evento}>⚡ {item.ultimoEvento}</Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Sistemas Monitorados</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={22} color="#0A0E1A" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#81C784" style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          data={sistemas}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderSistema}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListEmptyComponent={<Text style={styles.emptyText}>Nenhum sistema cadastrado.</Text>}
          onRefresh={carregar}
          refreshing={loading}
        />
      )}

      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Novo Sistema</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField label="Nome *" value={nome} onChangeText={setNome} placeholder="Ex.: Sistema de Propulsão Principal" />

              <Text style={styles.inputLabel}>Categoria</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
                {CATEGORIAS.map((cat) => (
                  <TouchableOpacity
                    key={cat}
                    style={[styles.chipBtn, categoria === cat && styles.chipBtnActive]}
                    onPress={() => setCategoria(cat)}
                  >
                    <Text style={[styles.chipText, categoria === cat && styles.chipTextActive]}>
                      {cat.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>

              <Text style={styles.inputLabel}>Status Operacional</Text>
              <View style={styles.statusRow}>
                {STATUS_OPTIONS.map((s) => (
                  <TouchableOpacity
                    key={s}
                    style={[styles.statusChip, status === s && { backgroundColor: STATUS_COLORS[s] }]}
                    onPress={() => setStatus(s)}
                  >
                    <Text style={[styles.statusChipText, status === s && { color: '#0A0E1A' }]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>

              <InputField label="Saúde (%)" value={saude} onChangeText={setSaude} placeholder="0–100" keyboardType="number-pad" />
              <InputField label="Descrição" value={descricao} onChangeText={setDescricao} placeholder="Descrição do sistema" />
              <InputField label="Último Evento" value={ultimoEvento} onChangeText={setUltimoEvento} placeholder="Ex.: Calibração concluída às 14h30" />
            </ScrollView>

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.btnCancel} onPress={() => { setModalVisible(false); resetForm(); }}>
                <Text style={styles.btnCancelText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.btnSave} onPress={handleSalvar} disabled={saving}>
                {saving ? <ActivityIndicator color="#0A0E1A" /> : <Text style={styles.btnSaveText}>Cadastrar</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

function InputField({ label, value, onChangeText, placeholder, keyboardType }: {
  label: string; value: string; onChangeText: (t: string) => void;
  placeholder?: string; keyboardType?: any;
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={styles.input} value={value} onChangeText={onChangeText}
        placeholder={placeholder} placeholderTextColor="#37474F" keyboardType={keyboardType ?? 'default'}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0A0E1A' },
  topBar: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 20, paddingTop: 56, paddingBottom: 16,
  },
  topBarTitle: { color: '#E3F2FD', fontSize: 20, fontWeight: 'bold' },
  addBtn: { backgroundColor: '#81C784', borderRadius: 22, width: 44, height: 44, justifyContent: 'center', alignItems: 'center' },
  card: { backgroundColor: '#0D1B2A', borderRadius: 12, padding: 16, marginBottom: 12 },
  cardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  cardNome: { flex: 1, color: '#E3F2FD', fontSize: 15, fontWeight: '600', marginRight: 8 },
  badge: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 20 },
  badgeText: { fontSize: 11, fontWeight: '700' },
  cardCategoria: { color: '#546E7A', fontSize: 12, marginBottom: 12, letterSpacing: 0.5 },
  saudeRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  saudeLabel: { color: '#90A4AE', fontSize: 12 },
  saudeValue: { fontSize: 12, fontWeight: '700' },
  saudeBar: { height: 6, backgroundColor: '#1A2744', borderRadius: 3, marginBottom: 10, overflow: 'hidden' },
  saudeFill: { height: 6, borderRadius: 3 },
  evento: { color: '#546E7A', fontSize: 12 },
  emptyText: { color: '#37474F', textAlign: 'center', marginTop: 48, fontSize: 15 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalBox: { backgroundColor: '#0D1B2A', borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24, maxHeight: '90%' },
  modalTitle: { color: '#E3F2FD', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  inputLabel: { color: '#90A4AE', fontSize: 12, marginBottom: 6, letterSpacing: 0.5 },
  input: { backgroundColor: '#0A0E1A', borderRadius: 10, padding: 14, color: '#E3F2FD', fontSize: 14, borderWidth: 1, borderColor: '#1A2744' },
  chipBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20, backgroundColor: '#0A0E1A', marginRight: 8, borderWidth: 1, borderColor: '#1A2744' },
  chipBtnActive: { backgroundColor: '#1565C0', borderColor: '#1565C0' },
  chipText: { color: '#90A4AE', fontSize: 12 },
  chipTextActive: { color: '#E3F2FD', fontWeight: '600' },
  statusRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  statusChip: { paddingHorizontal: 12, paddingVertical: 7, borderRadius: 8, backgroundColor: '#0A0E1A', borderWidth: 1, borderColor: '#1A2744' },
  statusChipText: { color: '#90A4AE', fontSize: 12 },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  btnCancel: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', borderWidth: 1, borderColor: '#1A2744' },
  btnCancelText: { color: '#90A4AE', fontWeight: '600' },
  btnSave: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', backgroundColor: '#81C784' },
  btnSaveText: { color: '#0A0E1A', fontWeight: '700' },
});
