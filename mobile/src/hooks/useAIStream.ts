import { useState, useRef, useCallback } from 'react';
import { useAppStore } from '@/store/useAppStore';
import { fetchEventSource } from '@/services/sse';
import { API_BASE_URL } from '@/services/api';
import { CURATED_CARAGUA_CATALOG } from '@/data/catalog';

// ==============================================================================
// useAIStream — Hook Cliente de Streaming para o Concierge Chef Jacquin Praiano
// - Conecta ao endpoint SSE/Chat do ecossistema CaráFood com AbortController
// - Possui fallback inteligente offline-first que respeita isCeliac, isVegan
//   e a localização GPS atual, garantindo resposta imediata no Expo Go.
// ==============================================================================

export interface AIStreamOptions {
  onToken?: (token: string) => void;
  onComplete?: (fullText: string) => void;
  onError?: (err: Error) => void;
}

function buildOfflineJacquinReply(
  query: string,
  isCeliac: boolean,
  isVegan: boolean,
  neighborhood?: string
): string {
  const safeCatalog = CURATED_CARAGUA_CATALOG.filter((item) => {
    if (isCeliac && !item.isGlutenFree) return false;
    if (isVegan && !item.isVegan) return false;
    return true;
  });

  const q = query.toLowerCase();
  const matched =
    safeCatalog.filter((item) => {
      const text = `${item.dishName} ${item.restaurantName} ${item.neighborhood} ${item.dishDescription}`.toLowerCase();
      return (
        (q.includes('tainha') && text.includes('tainha')) ||
        (q.includes('vegano') && item.isVegan) ||
        (q.includes('glúten') && item.isGlutenFree) ||
        (q.includes('gluten') && item.isGlutenFree) ||
        (q.includes('martim') && text.includes('martim')) ||
        (q.includes('mexilh') && text.includes('mexilh')) ||
        (q.includes('camar') && text.includes('camar'))
      );
    }) || [];

  const picks = (matched.length > 0 ? matched : safeCatalog).slice(0, 2);
  const safetyNote =
    isCeliac || isVegan
      ? `\n🛡️ Trava de segurança ativa: ${[
          isCeliac ? 'Sem Glúten' : null,
          isVegan ? '100% Vegano' : null,
        ]
          .filter(Boolean)
          .join(' + ')}.`
      : '';

  const list = picks
    .map(
      (p) =>
        `• ${p.dishName} — ${p.restaurantName} (${p.neighborhood}) • R$ ${p.price.toFixed(2)} • ⭐ ${p.decayedRating.toFixed(1)}`
    )
    .join('\n');

  return `Bonjour, meu parceiro! Aqui na costa de ${neighborhood || 'Caraguatatuba'} o tompero é real e 0% comissão!${safetyNote}\n\nMinhas recomendações certeiras para você agora:\n${list}\n\nToque no card na aba Descobrir para ver a curva de avaliações dos últimos 30 dias e traçar a rota direto no GPS!`;
}

export function useAIStream() {
  const {
    location,
    isCeliac,
    isVegan,
    bannedAllergens,
    updateLastAssistantMessage,
    setAIStreaming,
  } = useAppStore();

  const [streamedText, setStreamedText] = useState('');
  const [isStreaming, setIsLocalStreaming] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const abortControllerRef = useRef<AbortController | null>(null);

  const streamFallbackReply = useCallback(
    async (userQuery: string, signal: AbortSignal, options?: AIStreamOptions) => {
      const reply = buildOfflineJacquinReply(
        userQuery,
        isCeliac,
        isVegan,
        location.neighborhood
      );
      const chunks = reply.split(' ');
      let accumulated = '';

      for (let i = 0; i < chunks.length; i++) {
        if (signal.aborted) break;
        accumulated += (i === 0 ? '' : ' ') + chunks[i];
        setStreamedText(accumulated);
        updateLastAssistantMessage(accumulated);
        if (options?.onToken) options.onToken(chunks[i] + ' ');
        await new Promise((resolve) => setTimeout(resolve, 24));
      }

      setIsLocalStreaming(false);
      setAIStreaming(false);
      if (options?.onComplete) options.onComplete(accumulated);
    },
    [isCeliac, isVegan, location.neighborhood, updateLastAssistantMessage, setAIStreaming]
  );

  const startStream = useCallback(
    async (userQuery: string, options?: AIStreamOptions) => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }

      const controller = new AbortController();
      abortControllerRef.current = controller;

      setIsLocalStreaming(true);
      setAIStreaming(true);
      setError(null);
      setStreamedText('');

      let accumulated = '';
      let hadError = false;

      const requestBody = JSON.stringify({
        query: userQuery,
        message: userQuery,
        latitude: location.latitude,
        longitude: location.longitude,
        is_celiac: isCeliac,
        is_vegan: isVegan,
        banned_allergens: bannedAllergens,
      });

      await fetchEventSource(`${API_BASE_URL}/search/rag`, {
        body: requestBody,
        signal: controller.signal,
        onMessage: (token: string) => {
          accumulated += token;
          setStreamedText(accumulated);
          updateLastAssistantMessage(accumulated);
          if (options?.onToken) options.onToken(token);
        },
        onError: () => {
          hadError = true;
        },
        onClose: () => {
          if (!hadError && accumulated.trim().length > 0) {
            setIsLocalStreaming(false);
            setAIStreaming(false);
            if (options?.onComplete) options.onComplete(accumulated);
          }
        },
      });

      if (hadError || accumulated.trim().length === 0) {
        if (!controller.signal.aborted) {
          await streamFallbackReply(userQuery, controller.signal, options);
        }
      }
    },
    [
      location,
      isCeliac,
      isVegan,
      bannedAllergens,
      updateLastAssistantMessage,
      setAIStreaming,
      streamFallbackReply,
    ]
  );

  const stopStream = useCallback(() => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
      abortControllerRef.current = null;
    }
    setIsLocalStreaming(false);
    setAIStreaming(false);
  }, [setAIStreaming]);

  return {
    streamedText,
    isStreaming,
    error,
    startStream,
    stopStream,
  };
}

export default useAIStream;
