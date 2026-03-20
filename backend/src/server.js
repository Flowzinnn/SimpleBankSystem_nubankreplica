// ==================== IMPORTS ====================
const express = require('express');
const cors = require('cors'); // Permite requisições de outros domínios
require('dotenv').config(); // Carrega variáveis do .env

// Importa as rotas
const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/user');
const transactionRoutes = require('./routes/transaction');

// ==================== CONFIGURAÇÃO DO SERVIDOR ====================
const app = express();
const PORT = process.env.PORT || 3000;

// ==================== MIDDLEWARES ====================
// Middlewares são funções que processam requisições antes de chegar nas rotas

// CORS - Permite que o app React Native acesse a API
app.use(cors());

// JSON Parser - Converte o body das requisições para JSON
app.use(express.json());

// Logger simples - Mostra no console cada requisição recebida
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next(); // Passa para o próximo middleware/rota
});

// ==================== ROTAS ====================
// Define os endpoints da API

// Rota raiz - Teste se o servidor está funcionando
app.get('/', (req, res) => {
  res.json({
    message: 'API Nubank funcionando!',
    timestamp: new Date().toISOString()
  });
});

// Rotas de autenticação (login, registro)
app.use('/api/auth', authRoutes);

// Rotas de usuário (saldo, perfil)
app.use('/api/user', userRoutes);

// Rotas de transações (transferir, histórico)
app.use('/api/transactions', transactionRoutes);

// ==================== TRATAMENTO DE ERROS ====================
// Middleware de erro - Captura erros não tratados
app.use((err, req, res, next) => {
  console.error('Erro:', err);
  res.status(500).json({
    error: 'Erro interno do servidor',
    message: err.message
  });
});

// Rota não encontrada - 404
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada' });
});

// ==================== INICIALIZAÇÃO DO SERVIDOR ====================
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📍 http://localhost:${PORT}`);
  console.log(`💜 API Nubank iniciada com sucesso!`);
});

module.exports = app;
