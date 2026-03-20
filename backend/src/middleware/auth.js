// ==================== MIDDLEWARE DE AUTENTICAÇÃO ====================
// Verifica se o usuário está autenticado através do token JWT

const jwt = require('jsonwebtoken');

// Middleware que protege rotas - só permite acesso com token válido
const authMiddleware = (req, res, next) => {
  try {
    // Pega o token do header Authorization
    // Formato esperado: "Bearer TOKEN_AQUI"
    const authHeader = req.headers.authorization;

    // Verifica se o token foi enviado
    if (!authHeader) {
      return res.status(401).json({ error: 'Token não fornecido' });
    }

    // Separa "Bearer" do token
    const parts = authHeader.split(' ');

    // Verifica formato correto
    if (parts.length !== 2) {
      return res.status(401).json({ error: 'Formato de token inválido' });
    }

    const [scheme, token] = parts;

    // Verifica se começa com "Bearer"
    if (!/^Bearer$/i.test(scheme)) {
      return res.status(401).json({ error: 'Token mal formatado' });
    }

    // Verifica se o token é válido usando a chave secreta
    jwt.verify(token, process.env.JWT_SECRET, (err, decoded) => {
      if (err) {
        return res.status(401).json({ error: 'Token inválido' });
      }

      // Adiciona o ID do usuário na requisição
      // Assim, as rotas seguintes sabem qual usuário está fazendo a ação
      req.userId = decoded.id;

      // Passa para a próxima função (rota)
      return next();
    });
  } catch (error) {
    return res.status(401).json({ error: 'Erro na autenticação' });
  }
};

module.exports = authMiddleware;
