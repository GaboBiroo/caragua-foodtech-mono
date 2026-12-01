import { create } from "zustand";
import AsyncStorage from "@react-native-async-storage/async-storage";
import type { ChatMessage, DietaryFilter, UserLocation } from "@/types";
import { DEFAULT_LOCATION } from "@/lib/constants";

// ==============================================================================
// ZUSTAND STORE — Estado Global do App com Persistência Offline (AsyncStorage)
// Coordenadas do Usuário, Preferências Alimentares, Favoritos e Chat com IA
// ==============================================================================

const PREFS_STORAGE_KEY = "@carafood:dietary_prefs";
const FAVORITES_STORAGE_KEY = "@carafood:favorite_dishes";

interface AppState {
  // Localização GPS
  location: UserLocation;
  setLocation: (loc: UserLocation) => void;

  // Filtros ativos do feed
  activeFilter: DietaryFilter;
  setActiveFilter: (filter: DietaryFilter) => void;
  selectedNeighborhood: string | null;
  setSelectedNeighborhood: (neighborhood: string | null) => void;

  // Preferências alimentares persistentes (AsyncStorage)
  isCeliac: boolean;
  isVegan: boolean;
  bannedAllergens: string[];
  isHydrated: boolean;
  setDietaryPrefs: (
    prefs: Partial<Pick<AppState, "isCeliac" | "isVegan" | "bannedAllergens">>
  ) => void;

  // Favoritos persistidos localmente (Modo Offline)
  favoriteIds: string[];
  toggleFavorite: (dishId: string) => void;
  hydrateFromStorage: () => Promise<void>;

  // Chat IA (Chef Jacquin Praiano)
  chatMessages: ChatMessage[];
  isChatOpen: boolean;
  isAIStreaming: boolean;
  addMessage: (msg: ChatMessage) => void;
  updateLastAssistantMessage: (content: string) => void;
  setChatOpen: (open: boolean) => void;
  setAIStreaming: (streaming: boolean) => void;
  clearChat: () => void;
}

export const useAppStore = create<AppState>((set, get) => ({
  location: DEFAULT_LOCATION,
  setLocation: (loc) => set({ location: loc }),

  activeFilter: "all",
  setActiveFilter: (filter) => set({ activeFilter: filter }),
  selectedNeighborhood: null,
  setSelectedNeighborhood: (neighborhood) =>
    set({ selectedNeighborhood: neighborhood }),

  isCeliac: false,
  isVegan: false,
  bannedAllergens: [],
  isHydrated: false,
  setDietaryPrefs: (prefs) =>
    set((state) => {
      const next = {
        isCeliac: prefs.isCeliac ?? state.isCeliac,
        isVegan: prefs.isVegan ?? state.isVegan,
        bannedAllergens: prefs.bannedAllergens ?? state.bannedAllergens,
      };
      AsyncStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(next)).catch(
        () => {}
      );
      return next;
    }),

  favoriteIds: [],
  toggleFavorite: (dishId) =>
    set((state) => {
      const exists = state.favoriteIds.includes(dishId);
      const next = exists
        ? state.favoriteIds.filter((id) => id !== dishId)
        : [...state.favoriteIds, dishId];
      AsyncStorage.setItem(FAVORITES_STORAGE_KEY, JSON.stringify(next)).catch(
        () => {}
      );
      return { favoriteIds: next };
    }),

  hydrateFromStorage: async () => {
    if (get().isHydrated) return;
    try {
      const [rawPrefs, rawFavs] = await Promise.all([
        AsyncStorage.getItem(PREFS_STORAGE_KEY),
        AsyncStorage.getItem(FAVORITES_STORAGE_KEY),
      ]);

      const parsedPrefs = rawPrefs ? JSON.parse(rawPrefs) : null;
      const parsedFavs = rawFavs ? JSON.parse(rawFavs) : null;

      set({
        isCeliac: Boolean(parsedPrefs?.isCeliac),
        isVegan: Boolean(parsedPrefs?.isVegan),
        bannedAllergens: Array.isArray(parsedPrefs?.bannedAllergens)
          ? parsedPrefs.bannedAllergens
          : [],
        favoriteIds: Array.isArray(parsedFavs) ? parsedFavs : [],
        isHydrated: true,
      });
    } catch {
      set({ isHydrated: true });
    }
  },

  chatMessages: [],
  isChatOpen: false,
  isAIStreaming: false,
  addMessage: (msg) =>
    set((state) => ({ chatMessages: [...state.chatMessages, msg] })),
  updateLastAssistantMessage: (content) =>
    set((state) => {
      const msgs = [...state.chatMessages];
      const lastIdx = msgs.length - 1;
      if (lastIdx >= 0 && msgs[lastIdx].role === "assistant") {
        msgs[lastIdx] = { ...msgs[lastIdx], content, is_streaming: true };
      }
      return { chatMessages: msgs };
    }),
  setChatOpen: (open) => set({ isChatOpen: open }),
  setAIStreaming: (streaming) => set({ isAIStreaming: streaming }),
  clearChat: () => set({ chatMessages: [] }),
}));
