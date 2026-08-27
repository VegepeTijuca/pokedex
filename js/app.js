// app.js
import { PokeAPI } from './api.js';
import { PokedexUI } from './ui.js';
import { favoriteManager } from './storage.js';

class PokedexApp {
    constructor() {
        this.api = new PokeAPI();
        this.ui = new PokedexUI(this.api);
        
        this.currentPage = 1;
        this.limit = 20;
        this.totalPokemon = 1025;
        this.totalPages = Math.ceil(this.totalPokemon / this.limit); // Calcula total de páginas (52)

        this.allPokemonNames = [];

        this.initEvents();
    }

    async startApp() {
        this.allPokemonNames = await this.api.getAllPokemonList();
        this.loadPage(1);
    }

    async loadPage(page) {
        // Trava de segurança para não ir para páginas inexistentes
        if (page < 1) page = 1;
        if (page > this.totalPages) page = this.totalPages;

        this.currentPage = page;
        const offset = (this.currentPage - 1) * this.limit;
        
        // Usa o objeto API para buscar e o objeto UI para desenhar
        const list = await this.api.getPokemonList(offset, this.limit);
        await this.ui.renderGrid(list);

        // Atualiza o número no input de paginação visualmente
        const pageInput = document.querySelector('.pagination-input');
        if (pageInput) pageInput.value = this.currentPage;
    }

    initEvents() {
        // --- 1. DELEGAÇÃO DE EVENTOS DOS CARDS (Favoritos e Modal) ---
        document.querySelector('.flex-container').addEventListener('click', async (e) => {
            const favoriteBtn = e.target.closest('.favorite-button');
            
            if (favoriteBtn) {
                const pokemonId = parseInt(favoriteBtn.dataset.pokemonId);
                const isNowFavorite = favoriteManager.toggleFavorite(pokemonId);
                favoriteBtn.querySelector('.favorite-icon').src = isNowFavorite ? "../assets/images/favorited.png" : "../assets/images/normal.png";
                return;
            }

            const card = e.target.closest('.card');
            if (card) {
                const pokemonId = card.querySelector('.id').textContent.replace('#', '');
                const pokemon = await this.api.getPokemonDetail(pokemonId);
                if (pokemon) {
                    console.log("Abrir modal do:", pokemon.name); 
                }
            }
        });

        // --- 2. EVENTOS DE PAGINAÇÃO ---
        document.querySelector('.pagination-previous-page')?.addEventListener('click', () => {
            this.loadPage(this.currentPage - 1);
        });

        document.querySelector('.pagination-next-page')?.addEventListener('click', () => {
            this.loadPage(this.currentPage + 1);
        });

        document.querySelector('.pagination-first-page')?.addEventListener('click', () => {
            this.loadPage(1);
        });

        document.querySelector('.pagination-last-page')?.addEventListener('click', () => {
            this.loadPage(this.totalPages);
        });

        document.querySelector('.pagination-input')?.addEventListener('change', (e) => {
            const newPage = parseInt(e.target.value);
            if (!isNaN(newPage)) {
                this.loadPage(newPage);
            }
        });

        // --- 3. EVENTO DE PESQUISA ---
        const searchInput = document.querySelector('.search-input');
        if (searchInput) {
            searchInput.addEventListener('input', async (e) => {
                const searchTerm = e.target.value.trim().toLowerCase();

                // Se apagar tudo, recarrega a página atual
                if (searchTerm === "") {
                    this.loadPage(this.currentPage);
                    return;
                }

                // 3. Filtra a nossa lista salva na memória
                const matchedPokemon = this.allPokemonNames.filter(pokemon => {
                    // Verifica se o nome contém a letra/palavra digitada
                    const matchesName = pokemon.name.includes(searchTerm);
                    
                    // Verifica se o ID (que está na URL) bate com o número digitado
                    // A URL é assim: https://pokeapi.co/api/v2/pokemon/25/
                    const pokemonId = pokemon.url.split('/').at(-2);
                    const matchesId = pokemonId === searchTerm;

                    return matchesName || matchesId;
                });

                if (matchedPokemon.length > 0) {
                    // Pegamos apenas os primeiros 20 resultados correspondentes. 
                    // Se digitarmos "a", quase todos os Pokémon apareceriam e travariam o navegador!
                    const resultsToRender = matchedPokemon.slice(0, 20);
                    
                    // O seu renderGrid do ui.js já é inteligente e resolve o resto!
                    await this.ui.renderGrid(resultsToRender); 
                } else {
                    this.ui.gridContainer.innerHTML = "<p>Nenhum Pokémon encontrado com essas letras.</p>";
                }
            });
        }
    }
}

// Quando o HTML terminar de carregar, ele instancia o App e arranja a lista inicial.
document.addEventListener("DOMContentLoaded", () => {
    const app = new PokedexApp();
    app.startApp(); // Em vez de apenas app.loadPage(1)
});
