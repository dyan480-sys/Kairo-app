import React, { useState, useEffect } from 'react';
import { View, Text, Image, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator, Alert } from 'react-native';
import { COLORS } from '../theme/theme';

export default function DetailScreen({ route, navigation }) {
  // Estados para la Obra y los Capítulos
  const [obraData, setObraData] = useState(null);
  const [capitulos, setCapitulos] = useState([]);
  const [loading, setLoading] = useState(true);

  // Obtenemos el ID de la obra (asegúrate de pasarlo desde SearchScreens)
  const idObra = route.params?.id || route.params?.obra?.id_obra || 1; 

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        // 1. Cargar detalles de la obra
        const resObra = await fetch(`http://localhost:3000/obras/${idObra}`);
        if (resObra.ok) {
          const dataObra = await resObra.json();
          setObraData(dataObra);
        }

        // 2. Cargar capítulos reales desde el backend
        const resCaps = await fetch(`http://localhost:3000/obras/${idObra}/capitulos`);
        if (resCaps.ok) {
          const dataCaps = await resCaps.json();
          setCapitulos(dataCaps);
        }
      } catch (error) {
        console.error("Error cargando datos:", error);
        // Datos de respaldo si falla el backend
        setObraData({
          titulo: "Solo Leveling", autor: "Chugong", 
          descripcion: "Sinopsis de respaldo...", generos: ["Acción"]
        });
      } finally {
        setLoading(false);
      }
    };

    cargarDatos();
  }, [idObra]);

  // Función para manejar el clic en un capítulo
  const handleCapituloPress = (capitulo) => {
    // Navegamos al Reader pasando la URL real del PDF
    navigation.navigate('Reader', { 
      pdfUrl: capitulo.contenido_url, 
      titulo: capitulo.titulo_capitulo || `Capítulo ${capitulo.numero_capitulo}`
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      
      {/* BOTÓN VOLVER */}
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backButtonText}>← Volver</Text>
      </TouchableOpacity>

      {/* CONTENIDO PRINCIPAL */}
      <View style={styles.mainContent}>
        <View style={styles.coverColumn}>
          <Image 
            source={route.params?.obra?.img || (obraData?.portada_url ? { uri: obraData.portada_url } : require('../../assets/covers/solo-leveling.jpeg'))} 
            style={styles.coverImage} 
            resizeMode="cover"
          />
          <TouchableOpacity style={styles.readBtn}>
            <Text style={styles.readBtnText}>Leer ahora</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoColumn}>
          <Text style={styles.title}>{obraData?.titulo}</Text>
          <Text style={styles.author}>{obraData?.autor}</Text>
          
          <View style={styles.tagsRow}>
            {obraData?.generos?.map((g, i) => (
              <Text key={i} style={styles.tag}>{g.nombre_genero || g}</Text>
            ))}
            <Text style={styles.tagStatus}>En Emisión</Text>
          </View>

          <Text style={styles.descTitle}>Sinopsis</Text>
          <Text style={styles.description}>{obraData?.descripcion}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      {/* LISTA DE CAPÍTULOS REALES */}
      <View style={styles.capsContainer}>
        <Text style={styles.sectionTitle}>Capítulos ({capitulos.length})</Text>
        
        {capitulos.map((cap) => (
          <TouchableOpacity 
            key={cap.id_capitulo} 
            style={styles.capItem}
            onPress={() => handleCapituloPress(cap)} // <-- AQUÍ CONECTAMOS EL CLICK
          >
            <View style={styles.capNumBox}>
              <Text style={styles.capNum}>{cap.numero_capitulo}</Text>
            </View>
            <View style={{flex:1}}>
              <Text style={styles.capTitle}>Capítulo {cap.numero_capitulo}: {cap.titulo_capitulo || ''}</Text>
              <Text style={styles.capDate}>Disponible</Text>
            </View>
            <Text style={styles.downloadIcon}>⬇</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <View style={{ height: 50 }} />
    </ScrollView>
  );
  const renderItem = ({ item }) => (
    <TouchableOpacity 
      style={styles.capituloItem} 
      onPress={() => {
        // NAVEGA AL LECTOR PASANDO LA RUTA REAL DE LA BD
        navigation.navigate('Reader', { 
          pdfUrl: item.contenido_url, // Viene de PostgreSQL
          titulo: item.titulo_capitulo || `Capítulo ${item.numero_capitulo}`
        });
      }}
    >
      {/* Tu diseño visual de tarjeta se queda igual */}
      <View style={styles.capNumBox}><Text style={styles.capNum}>{item.numero_capitulo}</Text></View>
      <View style={{flex:1}}>
        <Text style={styles.capTitle}>Capítulo {item.numero_capitulo}: {item.titulo_capitulo || ''}</Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background, padding: 24, paddingTop: 60 },
  loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: COLORS.background },
  
  backButton: { 
    position: 'absolute', top: 50, left: 24, zIndex: 100,
    backgroundColor: COLORS.surface, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 20, borderWidth: 1, borderColor: COLORS.border
  },
  backButtonText: { color: COLORS.white, fontWeight: 'bold', fontSize: 12 },

  mainContent: { flexDirection: 'row', marginTop: 20, marginBottom: 20 },
  
  coverColumn: { width: 130, marginRight: 20 },
  coverImage: { 
    width: 130, height: 190, borderRadius: 8, marginBottom: 12,
    shadowColor: "#000", shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.5, shadowRadius: 5, elevation: 8
  },
  readBtn: { backgroundColor: COLORS.gold, padding: 10, borderRadius: 8, alignItems: 'center' },
  readBtnText: { color: COLORS.background, fontWeight: 'bold', fontSize: 12 },

  infoColumn: { flex: 1 },
  title: { fontSize: 22, fontWeight: 'bold', color: COLORS.white, marginBottom: 4 },
  author: { fontSize: 14, color: COLORS.gold, marginBottom: 12 },
  
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 16 },
  tag: { backgroundColor: COLORS.surface, color: COLORS.gray, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, marginRight: 6, marginBottom: 6, fontSize: 11, borderWidth: 1, borderColor: COLORS.border },
  tagStatus: { backgroundColor: COLORS.gold, color: COLORS.background, paddingHorizontal: 8, paddingVertical: 3, borderRadius: 4, fontSize: 11, fontWeight: 'bold' },

  descTitle: { fontSize: 16, fontWeight: 'bold', color: COLORS.white, marginBottom: 6 },
  description: { fontSize: 13, color: COLORS.gray, lineHeight: 20 },

  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },

  capsContainer: { paddingTop: 10 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: COLORS.white, marginBottom: 12 },
  
  capItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: COLORS.border },
  capNumBox: { width: 32, height: 32, borderRadius: 6, backgroundColor: COLORS.surface, justifyContent: 'center', alignItems: 'center', marginRight: 12, borderWidth: 1, borderColor: COLORS.border },
  capNum: { color: COLORS.gold, fontWeight: 'bold', fontSize: 12 },
  capTitle: { color: COLORS.white, fontSize: 14, fontWeight: '600' },
  capDate: { color: COLORS.gray, fontSize: 11, marginTop: 2 },
  downloadIcon: { color: COLORS.gray, fontSize: 16 },
}
  
);