````markdown
# Delivery de Comida — API REST e Front-end

**Disciplina:** Desenvolvimento Web 2, IFCE campus Maranguape
**Tema:** Tema 2 — Delivery de Comida
**Equipe:** José Hamilton e Ana Maria

## Integrantes

| Nome                                           | Responsabilidade principal                                                                                                                          |
| ---------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| José Hamilton Meneses Filho (`josehamilton62`) | Configuração do projeto, rotas CRUD, middleware de log, regras de validação, filtros da API e testes no Thunder Client                              |
| Ana Maria Gonçalves Alves (`anaalves67`)       | Interface web (HTML, CSS e integração com `fetch`), documentação dos endpoints (`docs/api.md`), diagrama Mermaid (`docs/diagrama.md`) e `README.md` |

## Sobre o sistema

Plataforma de delivery de comida na qual restaurantes parceiros gerenciam seus cadastros e cardápios enquanto clientes consultam estabelecimentos, realizam pedidos e acompanham o status da entrega. Nesta Parte 1, o sistema implementa o CRUD completo em memória da entidade principal `restaurantes`, acompanhado de uma página web para listar, filtrar, cadastrar, atualizar status e excluir estabelecimentos.

## Entidade principal desta parte

**Entidade:** `restaurantes`

| Campo           | Tipo     | Regras                                                                                                                                   |
| --------------- | -------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `id`            | número   | gerado automaticamente pelo servidor (`proximoId`)                                                                                       |
| `nome`          | texto    | obrigatório, mínimo de 3 caracteres, valor único sem diferenciar maiúsculas/minúsculas ou espaços nas pontas (retorna `409` se repetido) |
| `categoria`     | texto    | obrigatório, valor restrito à lista: `brasileira`, `lanches`, `pizza`, `japonesa`, `sobremesas`, `saudavel`                              |
| `aberto`        | booleano | obrigatório (`true` ou `false`)                                                                                                          |
| `taxaEntrega`   | número   | obrigatório, valor numérico entre `0` e `50` reais                                                                                       |
| `tempoMedioMin` | número   | obrigatório, número inteiro entre `10` e `180` minutos                                                                                   |

## Como instalar e rodar

```text
npm install
node backend/server.js
```
````
