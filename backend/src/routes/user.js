// ==================== ROTAS DE USUÁRIO ====================
// Endpoints para consultar saldo e perfil

const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth'); // Middleware de autenticação

const prisma = new PrismaClient();

// ==================== GET /api/user/me ====================
// Retorna os dados do usuário logado
// Rota protegida - precisa de token
router.get('/me', authMiddleware, async (req, res) => {
  try {
    // req.userId foi definido pelo middleware de autenticação
    const usuario = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { // Select: escolhe quais campos retornar
        id: true,
        nome: true,
        email: true,
        cpf: true,
        saldo: true,
        createdAt: true,
        senha: false // Nunca retorna a senha!
      }
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    return res.json(usuario);

  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    return res.status(500).json({ error: 'Erro ao buscar dados do usuário' });
  }
});

// ==================== GET /api/user/saldo ====================
// Retorna apenas o saldo do usuário
router.get('/saldo', authMiddleware, async (req, res) => {
  try {
    const usuario = await prisma.user.findUnique({
      where: { id: req.userId },
      select: { saldo: true }
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    return res.json({ saldo: usuario.saldo });

  } catch (error) {
    console.error('Erro ao buscar saldo:', error);
    return res.status(500).json({ error: 'Erro ao buscar saldo' });
  }
});

// ==================== GET /api/user/search ====================
// Busca usuários por CPF ou email (para transferências)
router.get('/search', authMiddleware, async (req, res) => {
  try {
    const { cpf, email } = req.query; // Parâmetros da URL

    if (!cpf && !email) {
      return res.status(400).json({ error: 'Forneça CPF ou email para buscar' });
    }

    // Busca o usuário
    const usuario = await prisma.user.findFirst({
      where: {
        OR: [ // OR = busca por CPF OU email
          cpf ? { cpf } : {},
          email ? { email } : {}
        ]
      },
      select: {
        id: true,
        nome: true,
        cpf: true,
        email: true,
        senha: false // Não retorna senha
      }
    });

    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    // Não permite buscar a si mesmo
    if (usuario.id === req.userId) {
      return res.status(400).json({ error: 'Você não pode transferir para si mesmo' });
    }

    return res.json(usuario);

  } catch (error) {
    console.error('Erro ao buscar usuário:', error);
    return res.status(500).json({ error: 'Erro ao buscar usuário' });
  }
});

module.exports = router;
