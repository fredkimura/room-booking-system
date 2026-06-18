# Sistema de Reserva de Salas — Frontend

Frontend Next.js para o sistema distribuído de reserva de salas.

## Pré-requisitos

- Node.js 18+ instalado
- npm ou yarn

## Instalação e execução

```bash
# 1. Instalar dependências
npm install

# 2. Rodar em modo desenvolvimento
npm run dev
```

Acesse: http://localhost:4000 (ou a porta indicada no terminal)

## Configuração da API

Edite `.env.local` para apontar para o seu API Gateway:

```
NEXT_PUBLIC_API_URL=http://localhost:3000
```

## Estrutura de páginas

| Rota | Descrição |
|------|-----------|
| `/` | Painel principal com estatísticas |
| `/salas` | Lista de salas com filtros |
| `/salas/[id]` | Detalhes e reservas da sala |
| `/reservas` | Lista de reservas |
| `/reservas/nova` | Formulário de nova reserva |
| `/usuarios` | Gestão de usuários |
| `/monitor` | Health check dos serviços |

## Endpoints esperados da API (Gateway em :3000)

```
GET    /salas
GET    /salas/:id
POST   /salas
PUT    /salas/:id
DELETE /salas/:id

GET    /reservas
GET    /reservas/:id
POST   /reservas
PATCH  /reservas/:id/cancelar

GET    /usuarios
GET    /usuarios/:id
POST   /usuarios

GET    /health  (para o monitor)
```

## Modo demonstração

Se o backend não estiver disponível, o sistema exibe dados mock automaticamente com uma mensagem de aviso.
