// ==================== ROTAS DE TRANSAÇÕES ====================
// Endpoints para transferir dinheiro e consultar histórico

const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const authMiddleware = require('../middleware/auth');

const prisma = new PrismaClient();

// ==================== POST /api/transactions/transfer ====================
// Realiza uma transferência entre usuários
router.post('/transfer', authMiddleware, async (req, res) => {
  try {
    const { destinatarioCpf, valor, descricao, tipo } = req.body;
    const remetenteId = req.userId; // Quem está enviando (usuário logado)

    // Validações
    if (!destinatarioCpf || !valor) {
      return res.status(400).json({ error: 'CPF do destinatário e valor são obrigatórios' });
    }

    if (valor <= 0) {
      return res.status(400).json({ error: 'Valor deve ser maior que zero' });
    }

    // Converte valor para número
    const valorNumerico = parseFloat(valor);

    // Busca o remetente (quem está enviando)
    const remetente = await prisma.user.findUnique({
      where: { id: remetenteId }
    });

    // Busca o destinatário pelo CPF
    const destinatario = await prisma.user.findUnique({
      where: { cpf: destinatarioCpf }
    });

    // Validações
    if (!destinatario) {
      return res.status(404).json({ error: 'Destinatário não encontrado' });
    }

    if (remetente.id === destinatario.id) {
      return res.status(400).json({ error: 'Você não pode transferir para si mesmo' });
    }

    // Verifica se o remetente tem saldo suficiente
    if (parseFloat(remetente.saldo) < valorNumerico) {
      return res.status(400).json({ error: 'Saldo insuficiente' });
    }

    // ==================== TRANSAÇÃO ATÔMICA ====================
    // Transaction do Prisma garante que TUDO aconteça ou NADA aconteça
    // Isso evita inconsistências (ex: deduzir do remetente mas não adicionar ao destinatário)
    const resultado = await prisma.$transaction(async (prisma) => {
      // 1. Deduz o valor do remetente
      await prisma.user.update({
        where: { id: remetenteId },
        data: { saldo: { decrement: valorNumerico } } // decrement = subtrai
      });

      // 2. Adiciona o valor ao destinatário
      await prisma.user.update({
        where: { id: destinatario.id },
        data: { saldo: { increment: valorNumerico } } // increment = adiciona
      });

      // 3. Cria o registro da transação
      const transacao = await prisma.transaction.create({
        data: {
          valor: valorNumerico,
          tipo: tipo || 'transferencia',
          descricao: descricao || `Transferência para ${destinatario.nome}`,
          remetenteId: remetenteId,
          destinatarioId: destinatario.id
        },
        include: { // Include traz dados relacionados
          remetente: {
            select: { id: true, nome: true, cpf: true }
          },
          destinatario: {
            select: { id: true, nome: true, cpf: true }
          }
        }
      });

      return transacao;
    });

    // Busca o saldo atualizado
    const saldoAtualizado = await prisma.user.findUnique({
      where: { id: remetenteId },
      select: { saldo: true }
    });

    return res.status(201).json({
      message: 'Transferência realizada com sucesso!',
      transacao: resultado,
      novoSaldo: saldoAtualizado.saldo
    });

  } catch (error) {
    console.error('Erro ao transferir:', error);
    return res.status(500).json({ error: 'Erro ao realizar transferência' });
  }
});

// ==================== GET /api/transactions/history ====================
// Retorna o histórico de transações do usuário
router.get('/history', authMiddleware, async (req, res) => {
  try {
    const userId = req.userId;

    // Busca transações onde o usuário é remetente OU destinatário
    const transacoes = await prisma.transaction.findMany({
      where: {
        OR: [
          { remetenteId: userId }, // Transações enviadas
          { destinatarioId: userId } // Transações recebidas
        ]
      },
      include: {
        remetente: {
          select: { id: true, nome: true, cpf: true }
        },
        destinatario: {
          select: { id: true, nome: true, cpf: true }
        }
      },
      orderBy: { dataHora: 'desc' } // Ordena da mais recente para a mais antiga
    });

    // Formata as transações para facilitar no frontend
    const transacoesFormatadas = transacoes.map(t => ({
      id: t.id,
      valor: t.valor,
      tipo: t.tipo,
      descricao: t.descricao,
      dataHora: t.dataHora,
      // Define se foi enviado ou recebido
      direcao: t.remetenteId === userId ? 'enviado' : 'recebido',
      outraParteNome: t.remetenteId === userId ? t.destinatario.nome : t.remetente.nome,
      outraParteCpf: t.remetenteId === userId ? t.destinatario.cpf : t.remetente.cpf
    }));

    return res.json(transacoesFormatadas);

  } catch (error) {
    console.error('Erro ao buscar histórico:', error);
    return res.status(500).json({ error: 'Erro ao buscar histórico' });
  }
});

module.exports = router;
