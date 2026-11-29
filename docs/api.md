```markdown
# Endpoints da API

Todas as respostas de erro retornam o código HTTP adequado e JSON no formato `{ "erro": "mensagem clara" }`.

## Endpoints implementados (Partes 1 e 2)

| Método | Caminho                   | O que faz                                                                                          | Status possíveis   |
| ------ | ------------------------- | -------------------------------------------------------------------------------------------------- | ------------------ |
| GET    | `/restaurantes`           | Lista restaurantes (filtros: `?categoria=`, `?aberto=`, `?tempoMax=`, `?taxaMax=`, `?busca=`)      | 200, 400           |
| GET    | `/restaurantes/:id`       | Busca um restaurante por ID                                                                        | 200, 400, 404      |
| GET    | `/restaurantes/:id/itens` | Lista os itens do cardápio de um restaurante específico                                            | 200, 400, 404      |
| POST   | `/restaurantes`           | Cadastra restaurante (envia `Location`)                                                            | 201, 400, 409      |
| PUT    | `/restaurantes/:id`       | Substitui todos os dados de um restaurante                                                         | 200, 400, 404, 409 |
| PATCH  | `/restaurantes/:id`       | Atualiza parcialmente um restaurante                                                               | 200, 400, 404, 409 |
| DELETE | `/restaurantes/:id`       | Remove restaurante (409 se houver itens ou pedidos vinculados)                                     | 204, 400, 404, 409 |
| GET    | `/itens`                  | Lista itens com `INNER JOIN` do restaurante (filtros: `?restauranteId=`, `?nome=`, `?disponivel=`) | 200, 400           |
| GET    | `/itens/:id`              | Busca um item por ID com dados do restaurante                                                      | 200, 400, 404      |
| POST   | `/itens`                  | Cadastra item no cardápio (nome único por restaurante)                                             | 201, 400, 409      |
| PUT    | `/itens/:id`              | Atualiza todos os dados de um item                                                                 | 200, 400, 404, 409 |
| PATCH  | `/itens/:id`              | Atualiza parcialmente um item                                                                      | 200, 400, 404, 409 |
| DELETE | `/itens/:id`              | Remove item (409 se já estiver em algum pedido)                                                    | 204, 400, 404, 409 |
| GET    | `/clientes`               | Lista clientes cadastrados                                                                         | 200                |
| GET    | `/clientes/:id`           | Busca cliente por ID                                                                               | 200, 400, 404      |
| POST   | `/clientes`               | Cadastra cliente (telefone único)                                                                  | 201, 400, 409      |
| GET    | `/pedidos`                | Lista pedidos com `INNER JOIN` (filtros: `?status=`, `?restauranteId=`)                            | 200, 400           |
| GET    | `/pedidos/:id`            | Busca pedido por ID com seus itens                                                                 | 200, 400, 404      |
| POST   | `/pedidos`                | Cria pedido validando restaurante aberto, itens disponíveis e calculando total no servidor         | 201, 400, 409      |
| PATCH  | `/pedidos/:id/status`     | Avança o status (`recebido` → `em preparo` → `saiu para entrega` → `entregue`)                     | 200, 400, 404, 409 |

## Endpoints planejados (Parte 3)

| Método | Caminho         | O que fará                                                          | Parte prevista |
| ------ | --------------- | ------------------------------------------------------------------- | -------------- |
| POST   | `/usuarios`     | Cadastro de usuários (`cliente` ou `restaurante`) com senha em hash | Parte 3        |
| POST   | `/login`        | Autenticação e emissão de token de acesso                           | Parte 3        |
| GET    | `/meus-pedidos` | Retorna apenas os pedidos do cliente autenticado                    | Parte 3        |
```
