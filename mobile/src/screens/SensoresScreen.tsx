import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { SensorApi } from '../api/api';
import { Sensor, SensorStatus } from '../types';

const STATUS_COLORS: Record<SensorStatus, string> = {
  ATIVO: '#4CAF50',
  INATIVO: '#607D8B',
  FALHA: '#EF5350',
  STANDBY: '#FFB74D',
};

export default function SensoresScreen() {
  const [sensores, setSensores] = useState<Sensor[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalVisible, setModalVisible] = useState(false);
  const [saving, setSaving] = useState(false);

  // Formulário
  const [nome, setNome] = useState('');
  const [tipo, setTipo] = useState('');
  const [unidade, setUnidade] = useState('');
  const [localizacao, setLocalizacao] = useState('');
  const [valorAtual, setValorAtual] = useState('');

  const carregarSensores = async () => {
    try {
      const response = await SensorApi.listarTodos();
      setSensores(response.data);
    } catch {
      Alert.alert('Erro', 'Não foi possível carregar os sensores.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    carregarSensores();
  }, []);

  const handleSalvar = async () => {
    if (!nome.trim() || !tipo.trim()) {
      Alert.alert('Atenção', 'Nome e tipo do sensor são obrigatórios.');
      return;
    }
    setSaving(true);
    try {
      await SensorApi.cadastrar({
        nome: nome.trim(),
        tipo: tipo.trim(),
        status: 'ATIVO',
        unidade: unidade.trim() || undefined,
        localizacao: localizacao.trim() || undefined,
        valorAtual: valorAtual ? parseFloat(valorAtual) : undefined,
      });
      setModalVisible(false);
      resetForm();
      await carregarSensores();
      Alert.alert('Sucesso', 'Sensor cadastrado com sucesso!');
    } catch {
      Alert.alert('Erro', 'Falha ao cadastrar sensor.');
    } finally {
      setSaving(false);
    }
  };

  const resetForm = () => {
    setNome('');
    setTipo('');
    setUnidade('');
    setLocalizacao('');
    setValorAtual('');
  };

  const renderSensor = ({ item }: { item: Sensor }) => (
    <View style={styles.card}>
      <View style={styles.cardHeader}>
        <View style={[styles.statusDot, { backgroundColor: STATUS_COLORS[item.status] ?? '#607D8B' }]} />
        <Text style={styles.cardNome}>{item.nome}</Text>
        <Text style={[styles.cardStatus, { color: STATUS_COLORS[item.status] ?? '#607D8B' }]}>
          {item.status}
        </Text>
      </View>
      <Text style={styles.cardTipo}>Tipo: {item.tipo}</Text>
      {item.valorAtual !== undefined && (
        <Text style={styles.cardValor}>
          Leitura: <Text style={styles.cardValorBold}>{item.valorAtual} {item.unidade ?? ''}</Text>
        </Text>
      )}
      {item.localizacao && (
        <Text style={styles.cardLocal}>📍 {item.localizacao}</Text>
      )}
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <Text style={styles.topBarTitle}>Sensores & Módulos</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setModalVisible(true)}>
          <Ionicons name="add" size={22} color="#0A0E1A" />
        </TouchableOpacity>
      </View>

      {loading ? (
        <ActivityIndicator color="#4FC3F7" style={{ marginTop: 48 }} />
      ) : (
        <FlatList
          data={sensores}
          keyExtractor={(item) => String(item.id)}
          renderItem={renderSensor}
          contentContainerStyle={{ padding: 16, paddingBottom: 100 }}
          ListEmptyComponent={
            <Text style={styles.emptyText}>Nenhum sensor cadastrado.</Text>
          }
          onRefresh={carregarSensores}
          refreshing={loading}
        />
      )}

      {/* Modal de cadastro */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalOverlay}>
          <View style={styles.modalBox}>
            <Text style={styles.modalTitle}>Novo Sensor</Text>
            <ScrollView showsVerticalScrollIndicator={false}>
              <InputField label="Nome *" value={nome} onChangeText={setNome} placeholder="Ex.: Sensor de Temperatura A1" />
              <InputField label="Tipo *" value={tipo} onChangeText={setTipo} placeholder="Ex.: TEMPERATURA, PRESSAO, TENSAO" />
              <InputField label="Valor Atual" value={valorAtual} onChangeText={setValorAtual} placeholder="Ex.: 23.5" keyboardType="decimal-pad" />
              <InputField label="Unidade" value={unidade} onChangeText={setUnidade} placeholder="Ex.: °C, bar, V" />
              <InputField label="Localização" value={localizacao} onChangeText={setLocalizacao} placeholder="Ex.: Módulo A — Compartimento 3" />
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

function InputField({
  label, value, onChangeText, placeholder, keyboardType,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  keyboardType?: 'default' | 'decimal-pad';
}) {
  return (
    <View style={{ marginBottom: 14 }}>
      <Text style={styles.inputLabel}>{label}</Text>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#37474F"
        keyboardType={keyboardType ?? 'default'}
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
  addBtn: {
    backgroundColor: '#4FC3F7', borderRadius: 22, width: 44, height: 44,
    justifyContent: 'center', alignItems: 'center',
  },
  card: {
    backgroundColor: '#0D1B2A', borderRadius: 12, padding: 16,
    marginBottom: 12, borderLeftWidth: 3, borderLeftColor: '#1565C0',
  },
  cardHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 8, gap: 8 },
  statusDot: { width: 10, height: 10, borderRadius: 5 },
  cardNome: { flex: 1, color: '#E3F2FD', fontSize: 15, fontWeight: '600' },
  cardStatus: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
  cardTipo: { color: '#90A4AE', fontSize: 13, marginBottom: 4 },
  cardValor: { color: '#90A4AE', fontSize: 13 },
  cardValorBold: { color: '#4FC3F7', fontWeight: '600' },
  cardLocal: { color: '#546E7A', fontSize: 12, marginTop: 4 },
  emptyText: { color: '#37474F', textAlign: 'center', marginTop: 48, fontSize: 15 },
  modalOverlay: { flex: 1, justifyContent: 'flex-end', backgroundColor: 'rgba(0,0,0,0.7)' },
  modalBox: {
    backgroundColor: '#0D1B2A', borderTopLeftRadius: 24, borderTopRightRadius: 24,
    padding: 24, maxHeight: '85%',
  },
  modalTitle: { color: '#E3F2FD', fontSize: 18, fontWeight: 'bold', marginBottom: 20 },
  inputLabel: { color: '#90A4AE', fontSize: 12, marginBottom: 6, letterSpacing: 0.5 },
  input: {
    backgroundColor: '#0A0E1A', borderRadius: 10, padding: 14,
    color: '#E3F2FD', fontSize: 14, borderWidth: 1, borderColor: '#1A2744',
  },
  modalButtons: { flexDirection: 'row', gap: 12, marginTop: 20 },
  btnCancel: {
    flex: 1, padding: 16, borderRadius: 12, alignItems: 'center',
    borderWidth: 1, borderColor: '#1A2744',
  },
  btnCancelText: { color: '#90A4AE', fontWeight: '600' },
  btnSave: {
    flex: 1, padding: 16, borderRadius: 12, alignItems: 'center',
    backgroundColor: '#4FC3F7',
  },
  btnSaveText: { color: '#0A0E1A', fontWeight: '700' },
});
