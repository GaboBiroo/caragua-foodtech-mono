import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BlurView } from 'expo-blur';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { GlassCard } from '@/components/ui/GlassCard';
import { AnimatedGradient } from '@/components/ui/AnimatedGradient';
import { useLocation } from '@/hooks/useLocation';
import { useAppStore } from '@/store/useAppStore';
import { calculateDistanceMeters } from '@/data/catalog';

// ==============================================================================
// Screen: map.tsx — Geolocalização Interativa de Estabelecimentos (PostGIS)
// Calcula distância real via Haversine a partir do GPS nativo (expo-location)
// e dispara rota direta no Google Maps nativo do aparelho.
// ==============================================================================

interface MapCluster {
  id: string;
  name: string;
  filterKey: string;
  tagline: string;
  lat: number;
  lng: number;
  restaurantCount: number;
  highlightDish: string;
}

const CARAGUA_CLUSTERS: MapCluster[] = [
  {
    id: 'c1',
    name: 'Martim de Sá',
    filterKey: 'Martim de Sá',
    tagline: 'Polo de Quiosques e Lanches Artesanais',
    lat: -23.6268,
    lng: -45.3934,
    restaurantCount: 14,
    highlightDish: 'Camarão Rosa na Moranga Gratinado',
  },
  {
    id: 'c2',
    name: 'Centro Histórico',
    filterKey: 'Centro',
    tagline: 'Hamburguerias, Sorveterias & Restaurantes',
    lat: -23.6226,
    lng: -45.4124,
    restaurantCount: 20,
    highlightDish: 'Smash Duplo Caiçara + Fritas Rústicas',
  },
  {
    id: 'c3',
    name: 'Indaiá',
    filterKey: 'Indaiá',
    tagline: 'Gastronomia Contemporânea à Beira-Mar',
    lat: -23.635,
    lng: -45.421,
    restaurantCount: 9,
    highlightDish: 'Moqueca Vegana de Banana-da-Terra & Palmito',
  },
  {
    id: 'c4',
    name: 'Massaguaçu',
    filterKey: 'Massaguaçu',
    tagline: 'Mar Aberto, AMAPEC & Pesca Artesanal',
    lat: -23.595,
    lng: -45.352,
    restaurantCount: 8,
    highlightDish: 'Mexilhões da Cocanha ao Vinagrete de Limão',
  },
  {
    id: 'c5',
    name: 'Porto Novo',
    filterKey: 'Porto Novo',
    tagline: 'Tradição Pesqueira e Pratos Familiares',
    lat: -23.67,
    lng: -45.43,
    restaurantCount: 7,
    highlightDish: 'Tainha Espalmada na Brasa com Pirão',
  },
];

export default function MapScreen() {
  const router = useRouter();
  const { location, hasPermission } = useLocation();
  const { setSelectedNeighborhood } = useAppStore();
  const [selectedCluster, setSelectedCluster] = useState<MapCluster>(CARAGUA_CLUSTERS[0]);

  const distanceMeters = calculateDistanceMeters(
    location.latitude,
    location.longitude,
    selectedCluster.lat,
    selectedCluster.lng
  );
  const formattedDistance =
    distanceMeters < 1000
      ? `${distanceMeters} m`
      : `${(distanceMeters / 1000).toFixed(1)} km`;

  const handleOpenMapsRoute = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
    const url = `https://www.google.com/maps/dir/?api=1&destination=${selectedCluster.lat},${selectedCluster.lng}`;
    Linking.openURL(url).catch(() => {});
  };

  const handleExploreCluster = () => {
    Haptics.selectionAsync().catch(() => {});
    setSelectedNeighborhood(selectedCluster.filterKey);
    router.push('/');
  };

  return (
    <View style={styles.container}>
      <AnimatedGradient />

      <SafeAreaView style={styles.safe} edges={['top']}>
        <View style={styles.header}>
          <Text style={styles.title}>Mapa Gastronômico PostGIS</Text>
          <Text style={styles.subtitle}>
            {hasPermission ? 'GPS Real Ativo' : 'Âncora Caraguá Centro'} • SRID 4326 • {location.latitude.toFixed(4)}, {location.longitude.toFixed(4)}
          </Text>
        </View>

        <View style={styles.mapSimContainer}>
          <BlurView intensity={35} tint="dark" style={styles.mapRadar}>
            <View style={styles.gridOverlay} />

            {CARAGUA_CLUSTERS.map((c) => {
              const isSelected = selectedCluster.id === c.id;
              return (
                <Pressable
                  key={c.id}
                  onPress={() => {
                    Haptics.selectionAsync().catch(() => {});
                    setSelectedCluster(c);
                  }}
                  style={[
                    styles.clusterPin,
                    {
                      top: c.id === 'c4' ? '14%' : c.id === 'c1' ? '34%' : c.id === 'c2' ? '48%' : c.id === 'c3' ? '64%' : '78%',
                      left: c.id === 'c4' ? '64%' : c.id === 'c1' ? '56%' : c.id === 'c2' ? '42%' : c.id === 'c3' ? '32%' : '22%',
                    },
                  ]}
                >
                  <View style={[styles.pinOuter, isSelected && styles.pinOuterSelected]}>
                    <View style={[styles.pinInner, isSelected && styles.pinInnerSelected]} />
                  </View>
                  <Text style={[styles.pinLabel, isSelected && styles.pinLabelSelected]}>
                    {c.name}
                  </Text>
                </Pressable>
              );
            })}

            <View style={styles.userGpsPin}>
              <View style={styles.userPulse} />
              <View style={styles.userDot} />
            </View>
          </BlurView>
        </View>

        <View style={styles.detailsContainer}>
          <GlassCard intensity={55} tint="dark">
            <View style={styles.detailHeader}>
              <View style={{ flex: 1, paddingRight: 10 }}>
                <Text style={styles.clusterTitle}>{selectedCluster.name}</Text>
                <Text style={styles.clusterTagline}>{selectedCluster.tagline}</Text>
              </View>
              <View style={styles.countBadge}>
                <Text style={styles.countNumber}>{selectedCluster.restaurantCount}</Text>
                <Text style={styles.countLabel}>casas</Text>
              </View>
            </View>

            <View style={styles.highlightSection}>
              <Text style={styles.highlightTitle}>DESTAQUE DO POLO:</Text>
              <Text style={styles.highlightDish}>🐟 {selectedCluster.highlightDish}</Text>
            </View>

            <View style={styles.techDetailsRow}>
              <Text style={styles.techText}>
                Distância GPS: {formattedDistance}
              </Text>
              <Text style={styles.techText}>
                {selectedCluster.lat.toFixed(4)}, {selectedCluster.lng.toFixed(4)}
              </Text>
            </View>

            <View style={styles.actionsRow}>
              <Pressable onPress={handleExploreCluster} style={styles.exploreBtn}>
                <Text style={styles.exploreBtnText}>Ver Pratos do Polo →</Text>
              </Pressable>

              <Pressable onPress={handleOpenMapsRoute} style={styles.routeBtn}>
                <Text style={styles.routeBtnText}>🧭 Rota GPS</Text>
              </Pressable>
            </View>
          </GlassCard>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#020617',
  },
  safe: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 8,
  },
  title: {
    color: '#ffffff',
    fontSize: 23,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subtitle: {
    color: '#2dd4bf',
    fontSize: 11,
    fontWeight: '600',
    marginTop: 2,
  },
  mapSimContainer: {
    height: '38%',
    paddingHorizontal: 16,
    marginVertical: 6,
  },
  mapRadar: {
    flex: 1,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.25)',
    overflow: 'hidden',
    position: 'relative',
    backgroundColor: 'rgba(6, 78, 59, 0.18)',
  },
  gridOverlay: {
    ...StyleSheet.absoluteFillObject,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.04)',
  },
  clusterPin: {
    position: 'absolute',
    alignItems: 'center',
  },
  pinOuter: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'rgba(45, 212, 191, 0.50)',
    backgroundColor: 'rgba(13, 148, 136, 0.30)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  pinOuterSelected: {
    width: 32,
    height: 32,
    borderRadius: 16,
    borderColor: '#FFB703',
    backgroundColor: 'rgba(255, 183, 3, 0.35)',
  },
  pinInner: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#5eead4',
  },
  pinInnerSelected: {
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#ffffff',
  },
  pinLabel: {
    color: 'rgba(255, 255, 255, 0.72)',
    fontSize: 10,
    fontWeight: '700',
    marginTop: 3,
    textShadowColor: '#000',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  pinLabelSelected: {
    color: '#FFB703',
    fontSize: 12,
    fontWeight: '800',
  },
  userGpsPin: {
    position: 'absolute',
    top: '46%',
    left: '40%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  userPulse: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(56, 189, 248, 0.25)',
  },
  userDot: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#38bdf8',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  detailsContainer: {
    paddingHorizontal: 16,
    paddingTop: 6,
  },
  detailHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 10,
  },
  clusterTitle: {
    color: '#ffffff',
    fontSize: 19,
    fontWeight: '800',
  },
  clusterTagline: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 12,
    marginTop: 2,
  },
  countBadge: {
    backgroundColor: 'rgba(45, 212, 191, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(45, 212, 191, 0.40)',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
    alignItems: 'center',
  },
  countNumber: {
    color: '#2dd4bf',
    fontSize: 16,
    fontWeight: '800',
  },
  countLabel: {
    color: 'rgba(255, 255, 255, 0.65)',
    fontSize: 9,
    textTransform: 'uppercase',
  },
  highlightSection: {
    backgroundColor: 'rgba(255, 255, 255, 0.06)',
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  highlightTitle: {
    color: '#2dd4bf',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.5,
  },
  highlightDish: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
    marginTop: 3,
  },
  techDetailsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  techText: {
    color: 'rgba(255, 255, 255, 0.60)',
    fontSize: 11,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  exploreBtn: {
    flex: 1,
    backgroundColor: '#0d9488',
    borderRadius: 12,
    paddingVertical: 11,
    alignItems: 'center',
  },
  exploreBtnText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '700',
  },
  routeBtn: {
    backgroundColor: 'rgba(255, 183, 3, 0.20)',
    borderWidth: 1,
    borderColor: 'rgba(255, 183, 3, 0.55)',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 11,
    alignItems: 'center',
  },
  routeBtnText: {
    color: '#fde68a',
    fontSize: 12,
    fontWeight: '800',
  },
});
