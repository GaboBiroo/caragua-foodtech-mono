# DOCUMENTO DE ENTREGA FINAL (A1) — OS 4 PILARES DO PROJETO MOBILE
## CaráFood Mobile — Aplicativo Hiperlocal de Descoberta Gastronômica, Geolocalização e Concierge IA dos 53 Bairros de Caraguatatuba

---

## Identificação Institucional e Links Oficiais

| Campo | Informação Oficial |
| :--- | :--- |
| **Instituição de Ensino** | Centro Universitário Módulo — Cruzeiro do Sul Educacional (Campus Caraguatatuba/SP) |
| **Curso / Semestre** | Tecnologia em Análise e Desenvolvimento de Sistemas (ADS) — 2026/2 |
| **Disciplina** | Desenvolvimento para Dispositivos Móveis — Trabalho Final (A1) |
| **Docente Avaliador** | Prof. Luan |
| **Projeto** | **CaráFood Mobile** (`caragua-foodtech-mobile`) |
| **Stack Mobile Principal** | React Native `0.76.5` • Expo SDK `52` • Expo Router `v4` • TypeScript • NativeWind `4.1` • Zustand • TanStack Query |
| **Repositório Oficial (GitHub)** | `https://github.com/GaboBiroo/caragua-foodtech-mono` *(módulo mobile em `/mobile`)* |
| **Aplicação Web Integrada (Produção)** | `https://foddtech.vercel.app/` |
| **Data de Entrega** | 30 de Novembro de 2026 |

### Composição da Squad

| Integrante | RGM (Matrícula) | Repositório / Versionamento | Papel Principal no Mobile |
| :--- | :---: | :--- | :--- |
| **Gabriel Hatakeyama Rodrigues** | `42073448` | `https://github.com/GaboBiroo` *(Integrador Git)* | Tech Lead, Arquitetura Mobile, Expo Router & Integração IA/Hooks |
| **Matheus Vicente** | `42138078` | Consolidado via repositório da squad (`@GaboBiroo`) | Arquitetura de Dados, Geolocalização (`expo-location`), PostGIS & Motor de Decaimento |
| **Pedro Simone** | `44066872` | Consolidado via repositório da squad (`@GaboBiroo`) | UI/UX Mobile-First, Design System Nativo (*Liquid Glass*), QA no Expo Go & Documentação |

> **Nota sobre Versionamento Git:** Conforme alinhamento prévio da squad para manter o monorepo livre de conflitos de merge entre Web, Back-End e Mobile, ficou combinado entre os integrantes que todas as alterações desenvolvidas em conjunto pela equipe seriam revisadas, consolidadas e commitadas centralizadamente pela conta GitHub de **Gabriel Hatakeyama Rodrigues (`@GaboBiroo`)**.

---

# PILAR 1 — MOTIVAÇÃO DO PROJETO

## 1.1 Contexto Regional e Cenário de Caraguatatuba

Caraguatatuba é reconhecida como a Capital Gastronômica do Litoral Norte Paulista, reunindo mais de **134 mil moradores** distribuídos em **53 bairros oficiais** e recebendo centenas de milhares de turistas em finais de semana, feriados e na alta temporada de verão. A cidade possui um ecossistema gastronômico e cultural único, que inclui:

- A **Fazenda Marinha da Praia da Cocanha (AMAPEC)** — maior polo produtor artesanal de mexilhões do Estado de São Paulo;
- O **Entreposto de Pesca Artesanal do Camaroeiro (Colônia de Pescadores Z-8)**;
- Pratos de patrimônio cultural caiçara, como o autêntico **Azul-Marinho preparado na panela de ferro**;
- O calendário oficial do **Festival Caraguá a Gosto**.

Apesar dessa relevância, o ecossistema digital gastronômico local sofre de uma assimetria estrutural severa entre grandes plataformas de delivery/avaliação e a realidade econômica dos estabelecimentos da cidade.

## 1.2 A Dor Real Resolvida

O **CaráFood Mobile** nasce para atacar quatro dores concretas enfrentadas diariamente por moradores, turistas e comerciantes locais:

1. **Comissões abusivas que inviabilizam pequenos negócios:** Plataformas tradicionais de delivery chegam a cobrar até **27%–30% de comissão** sobre o faturamento bruto, esmagando a margem de quiosques de praia, peixarias familiares e marmitarias locais.
2. **Invisibilidade digital de 49 dos 53 bairros:** Os algoritmos pagos de marketplaces e buscadores concentram cerca de **85% da visibilidade digital em apenas 4 bairros da orla** (Centro, Martim de Sá, Indaiá e Prainha), deixando bairros tradicionais e populosos como Tinga, Porto Novo, Massaguaçu, Perequê-Mirim, Morro do Algodão e Tabatinga praticamente invisíveis.
3. **Avaliações distorcidas e falta de confiabilidade:** Médias aritméticas simples mantêm notas de anos atrás mesmo após troca de cozinha ou gestão, além de sofrerem manipulação por notas isoladas (*"nota 5 de parente"*) ou ataques coordenados (*review bombing*).
4. **Risco à segurança alimentar para públicos com restrições:** Pessoas celíacas, intolerantes à lactose ou veganas enfrentam cardápios mal estruturados e buscas imprecisas, onde uma recomendação errada de IA genérica (ex.: camarão empanado com trigo para um celíaco) representa risco real à saúde.

## 1.3 Público-Alvo e Personas Primárias

- **Morador local de Caraguatatuba:** Busca opções honestas de almoço, jantar ou lazer nos bairros residenciais fora do eixo turístico caro, valorizando preço real atualizado e distância real.
- **Turista em deslocamento pela orla e praias:** Usa o smartphone *on-the-go* (muitas vezes sob luz solar forte, com sinal 4G oscilante e uma mão ocupada) para descobrir rapidamente onde comer pratos caiçaras autênticos perto de sua posição GPS atual.
- **Comensal com restrições alimentares (Celíacos, Intolerantes à Lactose, Veganos):** Precisa configurar filtros de segurança alimentar persistentes e receber recomendações confiáveis sem ter que ler dezenas de cardápios manualmente.
- **Pequeno empreendedor gastronômico (quiosques, peixarias, bistrôs):** Precisa de vitrine digital justa com **0% de comissão**, contato direto com o cliente (WhatsApp, rota GPS, telefone) e avaliação baseada na qualidade da comida.

## 1.4 Por Que Esta Solução Deve Existir no Mobile? (Recursos Nativos Exclusivos)

O consumo gastronômico no litoral acontece em movimento — na praia, caminhando pelo calçadão ou saindo da faculdade/trabalho. Por isso, o aplicativo **CaráFood Mobile** (`mobile/`) foi arquitetado em **React Native com Expo SDK 52 e Expo Router v4**, incorporando recursos nativos de hardware e ergonomia móvel que não existem ou não operam com a mesma fidelidade em um site convencional:

| Recurso Nativo Obrigatório | Biblioteca / API Utilizada | Implementação Real no Repositório (`/mobile`) | Benefício Exclusivo no Smartphone |
| :--- | :--- | :--- | :--- |
| **Geolocalização & Mapa PostGIS** | `expo-location` (`~18.0.0`) + Haversine | `src/hooks/useLocation.ts`, `src/app/(tabs)/map.tsx`, `src/data/catalog.ts` | Solicita permissão nativa de GPS (`requestForegroundPermissionsAsync`), captura coordenadas reais (`getCurrentPositionAsync`), calcula distância geodésica em tempo real (Haversine) no Feed e no Mapa dos polos de Caraguatatuba e aplica fallback seguro ao Centro (`-23.6226, -45.4124`). |
| **Feedback Tátil & Háptico** | `expo-haptics` (`~14.0.0`) | `src/app/(tabs)/_layout.tsx`, `index.tsx`, `profile.tsx`, `chat/index.tsx`, `restaurant/[id].tsx` | Dispara vibrações mecânicas calibradas (`Haptics.selectionAsync`, `impactAsync`, `notificationAsync`) ao trocar abas, atualizar feed, alternar chaves de dieta, favoritar pratos, enviar cédula e conversar com o Chef Jacquin. |
| **Ergonomia Mobile-First, Gestos & Glassmorphism Nativo** | `expo-router` (`~4.0.0`), `react-native-gesture-handler`, `react-native-reanimated`, `expo-blur` | `src/app/_layout.tsx`, `src/app/(tabs)/_layout.tsx`, `index.tsx` (`FlatList`), `JacquinPraianoFAB.tsx`, `RestaurantReelCard.tsx` | Aplicativo **100% nativo** (sem WebView wrapper nas telas principais): Tab Bar translúcida (`BlurView`), lista virtualizada `FlatList` com Pull-to-Refresh, modal `formSheet` deslizável (`[0.5, 0.85]`), animações com física de mola na UI Thread (`withSpring`) e `SafeAreaView`. |
| **Streaming IA Nativo & Motor Matemático Cliente-Side** | Fetch SSE + `AbortController` + `zustand` (`^4.5.2`) | `src/hooks/useAIStream.ts`, `src/services/sse.ts`, `src/hooks/useDecayMathematics.ts`, `src/app/restaurant/[id].tsx` | Streaming token-a-token do concierge **Chef Jacquin Praiano** (com fallback offline seguro); gráfico nativo da curva de meia-vida de 30 dias ($\lambda = \ln(2)/30$) e Cédula Oficial interativa de 5 critérios (70% comida / 30% ambiente). |
| **Modo Offline, Cache Local & Intents do SO** | `@react-native-async-storage/async-storage`, `@tanstack/react-query`, `Linking.openURL`, `Share` | `src/store/useAppStore.ts`, `src/data/catalog.ts`, `src/app/restaurant/[id].tsx`, `src/app/(tabs)/map.tsx` | Persistência offline de preferências celíaco/vegano, favoritos, cédulas e catálogo em `AsyncStorage` + cache reativo (`staleTime: 5 min`), além de disparo nativo de rotas no **Google Maps**, **Waze**, contato no **WhatsApp (`wa.me`)** e `Share.share`. |

## 1.5 Valor Agregado

O CaráFood Mobile devolve autonomia econômica aos pequenos estabelecimentos de Caraguatatuba com **0% de comissão**, opera sobre uma base real auditada (**61 estabelecimentos reais** e **2.670 pratos conferidos**, com política estrita de **zero dados fictícios**) e coloca na palma da mão do usuário um guia gastronômico confiável, rápido e culturalmente conectado aos 53 bairros da cidade.

---

# PILAR 2 — O GRUPO DE DESENVOLVIMENTO

## 2.1 Identificação dos Integrantes

O projeto foi concebido e executado por uma squad de três estudantes do curso de Análise e Desenvolvimento de Sistemas do Centro Universitário Módulo (Caraguatatuba/SP), com divisão clara de responsabilidades técnicas:

1. **Gabriel Hatakeyama Rodrigues** — **RGM:** `42073448`
   - **GitHub:** `https://github.com/GaboBiroo`
   - **Papel:** *Tech Lead, Arquitetura Mobile & Integração de IA/Hooks*
   - **Entregas-chave:** Estruturação do projeto Expo SDK 52 com Expo Router v4 (`src/app/_layout.tsx`), implementação do estado global em Zustand (`src/store/useAppStore.ts`), desenvolvimento do polyfill SSE (`src/services/sse.ts`) e do Custom Hook `useAIStream.ts`, integração do concierge **Chef Jacquin Praiano** (`chat/index.tsx`), ponte nativa de *intents* (`Linking.openURL` / `BackHandler`) e gestão de build/repositório.

2. **Matheus Vicente** — **RGM:** `42138078`
   - **Versionamento:** Consolidado via repositório oficial da squad (`github.com/GaboBiroo/caragua-foodtech-mono`)
   - **Papel:** *Arquitetura de Dados, Geolocalização & Motor Matemático*
   - **Entregas-chave:** Implementação do Custom Hook de GPS `src/hooks/useLocation.ts` com `expo-location` e cálculo de distância Haversine (`src/data/catalog.ts`), tela de clusters geoespaciais `src/app/(tabs)/map.tsx`, implementação do hook `src/hooks/useDecayMathematics.ts` (decaimento exponencial de 30 dias), tela de preferências persistidas em `AsyncStorage` (`src/app/(tabs)/profile.tsx`) e integração dos contratos de API.

3. **Pedro Simone** — **RGM:** `44066872`
   - **Versionamento:** Consolidado via repositório oficial da squad (`github.com/GaboBiroo/caragua-foodtech-mono`)
   - **Papel:** *UI/UX Mobile-First, Design System Nativo, QA & Documentação*
   - **Entregas-chave:** Concepção e codificação da biblioteca visual *Liquid Glass* (`GlassCard.tsx`, `GlassPill.tsx`, `AnimatedGradient.tsx`, `ParallaxHeader.tsx`), cards visuais do feed (`DiscoveryCard.tsx`, `RestaurantReelCard.tsx`, `FilterPills.tsx`), tela nativa de detalhe com cédula 5 critérios (`src/app/restaurant/[id].tsx`), testes manuais em dispositivo físico no Expo Go e redação da documentação técnica dos 4 Pilares.

## 2.2 Matriz RACI da Squad

| Frente de Trabalho Mobile | Gabriel Rodrigues | Matheus Vicente | Pedro Simone |
| :--- | :---: | :---: | :---: |
| **Arquitetura Expo Router, Estado Global (`useAppStore`) & Consolidação Git** | **R / A** | C | I |
| **UI/UX, Design System (*Liquid Glass*) & Ergonomia Tátil** | C | I | **R / A** |
| **Geolocalização (`expo-location`), Mapa PostGIS & Decaimento** | C | **R / A** | I |
| **Streaming IA (`useAIStream` / SSE) & Intents Nativas** | **R / A** | C | C |
| **Preferências Dietéticas (`AsyncStorage`) & APIs Offline-First** | C | **R / A** | C |
| **QA em Dispositivo Físico (Expo Go), README & Documento A1** | C | C | **R / A** |

> *Legenda RACI: **R** = Responsável pela execução • **A** = Aprovador técnico • **C** = Consultado • **I** = Informado.*

## 2.3 Gestão da Squad, Fluxo Combinado de Commits e Uso Ético de Inteligência Artificial

A equipe adotou ciclos semanais de entregas incrementais versionados no monorepo GitHub (`caragua-foodtech-mono`), sincronizando a evolução do back-end/catálogo com a camada mobile 100% nativa criada do zero para esta disciplina.

**Acordo de Rastreabilidade no Git (Integrador Único):** Para manter o monorepo estável e evitar conflitos de merge entre os módulos Web, Back-End e Mobile durante as entregas paralelas do semestre, os três integrantes combinaram formalmente o modelo de **integrador único**: todas as alterações desenvolvidas em conjunto pela equipe (incluindo sessões de *pair programming* e revisões técnicas) foram consolidadas e commitadas centralizadamente no repositório pela conta GitHub do Tech Lead **Gabriel Hatakeyama Rodrigues (`@GaboBiroo`)**, refletindo a participação colaborativa de Gabriel, Matheus e Pedro.

Em total alinhamento com a diretriz pedagógica da disciplina, assistentes de Inteligência Artificial foram utilizados como **copilotos de engenharia** nas seguintes frentes:
- **Pair Programming & Diagnóstico:** apoio na escrita tipada de componentes JSX/TypeScript, configuração do NativeWind/Metro Bundler e resolução de alertas de ciclo de vida no React Native.
- **Refatoração Modular:** extração de lógicas complexas para Custom Hooks independentes (`useLocation`, `useAIStream`, `useDecayMathematics`) visando reuso, legibilidade e testabilidade.
- **Controle Técnico Humano:** todo código assistido por IA passou por revisão linha a linha, verificação de compatibilidade estrita com as APIs nativas do Expo SDK 52 e testes práticos em dispositivo real, garantindo domínio total dos integrantes sobre cada função, hook e estado do repositório.

---

# PILAR 3 — DESAFIOS OCORRIDOS NO DESENVOLVIMENTO

Durante o desenvolvimento do **CaráFood Mobile**, a equipe enfrentou obstáculos técnicos reais característicos da engenharia mobile multiplataforma. Abaixo documentamos os cinco principais gargalos e como cada um foi investigado e solucionado:

## 3.1 Desafio 1 — Navegação com Expo Router v4, Modal `formSheet`, Rotas Dinâmicas e Botão Voltar no Android

- **Problema observado:** Ao combinar navegação em abas (`(tabs)`), rotas dinâmicas (`/restaurant/[id]`) e o modal de conversa com o Chef Jacquin (`/chat`) no `expo-router`, surgiram conflitos entre o gesto/botão físico de voltar do Android (`BackHandler`), o encerramento acidental do aplicativo na raiz e links externos (rotas no Google Maps, Waze e contatos via WhatsApp `wa.me`) que tentavam carregar dentro do próprio app em vez de acionar os aplicativos nativos do sistema.
- **Investigação e Resolução:**
  - Estruturamos o roteador raiz em `mobile/src/app/_layout.tsx` encapsulado em `GestureHandlerRootView` e `QueryClientProvider`, configurando `/chat` com `presentation: 'formSheet'`, `sheetAllowedDetents: [0.5, 0.85]` e `sheetGrabberVisible: true` para oferecer transição nativa fluida.
  - Implementamos uma rotina dedicada de interceptação (`isExternalIntentUrl` + `onShouldStartLoadWithRequest` + `onOpenWindow`) encaminhando esquemas `wa.me`, `whatsapp:`, `maps.google.com`, `waze.com`, `geo:`, `tel:` e `mailto:` para `Linking.openURL()`.
  - Acoplamos `BackHandler.addEventListener('hardwareBackPress', ...)` com função de *cleanup* (`subscription.remove()`) no `useEffect`, garantindo retorno progressivo pelo histórico interno sem fechamento abrupto.

## 3.2 Desafio 2 — Streaming de IA (Server-Sent Events / SSE) no React Native e Mitigação de Memory Leaks

- **Problema observado:** O motor JavaScript do React Native (Hermes) não oferece a interface nativa `EventSource` presente nos navegadores web. Tentativas iniciais utilizando `XMLHttpRequest` acumulavam toda a resposta em memória antes da renderização e causavam vazamentos de memória (*memory leaks*) e mensagens duplicadas caso o usuário fechasse o chat ou enviasse uma nova pergunta enquanto o modelo ainda estava gerando tokens.
- **Investigação e Resolução:**
  - Desenvolvemos o módulo `mobile/src/services/sse.ts` (`fetchEventSource`), que implementa leitura incremental de chunks via `response.body.getReader()` + `TextDecoder('utf-8')`, com *fallback* automático para ambientes sem `ReadableStream` nativo.
  - Encapsulamos toda a orquestração no Custom Hook `mobile/src/hooks/useAIStream.ts`, utilizando `useRef<AbortController | null>(null)` para abortar automaticamente qualquer requisição pendente antes de iniciar uma nova ou ao acionar `stopStream()` ao fechar o modal, sincronizando o estado global em `useAppStore` (Zustand) sem condições de corrida.

## 3.3 Desafio 3 — Permissões de GPS (`expo-location`), Cleanup de Hooks e Resiliência em Áreas de Praia

- **Problema observado:** No litoral, é frequente o usuário negar permissão de localização por privacidade ou perder temporariamente sinal de GPS/4G em praias afastadas (como Tabatinga ou Cocanha). Além disso, desmontar a tela enquanto a chamada assíncrona `Location.getCurrentPositionAsync()` ainda resolvia gerava avisos de atualização de estado em componente desmontado.
- **Investigação e Resolução:**
  - No hook `mobile/src/hooks/useLocation.ts`, aplicamos o padrão de proteção de ciclo de vida com flag `let isMounted = true` limpa no retorno do `useEffect` (`return () => { isMounted = false; }`).
  - Quando a permissão é negada (`status !== 'granted'`) ou ocorre erro de captura, o hook informa o estado de forma transparente e aplica **ancoragem automática segura** no Centro de Caraguatatuba (`latitude: -23.6226, longitude: -45.4124`), mantendo o mapa e o concierge IA 100% operacionais.
  - Adicionamos cache e retentativa automática no `QueryClient` (`staleTime: 5 minutos`, `retry: 2`) e telas amigáveis de erro de conexão com botão de recarregamento.

## 3.4 Desafio 4 — Ergonomia Mobile-First, Safe Area e Performance Visual (60fps) em Telas de 360px–375px

- **Problema observado:** Nos primeiros testes em aparelhos físicos e viewports estreitos (`375x812`), identificamos três gargalos visuais críticos: (1) sobreposição do cabeçalho com o *notch*/relógio/bateria do aparelho; (2) estouro horizontal de elementos de navegação e filtros em telas pequenas; e (3) queda de fluidez (*jank*) ao animar escalas de cards com `BlurView` diretamente na JS Thread.
- **Investigação e Resolução:**
  - Padronizamos `SafeAreaProvider`/`SafeAreaView` (`edges={['top', 'left', 'right']}`) com `StatusBar` na cor institucional (`#0F382C`) e `translucent={false}`.
  - Migramos as animações de toque e entrada dos cards (`DiscoveryCard.tsx` e `RestaurantReelCard.tsx`) para a *UI Thread* nativa via `react-native-reanimated` (`useSharedValue`, `useAnimatedStyle`, `withSpring`, `FadeInDown`) e garantimos renderização virtualizada de listas com `FlatList`.
  - Refatoramos o layout responsivo eliminando overflow horizontal (`scrollWidth <= innerWidth` verificado em `375x812`) e garantindo alvos táteis ergonômicos.

## 3.5 Desafio 5 — Compatibilidade de SDKs no Expo Go e Restrições de Rede em Laboratórios/Dispositivos Físicos

- **Problema observado:** Durante testes no Expo Go e nos laboratórios da faculdade, enfrentamos erros de incompatibilidade entre versões de SDK do Expo Go instalado nos smartphones e o projeto local, além de bloqueios de rede a requisições `http://` em texto claro (*cleartext traffic*) em Android 9+ e proxies universitários.
- **Investigação e Resolução:**
  - Alinhamos as versões de dependências no `package.json` (`expo ~52.0.0`, `react-native 0.76.5`, `expo-router ~4.0.0`), incluímos suporte a túnel (`@expo/ngrok`) para testes externos via Expo Go e consolidamos o tráfego de produção sob **HTTPS estrito** (`https://foddtech.vercel.app`) configurável via variável de ambiente `EXPO_PUBLIC_WEB_URL`, eliminando erros de CORS e bloqueios de rede.

---

# PILAR 4 — BENCHMARKING DE MERCADO & DIFERENCIAL COMPETITIVO

## 4.1 Mapeamento de Concorrentes (Google Play Store & App Store)

Para validar o posicionamento do **CaráFood Mobile**, analisamos dois grandes players consolidados nas lojas oficiais que os consumidores de Caraguatatuba utilizam hoje para decidir onde comer:

1. **iFood (Delivery de Comida e Mercado)** — Líder brasileiro em pedidos e vitrine digital de restaurantes.
2. **Google Maps / TripAdvisor** — Principais referências globais para descoberta de estabelecimentos próximos por GPS e leitura de avaliações turísticas.

## 4.2 Matriz Comparativa Crítica

| Critério de Análise | **iFood** | **Google Maps / TripAdvisor** | **CaráFood Mobile (Nosso App)** |
| :--- | :--- | :--- | :--- |
| **Taxa / Comissão para Restaurantes** | Alta (até 27%–30% por pedido + anúncios pagos) | Sem comissão de pedido, mas sem gestão de cardápio local estruturado | **0% de comissão** (contato direto via WhatsApp, rota GPS e telefone) |
| **Cobertura de Bairros Periféricos** | Baixa — algoritmo privilegia grandes redes e áreas centrais | Média — cadastros desatualizados e sem curadoria de bairros | **100% dos 53 bairros oficiais** de Caraguatatuba divididos em polos geoespaciais |
| **Sistema de Avaliação & Anti-Fraude** | Média simples de 1–5 estrelas sem peso culinário | Média simples eterna; vulnerável a *review bombing* e notas antigas | **Cédula 5 critérios (70% comida / 30% ambiente)** + **Meia-Vida 30 dias** + filtro *Z-Score* |
| **Concierge IA & Segurança Alimentar** | Busca por palavras-chave e patrocínio; sem trava rígida de alérgenos | Sem assistente gastronômico especializado por cardápio/alergia | **Chef Jacquin Praiano (SSE/RAG)** com **trava rígida de perfil Celíaco/Vegano** |
| **Identidade Cultural Local** | Genérico (mesmo layout em qualquer cidade do país) | Genérico, foco turístico superficial | **Selos caiçaras reais** (AMAPEC Cocanha, Colônia Z-8, Festival Caraguá a Gosto) |
| **Experiência Mobile & Recursos Nativos** | Completa, porém poluída com excesso de banners, pop-ups e assinaturas | Excelente GPS, porém fluxo lento para explorar pratos e preços reais | **Visual-First (*Liquid Glass*)**, GPS nativo (`expo-location`), Haptics, `formSheet` IA e rotas diretas |

## 4.3 Análise Crítica dos Concorrentes

### iFood
- **Pontos Positivos:** Infraestrutura logística massiva, alta adoção no Brasil, checkout integrado e rastreamento de entregas em tempo real.
- **Principais Críticas dos Usuários e Comerciantes:**
  - Preços dos pratos inflacionados dentro do app para compensar comissões de até 30%;
  - Pequenos quiosques de praia e peixarias tradicionais ficam de fora da plataforma por inviabilidade financeira;
  - Interface sobrecarregada por anúncios pagos (*"Patrocinado"*), pop-ups promocionais e cupons condicionais que tornam a descoberta lenta e enviesada.

### Google Maps / TripAdvisor
- **Pontos Positivos:** Base cartográfica global confiável, navegação passo a passo excelente e alto volume histórico de fotos enviadas pela comunidade.
- **Principais Críticas dos Usuários:**
  - **Obsolescência de notas:** um restaurante que era excelente há 3 anos e piorou drasticamente continua no topo por causa da média histórica acumulada;
  - **Falta de cardápio padronizado com preços atualizados:** o usuário precisa garimpar fotos borradas de cardápios de papel antigos para saber quanto custa um prato;
  - **Ausência de filtragem segura para alergias:** não permite cruzar em segundos proximidade GPS + orçamento + restrição celíaca/vegana com recomendação contextual.

## 4.4 Proposta Única de Valor (UVP) do CaráFood Mobile

> **"O primeiro aplicativo móvel hiperlocal de Caraguatatuba que une geolocalização nativa, inteligência artificial com segurança alimentar rigorosa e avaliações matematicamente auditáveis — conectando moradores e turistas aos 53 bairros da cidade com 0% de comissão."**

Os quatro diferenciais competitivos que tornam o CaráFood Mobile único frente à concorrência:

1. **Hiperlocalismo Democrático com 0% de Comissão:** Tira 49 bairros da invisibilidade digital e permite que pequenos quiosques e cozinhas familiares concorram em pé de igualdade com grandes restaurantes da orla.
2. **Justiça Matemática nas Avaliações (`useDecayMathematics`):** A ponderação de 70% para a comida (Sabor 35%, Apresentação 20%, Ingredientes Locais 15%) somada ao decaimento exponencial de meia-vida de 30 dias ($\lambda = \ln(2)/30$) garante que quem cozinha bem *hoje* ocupe o topo — não quem vive de fama antiga ou paga impulsionamento.
3. **Concierge IA com Trava Rígida de Alergias:** O **Chef Jacquin Praiano** (via streaming SSE nativo no `formSheet`) combina a posição GPS real do aparelho (`expo-location`) com as travas de perfil (`isCeliac`, `isVegan`, `bannedAllergens` em `useAppStore`), eliminando recomendações perigosas e entregando respostas diretas em segundos.
4. **Rastreabilidade Cultural Caiçara & Política Zero Dados Falsos:** Valorização autêntica dos produtores de Caraguatatuba (**AMAPEC Cocanha** e **Colônia Z-8**) sobre um catálogo real auditado (**61 estabelecimentos** e **2.670 pratos**), sem avaliações inventadas.

---

# ANEXO TÉCNICO — ARQUITETURA, EXECUÇÃO LOCAL E CHECKLIST

## A.1 Arquitetura Modular do Projeto (`/mobile`)

```text
caragua-foodtech-mono/mobile/
├── app.json                                 # Manifesto Expo (permissões GPS, scheme, StatusBar #0F382C)
├── package.json                             # Expo SDK 52, Expo Router v4, RN 0.76.5, NativeWind, Zustand
├── src/
│   ├── app/
│   │   ├── _layout.tsx                      # Stack raiz, QueryClientProvider, GestureHandler & formSheet
│   │   ├── (tabs)/
│   │   │   ├── _layout.tsx                  # Configuração de abas inferiores (Descobrir, Mapa, Preferências)
│   │   │   ├── index.tsx                    # Tela principal de Descoberta
│   │   │   ├── map.tsx                      # Mapa Gastronômico PostGIS (clusters & GPS do usuário)
│   │   │   ├── profile.tsx                  # Preferências persistentes (Celíaco / Vegano)
│   │   │   └── search.tsx                   # Redirecionamento declarativo de busca
│   │   ├── chat/
│   │   │   ├── _layout.tsx                  # Layout do modal de chat
│   │   │   └── index.tsx                    # Chat SSE com Chef Jacquin Praiano + Haptics + FlatList
│   │   └── restaurant/
│   │       └── [id].tsx                     # Rota dinâmica de detalhe com intents Maps/Waze/WhatsApp
│   ├── components/
│   │   ├── NativeWebViewShell.tsx           # Ponte nativa (Linking, Share, BackHandler, SafeArea)
│   │   ├── ai/                              # AIBottomSheet, ChatBubble, JacquinPraianoFAB, StreamingMessage
│   │   ├── feed/                            # DiscoveryCard, RestaurantReelCard, FilterPills
│   │   └── ui/                              # GlassCard, GlassPill, AnimatedGradient, ParallaxHeader
│   ├── hooks/
│   │   ├── useLocation.ts                   # Custom Hook de GPS nativo (expo-location) com cleanup/fallback
│   │   ├── useAIStream.ts                   # Custom Hook de streaming SSE com AbortController
│   │   └── useDecayMathematics.ts           # Custom Hook de decaimento temporal exponencial (30 dias)
│   ├── services/
│   │   ├── api.ts                           # Cliente HTTP de comunicação com o back-end
│   │   └── sse.ts                           # Polyfill Fetch-SSE iterativo anti-memory leak
│   └── store/
│       └── useAppStore.ts                   # Store global Zustand (localização, dieta, chat IA)
```

## A.2 Passo a Passo para Executar Localmente (Expo Go)

```bash
# 1. Clonar o repositório oficial
git clone https://github.com/GaboBiroo/caragua-foodtech-mono.git
cd caragua-foodtech-mono/mobile

# 2. Instalar dependências exatas do projeto
npm install

# 3. Iniciar o servidor Metro / Expo
npx expo start
```

> Escaneie o QR Code exibido no terminal utilizando o aplicativo **Expo Go** no Android ou iOS (na mesma rede Wi-Fi, ou utilizando `npx expo start --tunnel` em redes com firewall).

## A.3 Matriz de Aderência à Rubrica Oficial (100 Pontos)

| Critério da Rubrica | Peso | Evidência Direta no Projeto CaráFood Mobile |
| :--- | :---: | :--- |
| **1. Funcionalidade & Usabilidade Mobile** | 30% | Navegação via `expo-router` (`(tabs)`, `/chat` `formSheet`, `/restaurant/[id]`), componentes estilizados com ergonomia tátil, `SafeAreaView` e tratamento do `BackHandler`. |
| **2. Qualidade Técnica do Código & Hooks** | 25% | Arquitetura modular em TypeScript (`hooks/`, `components/`, `services/`, `store/`), Custom Hooks com cleanup (`useLocation`, `useAIStream`, `useDecayMathematics`), `FlatList` no chat/feeds e tipagem rigorosa. |
| **3. Documento / Apresentação (4 Pilares)** | 20% | Este documento contempla em profundidade Motivação, Grupo (RGM + RACI), 5 Desafios Técnicos reais resolvidos e Benchmarking crítico de mercado. |
| **4. Recursos Nativos & Diferencial Web** | 15% | GPS nativo (`expo-location`), feedback tátil (`expo-haptics`), `BlurView`, gestos/animações `reanimated`, streaming SSE com `AbortController`, cache (`react-query` / `async-storage`) e *intents* nativas (Maps, Waze, WhatsApp, Share). |
| **5. Repositório no GitHub & README** | 10% | Monorepo público em `github.com/GaboBiroo/caragua-foodtech-mono`, `.gitignore` configurado (sem `node_modules/` ou `.expo/`) e documentação técnica completa. |
