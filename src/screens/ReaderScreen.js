import { useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    Linking,
    Platform,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";
import { COLORS } from "../theme/theme";

const API_BASE = "https://kairo-api-jn9q.onrender.com";

export default function ReaderScreen({ route, navigation }) {
  const capitulos = route.params?.capitulos || [];
  const indiceInicial = route.params?.indice || 0;
  const tituloObra = route.params?.tituloObra || "";

  const [indice, setIndice] = useState(indiceInicial);
  const [cargando, setCargando] = useState(true);
  const [debug, setDebug] = useState("");

  // DIAGNÓSTICO: muestra en pantalla qué datos está recibiendo
  useEffect(() => {
    console.log("=== READER SCREEN DEBUG ===");
    console.log("Total capítulos recibidos:", capitulos.length);
    console.log("Índice inicial:", indiceInicial);
    console.log("Índice actual:", indice);
    console.log("Capítulo actual:", capitulos[indice]);
    console.log("========================");

    setDebug(
      `Caps: ${capitulos.length} | Indice: ${indice} | Cap: ${capitulos[indice]?.numero_capitulo || "N/A"}`,
    );
    setCargando(true);
  }, [indice, capitulos]);

  const capituloActual = capitulos[indice];

  let pdfUrl = "";
  if (capituloActual && capituloActual.contenido_url) {
    if (capituloActual.contenido_url.startsWith("http")) {
      pdfUrl = capituloActual.contenido_url;
    } else if (capituloActual.contenido_url.startsWith("/")) {
      pdfUrl = API_BASE + capituloActual.contenido_url;
    }
  }

  // Abrir PDF según plataforma
  const abrirPdf = async () => {
    if (!pdfUrl) {
      Alert.alert("Sin archivo", "Este capítulo no tiene PDF disponible.");
      return;
    }

    if (Platform.OS === "web") {
      // En web: abrir en nueva pestaña
      window.open(pdfUrl, "_blank");
    } else {
      // En Android: abrir con la app de PDF del teléfono
      const soportado = await Linking.canOpenURL(pdfUrl);
      if (soportado) {
        await Linking.openURL(pdfUrl);
      } else {
        Alert.alert(
          "No se puede abrir",
          "No hay una app de PDF instalada en tu dispositivo."
        );
      }
    }
  };

  const irAnterior = () => {
    console.log("Botón Anterior presionado. Índice actual:", indice);
    if (indice > 0) {
      setCargando(true);
      setIndice(indice - 1);
      console.log("Nuevo índice:", indice - 1);
    }
  };

  const irSiguiente = () => {
    console.log("Botón Siguiente presionado. Índice actual:", indice);
    if (indice < capitulos.length - 1) {
      setCargando(true);
      setIndice(indice + 1);
      console.log("Nuevo índice:", indice + 1);
    }
  };

  if (!capituloActual) {
    return (
      <View style={styles.center}>
        <Text style={styles.mensaje}>No hay capítulo disponible.</Text>
        <Text style={styles.mensajeSub}>Debug: {debug}</Text>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.controlText}>← Volver</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Barra superior con KEY forzada para re-render */}
      <View key={`topbar-${indice}`} style={styles.topBar}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Salir</Text>
        </TouchableOpacity>
        <Text style={styles.topTitle} numberOfLines={1}>
          {tituloObra} · Cap. {capituloActual.numero_capitulo}
        </Text>
      </View>

      {/* Debug visible en pantalla */}
      <View style={styles.debugBar}>
        <Text style={styles.debugText}>{debug}</Text>
      </View>

      {/* Visor del PDF */}
      <View style={styles.viewer}>
        {Platform.OS === "web" ? (
          // WEB: iframe con loader
          <>
            {cargando && (
              <View style={styles.loader}>
                <ActivityIndicator size="large" color={COLORS.gold} />
              </View>
            )}
            {pdfUrl ? (
              <iframe
                key={`pdf-${indice}-${pdfUrl}`}
                src={pdfUrl}
                title={`Capitulo ${capituloActual.numero_capitulo}`}
                style={styles.iframe}
                onLoad={() => setCargando(false)}
              />
            ) : (
              <View style={styles.center}>
                <Text style={styles.mensaje}>
                  Este capítulo no tiene archivo disponible.
                </Text>
              </View>
            )}
          </>
        ) : (
          // ANDROID: botón directo, SIN loader (siempre visible)
          <View style={styles.center}>
            <Text style={styles.mensaje}>{tituloObra}</Text>
            <Text style={styles.mensajeSub}>
              Capítulo {capituloActual.numero_capitulo}
            </Text>
            <Text style={styles.mensajeSub}>
              {indice + 1} de {capitulos.length}
            </Text>

            {pdfUrl ? (
              <TouchableOpacity
                style={styles.openBtn}
                onPress={abrirPdf}
              >
                <Text style={styles.openBtnText}>📖 Abrir capítulo</Text>
              </TouchableOpacity>
            ) : (
              <Text style={[styles.mensajeSub, { marginTop: 20 }]}>
                Este capítulo no tiene archivo disponible.
              </Text>
            )}

            <Text style={styles.hint}>
              Se abrirá en tu visor de PDF favorito
            </Text>
          </View>
        )}
      </View>

      {/* Controles inferiores con KEY forzada */}
      <View key={`controls-${indice}`} style={styles.controls}>
        <TouchableOpacity
          style={[styles.controlBtn, indice === 0 && styles.controlBtnOff]}
          onPress={irAnterior}
          disabled={indice === 0}
        >
          <Text
            style={[styles.controlText, indice === 0 && styles.controlTextOff]}
          >
            ← Anterior
          </Text>
        </TouchableOpacity>

        <Text style={styles.pageIndicator}>
          {indice + 1} / {capitulos.length}
        </Text>

        <TouchableOpacity
          style={[
            styles.controlBtn,
            indice === capitulos.length - 1 && styles.controlBtnOff,
          ]}
          onPress={irSiguiente}
          disabled={indice === capitulos.length - 1}
        >
          <Text
            style={[
              styles.controlText,
              indice === capitulos.length - 1 && styles.controlTextOff,
            ]}
          >
            Siguiente →
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: COLORS.background },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
  },
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    paddingTop: 50,
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: COLORS.surface,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  backButton: {
    backgroundColor: COLORS.background,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: COLORS.border,
    marginRight: 12,
  },
  backButtonText: { color: COLORS.white, fontWeight: "bold", fontSize: 12 },
  topTitle: { flex: 1, color: COLORS.gold, fontSize: 15, fontWeight: "bold" },
  debugBar: { backgroundColor: "#333", padding: 8, alignItems: "center" },
  debugText: { color: "#0f0", fontSize: 12, fontFamily: "monospace" },
  viewer: { flex: 1, backgroundColor: COLORS.surface, position: "relative" },
  iframe: {
    flex: 1,
    width: "100%",
    height: "100%",
    border: "none",
    backgroundColor: "#000",
  },
  loader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: COLORS.background,
    zIndex: 5,
  },
  mensaje: {
    color: COLORS.white,
    fontSize: 16,
    textAlign: "center",
    marginBottom: 12,
  },
  mensajeSub: {
    color: COLORS.gray,
    fontSize: 10,
    textAlign: "center",
    opacity: 0.7,
  },
  openBtn: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 30,
    paddingVertical: 14,
    borderRadius: 10,
    marginTop: 20,
    minWidth: 200,
    alignItems: "center",
  },
  openBtnText: {
    color: COLORS.background,
    fontWeight: "bold",
    fontSize: 16,
  },
  hint: {
    color: COLORS.gray,
    fontSize: 11,
    textAlign: "center",
    marginTop: 12,
    fontStyle: "italic",
  },
  controls: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 16,
    backgroundColor: COLORS.surface,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  controlBtn: {
    backgroundColor: COLORS.gold,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 8,
  },
  controlBtnOff: {
    backgroundColor: COLORS.surface,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  controlText: { color: COLORS.background, fontWeight: "bold", fontSize: 14 },
  controlTextOff: { color: COLORS.gray },
  pageIndicator: { color: COLORS.white, fontSize: 16, fontWeight: "bold" },
});