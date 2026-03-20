// ==================== CONTEXT DE AUTENTICAÇÃO ====================
// Gerencia o estado de autenticação globalmente no app
// Usando Context API do React + TypeScript

import React, { createContext, useState, useContext, useEffect, ReactNode } from 'react';
import * as api from '../services/api';

// ==================== TIPOS (TYPESCRIPT) ====================

// Interface que define a estrutura de um usuário
interface User {
  id: number;
  nome: string;
  email: string;
  cpf: string;
  saldo: number;
}

// Interface que define as funções e dados disponíveis no contexto
interface AuthContextData {
  user: User | null; // Usuário logado (ou null se não estiver logado)
  loading: boolean; // Indica se está carregando
  signIn: (cpf: string, senha: string) => Promise<void>; // Função de login
  signUp: (nome: string, cpf: string, email: string, senha: string) => Promise<void>; // Função de registro
  signOut: () => void; // Função de logout
  updateSaldo: () => Promise<void>; // Atualiza o saldo do usuário
}

// Cria o contexto
const AuthContext = createContext<AuthContextData>({} as AuthContextData);

// ==================== PROVIDER ====================
// Componente que envolve o app e fornece o contexto

interface AuthProviderProps {
  children: ReactNode; // Componentes filhos
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  // Estados
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // ==================== useEffect - CARREGA USUÁRIO AO INICIAR ====================
  // Executa quando o componente é montado
  useEffect(() => {
    loadStoredData();
  }, []);

  // Carrega dados salvos do AsyncStorage
  async function loadStoredData() {
    try {
      const storedUser = await api.getStoredUser();

      if (storedUser) {
        setUser(storedUser);
        // Atualiza o saldo ao carregar
        await updateSaldo();
      }
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    } finally {
      setLoading(false);
    }
  }

  // ==================== FUNÇÃO DE LOGIN ====================
  async function signIn(cpf: string, senha: string) {
    try {
      setLoading(true);
      const response = await api.login(cpf, senha);

      setUser(response.user);
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  }

  // ==================== FUNÇÃO DE REGISTRO ====================
  async function signUp(nome: string, cpf: string, email: string, senha: string) {
    try {
      setLoading(true);
      const response = await api.register(nome, cpf, email, senha);

      setUser(response.user);
    } catch (error: any) {
      throw error;
    } finally {
      setLoading(false);
    }
  }

  // ==================== FUNÇÃO DE LOGOUT ====================
  function signOut() {
    api.logout();
    setUser(null);
  }

  // ==================== ATUALIZAR SALDO ====================
  async function updateSaldo() {
    try {
      const response = await api.getSaldo();

      // Atualiza apenas o saldo no estado do usuário
      if (user) {
        setUser({ ...user, saldo: response.saldo });

        // Atualiza também no AsyncStorage
        const storedUser = await api.getStoredUser();
        if (storedUser) {
          storedUser.saldo = response.saldo;
          await api.getStoredUser(); // Salva de volta
        }
      }
    } catch (error) {
      console.error('Erro ao atualizar saldo:', error);
    }
  }

  // ==================== RETORNA O PROVIDER ====================
  // Todos os componentes filhos terão acesso aos dados e funções
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        signIn,
        signUp,
        signOut,
        updateSaldo,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// ==================== HOOK CUSTOMIZADO ====================
// Facilita o uso do contexto em qualquer componente

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth deve ser usado dentro de um AuthProvider');
  }

  return context;
}

export default AuthContext;
