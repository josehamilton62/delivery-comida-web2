# Diagrama das entidades

Este diagrama representa o modelo relacional implementado em SQLite na Parte 2 do projeto (Tema 2: Delivery de Comida). A entidade `USUARIO` será detalhada na Parte 3.

```mermaid
erDiagram
    RESTAURANTE {
        int id PK
        string nome UK
        string categoria
        boolean aberto
        float taxa_entrega
        int tempo_medio_min
    }
    ITEM {
        int id PK
        int restaurante_id FK
        string nome
        string descricao
        float preco
        boolean disponivel
    }
    CLIENTE {
        int id PK
        string nome
        string telefone UK
        string endereco
    }
    PEDIDO {
        int id PK
        int cliente_id FK
        int restaurante_id FK
        string status
        float total
        string criado_em
    }
    ITEM_PEDIDO {
        int id PK
        int pedido_id FK
        int item_id FK
        int quantidade
        float preco_unitario
    }
    USUARIO {
        int id PK
    }

    RESTAURANTE ||--o{ ITEM : oferece
    CLIENTE ||--o{ PEDIDO : realiza
    RESTAURANTE ||--o{ PEDIDO : recebe
    PEDIDO ||--o{ ITEM_PEDIDO : contem
    ITEM ||--o{ ITEM_PEDIDO : compoe
```
