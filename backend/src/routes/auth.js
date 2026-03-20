// ==================== ROTAS DE AUTENTICAÇÃO ====================
// Endpoints para login e registro de usuários

const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs'); // Biblioteca para criptografar senhas
const jwt = require('jsonwebtoken'); // Biblioteca para gerar tokens JWT
const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

// ==================== POST /api/auth/register ====================
// Rota para registrar um novo usuário
router.post('/register', async (req, res) => {
  try {
    // Extrai dados do body da requisição
    const { nome, cpf, email, senha } = req.body;

    // Validação básica dos campos
    if (!nome || !cpf || !email || !senha) {
      return res.status(400).json({ error: 'Todos os campos são obrigatórios' });
    }

    // Verifica se o CPF já está cadastrado
    const cpfExiste = await prisma.user.findUnique({
      where: { cpf }
    });

    if (cpfExiste) {
      return res.status(400).json({ error: 'CPF já cadastrado' });
    }

    // Verifica se o email já está cadastrado
    const emailExiste = await prisma.user.findUnique({
      where: { email }
    });

    if (emailExiste) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    // Criptografa a senha (nunca salve senha em texto puro!)
    // Salt com 10 rounds = nível de segurança
    const senhaHash = await bcrypt.hash(senha, 10);

    // Cria o usuário no banco de dados
    const novoUsuario = await prisma.user.create({
      data: {
        nome,
        cpf,
        email,
        senha: senhaHash,
        saldo: 100.00 // Saldo inicial de boas-vindas
      }
    });

    // Gera um token JWT para autenticação automática
    const token = jwt.sign(
      { id: novoUsuario.id }, // Payload: dados que vão no token
      process.env.JWT_SECRET, // Chave secreta
      { expiresIn: '7d' } // Token expira em 7 dias
    );

    // Retorna sucesso (sem enviar a senha)
    return res.status(201).json({
      message: 'Usuário criado com sucesso!',
      user: {
        id: novoUsuario.id,
        nome: novoUsuario.nome,
        email: novoUsuario.email,
        cpf: novoUsuario.cpf,
        saldo: novoUsuario.saldo
      },
      token // Token para fazer requisições autenticadas
    });

  } catch (error) {
    console.error('Erro ao registrar:', error);
    return res.status(500).json({ error: 'Erro ao criar usuário' });
  }
});

// ==================== POST /api/auth/login ====================
// Rota para fazer login
router.post('/login', async (req, res) => {
  try {
    const { cpf, senha } = req.body;

    // Validação
    if (!cpf || !senha) {
      return res.status(400).json({ error: 'CPF e senha são obrigatórios' });
    }

    // Busca o usuário pelo CPF
    const usuario = await prisma.user.findUnique({
      where: { cpf }
    });

    // Verifica se o usuário existe
    if (!usuario) {
      return res.status(401).json({ error: 'CPF ou senha incorretos' });
    }

    // Compara a senha fornecida com a senha criptografada do banco
    const senhaValida = await bcrypt.compare(senha, usuario.senha);

    if (!senhaValida) {
      return res.status(401).json({ error: 'CPF ou senha incorretos' });
    }

    // Gera o token JWT
    const token = jwt.sign(
      { id: usuario.id },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    // Retorna sucesso
    return res.json({
      message: 'Login realizado com sucesso!',
      user: {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
        cpf: usuario.cpf,
        saldo: usuario.saldo
      },
      token
    });

  } catch (error) {
    console.error('Erro ao fazer login:', error);
    return res.status(500).json({ error: 'Erro ao fazer login' });
  }
});

module.exports = router;
