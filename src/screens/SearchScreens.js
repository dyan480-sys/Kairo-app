import React, { useState } from 'react';
import { View, Text, TextInput, StyleSheet, ScrollView, TouchableOpacity, Image } from 'react-native';
import { COLORS } from '../theme/theme';

import soloLevelingImg from '../../assets/covers/solo-leveling.jpeg';
import deathNoteImg from '../../assets/covers/death-note.jpeg';
import drStoneImg from '../../assets/covers/dr-stone.jpg';
import fmaImg from '../../assets/covers/Fullmetal-Alchemist.jpg';
import casateImg from '../../assets/covers/casate-con-mi-esposo.jpeg';
import doncellaImg from '../../assets/covers/la-doncella-secreta-del-conde.jpg';
import operacionImg from '../../assets/covers/operacion-amor-puro.jpg';

// Quita tildes y minúsculas para comparar sin importar mayúsculas
const norm = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

export default function SearchScreens({ navigation }) {
  const categorias = ["Acción", "Fantasía", "Romance", "Drama", "Misterio"];

  // autor = el autor REAL de tu tabla catalogo."Obras"
  const mangasDestacados = [
    { id: '1', id_obra: 7, titulo: "Solo Leveling", autor: "Chugong", genero: "Acción / Fantasía", generos: ["Accion", "Fantasia", "Drama"], capitulos: "Cap. 5", img: soloLevelingImg },
    { id: '2', id_obra: 2, titulo: "Death Note", autor: "Tsugumi Ohba", genero: "Misterio / Drama", generos: ["Misterio", "Accion", "Drama"], capitulos: "Cap. 7", img: deathNoteImg },
    { id: '3', id_obra: 3, titulo: "Dr. Stone", autor: "Riichiro Inagaki", genero: "Ciencia Ficción", generos: ["Accion", "Comedia", "Drama"], capitulos: "Cap. 6", img: drStoneImg },
    { id: '4', id_obra: 4, titulo: "Fullmetal Alchemist", autor: "Hiromu Arakawa", genero: "Fantasía / Drama", generos: ["Accion", "Fantasia", "Drama"], capitulos: "Cap. 5", img: fmaImg },
    { id: '5', id_obra: 1, titulo: "Cásate con mi esposo", autor: "Lico", genero: "Romance / Drama", generos: ["Romance", "Drama", "Misterio"], capitulos: "Cap. 7", img: casateImg },
    { id: '6', id_obra: 5, titulo: "La doncella secreta del conde", autor: "Lee Hyeon", genero: "Romance / Fantasía", generos: ["Romance", "Drama", "Fantasia"], capitulos: "Cap. 8", img: doncellaImg },
    { id: '7', id_obra: 6, titulo: "Operación: Amor Puro", autor: "Yoon Hyun", genero: "Comedia / Romance", generos: ["Romance", "Comedia", "Drama"], capitulos: "Cap. 5", img: operacionImg },
  ];

  const [busqueda, setBusqueda] = useState('');
  const [filtroActivo, setFiltroActivo] = useState(null);

  const filtradas = mangasDestacados.filter((item) => {
    const titulo = norm(item.titulo);
    const autor = norm(item.autor); // ✅ NUEVO: también buscamos por autor
    const q = norm(busqueda.trim());
    const palabras = q.split(/\s+/).filter(Boolean);
    const coincideTexto =
      q === '' ||
      titulo.includes(q) ||
      autor.includes(q) ||
      palabras.some((p) => titulo.includes(p) || autor.includes(p));
    const coincideGenero = !filtroActivo || item.generos.some((g) => norm(g) === norm(filtroActivo));
    return coincideTexto && coincideGenero;
  });

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.headerTitle}>Explorar KAIRO</Text>

      <TextInput
        placeholder="Busca una obra o su autor..."
        placeholderTextColor={COLORS.gray}
        style={styles.searchInput}
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <Text style={styles.sectionTitle}>Categorías Populares</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoriesRow}>
        {categorias.map((cat, index) => (
          <TouchableOpacity
            key={index}
            style={[styles.categoryChip, filtroActivo === cat && styles.chipActivo]}
            onPress={() => setFiltroActivo(filtroActivo === cat ? null : cat)}
          >
            <Text style={[styles.categoryText, filtroActivo === cat && styles.categoryTextActivo]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      <Text style={styles.sectionTitle}>Obras Recomendadas</Text>

      {filtradas.length === 0 ? (
        <Text style={styles.sinResultados}>No se encontraron obras con ese criterio.</Text>
      ) : (
        filtradas.map((item) => (
          <TouchableOpacity
            key={item.id}
            style={styles.card}
            onPress={() => navigation.navigate('Detail', {
              id: item.id_obra,
              obra: {
                id_obra: item.id_obra,
                titulo: item.titulo,
                autor: item.autor, // ✅ NUEVO: autor real, no el género
                desc: `Sinopsis completa de ${item.titulo}.`,
                img: item.img,
              },
            })}
          >
            <Image source={item.img} style={styles.cardImage} resizeMode="cover" />
            <View style={styles.cardContent}>
              <Text style={styles.cardTitle} numberOfLines={2}>{item.titulo}</Text>
              <Text style={styles.cardGenre}>{item.genero}</Text>
              <Text style={styles.cardChapters}>{item.capitulos}</Text>
              <View style={{ marginTop: 'auto', alignItems: 'flex-end' }}>
                <Text style={styles.btnDetails}>Ver detalles ›</Text>
              </View>
            </View>
          </TouchableOpacity>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 24, paddingTop: 50 },
  headerTitle: { fontSize: 28, fontWeight: 'bold', color: COLORS.white, marginBottom: 16 },
  searchInput: { backgroundColor: COLORS.surface, color: COLORS.white, paddingHorizontal: 16, paddingVertical: 12, borderRadius: 10, borderWidth: 1, borderColor: COLORS.border, fontSize: 15, marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.gold, marginBottom: 12, marginTop: 10 },
  categoriesRow: { marginBottom: 20 },
  categoryChip: { backgroundColor: COLORS.surface, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, marginRight: 10, borderWidth: 1, borderColor: COLORS.border, height: 38, justifyContent: 'center' },
  chipActivo: { backgroundColor: COLORS.gold, borderColor: COLORS.gold },
  categoryText: { color: COLORS.white, fontSize: 14, fontWeight: '500' },
  categoryTextActivo: { color: COLORS.background, fontWeight: 'bold' },
  sinResultados: { color: COLORS.gray, fontSize: 14, textAlign: 'center', marginTop: 20 },
  card: { flexDirection: 'row', backgroundColor: COLORS.surface, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, marginBottom: 14, height: 140 },
  cardImage: { width: 90, height: '100%', borderRadius: 8, marginRight: 16 },
  cardContent: { flex: 1, justifyContent: 'space-between', paddingVertical: 4 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.white, marginBottom: 4, lineHeight: 20 },
  cardGenre: { fontSize: 13, color: COLORS.gray, marginBottom: 4 },
  cardChapters: { fontSize: 12, color: COLORS.gold, fontWeight: '600' },
  btnDetails: { color: COLORS.gold, fontSize: 12, fontWeight: 'bold' },
});