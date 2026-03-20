// ==================== CONFIGURAÇÃO DA API ====================
// Centraliza todas as requisições HTTP para o backend

import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';

// URL base da API - IMPORTANTE: Ajuste para seu IP local
// Se estiver usando emulador Android: use 10.0.2.2
// Se estiver usando dispositivo físico: use o IP da sua máquina (ex: 192.168.1.100)
const API_URL = 'http://10.0.2.2:3000/api'; // Padrão para emulador Android

// Cria uma instância do axios com configurações padrão
const api = axios.create({
  baseURL: API_URL,
  timeout: 10000, // Timeout de 10 segundos
  headers: {
    'Content-Type': 'application/json',
  },
});

// ==================== INTERCEPTOR DE REQUISIÇÃO ====================
// Adiciona o token automaticamente em todas as requisições
api.interceptors.request.use(
  async (config) => {
    // Busca o token salvo no AsyncStorage
    const token = await AsyncStorage.getItem('@nubank:token');

    // Se existir token, adiciona no header Authorization
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// ==================== INTERCEPTOR DE RESPOSTA ====================
// Trata erros de autenticação
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Se o erro for 401 (não autorizado), limpa o token
    if (error.response?.status === 401) {
      await AsyncStorage.removeItem('@nubank:token');
      await AsyncStorage.removeItem('@nubank:user');
    }

    return Promise.reject(error);
  }
);

// ==================== FUNÇÕES DE AUTENTICAÇÃO ====================

// Registrar novo usuário
export const register = async (nome: string, cpf: string, email: string, senha: string) => {
  try {
    const response = await api.post('/auth/register', {
      nome,
      cpf,
      email,
      senha,
    });

    // Salva o token e dados do usuário
    if (response.data.token) {
      await AsyncStorage.setItem('@nubank:token', response.data.token);
      await AsyncStorage.setItem('@nubank:user', JSON.stringify(response.data.user));
    }

    return response.data;
  } catch (error: any) {
    throw error.response?.data || { error: 'Erro ao registrar' };
  }
};

// Fazer login
export const login = async (cpf: string, senha: string) => {
  try {
    const response = await api.post('/auth/login', {
      cpf,
      senha,
    });

    // Salva o token e dados do usuário
    if (response.data.token) {
      await AsyncStorage.setItem('@nubank:token', response.data.token);
      await AsyncStorage.setItem('@nubank:user', JSON.stringify(response.data.user));
    }

    return response.data;
  } catch (error: any) {
    throw error.response?.data || { error: 'Erro ao fazer login' };
  }
};

// Fazer logout
export const logout = async () => {
  await AsyncStorage.removeItem('@nubank:token');
  await AsyncStorage.removeItem('@nubank:user');
};

// ==================== FUNÇÕES DE USUÁRIO ====================

// Buscar dados do usuário logado
export const getMe = async () => {
  try {
    const response = await api.get('/user/me');
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { error: 'Erro ao buscar dados' };
  }
};

// Buscar saldo
export const getSaldo = async () => {
  try {
    const response = await api.get('/user/saldo');
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { error: 'Erro ao buscar saldo' };
  }
};

// Buscar usuário por CPF
export const searchUser = async (cpf: string) => {
  try {
    const response = await api.get('/user/search', {
      params: { cpf },
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { error: 'Usuário não encontrado' };
  }
};

// ==================== FUNÇÕES DE TRANSAÇÃO ====================

// Realizar transferência
export const transfer = async (
  destinatarioCpf: string,
  valor: number,
  descricao?: string,
  tipo?: string
) => {
  try {
    const response = await api.post('/transactions/transfer', {
      destinatarioCpf,
      valor,
      descricao,
      tipo: tipo || 'transferencia',
    });
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { error: 'Erro ao transferir' };
  }
};

// Buscar histórico de transações
export const getHistory = async () => {
  try {
    const response = await api.get('/transactions/history');
    return response.data;
  } catch (error: any) {
    throw error.response?.data || { error: 'Erro ao buscar histórico' };
  }
};

// ==================== FUNÇÕES AUXILIARES ====================

// Verifica se o usuário está autenticado
export const isAuthenticated = async () => {
  const token = await AsyncStorage.getItem('@nubank:token');
  return !!token;
};

// Pega o usuário salvo localmente
export const getStoredUser = async () => {
  const userStr = await AsyncStorage.getItem('@nubank:user');
  return userStr ? JSON.parse(userStr) : null;
};

export default api;
