// ==================== TELA DE TRANSFERÊNCIA ====================
// Permite transferir dinheiro para outro usuário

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
  ScrollView,
} from 'react-native';
import { router } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import * as api from '../services/api';

const TransferScreen = () => {
  const { user, updateSaldo } = useAuth();

  const [cpfDestinatario, setCpfDestinatario] = useState('');
  const [valor, setValor] = useState('');
  const [descricao, setDescricao] = useState('');
  const [loading, setLoading] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [destinatario, setDestinatario] = useState<any>(null);

  // Formata CPF
  const formatCPF = (text: string) => {
    const numbers = text.replace(/\D/g, '');

    if (numbers.length <= 11) {
      return numbers
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d)/, '$1.$2')
        .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
    }

    return numbers.slice(0, 11);
  };

  // Formata valor em reais
  const formatCurrency = (text: string) => {
    // Remove tudo que não é número
    const numbers = text.replace(/\D/g, '');

    // Converte para decimal
    const decimal = parseFloat(numbers) / 100;

    return decimal.toFixed(2);
  };

  // Busca usuário pelo CPF
  const handleSearchUser = async () => {
    const cpfLimpo = cpfDestinatario.replace(/\D/g, '');

    if (cpfLimpo.length !== 11) {
      Alert.alert('Erro', 'CPF inválido');
      return;
    }

    setSearchLoading(true);

    try {
      const resultado = await api.searchUser(cpfLimpo);
      setDestinatario(resultado);
      Alert.alert('Usuário encontrado', resultado.nome);
    } catch (error: any) {
      Alert.alert('Erro', error.error || 'Usuário não encontrado');
      setDestinatario(null);
    } finally {
      setSearchLoading(false);
    }
  };

  // Realiza a transferência
  const handleTransfer = async () => {
    if (!destinatario) {
      Alert.alert('Erro', 'Busque um destinatário primeiro');
      return;
    }

    if (!valor || parseFloat(valor) <= 0) {
      Alert.alert('Erro', 'Digite um valor válido');
      return;
    }

    const valorNumerico = parseFloat(valor);

    if (user && valorNumerico > parseFloat(user.saldo.toString())) {
      Alert.alert('Erro', 'Saldo insuficiente');
      return;
    }

    // Confirmação
    Alert.alert(
      'Confirmar transferência',
      `Transferir R$ ${valorNumerico.toFixed(2)} para ${destinatario.nome}?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Confirmar',
          onPress: async () => {
            setLoading(true);

            try {
              await api.transfer(
                destinatario.cpf,
                valorNumerico,
                descricao || `Transferência via Nubank`,
                'transferencia'
              );

              // Atualiza o saldo
              await updateSaldo();

              Alert.alert(
                'Sucesso!',
                'Transferência realizada com sucesso',
                [
                  {
                    text: 'OK',
                    onPress: () => router.back(),
                  },
                ]
              );
            } catch (error: any) {
              Alert.alert('Erro', error.error || 'Erro ao transferir');
            } finally {
              setLoading(false);
            }
          },
        },
      ]
    );
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.content}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={28} color="#FFF" />
          </TouchableOpacity>
          <Text style={styles.title}>Transferir</Text>
          <View style={{ width: 28 }} />
        </View>

        {/* Saldo disponível */}
        <View style={styles.saldoContainer}>
          <Text style={styles.saldoLabel}>Saldo disponível</Text>
          <Text style={styles.saldoValue}>
            R$ {user?.saldo ? parseFloat(user.saldo.toString()).toFixed(2) : '0.00'}
          </Text>
        </View>

        {/* Formulário */}
        <View style={styles.form}>
          {/* CPF do Destinatário */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>CPF do destinatário</Text>
            <View style={styles.inputWithButton}>
              <TextInput
                style={styles.inputFlex}
                placeholder="000.000.000-00"
                placeholderTextColor="#999"
                keyboardType="numeric"
                value={cpfDestinatario}
                onChangeText={(text) => setCpfDestinatario(formatCPF(text))}
                maxLength={14}
              />
              <TouchableOpacity
                style={styles.searchButton}
                onPress={handleSearchUser}
                disabled={searchLoading}
              >
                {searchLoading ? (
                  <ActivityIndicator color="#820AD1" size="small" />
                ) : (
                  <Ionicons name="search" size={20} color="#820AD1" />
                )}
              </TouchableOpacity>
            </View>
          </View>

          {/* Mostra destinatário encontrado */}
          {destinatario && (
            <View style={styles.destinatarioBox}>
              <Ionicons name="checkmark-circle" size={24} color="#00AB63" />
              <View style={styles.destinatarioInfo}>
                <Text style={styles.destinatarioNome}>{destinatario.nome}</Text>
                <Text style={styles.destinatarioCpf}>{cpfDestinatario}</Text>
              </View>
            </View>
          )}

          {/* Valor */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Valor</Text>
            <View style={styles.valorContainer}>
              <Text style={styles.currency}>R$</Text>
              <TextInput
                style={styles.valorInput}
                placeholder="0,00"
                placeholderTextColor="#999"
                keyboardType="decimal-pad"
                value={valor}
                onChangeText={(text) => setValor(formatCurrency(text))}
              />
            </View>
          </View>

          {/* Descrição */}
          <View style={styles.inputContainer}>
            <Text style={styles.inputLabel}>Descrição (opcional)</Text>
            <TextInput
              style={styles.input}
              placeholder="Ex: Pagamento, Presente, etc"
              placeholderTextColor="#999"
              value={descricao}
              onChangeText={setDescricao}
            />
          </View>

          {/* Botão Transferir */}
          <TouchableOpacity
            style={[styles.button, (loading || !destinatario) && styles.buttonDisabled]}
            onPress={handleTransfer}
            disabled={loading || !destinatario}
          >
            {loading ? (
              <ActivityIndicator color="#FFF" />
            ) : (
              <Text style={styles.buttonText}>Transferir</Text>
            )}
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

export default TransferScreen;

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#820AD1',
  },

  content: {
    paddingVertical: 40,
    paddingHorizontal: 30,
  },

  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 30,
  },

  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#FFF',
  },

  saldoContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    borderRadius: 12,
    padding: 20,
    marginBottom: 30,
    alignItems: 'center',
  },

  saldoLabel: {
    color: '#FFF',
    fontSize: 14,
    marginBottom: 8,
  },

  saldoValue: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: 'bold',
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

  inputWithButton: {
    flexDirection: 'row',
    gap: 10,
  },

  inputFlex: {
    flex: 1,
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    fontSize: 16,
    color: '#000',
  },

  searchButton: {
    backgroundColor: '#FFF',
    borderRadius: 8,
    width: 50,
    justifyContent: 'center',
    alignItems: 'center',
  },

  destinatarioBox: {
    flexDirection: 'row',
    backgroundColor: 'rgba(0, 171, 99, 0.2)',
    borderRadius: 8,
    padding: 15,
    gap: 12,
    alignItems: 'center',
  },

  destinatarioInfo: {
    flex: 1,
  },

  destinatarioNome: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },

  destinatarioCpf: {
    color: '#FFF',
    fontSize: 14,
    opacity: 0.8,
    marginTop: 2,
  },

  valorContainer: {
    flexDirection: 'row',
    backgroundColor: '#FFF',
    borderRadius: 8,
    padding: 15,
    alignItems: 'center',
    gap: 8,
  },

  currency: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000',
  },

  valorInput: {
    flex: 1,
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000',
  },

  button: {
    backgroundColor: '#00AB63',
    borderRadius: 8,
    padding: 16,
    alignItems: 'center',
    marginTop: 10,
  },

  buttonDisabled: {
    opacity: 0.5,
  },

  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
