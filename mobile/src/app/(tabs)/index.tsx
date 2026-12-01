import React, { useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  Pressable,
  RefreshControl,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import * as Haptics from 'expo-haptics';

import { AnimatedGradient } from '@/components/ui/AnimatedGradient';
import { FilterPills } from '@/components/feed/FilterPills';
import { RestaurantReelCard } from '@/components/feed/RestaurantReelCard';
import { JacquinPraianoFAB } from '@/components/ai/JacquinPraianoFAB';
import { useLocation } from '@/hooks/useLocation';
import { useAppStore } from '@/store/useAppStore';
import {
  calculateDistanceMeters,
  fetchMobileCatalog,
  type MobileDishItem,
} from '@/data/catalog';

// ==============================================================================
// Screen 1: Discovery Feed 100% Nativo (React Native + FlatList + GPS + Cache)
// - Lista virtualizada via FlatList com animações 60fps (Reanimated)
// - Distância geodésica em tempo real via expo-location (Haversine)
// - Filtros dietéticos persistentes via AsyncStorage (Celíaco / Vegano)
// - Pull-to-Refresh nativo com feedback tátil (expo-haptics)
// - Acesso imediato ao Concierge IA Chef Jacquin Praiano (/chat formSheet)
// ==============================================================================

export default function DiscoveryFeedScreen() {
  const router = useRouter();
  const { location, hasPermission } = useLocation();
  const {
    activeFilter,
    isCeliac,
    isVegan,
    selectedNeighborhood,
    setSelectedNeighborhood,
    isAIStreaming,
    hydrateFromStorage,
  } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    hydrateFromStorage();
  }, [hydrateFromStorage]);

  const { data, isLoading, isRefetching, refetch } = useQuery({
    queryKey: ['mobile-catalog'],
    queryFn: fetchMobileCatalog,
  });

  const filteredItems = useMemo(() => {
    const base = data?.items ?? [];
    const normalizedQuery = searchQuery.trim().toLowerCase();

    return base
      .map((item) => ({
        ...item,
        distanceMeters: calculateDistanceMeters(
          location.latitude,
          location.longitude,
          item.latitude,
          item.longitude
        ),
      }))
      .filter((item) => {
        if (isCeliac && !item.isGlutenFree) return false;
        if (isVegan && !item.isVegan) return false;

        if (selectedNeighborhood) {
          const target = selectedNeighborhood.toLowerCase();
          if (!item.neighborhood.toLowerCase().includes(target)) return false;
        }

        if (activeFilter === 'vegano' && !item.isVegan) return false;
        if (activeFilter === 'sem_gluten' && !item.isGlutenFree) return false;
        if (activeFilter === 'promocoes' && !item.isPromo) return false;
        if (
          activeFilter !== 'all' &&
          activeFilter !== 'vegano' &&
          activeFilter !== 'sem_gluten' &&
          activeFilter !== 'promocoes' &&
          item.category !== activeFilter
        ) {
          return false;
        }

        if (normalizedQuery) {
          const haystack = `${item.dishName} ${item.restaurantName} ${item.neighborhood} ${item.dishDescription}`.toLowerCase();
          if (!haystack.includes(normalizedQuery)) return false;
        }

        return true;
      })
      .sort((a, b) => a.distanceMeters - b.distanceMeters);
  }, [data, location, isCeliac, isVegan, selectedNeighborhood, activeFilter, searchQuery]);

  const handleRefresh = async () => {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    await refetch();
  };

  const renderHeader = () => (
    <View style={styles.headerBlock}>
      {/* Top Row: Identidade CaráFood + Badge GPS + Botão Chef IA */}
      <View style={styles.topBar}>
        <View style={styles.brandCol}>
          <Text style={styles.brandTitle}>CaráFood</Text>
          <View style={styles.gpsRow}>
            <Ionicons
              name={hasPermission ? 'location' : 'navigate-outline'}
              size={12}
              color="#2dd4bf"
            />
            <Text style={styles.gpsText}>
              {hasPermission ? 'GPS Ativo' : 'Caraguatatuba Centro'} • 53 Bairros
            </Text>
          </View>
        </View>

        <Pressable
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
            router.push('/chat');
          }}
          style={styles.chefChip}
        >
          <Ionicons name="sparkles" size={14} color="#0F382C" />
          <Text style={styles.chefChipText}>Chef IA</Text>
        </Pressable>
      </View>

      {/* Barra de Busca Nativa */}
      <View style={styles.searchBox}>
        <Ionicons name="search" size={18} color="rgba(255,255,255,0.55)" />
        <TextInput
          value={searchQuery}
          onChangeText={setSearchQuery}
          placeholder="Buscar prato, quiosque ou bairro..."
          placeholderTextColor="rgba(255,255,255,0.45)"
          style={styles.searchInput}
          returnKeyType="search"
        />
        {searchQuery.length > 0 && (
          <Pressable onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={18} color="rgba(255,255,255,0.55)" />
          </Pressable>
        )}
      </View>

      {/* Pílulas de Categoria & Dieta */}
      <FilterPills />

      {/* Indicadores de Filtros Ativos (Segurança Alimentar / Bairro / Cache) */}
      <View style={styles.metaStrip}>
        <Text style={styles.resultCount}>
          {filteredItems.length}{' '}
          {filteredItems.length === 1 ? 'prato próximo' : 'pratos próximos'}
          {data?.source === 'cache'
            ? ' • Cache Offline'
            : data?.source === 'offline'
            ? ' • Modo Local'
            : ' • Ao Vivo'}
        </Text>

        <View style={styles.activeBadgesRow}>
          {isCeliac && (
            <View style={styles.safetyBadge}>
              <Text style={styles.safetyBadgeText}>🌾 Sem Glúten</Text>
            </View>
          )}
          {isVegan && (
            <View style={styles.safetyBadge}>
              <Text style={styles.safetyBadgeText}>🌱 Vegano</Text>
            </View>
          )}
          {selectedNeighborhood && (
            <Pressable
              onPress={() => {
                Haptics.selectionAsync().catch(() => {});
                setSelectedNeighborhood(null);
              }}
              style={styles.neighborhoodClearBadge}
            >
              <Text style={styles.neighborhoodClearText}>
                📍 {selectedNeighborhood} ✕
              </Text>
            </Pressable>
          )}
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <AnimatedGradient />

      <SafeAreaView style={styles.safe} edges={['top']}>
        {isLoading && !data ? (
          <View style={styles.loadingCenter}>
            <ActivityIndicator size="large" color="#2dd4bf" />
            <Text style={styles.loadingText}>
              Sincronizando os 53 bairros de Caraguatatuba...
            </Text>
          </View>
        ) : (
          <FlatList<MobileDishItem & { distanceMeters: number }>
            data={filteredItems}
            keyExtractor={(item) => item.id}
            ListHeaderComponent={renderHeader}
            renderItem={({ item, index }) => (
              <RestaurantReelCard
                id={item.id}
                restaurantName={item.restaurantName}
                dishName={item.dishName}
                dishDescription={item.dishDescription}
                price={item.price}
                imageUrl={item.imageUrl}
                distanceMeters={item.distanceMeters}
                neighborhood={item.neighborhood}
                decayedRating={item.decayedRating}
                totalReviews={item.totalReviews}
                isGlutenFree={item.isGlutenFree}
                isVegan={item.isVegan}
                aiInsight={item.aiInsight}
                index={index}
              />
            )}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={isRefetching}
                onRefresh={handleRefresh}
                tintColor="#2dd4bf"
                colors={['#2dd4bf']}
              />
            }
            ListEmptyComponent={
              <View style={styles.emptyBox}>
                <Text style={styles.emptyEmoji}>🍽️</Text>
                <Text style={styles.emptyTitle}>Nenhum prato com este filtro</Text>
                <Text style={styles.emptyDesc}>
                  Tente limpar o bairro selecionado ou ajustar as restrições alimentares na aba Preferências.
                </Text>
                {selectedNeighborhood && (
                  <Pressable
                    onPress={() => setSelectedNeighborhood(null)}
                    style={styles.resetBtn}
                  >
                    <Text style={styles.resetBtnText}>Mostrar Todos os Bairros</Text>
                  </Pressable>
                )}
              </View>
            }
          />
        )}
      </SafeAreaView>

      {/* Mascote Flutuante com Gestos Pan/Tap na UI Thread */}
      <JacquinPraianoFAB isProcessing={isAIStreaming} />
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
  headerBlock: {
    paddingTop: 8,
    paddingBottom: 10,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  brandCol: {
    flex: 1,
  },
  brandTitle: {
    color: '#ffffff',
    fontSize: 26,
    fontWeight: '900',
    letterSpacing: -0.6,
  },
  gpsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  gpsText: {
    color: '#5eead4',
    fontSize: 12,
    fontWeight: '600',
  },
  chefChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFB703',
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
  },
  chefChipText: {
    color: '#0F382C',
    fontSize: 13,
    fontWeight: '800',
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 16,
    marginBottom: 6,
    paddingHorizontal: 14,
    paddingVertical: 11,
    borderRadius: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.14)',
  },
  searchInput: {
    flex: 1,
    color: '#ffffff',
    fontSize: 14,
  },
  metaStrip: {
    paddingHorizontal: 16,
    marginTop: 4,
    gap: 6,
  },
  resultCount: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 12,
    fontWeight: '600',
  },
  activeBadgesRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  safetyBadge: {
    backgroundColor: 'rgba(16, 185, 129, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(52, 211, 153, 0.45)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  safetyBadgeText: {
    color: '#6ee7b7',
    fontSize: 11,
    fontWeight: '700',
  },
  neighborhoodClearBadge: {
    backgroundColor: 'rgba(255, 183, 3, 0.22)',
    borderWidth: 1,
    borderColor: 'rgba(255, 183, 3, 0.50)',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
  },
  neighborhoodClearText: {
    color: '#fde68a',
    fontSize: 11,
    fontWeight: '700',
  },
  listContent: {
    paddingBottom: 110,
  },
  loadingCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
    gap: 12,
  },
  loadingText: {
    color: 'rgba(255,255,255,0.75)',
    fontSize: 14,
    textAlign: 'center',
  },
  emptyBox: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 28,
  },
  emptyEmoji: {
    fontSize: 44,
    marginBottom: 10,
  },
  emptyTitle: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: '800',
    marginBottom: 6,
  },
  emptyDesc: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 19,
  },
  resetBtn: {
    marginTop: 16,
    backgroundColor: '#0d9488',
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 12,
  },
  resetBtnText: {
    color: '#ffffff',
    fontSize: 13,
    fontWeight: '700',
  },
});
