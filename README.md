# Delivery de Comida — Plataforma de Restaurantes, Cardápios e Pedidos

## 1. Sobre o projeto

**Tema:** Tema 2 — Delivery de Comida

Plataforma web na qual restaurantes parceiros gerenciam seus cadastros e cardápios enquanto clientes consultam estabelecimentos, realizam pedidos e acompanham o avanço do status da entrega. Na Parte 2, o sistema passou a persistir os dados em SQLite com chaves estrangeiras, organização em camadas MVC (`models`, `controllers` e `routes`), CORS habilitado e front-end completo rodando no Live Server.

## 2. Integrantes

| Nome                        | GitHub                                               | Principais responsabilidades                                                                                                                     |
| --------------------------- | ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| José Hamilton Meneses Filho | [@josehamilton62](https://github.com/josehamilton62) | Banco de dados SQLite (`db.js`, `seed.js`), camada `models/`, `restaurantes` e `pedidos` (`controllers`/`routes`) e `server.js`                  |
| Ana Maria Gonçalves Alves   | [@anaalves67](https://github.com/anaalves67)         | `itens` e `clientes` (`controllers`/`routes`), front-end completo no Live Server (`HTML`, `CSS`, `app.js`) e documentação (`README.md`, `docs/`) |

## 3. Tecnologias

- Node.js e Express
- SQLite, com `better-sqlite3`
- `cors`
- `nodemon` (desenvolvimento)
- HTML, CSS e JavaScript puro (front-end, executado no Live Server)

## 4. Como executar

### 4.1 Backend

```bash
cd backend
npm install
npm run seed      # popula o banco com 6 restaurantes, 12 itens, 4 clientes e 3 pedidos
npm run dev       # inicia a API em http://localhost:3000
```
