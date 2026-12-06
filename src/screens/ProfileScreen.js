import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { COLORS } from '../theme/theme';
import { navigationRef } from '../navigationRef';

const KEY_USUARIO = '@Kairo_Usuario';
const KEY_TAMANO = '@Kairo_Tamano';

export default function ProfileScreen({ navigation }) {
  const [usuario, setUsuario] = useState({ nombre: 'Usuario', correo: '' });
  const [configAbierta, setConfigAbierta] = useState(false);
  const [tamanoLetra, setTamanoLetra] = useState('mediano');

  useEffect(() => {
    cargarDatos();
  }, []);

  const cargarDatos = async () => {
    try {
      const raw = await AsyncStorage.getItem(KEY_USUARIO);
      if (raw) {
        const data = JSON.parse(raw);
        setUsuario({
          nombre: data.nombre || 'Usuario',
          correo: data.correo || '',
        });
      }
      const tamano = await AsyncStorage.getItem(KEY_TAMANO);
      if (tamano) setTamanoLetra(tamano);
    } catch (e) {
      console.error('Error cargando datos:', e);
    }
  };

  const cambiarTamano = async (nuevo) => {
    setTamanoLetra(nuevo);
    await AsyncStorage.setItem(KEY_TAMANO, nuevo);
  };

  const cerrarSesion = async () => {
    try {
      await AsyncStorage.removeItem(KEY_USUARIO);
      await AsyncStorage.removeItem(KEY_TAMANO);
      
      if (navigationRef.current) {
        navigationRef.current.reset({
          index: 0,
          routes: [{ name: 'Login' }],
        });
      }
    } catch (e) {
      console.error('Error al cerrar sesión:', e);
    }
  };

  const inicial = usuario.nombre.charAt(0).toUpperCase();
  const tamanoTexto = tamanoLetra === 'pequeno' ? 12 : tamanoLetra === 'grande' ? 18 : 14;

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
      <Text style={styles.titulo}>Mi Cuenta</Text>

      <View style={styles.card}>
        <View style={styles.avatar}>
          <Text style={styles.inicial}>{inicial}</Text>
        </View>
        <Text style={styles.nombre}>{usuario.nombre}</Text>
        <Text style={styles.correo}>{usuario.correo}</Text>
      </View>

      <TouchableOpacity style={styles.boton} onPress={() => navigation.navigate('ObrasGuardadas')}>
        <Text style={[styles.botonTexto, { fontSize: tamanoTexto }]}>Mis Obras Guardadas</Text>
        <Text style={styles.flecha}>›</Text>
      </TouchableOpacity>

      <TouchableOpacity style={styles.boton} onPress={() => setConfigAbierta(!configAbierta)}>
        <Text style={[styles.botonTexto, { fontSize: tamanoTexto }]}>Configuración</Text>
        <Text style={[styles.flecha, configAbierta && styles.flechaAbierta]}>›</Text>
      </TouchableOpacity>

      {configAbierta && (
        <View style={styles.configPanel}>
          <Text style={[styles.configLabel, { fontSize: tamanoTexto }]}>Tamaño de letra</Text>
          <View style={styles.tamanoBotones}>
            {['pequeno', 'mediano', 'grande'].map((tam) => (
              <TouchableOpacity
                key={tam}
                style={[styles.tamanoBtn, tamanoLetra === tam && styles.tamanoBtnActivo]}
                onPress={() => cambiarTamano(tam)}
              >
                <Text style={[styles.tamanoTexto, tamanoLetra === tam && styles.tamanoTextoActivo]}>
                  {tam.charAt(0).toUpperCase() + tam.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={styles.cerrarBtn} onPress={cerrarSesion}>
            <Text style={styles.cerrarTexto}>Cerrar sesión</Text>
          </TouchableOpacity>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  content: { padding: 20, paddingTop: 50, paddingBottom: 40 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: COLORS.white, marginBottom: 20 },
  card: { backgroundColor: COLORS.surface, borderRadius: 12, padding: 20, alignItems: 'center', marginBottom: 20, maxWidth: 280, alignSelf: 'center', width: '100%' },
  avatar: { width: 70, height: 70, borderRadius: 35, backgroundColor: COLORS.gold, justifyContent: 'center', alignItems: 'center', marginBottom: 10 },
  inicial: { fontSize: 28, fontWeight: 'bold', color: COLORS.background },
  nombre: { fontSize: 18, fontWeight: 'bold', color: COLORS.white, marginBottom: 4 },
  correo: { fontSize: 13, color: COLORS.gray },
  boton: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: COLORS.surface, padding: 16, borderRadius: 8, marginBottom: 12 },
  botonTexto: { fontSize: 15, color: COLORS.white, fontWeight: '600' },
  flecha: { fontSize: 22, color: COLORS.gray },
  flechaAbierta: { transform: [{ rotate: '90deg' }] },
  configPanel: { backgroundColor: COLORS.surface, padding: 16, borderRadius: 8, marginBottom: 12, marginTop: -8 },
  configLabel: { color: COLORS.white, fontWeight: '600', marginBottom: 10 },
  tamanoBotones: { flexDirection: 'row', gap: 8, marginBottom: 16 },
  tamanoBtn: { flex: 1, padding: 10, borderRadius: 6, borderWidth: 1, borderColor: COLORS.border, alignItems: 'center' },
  tamanoBtnActivo: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  tamanoTexto: { color: COLORS.gray, fontWeight: '600' },
  tamanoTextoActivo: { color: COLORS.background },
  cerrarBtn: { padding: 12, borderRadius: 8, borderWidth: 1, borderColor: COLORS.gold, alignItems: 'center', marginTop: 10 },
  cerrarTexto: { fontSize: 14, color: COLORS.gold, fontWeight: 'bold' },
});