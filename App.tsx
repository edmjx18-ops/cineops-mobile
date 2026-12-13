import React, { useEffect, useState } from 'react';
import {
  Alert,
  FlatList,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import * as SQLite from 'expo-sqlite';

interface Incidencia {
  id: number;
  folio: string;
  sala: string;
  categoria: string;
  descripcion: string;
  estatus: string;
}

const db = SQLite.openDatabaseSync('cineops_local.db');

export default function App() {
  const [sala, setSala] = useState('');
  const [categoria, setCategoria] = useState('Proyección');
  const [descripcion, setDescripcion] = useState('');
  const [incidencias, setIncidencias] = useState<Incidencia[]>([]);

  const inicializarDB = () => {
    db.execSync(`
      CREATE TABLE IF NOT EXISTS incidencias (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        folio TEXT NOT NULL,
        sala TEXT NOT NULL,
        categoria TEXT NOT NULL,
        descripcion TEXT NOT NULL,
        estatus TEXT NOT NULL
      );
    `);
    cargarIncidencias();
  };

  const cargarIncidencias = () => {
    const rows = db.getAllSync<Incidencia>(
      'SELECT * FROM incidencias ORDER BY id DESC;'
    );
    setIncidencias(rows);
  };

  useEffect(() => {
    inicializarDB();
  }, []);

  const registrarIncidencia = () => {
    if (!sala.trim() || !descripcion.trim()) {
      Alert.alert(
        'Validación de seguridad',
        'Los campos Sala y Descripción son obligatorios para registrar un ticket.'
      );
      return;
    }

    const folio = `COP-${Math.floor(1000 + Math.random() * 9000)}`;
    db.runSync(
      'INSERT INTO incidencias (folio, sala, categoria, descripcion, estatus) VALUES (?, ?, ?, ?, ?);',
      [folio, sala.trim(), categoria, descripcion.trim(), 'Abierta']
    );

    setSala('');
    setDescripcion('');
    cargarIncidencias();
  };

  const alternarEstatus = (item: Incidencia) => {
    const nuevoEstatus = item.estatus === 'Abierta' ? 'Resuelta' : 'Abierta';
    db.runSync('UPDATE incidencias SET estatus = ? WHERE id = ?;', [
      nuevoEstatus,
      item.id,
    ]);
    cargarIncidencias();
  };

  const eliminarIncidencia = (id: number) => {
    db.runSync('DELETE FROM incidencias WHERE id = ?;', [id]);
    cargarIncidencias();
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0B1F3A" />
      <View style={styles.header}>
        <Text style={styles.headerTitle}>CinéOps Mobile</Text>
        <Text style={styles.headerSubtitle}>
          Exhibidora Mexicana Cinépolis • Gestión Operativa B2E
        </Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Nuevo Ticket de Incidencia</Text>

        <TextInput
          style={styles.input}
          placeholder="Sala / Área (ej. Sala 04 IMAX)"
          placeholderTextColor="#64748B"
          value={sala}
          onChangeText={setSala}
          maxLength={40}
        />

        <View style={styles.chipRow}>
          {['Proyección', 'Audio', 'Clima', 'Limpieza'].map((cat) => (
            <TouchableOpacity
              key={cat}
              style={[styles.chip, categoria === cat && styles.chipActive]}
              onPress={() => setCategoria(cat)}
            >
              <Text
                style={[
                  styles.chipText,
                  categoria === cat && styles.chipTextActive,
                ]}
              >
                {cat}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TextInput
          style={[styles.input, styles.textArea]}
          placeholder="Descripción técnica de la falla..."
          placeholderTextColor="#64748B"
          value={descripcion}
          onChangeText={setDescripcion}
          multiline
          maxLength={180}
        />

        <TouchableOpacity style={styles.primaryBtn} onPress={registrarIncidencia}>
          <Text style={styles.primaryBtnText}>Registrar Incidencia (SQLite)</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.listHeader}>
        Bitácora Local ({incidencias.length} registros)
      </Text>

      <FlatList
        data={incidencias}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Sin incidencias registradas en este turno.
          </Text>
        }
        renderItem={({ item }) => (
          <View style={styles.ticket}>
            <View style={styles.ticketTop}>
              <Text style={styles.folio}>
                {item.folio} • {item.sala}
              </Text>
              <Text
                style={[
                  styles.badge,
                  item.estatus === 'Resuelta'
                    ? styles.badgeDone
                    : styles.badgeOpen,
                ]}
              >
                {item.estatus}
              </Text>
            </View>
            <Text style={styles.catLabel}>Área: {item.categoria}</Text>
            <Text style={styles.descText}>{item.descripcion}</Text>
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.secondaryBtn}
                onPress={() => alternarEstatus(item)}
              >
                <Text style={styles.secondaryBtnText}>Cambiar Estatus</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => eliminarIncidencia(item.id)}
              >
                <Text style={styles.deleteBtnText}>Eliminar</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },
  header: { backgroundColor: '#0B1F3A', padding: 16, paddingTop: 20 },
  headerTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '700' },
  headerSubtitle: { color: '#F59E0B', fontSize: 12, marginTop: 2 },
  card: {
    backgroundColor: '#FFFFFF',
    margin: 12,
    padding: 14,
    borderRadius: 10,
    elevation: 2,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
  },
  textArea: { minHeight: 56, textAlignVertical: 'top' },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 10 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: '#E2E8F0',
  },
  chipActive: { backgroundColor: '#0B1F3A' },
  chipText: { fontSize: 12, color: '#334155', fontWeight: '600' },
  chipTextActive: { color: '#FFFFFF' },
  primaryBtn: {
    backgroundColor: '#1D4ED8',
    paddingVertical: 11,
    borderRadius: 8,
    alignItems: 'center',
  },
  primaryBtnText: { color: '#FFFFFF', fontWeight: '700', fontSize: 14 },
  listHeader: {
    marginHorizontal: 14,
    marginBottom: 6,
    fontSize: 14,
    fontWeight: '700',
    color: '#1E293B',
  },
  listContent: { paddingHorizontal: 12, paddingBottom: 24 },
  emptyText: { textAlign: 'center', color: '#64748B', marginTop: 20 },
  ticket: {
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#0B1F3A',
  },
  ticketTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  folio: { fontWeight: '700', color: '#0F172A', fontSize: 13 },
  badge: {
    fontSize: 11,
    fontWeight: '700',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeOpen: { backgroundColor: '#FEF3C7', color: '#92400E' },
  badgeDone: { backgroundColor: '#DCFCE7', color: '#166534' },
  catLabel: { fontSize: 12, color: '#475569', marginTop: 4 },
  descText: { fontSize: 13, color: '#1E293B', marginTop: 4 },
  actionRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  secondaryBtn: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  secondaryBtnText: { fontSize: 12, fontWeight: '600', color: '#0F172A' },
  deleteBtn: {
    backgroundColor: '#FEE2E2',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
  },
  deleteBtnText: { fontSize: 12, fontWeight: '600', color: '#991B1B' },
});
