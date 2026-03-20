# 💜 Sistema Bancário Nubank - Clone Full Stack

Sistema bancário completo inspirado no Nubank, desenvolvido com **React Native** (frontend) e **Node.js + Express** (backend), utilizando **MySQL** como banco de dados rodando em **Docker**.

## 🎯 Funcionalidades

✅ **Autenticação completa**
- Login e registro de usuários
- Senha criptografada com bcrypt
- JWT (JSON Web Token) para autenticação

✅ **Gestão de conta**
- Visualização de saldo em tempo real
- Ocultar/mostrar saldo
- Atualização automática de saldo

✅ **Transferências**
- Transferir dinheiro via CPF
- Busca de destinatários
- Transações atômicas (segurança total)

✅ **Interface Nubank**
- Design fiel ao app original
- Animações e navegação suave
- Pull to refresh

---

## 🚀 Início Rápido

### 1. Instalar Docker Desktop
- Download: https://www.docker.com/products/docker-desktop/
- Reinicie o computador após instalar

### 2. Iniciar o MySQL
```bash
docker compose up -d
```

### 3. Configurar Backend
```bash
cd backend
npm install
npm run prisma:generate
npm run prisma:migrate  # Digite "init" como nome
npm run dev
```

### 4. Iniciar Frontend (novo terminal)
```bash
npm install
npx expo start
```

### 5. Abrir no celular
- Escaneie o QR Code com o app **Expo Go**

---

## 📱 Como Usar

1. **Criar conta** → Ganhe R$ 100,00 de boas-vindas
2. **Fazer login** → Entre com CPF e senha
3. **Transferir** → Clique em Pix/Transferir, digite CPF do destinatário

**Dica**: Crie 2 contas para testar transferências entre elas!

---

## 🛠️ Tecnologias

- **Frontend**: React Native, Expo, TypeScript, Context API
- **Backend**: Node.js, Express, Prisma, JWT, bcrypt
- **Banco**: MySQL (Docker)

---

## 📂 Estrutura

```
nubank-trab/
├── backend/              # API Node.js
│   ├── src/routes/      # Endpoints
│   └── prisma/          # Schema do BD
├── app/                 # App React Native
│   ├── contexts/        # AuthContext
│   ├── services/        # API calls
│   └── screens/         # Telas
└── docker-compose.yml   # MySQL
```

---

## 🔧 Comandos Úteis

```bash
# Docker
docker ps                    # Ver containers
docker compose down          # Parar MySQL
docker logs nubank_mysql -f  # Ver logs

# Backend
npm run prisma:studio        # UI do banco (localhost:5555)

# Frontend
npx expo start -c            # Limpar cache
```

---

## 🐛 Problemas Comuns

### "Network request failed" no app

**Solução**: Ajuste o IP em `app/services/api.ts`

- **Emulador Android**: `http://10.0.2.2:3000/api`
- **Dispositivo físico**: `http://SEU_IP:3000/api`

Para descobrir seu IP:
```bash
# Windows
ipconfig

# Linux/Mac
ifconfig
```

### Porta 3306 em uso

Você tem MySQL local rodando. Pare ele:
```bash
# Windows
net stop MySQL
```

---

## 📚 Documentação Completa

Veja **INSTALACAO.md** para guia detalhado com:
- Todas as dependências
- Endpoints da API
- Estrutura do banco de dados
- Troubleshooting completo

---

## 🎓 Para Estudar

O código está **totalmente comentado** explicando:
- **useState/useEffect**: Gerenciamento de estado
- **Context API**: Estado global
- **Axios Interceptors**: Auto-injeção de token
- **Prisma**: ORM e migrations
- **JWT**: Autenticação
- **Transações Atômicas**: Segurança em operações

---

## 🆘 Suporte

1. Verifique se Docker está rodando
2. Verifique se backend está na porta 3000
3. Veja logs com `docker logs nubank_mysql -f`

---

## 👨‍💻 Desenvolvido por

Projeto educacional - IFMS TADS 4

*Sem afiliação com o Nubank*
