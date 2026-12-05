```markdown
# Endpoints da API

Todas as respostas de erro retornam o código HTTP correspondente e JSON no formato `{ "erro": "mensagem clara" }`.

## Endpoints de autenticação (`/auth`)

| Método | Caminho          | O que faz                                                                  | Acesso  | Status possíveis |
| ------ | ---------------- | -------------------------------------------------------------------------- | ------- | ---------------- |
| POST   | `/auth/register` | Cadastra novo usuário (sempre com papel `user`, sem retornar `senha_hash`) | Público | 201, 400, 409    |
| POST   | `/auth/login`    | Autentica credenciais e cria sessão (`connect.sid`)                        | Público | 200, 400, 401    |
| GET    | `/auth/me`       | Devolve `{ id, email, papel }` do usuário da sessão atual                  | Logado  | 200, 401         |
| POST   | `/auth/logout`   | Encerra a sessão no servidor e limpa o cookie                              | Público | 204              |

## Endpoints de domínio

| Método | Caminho                   | O que faz                                                                                              | Acesso                   | Status possíveis             |
| ------ | ------------------------- | ------------------------------------------------------------------------------------------------------ | ------------------------ | ---------------------------- |
| GET    | `/restaurantes`           | Lista restaurantes (filtros `?categoria=`, `?aberto=`, `?tempoMax=`, `?taxaMax=`, `?busca=`)           | Público                  | 200, 400                     |
| GET    | `/restaurantes/:id`       | Busca um restaurante por ID                                                                            | Público                  | 200, 400, 404                |
| GET    | `/restaurantes/:id/itens` | Lista os itens do cardápio de um restaurante específico                                                | Público                  | 200, 400, 404                |
| POST   | `/restaurantes`           | Cadastra restaurante (envia `Location`)                                                                | Logado                   | 201, 400, 401, 409           |
| PUT    | `/restaurantes/:id`       | Substitui todos os dados de um restaurante                                                             | Logado                   | 200, 400, 401, 404, 409      |
| PATCH  | `/restaurantes/:id`       | Atualiza parcialmente um restaurante                                                                   | Logado                   | 200, 400, 401, 404, 409      |
| DELETE | `/restaurantes/:id`       | Remove restaurante (409 se houver itens ou pedidos vinculados)                                         | Somente `admin`          | 204, 400, 401, 403, 404, 409 |
| GET    | `/itens`                  | Lista itens com `INNER JOIN` do restaurante (`?restauranteId=`, `?nome=`, `?disponivel=`)              | Público                  | 200, 400                     |
| GET    | `/itens/:id`              | Busca um item por ID com dados do restaurante                                                          | Público                  | 200, 400, 404                |
| POST   | `/itens`                  | Cadastra item no cardápio (nome único por restaurante)                                                 | Logado                   | 201, 400, 401, 409           |
| PUT    | `/itens/:id`              | Atualiza todos os dados de um item                                                                     | Logado                   | 200, 400, 401, 404, 409      |
| PATCH  | `/itens/:id`              | Atualiza parcialmente um item                                                                          | Logado                   | 200, 400, 401, 404, 409      |
| DELETE | `/itens/:id`              | Remove item (409 se já estiver em algum pedido)                                                        | Somente `admin`          | 204, 400, 401, 403, 404, 409 |
| GET    | `/clientes`               | Lista clientes cadastrados                                                                             | Público                  | 200                          |
| GET    | `/clientes/:id`           | Busca cliente por ID                                                                                   | Público                  | 200, 400, 404                |
| POST   | `/clientes`               | Cadastra cliente (telefone único)                                                                      | Logado                   | 201, 400, 401, 409           |
| GET    | `/pedidos`                | Lista pedidos (`user` vê apenas os próprios; `admin` vê todos; filtros `?status=` e `?restauranteId=`) | Logado                   | 200, 400, 401                |
| GET    | `/pedidos/:id`            | Busca pedido por ID (`403` se `user` tentar ver pedido de outro usuário)                               | Logado (dono ou `admin`) | 200, 400, 401, 403, 404      |
| POST   | `/pedidos`                | Cria pedido validando restaurante aberto, itens disponíveis e calculando total no servidor             | Logado                   | 201, 400, 401, 409           |
| PATCH  | `/pedidos/:id/status`     | Avança o status (`recebido` → `em preparo` → `saiu para entrega` → `entregue`)                         | Somente `admin`          | 200, 400, 401, 403, 404, 409 |
```
