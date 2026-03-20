// ==================== ROOT LAYOUT ====================
// Configuração principal de navegação e providers globais

import { Stack } from "expo-router";
// Importa o AuthProvider para fornecer contexto de autenticação em todo o app
import { AuthProvider } from "./contexts/AuthContext";

export default function RootLayout() {
  return (
    // AuthProvider envolve toda a aplicação
    // Isso permite que qualquer tela use o hook useAuth()
    <AuthProvider>
      <Stack
        screenOptions={{
          // Esconde o header padrão do React Navigation
          headerShown: false,
          // Animação de transição entre telas
          animation: 'slide_from_right',
        }}
      >
        {/* Tela inicial (home) */}
        <Stack.Screen
          name="index"
          options={{
            headerShown: false,
          }}
        />

        {/* Telas de autenticação */}
        <Stack.Screen
          name="screens/login"
          options={{
            headerShown: false,
            // Remove a tela de login da pilha de navegação
            // Quando o usuário faz login, não pode voltar pra tela de login apertando "voltar"
            gestureEnabled: false,
          }}
        />

        <Stack.Screen
          name="screens/register"
          options={{
            headerShown: false,
          }}
        />

        {/* Tela de transferência */}
        <Stack.Screen
          name="screens/transfer"
          options={{
            headerShown: false,
            // Modal de baixo para cima (iOS)
            presentation: 'modal',
          }}
        />
      </Stack>
    </AuthProvider>
  );
}
