import React, { useEffect } from "react";
import { View, Text, StyleSheet, Switch, ScrollView, Pressable } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import { AnimatedGradient } from "@/components/ui/AnimatedGradient";
import { GlassCard } from "@/components/ui/GlassCard";
import { useAppStore } from "@/store/useAppStore";
import { useLocation } from "@/hooks/useLocation";

// ==============================================================================
// Screen: profile.tsx — Preferências de Segurança Alimentar + Cache Offline
// Persiste automaticamente em AsyncStorage via Zustand (useAppStore)
// e dispara feedback tátil (expo-haptics) em cada alteração.
// ==============================================================================

export default function ProfileScreen() {
  const {
    isCeliac,
    isVegan,
    favoriteIds,
    setDietaryPrefs,
    clearChat,
    hydrateFromStorage,
  } = useAppStore();
  const { location, hasPermission } = useLocation();

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const handleToggleCeliac = (value: boolean) => {
    Haptics.selectionAsync().catch(() => {});
    setDietaryPrefs({ isCeliac: value });
  };

  const handleToggleVegan = (value: boolean) => {
    Haptics.selectionAsync().catch(() => {});
    setDietaryPrefs({ isVegan: value });
  };

  return (
    <View style={styles.container}>
      <AnimatedGradient />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          <Text style={styles.title}>Suas Preferências</Text>
          <Text style={styles.subtitle}>
            Salvas localmente no aparelho (AsyncStorage) e aplicadas ao Feed e ao Chef IA
          </Text>

          <View style={styles.content}>
            <GlassCard intensity={45} tint="dark" className="mx-4 mb-4">
              <View style={styles.prefRow}>
                <View style={styles.prefInfo}>
                  <Text style={styles.prefTitle}>🌾 Sou Celíaco (Sem Glúten)</Text>
                  <Text style={styles.prefDesc}>
                    Ativa trava rígida contra trigo e glúten no catálogo e na IA
                  </Text>
                </View>
                <Switch
                  value={isCeliac}
                  onValueChange={handleToggleCeliac}
                  trackColor={{ true: "#0d9488", false: "rgba(255,255,255,0.16)" }}
                  thumbColor="#ffffff"
                />
              </View>
            </GlassCard>

            <GlassCard intensity={45} tint="dark" className="mx-4 mb-4">
              <View style={styles.prefRow}>
                <View style={styles.prefInfo}>
                  <Text style={styles.prefTitle}>🌱 Sou Vegano</Text>
                  <Text style={styles.prefDesc}>
                    Exibe exclusivamente pratos 100% vegetais
                  </Text>
                </View>
                <Switch
                  value={isVegan}
                  onValueChange={handleToggleVegan}
                  trackColor={{ true: "#10b981", false: "rgba(255,255,255,0.16)" }}
                  thumbColor="#ffffff"
                />
              </View>
            </GlassCard>

            <GlassCard intensity={40} tint="dark" className="mx-4 mb-4">
              <Text style={styles.sectionLabel}>HARDWARE &amp; CACHE OFFLINE</Text>
              <Text style={styles.metricLine}>
                📍 GPS: {hasPermission ? "Permissão Concedida" : "Âncora Caraguatatuba Centro"} (
                {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)})
              </Text>
              <Text style={styles.metricLine}>
                ❤️ Pratos salvos offline: {favoriteIds.length}
              </Text>

              <Pressable
                onPress={() => {
                  Haptics.notificationAsync(
                    Haptics.NotificationFeedbackType.Success
                  ).catch(() => {});
                  clearChat();
                }}
                style={styles.clearBtn}
              >
                <Text style={styles.clearBtnText}>Limpar Histórico do Chef IA</Text>
              </Pressable>
            </GlassCard>

            <GlassCard intensity={30} tint="dark" className="mx-4">
              <Text style={styles.footerTitle}>CaráFood Mobile v1.0.0</Text>
              <Text style={styles.footerText}>
                Centro Universitário Módulo (ADS) • Trabalho Final A1 — Prof. Luan
              </Text>
              <Text style={styles.footerText}>
                Gabriel Rodrigues • Matheus Vicente • Pedro Simone
              </Text>
              <Text style={styles.footerText}>
                Expo SDK 52 • Expo Router v4 • GPS • Haptics • AsyncStorage
              </Text>
            </GlassCard>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#020617" },
  safe: { flex: 1 },
  scrollContent: { paddingBottom: 110 },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: "#ffffff",
    paddingHorizontal: 20,
    paddingTop: 14,
    letterSpacing: -0.4,
  },
  subtitle: {
    fontSize: 12,
    color: "rgba(255,255,255,0.60)",
    paddingHorizontal: 20,
    marginTop: 4,
  },
  content: { paddingTop: 18 },
  prefRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 12,
  },
  prefInfo: {
    flex: 1,
  },
  prefTitle: { color: "#ffffff", fontSize: 15, fontWeight: "700" },
  prefDesc: { color: "rgba(255,255,255,0.60)", fontSize: 12, marginTop: 3 },
  sectionLabel: {
    color: "#2dd4bf",
    fontSize: 11,
    fontWeight: "800",
    letterSpacing: 0.7,
    marginBottom: 8,
  },
  metricLine: {
    color: "rgba(255,255,255,0.82)",
    fontSize: 12,
    marginBottom: 6,
  },
  clearBtn: {
    marginTop: 8,
    backgroundColor: "rgba(255,255,255,0.10)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.18)",
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: "center",
  },
  clearBtnText: {
    color: "#ffffff",
    fontSize: 12,
    fontWeight: "700",
  },
  footerTitle: { color: "#FFB703", fontSize: 14, fontWeight: "800", marginBottom: 4 },
  footerText: { color: "rgba(255,255,255,0.62)", fontSize: 12, lineHeight: 18 },
});
