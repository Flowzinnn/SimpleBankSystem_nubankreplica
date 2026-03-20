import { Text, View, ScrollView, TouchableOpacity, StatusBar, ActivityIndicator, RefreshControl } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { StyleSheet } from "react-native";
// Importando ícones do Expo Vector Icons - biblioteca de ícones para React Native
import { Ionicons, MaterialIcons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useState, useEffect } from "react";
import { router } from "expo-router";
// Importando o hook customizado de autenticação
import { useAuth } from "./contexts/AuthContext";

const index = () => {
  // useState - Hook do React para gerenciar estado (variáveis que mudam na tela)
  // Controla se o saldo está visível ou oculto
  const [saldoVisivel, setSaldoVisivel] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Pega o usuário e funções do contexto de autenticação
  const { user, loading, signOut, updateSaldo } = useAuth();

  // useEffect - Executa quando o componente é montado
  // Redireciona para login se não estiver autenticado
  useEffect(() => {
    if (!loading && !user) {
      router.replace('/screens/login');
    }
  }, [user, loading]);

  // useEffect - Atualiza o saldo quando a tela fica visível
  useEffect(() => {
    if (user) {
      updateSaldo();
    }
  }, []);

  // Função para atualizar dados (pull to refresh)
  const onRefresh = async () => {
    setRefreshing(true);
    await updateSaldo();
    setRefreshing(false);
  };

  // Se estiver carregando, mostra loading
  if (loading) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#FFF" />
          <Text style={styles.loadingText}>Carregando...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Se não tiver usuário, não renderiza nada (vai redirecionar)
  if (!user) {
    return null;
  }

  // Pega o saldo do usuário (converte Decimal para number)
  const saldo = parseFloat(user.saldo.toString());

  return (
    // SafeAreaView garante que o conteúdo não fique atrás da barra de status
    <SafeAreaView style={styles.container}>
      {/* StatusBar configura a barra de status do sistema */}
      <StatusBar barStyle="light-content" backgroundColor="#820AD1" />

      {/* ScrollView permite rolar a tela quando o conteúdo é maior que a tela */}
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor="#FFF"
            colors={["#820AD1"]}
          />
        }
      >

        {/* ==================== HEADER (CABEÇALHO) ==================== */}
        <View style={styles.header}>
          {/* TouchableOpacity - Botão que fica levemente transparente ao tocar */}
          <TouchableOpacity style={styles.profileButton}>
            <View style={styles.profileIconContainer}>
              <Ionicons name="person" size={20} color="#820AD1" />
            </View>
            <View>
              <Text style={styles.welcomeText}>Olá,</Text>
              <Text style={styles.userName}>{user.nome.split(' ')[0]}</Text>
            </View>
          </TouchableOpacity>

          {/* Botões do lado direito do header */}
          <View style={styles.headerButtons}>
            {/* Botão para mostrar/ocultar saldo */}
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => setSaldoVisivel(!saldoVisivel)} // Inverte o valor ao clicar
            >
              <Ionicons
                name={saldoVisivel ? "eye-outline" : "eye-off-outline"}
                size={24}
                color="#FFF"
              />
            </TouchableOpacity>

            {/* Botão de logout */}
            <TouchableOpacity
              style={styles.iconButton}
              onPress={() => signOut()}
            >
              <Ionicons name="log-out-outline" size={24} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        {/* ==================== SEÇÃO CONTA ==================== */}
        <TouchableOpacity
          style={styles.accountSection}
          onPress={updateSaldo}
        >
          <Text style={styles.accountTitle}>Conta</Text>

          {/* Exibe o saldo ou asteriscos dependendo do estado saldoVisivel */}
          <Text style={styles.accountBalance}>
            {saldoVisivel ? `R$ ${saldo.toFixed(2)}` : "R$ ****"}
          </Text>
        </TouchableOpacity>

        {/* ==================== BOTÕES DE AÇÕES RÁPIDAS ==================== */}
        <View style={styles.quickActions}>
          <ScrollView
            horizontal // Scroll horizontal
            showsHorizontalScrollIndicator={false} // Esconde a barra de scroll
            contentContainerStyle={styles.quickActionsContent}
          >
            {/* Botão PIX - Navega para tela de transferência */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/screens/transfer')}
            >
              <View style={styles.actionIcon}>
                <MaterialIcons name="pix" size={24} color="#000" />
              </View>
              <Text style={styles.actionText}>Pix</Text>
            </TouchableOpacity>

            {/* Botão Transferir */}
            <TouchableOpacity
              style={styles.actionButton}
              onPress={() => router.push('/screens/transfer')}
            >
              <View style={styles.actionIcon}>
                <Ionicons name="arrow-up-outline" size={24} color="#000" />
              </View>
              <Text style={styles.actionText}>Transferir</Text>
            </TouchableOpacity>

            {/* Outros botões (sem funcionalidade por enquanto) */}
            <View style={styles.actionButton}>
              <View style={styles.actionIcon}>
                <MaterialIcons name="payments" size={24} color="#000" />
              </View>
              <Text style={styles.actionText}>Pagar</Text>
            </View>

            <View style={styles.actionButton}>
              <View style={styles.actionIcon}>
                <Ionicons name="arrow-down-outline" size={24} color="#000" />
              </View>
              <Text style={styles.actionText}>Depositar</Text>
            </View>

            <View style={styles.actionButton}>
              <View style={styles.actionIcon}>
                <MaterialCommunityIcons name="cellphone" size={24} color="#000" />
              </View>
              <Text style={styles.actionText}>Recarga</Text>
            </View>

            <View style={styles.actionButton}>
              <View style={styles.actionIcon}>
                <Ionicons name="heart-outline" size={24} color="#000" />
              </View>
              <Text style={styles.actionText}>Doação</Text>
            </View>
          </ScrollView>
        </View>

        {/* ==================== CARD MEU CARTÃO ==================== */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="credit-card" size={24} color="#000" />
            <Text style={styles.cardTitle}>Meu cartão</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardLabel}>Fatura atual</Text>
            <Text style={styles.cardValue}>R$ 0,00</Text>
            <Text style={styles.cardLimit}>Limite disponível R$ {saldo.toFixed(2)}</Text>
          </View>
        </View>

        {/* ==================== CARD EMPRÉSTIMO ==================== */}
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <MaterialIcons name="attach-money" size={24} color="#000" />
            <Text style={styles.cardTitle}>Empréstimo</Text>
          </View>
          <View style={styles.cardContent}>
            <Text style={styles.cardLabel}>Valor disponível de até</Text>
            <Text style={styles.cardValue}>R$ {(saldo * 10).toFixed(2)}</Text>
          </View>
        </View>

        {/* ==================== CARD DESCUBRA MAIS ==================== */}
        <View style={styles.discoverCard}>
          <Text style={styles.discoverTitle}>Descubra mais</Text>

          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.discoverContent}
          >
            {/* Card de descoberta 1 */}
            <View style={styles.discoverItem}>
              <View style={styles.discoverImagePlaceholder}>
                <Ionicons name="shield-checkmark" size={40} color="#820AD1" />
              </View>
              <Text style={styles.discoverItemTitle}>Seguro Vida</Text>
              <Text style={styles.discoverItemText}>
                Proteção para você e sua família
              </Text>
            </View>

            {/* Card de descoberta 2 */}
            <View style={styles.discoverItem}>
              <View style={styles.discoverImagePlaceholder}>
                <Ionicons name="trending-up" size={40} color="#820AD1" />
              </View>
              <Text style={styles.discoverItemTitle}>Investimentos</Text>
              <Text style={styles.discoverItemText}>
                Seu dinheiro rendendo mais
              </Text>
            </View>

            {/* Card de descoberta 3 */}
            <View style={styles.discoverItem}>
              <View style={styles.discoverImagePlaceholder}>
                <MaterialCommunityIcons name="shopping" size={40} color="#820AD1" />
              </View>
              <Text style={styles.discoverItemTitle}>Shopping</Text>
              <Text style={styles.discoverItemText}>
                Compre com cashback
              </Text>
            </View>
          </ScrollView>
        </View>

      </ScrollView>
    </SafeAreaView>
  )
}

export default index

// ==================== ESTILOS (StyleSheet) ====================
// StyleSheet.create otimiza os estilos para performance
const styles = StyleSheet.create({
  // Container principal - ocupa toda a tela
  container: {
    flex: 1, // flex: 1 faz o componente ocupar todo espaço disponível
    backgroundColor: '#820AD1', // Cor roxa característica do Nubank
  },

  // Container de loading
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 15,
  },

  loadingText: {
    color: '#FFF',
    fontSize: 16,
  },

  // ==================== ESTILOS DO HEADER ====================
  header: {
    flexDirection: 'row', // Coloca os elementos lado a lado (horizontal)
    justifyContent: 'space-between', // Espaça os elementos nas extremidades
    alignItems: 'center', // Centraliza verticalmente
    paddingHorizontal: 20, // Espaçamento lateral
    paddingVertical: 20, // Espaçamento vertical
  },

  profileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },

  profileIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FFF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  welcomeText: {
    color: '#FFF',
    fontSize: 14,
    opacity: 0.9,
  },

  userName: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: 'bold',
  },

  headerButtons: {
    flexDirection: 'row', // Botões lado a lado
    gap: 20, // Espaço entre os botões
  },

  iconButton: {
    padding: 5,
  },

  // ==================== ESTILOS DA SEÇÃO CONTA ====================
  accountSection: {
    paddingHorizontal: 20,
    paddingVertical: 30,
  },

  accountTitle: {
    fontSize: 22,
    fontWeight: 'bold', // Texto em negrito
    color: '#FFF',
    marginBottom: 15,
  },

  accountBalance: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#FFF',
  },

  // ==================== ESTILOS DAS AÇÕES RÁPIDAS ====================
  quickActions: {
    marginVertical: 10,
  },

  quickActionsContent: {
    paddingHorizontal: 20,
    gap: 15, // Espaço entre os botões
  },

  actionButton: {
    alignItems: 'center', // Centraliza horizontalmente
    gap: 8,
  },

  actionIcon: {
    width: 70,
    height: 70,
    borderRadius: 35, // Metade da largura/altura = círculo perfeito
    backgroundColor: '#E8E8E8',
    justifyContent: 'center', // Centraliza o ícone verticalmente
    alignItems: 'center', // Centraliza o ícone horizontalmente
  },

  actionText: {
    fontSize: 13,
    color: '#FFF',
    fontWeight: '600',
  },

  // ==================== ESTILOS DOS CARDS ====================
  card: {
    backgroundColor: '#FFF',
    marginHorizontal: 20,
    marginVertical: 10,
    borderRadius: 10, // Bordas arredondadas
    padding: 20,
    // Sombra no iOS
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    // Sombra no Android
    elevation: 3,
  },

  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 15,
  },

  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },

  cardContent: {
    gap: 5,
  },

  cardLabel: {
    fontSize: 14,
    color: '#666',
  },

  cardValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#00AB63', // Verde do Nubank
    marginTop: 5,
  },

  cardLimit: {
    fontSize: 14,
    color: '#666',
    marginTop: 10,
  },

  // ==================== ESTILOS DO DESCUBRA MAIS ====================
  discoverCard: {
    marginTop: 20,
    paddingVertical: 20,
    paddingBottom: 40,
  },

  discoverTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#FFF',
    paddingHorizontal: 20,
    marginBottom: 20,
  },

  discoverContent: {
    paddingHorizontal: 20,
    gap: 15,
  },

  discoverItem: {
    width: 250, // Largura fixa para os cards
    backgroundColor: '#FFF',
    borderRadius: 10,
    padding: 20,
    gap: 10,
  },

  discoverImagePlaceholder: {
    width: '100%',
    height: 120,
    backgroundColor: '#F5F5F5',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },

  discoverItemTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },

  discoverItemText: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20, // Espaçamento entre linhas
  },
})
