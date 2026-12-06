import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../theme/theme';

export default function ObrasGuardadasScreen({ navigation }) {
  const [obras, setObras] = useState([]);
  const [clave, setClave] = useState(null);

  useEffect(() => {
    const cargar = async () => {
      try {
        const rawUser = await AsyncStorage.getItem('@Kairo_Usuario');
        const usuario = rawUser ? JSON.parse(rawUser) : null;
        if (!usuario || !usuario.id_usuario) {
          navigation.navigate('Login');
          return;
        }
        const k = `@Kairo_Biblioteca_${usuario.id_usuario}`;
        setClave(k);
        const raw = await AsyncStorage.getItem(k);
        setObras(raw ? JSON.parse(raw) : []);
      } catch (e) {
        setObras([]);
      }
    };
    cargar();
  }, []);

  const quitar = async (idObra) => {
    if (!clave) return;
    const nueva = obras.filter((o) => o.id_obra !== idObra);
    setObras(nueva);
    await AsyncStorage.setItem(clave, JSON.stringify(nueva));
  };

  return (
    <View style={styles.container}>
      <View style={styles.topBar}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.header}>Mis Obras Guardadas</Text>
      </View>

      {obras.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyText}>Aún no has guardado ninguna obra.</Text>
          <TouchableOpacity style={styles.goBtn} onPress={() => navigation.navigate('MainTabs', { screen: 'Biblioteca' })}>
            <Text style={styles.goBtnText}>Explorar biblioteca</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.list}>
          {obras.map((obra) => (
            <View key={String(obra.id_obra)} style={styles.card}>
              {obra.img ? (
                <Image source={obra.img} style={styles.img} resizeMode="cover" />
              ) : (
                <View style={styles.imgFallback}>
                  <Text style={styles.inicial}>{(obra.titulo || 'K').charAt(0)}</Text>
                </View>
              )}
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={1}>{obra.titulo}</Text>
                <Text style={styles.author}>{obra.autor || ''}</Text>
                <TouchableOpacity style={styles.readBtn} onPress={() => navigation.navigate('Detail', { id: obra.id_obra, obra })}>
                  <Text style={styles.readBtnText}>Leer ahora</Text>
                </TouchableOpacity>
              </View>
              <TouchableOpacity style={styles.removeBtn} onPress={() => quitar(obra.id_obra)}>
                <Text style={styles.removeText}>Quitar</Text>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, paddingTop: 50 },
  topBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, marginBottom: 16 },
  backBtn: { backgroundColor: COLORS.background, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border, marginRight: 12 },
  backText: { color: COLORS.white, fontWeight: 'bold', fontSize: 12 },
  header: { fontSize: 22, fontWeight: 'bold', color: COLORS.white },
  list: { paddingHorizontal: 16, paddingBottom: 40 },
  card: { flexDirection: 'row', alignItems: 'center', backgroundColor: COLORS.surface, borderRadius: 12, padding: 12, marginBottom: 12, borderWidth: 1, borderColor: COLORS.border },
  img: { width: 70, height: 100, borderRadius: 8, marginRight: 12 },
  imgFallback: { width: 70, height: 100, borderRadius: 8, marginRight: 12, backgroundColor: COLORS.background, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: COLORS.gold },
  inicial: { fontSize: 30, fontWeight: 'bold', color: COLORS.gold },
  info: { flex: 1 },
  title: { fontSize: 15, fontWeight: 'bold', color: COLORS.white, marginBottom: 2 },
  author: { fontSize: 12, color: COLORS.gold, marginBottom: 8 },
  readBtn: { backgroundColor: COLORS.gold, alignSelf: 'flex-start', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 6 },
  readBtnText: { color: COLORS.background, fontWeight: 'bold', fontSize: 12 },
  removeBtn: { marginLeft: 8 },
  removeText: { color: COLORS.gray, fontSize: 12, textDecorationLine: 'underline' },
  empty: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 30 },
  emptyText: { color: COLORS.gray, fontSize: 15, marginBottom: 16, textAlign: 'center' },
  goBtn: { backgroundColor: COLORS.gold, paddingHorizontal: 20, paddingVertical: 10, borderRadius: 8 },
  goBtnText: { color: COLORS.background, fontWeight: 'bold' },
});