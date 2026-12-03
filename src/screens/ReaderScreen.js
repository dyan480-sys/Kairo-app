import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Platform } from 'react-native';
import { COLORS } from '../theme/theme';

export default function ReaderScreen({ route, navigation }) {
  const pdfUrl = route.params?.pdfUrl || '';
  const titulo = route.params?.titulo || 'Capítulo';
  const [pagina, setPagina] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const esUrlWeb = pdfUrl.startsWith('http');

  const goToPrevPage = () => setPagina((p) => Math.max(1, p - 1));
  const goToNextPage = () => setPagina((p) => Math.min(totalPaginas, p + 1));

  return (
    <View style={styles.container}>
      {/* Barra superior */}
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← Salir</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle} numberOfLines={1}>{titulo}</Text>
      </View>

      {/* Zona de lectura */}
      {esUrlWeb && Platform.OS === 'web' ? (
        <iframe src={pdfUrl} title={titulo} style={styles.iframe} />
      ) : (
        <View style={styles.placeholder}>
          <Text style={styles.placeholderIcon}>📄</Text>
          <Text style={styles.placeholderTitle}>{titulo}</Text>
          <Text style={styles.placeholderText}>
            Este capítulo está listo para leerse.{'\n'}
            Cuando sirvamos los PDFs desde el backend (Fase 1),{'\n'}
            aquí aparecerá el visor completo.
          </Text>
          <Text style={styles.placeholderPath} numberOfLines={2}>{pdfUrl}</Text>
        </View>
      )}

      {/* Controles inferiores (tu diseño, con colores de tu tema) */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.controlBtn} onPress={goToPrevPage}>
          <Text style={styles.controlText}>← Anterior</Text>
        </TouchableOpacity>
        <Text style={styles.pageIndicator}>{pagina} / {totalPaginas}</Text>
        <TouchableOpacity style={styles.controlBtn} onPress={goToNextPage}>
          <Text style={styles.controlText}>Siguiente →</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingTop: 50, paddingHorizontal: 16, paddingBottom: 12, backgroundColor: COLORS.surface, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  backButton: { backgroundColor: COLORS.background, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, marginRight: 12 },
  backButtonText: { color: COLORS.white, fontWeight: 'bold', fontSize: 12 },
  topTitle: { flex: 1, color: COLORS.gold, fontSize: 15, fontWeight: 'bold' },
  iframe: { flex: 1, width: '100%', border: 'none', backgroundColor: COLORS.surface },
  placeholder: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  placeholderIcon: { fontSize: 60, marginBottom: 16 },
  placeholderTitle: { color: COLORS.white, fontSize: 20, fontWeight: 'bold', marginBottom: 12, textAlign: 'center' },
  placeholderText: { color: COLORS.gray, fontSize: 14, textAlign: 'center', lineHeight: 22, marginBottom: 16 },
  placeholderPath: { color: COLORS.gray, fontSize: 10, textAlign: 'center', opacity: 0.6 },
  controls: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16, backgroundColor: COLORS.surface, borderTopWidth: 1, borderTopColor: COLORS.border },
  controlBtn: { backgroundColor: COLORS.gold, padding: 10, borderRadius: 8 },
  controlText: { color: COLORS.background, fontWeight: 'bold' },
  pageIndicator: { color: COLORS.white, fontSize: 16, fontWeight: 'bold' },
});