# Diagrama das entidades

Este diagrama evolui junto com o projeto: na Parte 1 mostra a entidade principal (`RESTAURANTE`) com todos os campos, e nas partes seguintes ganha o detalhamento das demais entidades e dos relacionamentos em SQLite e autenticação.

```mermaid
erDiagram
    RESTAURANTE {
        int id
        string nome
        string categoria
        boolean aberto
        float taxaEntrega
        int tempoMedioMin
    }
    ITEM {
        int id
    }
    CLIENTE {
        int id
    }
    PEDIDO {
        int id
    }
    ITEM_PEDIDO {
        int id
    }
    USUARIO {
        int id
    }

    RESTAURANTE ||--o{ ITEM : oferece
    CLIENTE ||--o{ PEDIDO : realiza
    RESTAURANTE ||--o{ PEDIDO : recebe
    PEDIDO ||--o{ ITEM_PEDIDO : contem
    ITEM ||--o{ ITEM_PEDIDO : compoe
    USUARIO ||--o{ RESTAURANTE : administra
```
