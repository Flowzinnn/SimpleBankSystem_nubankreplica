// ==================== TELA DE LOGIN ====================
// Permite que o usuário faça login no aplicativo

import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useAuth } from '../contexts/AuthContext';
import { router } from 'expo-router';

const LoginScreen = () => {
  // Estados locais para os inputs
  const [cpf, setCpf] = useState('');
  const [senha, setSenha] = useState('');
  const [loading, setLoading] = useState(false);

  // Pega a função signIn do contexto de autenticação
  const { signIn } = useAuth();

  // Função para formatar CPF (adiciona pontos e hífen)
  const formatCPF = (text: string) => {
    // Remove tudo que não é número
    const numbers = text.replace(/\D/g, '');

    // Aplica a máscara: 000.000.000-00
    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }

    return numbers.slice(0, 11);
  };

  // Função executada ao pressionar o botão de login
  const handleLogin = async () => {
    // Validações básicas
    if (!cpf || !senha) {
      Alert.alert('Erro', 'Preencha todos os campos');
      return;
    }

    // Remove formatação do CPF
    const cpfLimpo = cpf.replace(/\D/g, '');

    if (cpfLimpo.length !== 11) {
      Alert.alert('Erro', 'CPF inválido');
      return;
    }

    setLoading(true);

    try {
      // Chama a função de login do contexto
      await signIn(cpfLimpo, senha);

      // Se chegou aqui, o login foi bem-sucedido
      // O usuário será redirecionado automaticamente pelo contexto
      router.replace('/');
    } catch (error: any) {
      Alert.alert('Erro ao fazer login', error.error || 'Verifique suas credenciais');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <View style={styles.content}>
        {/* Logo do Nubank (placeholder com texto) */}
        <View style={styles.logoContainer}>
          <Text style={styles.logoText}>Nubank</Text>
          <Text style={styles.subtitle}>Seu banco digital</Text>
        </View>

        {/* Formulário de login */}
        <View style={styles.form}>
          {/* Input de CPF */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>CPF</Text>
            <TextInput
              style={styles.input}
              placeholder="000.000.000-00"
              placeholderTextColor="#999"
              keyboardType="numeric" // Teclado numérico
              value={cpf}
              onChangeText={(text) => setCpf(formatCPF(text))}
              maxLength={14} // Limita ao tamanho do CPF formatado
            />
          </View>

          {/* Input de Senha */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Senha</Text>
            <TextInput
              style={styles.input}
              placeholder="Digite sua senha"
              placeholderTextColor="#999"
              secureTextEntry // Oculta o texto (como senha)
              value={senha}
              onChangeText={setSenha}
            />
          </View>

          {/* Botão de Login */}
          <TouchableOpacity
            style={[styles.button, loading && styles.buttonDisabled]}
            onPress={handleLogin}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>Entrar</Text>
            )}
          </TouchableOpacity>

          {/* Link para registro */}
          <TouchableOpacity
            style={styles.registerLink}
            onPress={() => router.push('/screens/register')}
          >
            <Text style={styles.registerText}>
              Não tem conta? <Text style={styles.registerTextBold}>Cadastre-se</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
};

export default LoginScreen;

// ==================== ESTILOS ====================
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#820AD1', // Roxo do Nubank
  },

  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: 30,
  },

  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },

  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#FFF',
    marginBottom: 10,
  },

  subtitle: {
    fontSize: 16,
    color: '#FFF',
    opacity: 0.9,
  },

  form: {
    gap: 20,
  },

  inputContainer: {
    gap: 8,
  },

  inputLabel: {
    fontSize: 14,
    color: '#FFF',
    fontWeight: '600',
  },

  input: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#000',
  },

  button: {
    backgroundColor: '#00AB63', // Verde do Nubank
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  registerLink: {
    alignItems: 'center',
    marginTop: 20,
  },

  registerText: {
    color: '#FFF',
    fontSize: 14,
  },

  registerTextBold: {
    fontWeight: 'bold',
  },
});
