import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  Image,
  ScrollView,
  Pressable,
  StyleSheet,
  Linking,
  Share,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Haptics from 'expo-haptics';

import { AnimatedGradient } from '@/components/ui/AnimatedGradient';
import { GlassCard } from '@/components/ui/GlassCard';
import { useDecayMathematics } from '@/hooks/useDecayMathematics';
import { useLocation } from '@/hooks/useLocation';
import { useAppStore } from '@/store/useAppStore';
import {
  calculateDistanceMeters,
  CURATED_CARAGUA_CATALOG,
  findDishById,
  type MobileDishItem,
} from '@/data/catalog';

// ==============================================================================
// Screen 3: Detalhe 100% Nativo do Prato / Restaurante (/restaurant/[id].tsx)
// - Motor matemático ao vivo (useDecayMathematics — Meia-Vida de 30 dias)
// - Cédula Oficial Caraguá a Gosto (5 critérios: 70% Comida / 30% Experiência)
// - Intents nativas do SO: Google Maps, Waze, WhatsApp e Share.share
// - Favoritos e avaliação salvos offline via AsyncStorage + Haptics
// ==============================================================================

const CRITERIA = [
  { key: 'sabor', label: 'Sabor', weight: 0.35 },
  { key: 'apresentacao', label: 'Apresentação', weight: 0.2 },
  { key: 'ingredientes', label: 'Ingredientes Locais', weight: 0.15 },
  { key: 'atendimento', label: 'Atendimento', weight: 0.15 },
  { key: 'ambiente', label: 'Ambiente', weight: 0.15 },
] as const;

export default function RestaurantDetailScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { location } = useLocation();
  const { favoriteIds, toggleFavorite } = useAppStore();
  const { generateCurvePoints, calculateWeightedAverage } = useDecayMathematics(30);

  const [dish, setDish] = useState<MobileDishItem>(CURATED_CARAGUA_CATALOG[0]);
  const [scores, setScores] = useState<Record<string, number>>({
    sabor: 5,
    apresentacao: 5,
    ingredientes: 5,
    atendimento: 4,
    ambiente: 4,
  });
  const [submittedScore, setSubmittedScore] = useState<number | null>(null);

  useEffect(() => {
    let mounted = true;
    const targetId = typeof id === 'string' && id.trim() ? id.trim() : CURATED_CARAGUA_CATALOG[0].id;
    findDishById(targetId).then((found) => {
      if (mounted) setDish(found);
    });
    return () => {
      mounted = false;
    };
  }, [id]);

  const isFavorite = favoriteIds.includes(dish.id);
  const distanceMeters = calculateDistanceMeters(
    location.latitude,
    location.longitude,
    dish.latitude,
    dish.longitude
  );
  const distanceLabel =
    distanceMeters < 1000
      ? `${distanceMeters} m`
      : `${(distanceMeters / 1000).toFixed(1)} km`;

  const decayStats = calculateWeightedAverage(dish.sampleReviews);
  const curveBars = generateCurvePoints(90, 30);

  const weightedBallotScore = Number(
    CRITERIA.reduce((acc, c) => acc + (scores[c.key] || 5) * c.weight, 0).toFixed(2)
  );

  const handleToggleFavorite = () => {
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    toggleFavorite(dish.id);
  };

  const handleShare = () => {
    Haptics.selectionAsync().catch(() => {});
    Share.share({
      title: `${dish.dishName} — CaráFood`,
      message: `Olha esse prato em ${dish.neighborhood} (Caraguatatuba) no CaráFood: ${dish.dishName} no ${dish.restaurantName} por R$ ${dish.price.toFixed(2)}! https://foddtech.vercel.app`,
    }).catch(() => {});
  };

  const handleOpenMaps = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Linking.openURL(
      `https://www.google.com/maps/dir/?api=1&destination=${dish.latitude},${dish.longitude}`
    ).catch(() => {});
  };

  const handleOpenWaze = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    Linking.openURL(
      `https://waze.com/ul?ll=${dish.latitude},${dish.longitude}&navigate=yes`
    ).catch(() => {});
  };

  const handleOpenWhatsApp = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const phone = dish.whatsapp || '5512997001122';
    const text = encodeURIComponent(
      `Olá! Vi o prato "${dish.dishName}" no app CaráFood e gostaria de informações.`
    );
    Linking.openURL(`https://wa.me/${phone}?text=${text}`).catch(() => {});
  };

  const handleSubmitBallot = async () => {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    setSubmittedScore(weightedBallotScore);
    await AsyncStorage.setItem(
      `@carafood:ballot:${dish.id}`,
      JSON.stringify({ score: weightedBallotScore, scores, at: new Date().toISOString() })
    ).catch(() => {});
    Alert.alert(
      'Cédula Registrada! (+50 pts)',
      `Sua avaliação ponderada (${weightedBallotScore.toFixed(2)} ★) foi salva localmente no Passaporte Caiçara.`
    );
  };

  return (
    <View style={styles.container}>
      <AnimatedGradient />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
          {/* Hero com Ações Nativas */}
          <View style={styles.heroWrap}>
            <Image source={{ uri: dish.imageUrl }} style={styles.heroImage} resizeMode="cover" />
            <View style={styles.heroTopActions}>
              <Pressable
                onPress={() => {
                  Haptics.selectionAsync().catch(() => {});
                  router.back();
                }}
                style={styles.circleBtn}
              >
                <Ionicons name="arrow-back" size={20} color="#ffffff" />
              </Pressable>

              <View style={styles.heroRightBtns}>
                <Pressable onPress={handleToggleFavorite} style={styles.circleBtn}>
                  <Ionicons
                    name={isFavorite ? 'heart' : 'heart-outline'}
                    size={20}
                    color={isFavorite ? '#fb7185' : '#ffffff'}
                  />
                </Pressable>
                <Pressable onPress={handleShare} style={styles.circleBtn}>
                  <Ionicons name="share-social-outline" size={20} color="#ffffff" />
                </Pressable>
              </View>
            </View>
          </View>

          <View style={styles.body}>
            {/* Selo + Bairro + Distância GPS */}
            <View style={styles.badgesRow}>
              <View style={styles.badgeTeal}>
                <Text style={styles.badgeTealText}>
                  📍 {dish.neighborhood} • {distanceLabel}
                </Text>
              </View>
              {dish.isGlutenFree && (
                <View style={styles.badgeGold}>
                  <Text style={styles.badgeGoldText}>🌾 Sem Glúten</Text>
                </View>
              )}
              {dish.isVegan && (
                <View style={styles.badgeGreen}>
                  <Text style={styles.badgeGreenText}>🌱 Vegano</Text>
                </View>
              )}
            </View>

            <Text style={styles.dishTitle}>{dish.dishName}</Text>
            <Text style={styles.restName}>{dish.restaurantName}</Text>
            {dish.originSeal ? <Text style={styles.originSeal}>{dish.originSeal}</Text> : null}

            <Text style={styles.description}>{dish.dishDescription}</Text>

            <View style={styles.priceBox}>
              <View>
                <Text style={styles.priceLabel}>Preço Conferido (0% taxa)</Text>
                <Text style={styles.priceValue}>R$ {dish.price.toFixed(2)}</Text>
              </View>
              <View style={styles.ratingPill}>
                <Text style={styles.ratingValue}>⭐ {decayStats.decayedAvg.toFixed(2)}</Text>
                <Text style={styles.ratingSub}>Nota recente (30d)</Text>
              </View>
            </View>

            {/* Intents Nativas de Rota & Contato */}
            <View style={styles.intentGrid}>
              <Pressable onPress={handleOpenMaps} style={styles.intentBtnPrimary}>
                <Ionicons name="navigate" size={16} color="#0F382C" />
                <Text style={styles.intentBtnPrimaryText}>Google Maps</Text>
              </Pressable>
              <Pressable onPress={handleOpenWaze} style={styles.intentBtnSecondary}>
                <Ionicons name="car" size={16} color="#ffffff" />
                <Text style={styles.intentBtnSecondaryText}>Waze</Text>
              </Pressable>
              <Pressable onPress={handleOpenWhatsApp} style={styles.intentBtnWhatsapp}>
                <Ionicons name="logo-whatsapp" size={16} color="#ffffff" />
                <Text style={styles.intentBtnSecondaryText}>WhatsApp</Text>
              </Pressable>
            </View>

            {/* Gráfico Nativo da Curva de Decaimento (Meia-Vida de 30 dias) */}
            <GlassCard intensity={45} tint="dark" className="mt-4">
              <Text style={styles.cardKicker}>MOTOR ANTI-FRAUDE • MEIA-VIDA 30 DIAS</Text>
              <Text style={styles.cardSub}>
                Média histórica: {decayStats.historicalAvg.toFixed(2)} ★ • Peso recente: {decayStats.decayedAvg.toFixed(2)} ★
              </Text>
              <View style={styles.barsRow}>
                {curveBars.map((pt) => (
                  <View key={pt.day} style={styles.barCol}>
                    <Text style={styles.barPct}>{Math.round(pt.retentionPercent)}%</Text>
                    <View style={styles.barTrack}>
                      <View
                        style={[
                          styles.barFill,
                          { height: `${Math.max(12, Math.round(pt.retentionPercent))}%` },
                        ]}
                      />
                    </View>
                    <Text style={styles.barDay}>{pt.day}d</Text>
                  </View>
                ))}
              </View>
            </GlassCard>

            {/* Cédula Oficial de 5 Critérios (70% Comida / 30% Experiência) */}
            <GlassCard intensity={45} tint="dark" className="mt-4">
              <Text style={styles.cardKicker}>CÉDULA OFICIAL CARAGUÁ A GOSTO (70/30)</Text>
              <Text style={styles.cardSub}>
                Avalie os 5 critérios com peso de 70% na comida:
              </Text>

              {CRITERIA.map((c) => (
                <View key={c.key} style={styles.criterionRow}>
                  <Text style={styles.criterionLabel}>
                    {c.label} ({Math.round(c.weight * 100)}%)
                  </Text>
                  <View style={styles.starsRow}>
                    {[1, 2, 3, 4, 5].map((n) => {
                      const active = (scores[c.key] || 0) >= n;
                      return (
                        <Pressable
                          key={n}
                          onPress={() => {
                            Haptics.selectionAsync().catch(() => {});
                            setScores((prev) => ({ ...prev, [c.key]: n }));
                          }}
                          style={styles.starTap}
                        >
                          <Ionicons
                            name={active ? 'star' : 'star-outline'}
                            size={18}
                            color={active ? '#FFB703' : 'rgba(255,255,255,0.30)'}
                          />
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              ))}

              <Pressable onPress={handleSubmitBallot} style={styles.submitBallotBtn}>
                <Text style={styles.submitBallotText}>
                  {submittedScore
                    ? `✓ Cédula Salva (${submittedScore.toFixed(2)} ★)`
                    : `Enviar Cédula (${weightedBallotScore.toFixed(2)} ★)`}
                </Text>
              </Pressable>
            </GlassCard>
          </View>
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#020617' },
  safe: { flex: 1 },
  scrollContent: { paddingBottom: 42 },
  heroWrap: {
    height: 250,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroTopActions: {
    position: 'absolute',
    top: 12,
    left: 14,
    right: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  heroRightBtns: {
    flexDirection: 'row',
    gap: 10,
  },
  circleBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(2, 6, 23, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.20)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  badgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  badgeTeal: {
    backgroundColor: 'rgba(45, 212, 191, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeTealText: { color: '#5eead4', fontSize: 11, fontWeight: '700' },
  badgeGold: {
    backgroundColor: 'rgba(255, 183, 3, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(255, 183, 3, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeGoldText: { color: '#fde68a', fontSize: 11, fontWeight: '700' },
  badgeGreen: {
    backgroundColor: 'rgba(16, 185, 129, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.45)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  badgeGreenText: { color: '#6ee7b7', fontSize: 11, fontWeight: '700' },
  dishTitle: {
    color: '#ffffff',
    fontSize: 23,
    fontWeight: '900',
    lineHeight: 28,
  },
  restName: {
    color: '#5eead4',
    fontSize: 15,
    fontWeight: '700',
    marginTop: 4,
  },
  originSeal: {
    color: '#FFB703',
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  description: {
    color: 'rgba(255,255,255,0.78)',
    fontSize: 14,
    lineHeight: 21,
    marginTop: 10,
  },
  priceBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 16,
    padding: 14,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.14)',
  },
  priceLabel: {
    color: 'rgba(255,255,255,0.60)',
    fontSize: 11,
    fontWeight: '600',
  },
  priceValue: {
    color: '#2dd4bf',
    fontSize: 24,
    fontWeight: '900',
  },
  ratingPill: {
    alignItems: 'flex-end',
  },
  ratingValue: {
    color: '#FFB703',
    fontSize: 18,
    fontWeight: '800',
  },
  ratingSub: {
    color: 'rgba(255,255,255,0.55)',
    fontSize: 10,
  },
  intentGrid: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 14,
  },
  intentBtnPrimary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#FFB703',
    paddingVertical: 12,
    borderRadius: 12,
  },
  intentBtnPrimaryText: {
    color: '#0F382C',
    fontSize: 12,
    fontWeight: '800',
  },
  intentBtnSecondary: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#0284c7',
    paddingVertical: 12,
    borderRadius: 12,
  },
  intentBtnWhatsapp: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    backgroundColor: '#16a34a',
    paddingVertical: 12,
    borderRadius: 12,
  },
  intentBtnSecondaryText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '800',
  },
  cardKicker: {
    color: '#2dd4bf',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.6,
  },
  cardSub: {
    color: 'rgba(255,255,255,0.70)',
    fontSize: 12,
    marginTop: 4,
    marginBottom: 12,
  },
  barsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'flex-end',
    height: 92,
  },
  barCol: {
    alignItems: 'center',
    gap: 4,
  },
  barPct: {
    color: '#ffffff',
    fontSize: 10,
    fontWeight: '700',
  },
  barTrack: {
    width: 28,
    height: 54,
    backgroundColor: 'rgba(255,255,255,0.10)',
    borderRadius: 8,
    justifyContent: 'flex-end',
    overflow: 'hidden',
  },
  barFill: {
    width: '100%',
    backgroundColor: '#2dd4bf',
    borderRadius: 8,
  },
  barDay: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 10,
    fontWeight: '600',
  },
  criterionRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255,255,255,0.08)',
  },
  criterionLabel: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
  starTap: {
    padding: 3,
  },
  submitBallotBtn: {
    marginTop: 14,
    backgroundColor: '#0d9488',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  submitBallotText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '800',
  },
});
