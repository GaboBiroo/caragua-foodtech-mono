# 📱 CaráFood Mobile — Guia Gastronômico Hiperlocal de Caraguatatuba

> **Trabalho Final (A1) — Desenvolvimento para Dispositivos Móveis**  
> **Instituição:** Centro Universitário Módulo — Cruzeiro do Sul Educacional (Campus Caraguatatuba/SP)  
> **Curso:** Tecnologia em Análise e Desenvolvimento de Sistemas (ADS) — 2026/2  
> **Docente:** Prof. Luan  
> **Documento Oficial dos 4 Pilares (PDF):** [`../docs/academic/MOBILE_A1_Entrega_Final_CARAFOOD.pdf`](../docs/academic/MOBILE_A1_Entrega_Final_CARAFOOD.pdf)

---

## 🎯 Proposta de Valor

O **CaráFood Mobile** é um aplicativo **100% nativo em React Native + Expo SDK 52 + Expo Router v4** criado para democratizar a descoberta gastronômica nos **53 bairros oficiais de Caraguatatuba** com **0% de comissão** para comerciantes locais.

Enquanto marketplaces tradicionais cobram até 30% de taxa e concentram ~85% da visibilidade em apenas 4 bairros da orla, o CaráFood combina **geolocalização nativa por GPS**, **avaliações auditadas com meia-vida de 30 dias** (*Cédula Caraguá a Gosto 70% comida / 30% ambiente*), **concierge IA com trava rígida de segurança alimentar (celíacos e veganos)** e **funcionamento offline via AsyncStorage**.

---

## 🚀 Recursos Nativos Exclusivos (Regra de Ouro Mobile)

| Recurso Nativo | Tecnologia / API | Onde está no código |
| :--- | :--- | :--- |
| **Geolocalização & Distância Real (Haversine)** | `expo-location` (`~18.0.0`) | `src/hooks/useLocation.ts`, `src/app/(tabs)/map.tsx`, `src/data/catalog.ts` |
| **Feedback Tátil & Háptico** | `expo-haptics` (`~14.0.0`) | `src/app/(tabs)/_layout.tsx`, `src/app/(tabs)/index.tsx`, `src/app/(tabs)/profile.tsx`, `src/app/chat/index.tsx`, `src/app/restaurant/[id].tsx` |
| **Modo Offline & Cache Local Persistente** | `@react-native-async-storage/async-storage` + `@tanstack/react-query` | `src/store/useAppStore.ts`, `src/data/catalog.ts`, `src/app/restaurant/[id].tsx` |
| **Ergonomia Mobile-First & Gestos 60fps** | `expo-router` (`~4.0`), `react-native-reanimated`, `react-native-gesture-handler`, `expo-blur` | `src/app/_layout.tsx` (`formSheet` com detents `[0.5, 0.85]`), `JacquinPraianoFAB.tsx`, `RestaurantReelCard.tsx`, `GlassCard.tsx` |
| **Streaming IA + Motor de Decaimento** | Fetch SSE (`AbortController`), `useAIStream`, `useDecayMathematics` | `src/services/sse.ts`, `src/hooks/useAIStream.ts`, `src/hooks/useDecayMathematics.ts` |
| **Intents Nativas do Sistema Operacional** | `Linking.openURL` + `Share.share` | Rotas diretas no **Google Maps**, **Waze**, contato no **WhatsApp (`wa.me`)** e compartilhamento nativo em `src/app/restaurant/[id].tsx` e `src/app/(tabs)/map.tsx` |

---

## 🖼️ Galeria de Telas & Ecossistema CaráFood

| Descoberta Mobile | Detalhe & Cédula 5 Critérios | Concierge IA (Jacquin Praiano) |
| :---: | :---: | :---: |
| <img src="../docs/screenshots_s11_s16/home_depois_mobile.png" width="220" alt="Tela de Descoberta CaráFood" /> | <img src="../docs/screenshots_s11_s16/detalhe_cedula_mobile.png" width="220" alt="Tela de Detalhe e Cédula CaráFood" /> | <img src="./assets/images/jacquin-praiano.png" width="180" alt="Mascote Chef Jacquin Praiano" /> |

### Fluxo de Telas Nativas (`Expo Router v4`)
1. **Aba `Descobrir` (`src/app/(tabs)/index.tsx`):** Feed virtualizado com `FlatList`, busca textual, `FilterPills`, distância real por GPS, Pull-to-Refresh com Haptics e botão flutuante animado (`JacquinPraianoFAB`).
2. **Aba `Mapa PostGIS` (`src/app/(tabs)/map.tsx`):** Radar interativo dos polos de Caraguatatuba (Martim de Sá, Centro, Indaiá, Massaguaçu, Porto Novo) com cálculo de distância Haversine e rota GPS direta.
3. **Aba `Preferências` (`src/app/(tabs)/profile.tsx`):** Chaves `Switch` com Haptics para perfil **Celíaco (Sem Glúten)** e **Vegano**, salvos em `AsyncStorage`, além de telemetria GPS e contador de favoritos offline.
4. **Modal `Chef Jacquin IA` (`src/app/chat/index.tsx`):** Apresentado como `formSheet` nativo deslizável (`[0.5, 0.85]`), com `FlatList`, prompts rápidos e streaming SSE com fallback offline seguro.
5. **Detalhe `Prato / Restaurante` (`src/app/restaurant/[id].tsx`):** Gráfico nativo da curva de meia-vida de 30 dias (`useDecayMathematics`), Cédula Oficial interativa de 5 critérios salva no `AsyncStorage`, favoritos, compartilhamento e rotas nativas (Maps, Waze e WhatsApp).

---

## 🛠️ Como Rodar Localmente (Expo Go)

### Pré-requisitos
- Node.js `18+` e npm
- Aplicativo **Expo Go** instalado no smartphone Android ou iOS

### Passo a passo
```bash
# 1. Clone o repositório oficial
git clone https://github.com/GaboBiroo/caragua-foodtech-mono.git

# 2. Acesse a pasta do aplicativo mobile
cd caragua-foodtech-mono/mobile

# 3. Instale as dependências
npm install

# 4. Inicie o servidor Expo / Metro Bundler
npx expo start
```

> **Dica:** Caso o celular e o computador estejam em redes diferentes ou sob firewall universitário, execute `npx expo start --tunnel` e escaneie o QR Code no **Expo Go**.

---

## 📦 Principais Dependências Instaladas

| Pacote | Versão | Finalidade |
| :--- | :---: | :--- |
| `expo` / `react-native` | `~52.0.0` / `0.76.5` | Runtime mobile multiplataforma |
| `expo-router` | `~4.0.0` | Navegação declarativa por arquivos (Tabs, Stack, `formSheet`, rotas dinâmicas) |
| `expo-location` | `~18.0.0` | Permissões e leitura nativa de coordenadas GPS |
| `expo-haptics` | `~14.0.0` | Feedback tátil/háptico nativo |
| `@react-native-async-storage/async-storage` | `1.23.1` | Persistência offline de preferências, favoritos, cédulas e cache de catálogo |
| `zustand` | `^4.5.2` | Gerenciamento de estado global reativo |
| `@tanstack/react-query` | `^5.32.0` | Cache assíncrono, retentativas e sincronização de dados |
| `react-native-reanimated` & `gesture-handler` | `~3.16.0` / `~2.20.0` | Animações 60fps na UI Thread e gestos nativos (Pan/Tap) |
| `expo-blur` & `expo-linear-gradient` | `~14.0.0` | Estética *Liquid Glass* nativa |
| `nativewind` & `tailwindcss` | `^4.1.0` / `^3.4.3` | Estilização utilitária responsiva |

---

## 👥 Integrantes da Squad & Fluxo de Versionamento

| Integrante | RGM | Papel Principal no Mobile |
| :--- | :---: | :--- |
| **Gabriel Hatakeyama Rodrigues** | `42073448` | Tech Lead, Arquitetura Expo Router, Hooks/IA (`useAIStream`, `sse.ts`, `useAppStore`) e Integração/Consolidação Git ([`@GaboBiroo`](https://github.com/GaboBiroo)) |
| **Matheus Vicente** | `42138078` | Geolocalização (`useLocation.ts`), Mapa PostGIS (`map.tsx`), Motor de Decaimento (`useDecayMathematics.ts`), Preferências (`profile.tsx`) e APIs |
| **Pedro Simone** | `44066872` | UI/UX Mobile-First, Design System *Liquid Glass* (`DiscoveryCard`, `RestaurantReelCard`, `GlassCard`), QA em dispositivo físico (Expo Go) e Documentação (4 Pilares) |

> **Nota de Governança Git (Fluxo de Integrador Único):** Por decisão conjunta da squad para manter o monorepo livre de conflitos de merge entre os módulos Web, Back-End e Mobile, todo o código desenvolvido em sessões colaborativas e *pair programming* por Gabriel, Matheus e Pedro foi revisado, consolidado e commitado centralizadamente pela conta GitHub do Tech Lead **Gabriel Hatakeyama Rodrigues (`@GaboBiroo`)**.
