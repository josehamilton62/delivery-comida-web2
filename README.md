# Delivery de Comida — Plataforma de Restaurantes, Cardápios e Pedidos

## 1. Sobre o projeto

**Tema:** Tema 2 — Delivery de Comida

Plataforma web na qual restaurantes parceiros gerenciam seus cadastros e cardápios enquanto clientes consultam estabelecimentos, realizam pedidos e acompanham o avanço do status da entrega. O sistema reúne API REST em camadas MVC com persistência em SQLite, autenticação com hash `bcrypt` e sessões (`express-session`), controle de acesso por papéis (`user` e `admin`), CORS com credenciais e front-end em modo escuro rodando no Live Server.

## 2. Integrantes

| Nome                        | GitHub                                               | Principais responsabilidades                                                                                                                                                                   |
| --------------------------- | ---------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| José Hamilton Meneses Filho | [@josehamilton62](https://github.com/josehamilton62) | Banco SQLite (`db.js`, `seed.js`), camada `models/`, autenticação (`usuario-model`, `auth-controller`, `auth-routes`, `middlewares/autenticacao`), `server.js` e rotas de restaurantes/pedidos |
| Ana Maria Gonçalves Alves   | [@anaalves67](https://github.com/anaalves67)         | Controllers e rotas protegidas (`itens`, `clientes`, regras de dono em `pedidos`), front-end completo com login/cadastro/papel no Live Server e documentação (`README.md`, `docs/`)            |

## 3. Tecnologias

- Node.js e Express
- SQLite, com `better-sqlite3`
- `cors` (com `credentials: true`)
- `bcrypt` (hash de senhas) e `express-session` (sessões com cookie `httpOnly`)
- `nodemon` (desenvolvimento)
- HTML, CSS e JavaScript puro (front-end, executado no Live Server)

## 4. Como executar

### 4.1 Backend

```bash
cd backend
npm install
npm run seed      # popula o banco com dados de exemplo e usuários de teste
npm run dev       # inicia a API em http://localhost:3000
```


https://github.com/user-attachments/assets/20bc1c2f-6242-4918-a2c8-3d22d6e50e8c


