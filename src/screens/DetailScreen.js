import AsyncStorage from "@react-native-async-storage/async-storage";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../theme/theme";

const KEY_USUARIO = "@Kairo_Usuario";

// 👇 Clave PRIVADA por usuario: cada cuenta tiene su propia biblioteca
const obtenerClaveGuardadas = async () => {
  try {
    const rawUser = await AsyncStorage.getItem(KEY_USUARIO);
    const usuario = rawUser ? JSON.parse(rawUser) : null;
    if (!usuario || !usuario.id_usuario) return null;
    return `@Kairo_Biblioteca_${usuario.id_usuario}`;
  } catch (e) {
    return null;
  }
};

export default function DetailScreen({ route, navigation }) {
  const [obraData, setObraData] = useState(null);
  const [capitulos, setCapitulos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [guardada, setGuardada] = useState(false);
  const [orden, setOrden] = useState("asc");

  const idObra = route.params?.id || route.params?.obra?.id_obra || 1;

  useEffect(() => {
    const cargarDatos = async () => {
      try {
        const resObra = await fetch(
          `https://kairo-api-jn9q.onrender.com/obras/${idObra}`,
        );
        if (resObra.ok) setObraData(await resObra.json());
        const resCaps = await fetch(
          `https://kairo-api-jn9q.onrender.com/obras/${idObra}/capitulos`,
        );
        if (resCaps.ok) setCapitulos(await resCaps.json());
      } catch (error) {
        console.error("Error cargando datos:", error);
        setObraData({
          titulo: "Solo Leveling",
          autor: "Chugong",
          descripcion: "Sinopsis de respaldo...",
        });
      } finally {
        setLoading(false);
      }
    };
    cargarDatos();
  }, [idObra]);

  useEffect(() => {
    const revisar = async () => {
      try {
        const clave = await obtenerClaveGuardadas();
        if (!clave) {
          setGuardada(false);
          return;
        }
        const raw = await AsyncStorage.getItem(clave);
        const lista = raw ? JSON.parse(raw) : [];
        setGuardada(lista.some((o) => o.id_obra === idObra));
      } catch (e) {
        setGuardada(false);
      }
    };
    revisar();
  }, [idObra]);

  const handleCapituloPress = (capitulo) => {
    const indice = listaOrdenada.findIndex(
      (c) => c.id_capitulo === capitulo.id_capitulo,
    );
    navigation.navigate("Reader", {
      capitulos: listaOrdenada,
      indice: indice >= 0 ? indice : 0,
      tituloObra: obraData?.titulo || route.params?.obra?.titulo || "",
    });
  };

  const handleLeerAhora = () => {
    if (capitulos.length === 0) {
      Alert.alert(
        "Sin capítulos",
        "Esta obra aún no tiene capítulos disponibles.",
      );
      return;
    }
    navigation.navigate("Reader", {
      capitulos: listaOrdenada,
      indice: 0,
      tituloObra: obraData?.titulo || route.params?.obra?.titulo || "",
    });
  };

  const handleGuardar = async () => {
    try {
      // 1. Verificar que haya sesión iniciada
      const clave = await obtenerClaveGuardadas();
      if (!clave) {
        Alert.alert(
          "Inicia sesión",
          "Debes iniciar sesión para guardar obras.",
        );
        return;
      }

      // 2. Leer la lista PRIVADA de este usuario
      const raw = await AsyncStorage.getItem(clave);
      let lista = raw ? JSON.parse(raw) : [];

      if (guardada) {
        lista = lista.filter((o) => o.id_obra !== idObra);
        setGuardada(false);
      } else {
        lista.push({
          id_obra: idObra,
          titulo: obraData?.titulo || route.params?.obra?.titulo,
          autor: obraData?.autor || route.params?.obra?.autor,
          img: route.params?.obra?.img || null,
          genero: route.params?.obra?.genero || "",
          capitulos: route.params?.obra?.capitulos || "",
        });
        setGuardada(true);
      }

      await AsyncStorage.setItem(clave, JSON.stringify(lista));
    } catch (e) {
      Alert.alert("Error", "No se pudo guardar la obra en este dispositivo.");
    }
  };

  const listaOrdenada = [...capitulos].sort((a, b) =>
    orden === "asc"
      ? a.numero_capitulo - b.numero_capitulo
      : b.numero_capitulo - a.numero_capitulo,
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.headerRow}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Volver</Text>
        </TouchableOpacity>
        <Text style={styles.headerTitle} numberOfLines={1}>
          {obraData?.titulo}
        </Text>
        <TouchableOpacity
          style={[styles.saveBtn, guardada && styles.saveBtnActivo]}
          onPress={handleGuardar}
        >
          <Text
            style={[styles.saveBtnText, guardada && styles.saveBtnTextActivo]}
          >
            {guardada ? "Guardada ✓" : "Guardar"}
          </Text>
        </TouchableOpacity>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.coverColumn}>
          <Image
            source={
              obraData?.portada_url
                ? { uri: obraData.portada_url }
                : route.params?.obra?.img
                  ? route.params?.obra.img
                  : {
                      uri: "https://via.placeholder.com/130x190/1a1a2e/d4af37?text=KAIRO",
                    }
            }
            style={styles.coverImage}
            resizeMode="cover"
          />
          <TouchableOpacity style={styles.readBtn} onPress={handleLeerAhora}>
            <Text style={styles.readBtnText}>Leer ahora</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.infoColumn}>
          <Text style={styles.author}>{obraData?.autor}</Text>
          <View style={styles.tagsRow}>
            {obraData?.generos?.map((g, i) => (
              <Text key={i} style={styles.tag}>
                {g.nombre_genero || g}
              </Text>
            ))}
            <Text style={styles.tagStatus}>En Emisión</Text>
          </View>
          <Text style={styles.descTitle}>Sinopsis</Text>
          <Text style={styles.description}>{obraData?.descripcion}</Text>
        </View>
      </View>

      <View style={styles.divider} />

      <View style={styles.capsContainer}>
        <View style={styles.capsHeader}>
          <Text style={styles.sectionTitle}>
            Capítulos ({capitulos.length})
          </Text>
          <TouchableOpacity
            style={styles.orderBtn}
            onPress={() => setOrden(orden === "asc" ? "desc" : "asc")}
          >
            <Text style={styles.orderBtnText}>
              {orden === "asc" ? "↑ Ascendente" : "↓ Descendente"}
            </Text>
          </TouchableOpacity>
        </View>

        {listaOrdenada.map((cap) => {
          const etiqueta =
            cap.titulo_capitulo &&
            cap.titulo_capitulo !== `Capítulo ${cap.numero_capitulo}`
              ? `Capítulo ${cap.numero_capitulo}: ${cap.titulo_capitulo}`
              : `Capítulo ${cap.numero_capitulo}`;
          return (
            <TouchableOpacity
              key={cap.id_capitulo}
              style={styles.capItem}
              onPress={() => handleCapituloPress(cap)}
            >
              <View style={styles.capNumBox}>
                <Text style={styles.capNum}>{cap.numero_capitulo}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.capTitle}>{etiqueta}</Text>
                <Text style={styles.capDate}>Disponible</Text>
              </View>
              <Text style={styles.downloadIcon}>⬇</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      <View style={{ height: 50 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    padding: 24,
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  headerRow: { flexDirection: "row", alignItems: "center", marginBottom: 16 },
  backButton: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  backButtonText: { color: COLORS.white, fontWeight: "bold", fontSize: 12 },
  headerTitle: {
    flex: 1,
    color: COLORS.white,
    fontSize: 20,
    fontWeight: "bold",
    marginHorizontal: 12,
  },
  saveBtn: {
    backgroundColor: "transparent",
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  saveBtnText: { color: COLORS.gold, fontWeight: "bold", fontSize: 12 },
  saveBtnActivo: { backgroundColor: COLORS.gold },
  saveBtnTextActivo: { color: COLORS.background },
  mainContent: { flexDirection: "row", marginBottom: 20 },
  coverColumn: { width: 130, marginRight: 20 },
  coverImage: {
    width: 130,
    height: 190,
    borderRadius: 8,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 5,
    elevation: 8,
  },
  readBtn: {
    backgroundColor: COLORS.gold,
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
  },
  readBtnText: { color: COLORS.background, fontWeight: "bold", fontSize: 12 },
  infoColumn: { flex: 1 },
  author: { fontSize: 14, color: COLORS.gold, marginBottom: 12 },
  tagsRow: { flexDirection: "row", flexWrap: "wrap", marginBottom: 16 },
  tag: {
    backgroundColor: COLORS.surface,
    color: COLORS.gray,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    marginRight: 6,
    marginBottom: 6,
    fontSize: 11,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  tagStatus: {
    backgroundColor: COLORS.gold,
    color: COLORS.background,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 4,
    fontSize: 11,
    fontWeight: "bold",
  },
  descTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: COLORS.white,
    marginBottom: 6,
  },
  description: { fontSize: 13, color: COLORS.gray, lineHeight: 20 },
  divider: { height: 1, backgroundColor: COLORS.border, marginVertical: 10 },
  capsContainer: { paddingTop: 10 },
  capsHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  sectionTitle: { fontSize: 18, fontWeight: "bold", color: COLORS.white },
  orderBtn: {
    backgroundColor: COLORS.surface,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.gold,
  },
  orderBtnText: { color: COLORS.gold, fontWeight: "bold", fontSize: 11 },
  capItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  capNumBox: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: COLORS.surface,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  capNum: { color: COLORS.gold, fontWeight: "bold", fontSize: 12 },
  capTitle: { color: COLORS.white, fontSize: 14, fontWeight: "600" },
  capDate: { color: COLORS.gray, fontSize: 11, marginTop: 2 },
  downloadIcon: { color: COLORS.gray, fontSize: 16 },
});
