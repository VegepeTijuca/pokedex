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

## Estrutura do Projeto

```
dexplorer/
├── index.html
├── css/
│   └── style.css
├── js/
│   ├── api.js       # Chamadas à PokéAPI
│   ├── app.js       # Eventos principais, paginação e filtros
│   ├── storage.js   # Gerenciamento de favoritos no localStorage
│   └── ui.js        # Renderização de cards, modais e favoritos
└── assets/          # Imagens e recursos estáticos
```

## Rodando a aplicação

Os scripts usam `type="module"`, então precisa de um servidor local (não abre direto com `file://`). Use o Live Server do VS Code.

## API usada

PokéAPI (https://pokeapi.co/api/v2/)
