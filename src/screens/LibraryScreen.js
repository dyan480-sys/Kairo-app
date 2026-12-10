import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { COLORS } from "../theme/theme";

import casateImg from "../../assets/covers/casate-con-mi-esposo.jpeg";
import deathNoteImg from "../../assets/covers/death-note.jpeg";
import drStoneImg from "../../assets/covers/dr-stone.jpg";
import fmaImg from "../../assets/covers/Fullmetal-Alchemist.jpg";
import doncellaImg from "../../assets/covers/la-doncella-secreta-del-conde.jpg";
import operacionImg from "../../assets/covers/operacion-amor-puro.jpg";
import soloLevelingImg from "../../assets/covers/solo-leveling.jpeg";

const imgPorTitulo = (t) => {
  if (!t) return soloLevelingImg;
  if (t.includes("Solo Leveling")) return soloLevelingImg;
  if (t.includes("Death Note")) return deathNoteImg;
  if (t.includes("Dr. Stone")) return drStoneImg;
  if (t.includes("Fullmetal")) return fmaImg;
  if (t.includes("Cásate")) return casateImg;
  if (t.includes("doncella")) return doncellaImg;
  if (t.includes("Operación")) return operacionImg;
  return soloLevelingImg;
};

export default function LibraryScreen({ navigation }) {
  const [obras, setObras] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargar = async () => {
      try {
        const res = await fetch("https://kairo-api-jn9q.onrender.com/obras");
        if (res.ok) {
          const data = await res.json();
          setObras(data.map((o) => ({ ...o, img: imgPorTitulo(o.titulo) })));
        } else {
          throw new Error("sin respuesta");
        }
      } catch (e) {
        setObras(
          [
            {
              id_obra: 7,
              titulo: "Solo Leveling",
              generos: ["Accion", "Fantasia"],
              total_capitulos: 6,
            },
            {
              id_obra: 2,
              titulo: "Death Note",
              generos: ["Misterio", "Accion"],
              total_capitulos: 7,
            },
            {
              id_obra: 3,
              titulo: "Dr. Stone",
              generos: ["Accion", "Comedia"],
              total_capitulos: 6,
            },
            {
              id_obra: 4,
              titulo: "Fullmetal Alchemist",
              generos: ["Accion", "Fantasia"],
              total_capitulos: 5,
            },
            {
              id_obra: 1,
              titulo: "Cásate con mi esposo",
              generos: ["Romance", "Drama"],
              total_capitulos: 7,
            },
            {
              id_obra: 5,
              titulo: "La doncella secreta del conde",
              generos: ["Romance", "Drama"],
              total_capitulos: 5,
            },
            {
              id_obra: 6,
              titulo: "Operación: Amor Puro",
              generos: ["Romance", "Comedia"],
              total_capitulos: 8,
            },
          ].map((o) => ({ ...o, img: imgPorTitulo(o.titulo) })),
        );
      } finally {
        setLoading(false);
      }
    };
    cargar();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.gold} />
      </View>
    );
  }

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.7}
      onPress={() =>
        navigation.navigate("Detail", {
          id: item.id_obra,
          obra: {
            id_obra: item.id_obra,
            titulo: item.titulo,
            autor: item.autor,
            img: item.img,
          },
        })
      }
    >
      <Image source={item.img} style={styles.cardImage} resizeMode="cover" />
      <Text style={styles.cardTitle} numberOfLines={1}>
        {item.titulo}
      </Text>
      <Text style={styles.cardGenero} numberOfLines={1}>
        {item.generos && item.generos.length
          ? item.generos.join(" · ")
          : "Sin género"}
      </Text>
      <Text style={styles.cardCaps}>{item.total_capitulos ?? 0} capítulos</Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.headerTitle}>Biblioteca</Text>
      <Text style={styles.subtitle}>Todas las obras disponibles en KAIRO</Text>

      <FlatList
        data={obras}
        keyExtractor={(item) => String(item.id_obra)}
        renderItem={renderItem}
        numColumns={3}
        columnWrapperStyle={styles.row}
        contentContainerStyle={styles.grid}
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
    paddingHorizontal: 14,
    paddingTop: 50,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "bold",
    color: COLORS.white,
    marginBottom: 6,
    paddingHorizontal: 6,
  },
  subtitle: {
    fontSize: 13,
    color: COLORS.gray,
    marginBottom: 18,
    paddingHorizontal: 6,
  },
  grid: { paddingBottom: 40 },
  row: { justifyContent: "space-between" },
  card: {
    width: "33%",
    backgroundColor: COLORS.surface,
    borderRadius: 10,
    marginBottom: 16,
    padding: 6,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  // 👇 Rectángulo vertical (proporción de portada de manga, NO cuadrado)
  cardImage: {
    width: "97%",
    height: 260,
    borderRadius: 6,
    marginBottom: 7,
    backgroundColor: COLORS.background,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: "bold",
    color: COLORS.white,
    marginBottom: 2,
  },
  cardGenero: { fontSize: 10, color: COLORS.gold, marginBottom: 2 },
  cardCaps: { fontSize: 10, color: COLORS.gray },
});
