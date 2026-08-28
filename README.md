# Dexplorer

Catálogo de Pokémon feito com HTML, CSS e JavaScript vanilla, consumindo a PokéAPI v2.

## Funcionalidades

- Listagem paginada (20 por página), com botões de primeira/anterior/próxima/última página
- Busca por nome ou ID
- Filtro por tipos
- Modal com imagem, tipos, altura, peso, habilidades e stats em barra
- Favoritar/desfavoritar, salvo no localStorage
- Painel lateral de favoritos
- Estados de loading, erro de rede, busca sem resultado e favoritos vazios

## Estrutura

dexplorer/
├── index.html
├── css/style.css
├── js/
│ ├── app.js # eventos, paginação, filtros
│ ├── api.js # chamadas na PokéAPI
│ ├── ui.js # renderização de cards, modal, favoritos
│ └── storage.js # salva os favoritos no localStorage
└── assets/

## Rodando a aplicação

Os scripts usam `type="module"`, então precisa de um servidor local (não abre direto com `file://`). Use o Live Server do VS Code.

## API usada

PokéAPI (https://pokeapi.co/api/v2/)