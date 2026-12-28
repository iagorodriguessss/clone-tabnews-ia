# AGENTS.md

Orientações para agentes de IA que trabalham neste repositório.

## Sobre o projeto

**clone-tabnews-ia** é a implementação de um clone do [TabNews](https://www.tabnews.com.br) utilizando agentes de IA. O TabNews é uma plataforma brasileira de conteúdo para a área de tecnologia, com publicações, comentários e votos.

## Stack

- Next.js (App Router)
- React
- JavaScript
- CSS global
- npm

## Comandos

```bash
npm install     # instala as dependências
npm run dev     # servidor de desenvolvimento em http://localhost:3000
npm run build   # build de produção
npm run start   # executa o build de produção
npm test        # liga o banco (Docker), faz o build, liga o servidor, roda os testes e desliga o servidor
```

## Convenções

- Textos da interface e mensagens de commit são escritos em português.
- Toda rota precisa de um teste E2E, em `tests/`, que acesse o servidor e o banco de dados de verdade, sem mocks.
