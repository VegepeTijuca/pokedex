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
        this.totalPages = Math.ceil(this.totalPokemon / this.limit);
        
        this.allPokemonNames = []; 
        this.showOnlyFavorites = false; // Estado do botão de favoritos

        this.initEvents();
    }

    async startApp() {
        this.allPokemonNames = await this.api.getAllPokemonList();
        this.loadPage(1);
    }

    async loadPage(page) {
        if (page < 1) page = 1;
        if (page > this.totalPages) page = this.totalPages;

        this.currentPage = page;
        const offset = (this.currentPage - 1) * this.limit;
        
        const list = await this.api.getPokemonList(offset, this.limit);
        await this.ui.renderGrid(list);

        const pageInput = document.querySelector('.pagination-input');
        if (pageInput) pageInput.value = this.currentPage;
    }

    // MÉTODO CENTRAL DE FILTROS COMBINADOS
    async applyFilters() {
        const searchInput = document.querySelector('.search-input');
        const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";

        // Pega todos os tipos cujos checkboxes estão marcados
        const checkedBoxes = Array.from(document.querySelectorAll('.type-filter-checkbox:checked'));
        const selectedTypes = checkedBoxes.map(cb => cb.value);

        // Se nenhum filtro estiver ativo, volta para a página atual normal
        if (searchTerm === "" && selectedTypes.length === 0 && !this.showOnlyFavorites) {
            this.loadPage(this.currentPage);
            return;
        }

        let resultList = this.allPokemonNames;

        // 1. Filtrar por Favoritos
        if (this.showOnlyFavorites) {
            const favIds = favoriteManager.favorites;
            if (favIds.length === 0) {
                this.ui.gridContainer.innerHTML = "<p>Você não tem nenhum Pokémon favoritado.</p>";
                return;
            }
            resultList = resultList.filter(pokemon => {
                const id = parseInt(pokemon.url.split('/').at(-2));
                return favIds.includes(id);
            });
        }

        // 2. Filtrar por Tipos (Interseção: Pokémon que possui todos os tipos selecionados)
        if (selectedTypes.length > 0) {
            const typeResults = await Promise.all(
                selectedTypes.map(type => this.api.getPokemonByType(type))
            );

            let allowedNames = typeResults[0].map(p => p.name);
            for (let i = 1; i < typeResults.length; i++) {
                const namesInType = typeResults[i].map(p => p.name);
                allowedNames = allowedNames.filter(name => namesInType.includes(name));
            }

            resultList = resultList.filter(p => allowedNames.includes(p.name));
        }

        // 3. Filtrar por Nome ou ID
        if (searchTerm !== "") {
            resultList = resultList.filter(pokemon => {
                const matchesName = pokemon.name.toLowerCase().includes(searchTerm);
                const pokemonId = pokemon.url.split('/').at(-2);
                const matchesId = pokemonId === searchTerm;
                return matchesName || matchesId;
            });
        }

        // 4. Renderizar o resultado na tela
        if (resultList.length > 0) {
            await this.ui.renderGrid(resultList.slice(0, 30));
        } else {
            this.ui.gridContainer.innerHTML = "<p>Nenhum Pokémon encontrado com esses filtros.</p>";
        }
    }

    initEvents() {
        // Evento nos Cards (Favoritar / Abrir Modal)
        document.querySelector('.flex-container').addEventListener('click', async (e) => {
            const favoriteBtn = e.target.closest('.favorite-button');
            
            if (favoriteBtn) {
                const pokemonId = parseInt(favoriteBtn.dataset.pokemonId);
                const isNowFavorite = favoriteManager.toggleFavorite(pokemonId);
                favoriteBtn.querySelector('.favorite-icon').src = isNowFavorite ? "../assets/images/favorito.png" : "../assets/images/normal.png";

                // Se estiver vendo só os favoritos, relica o filtro ao desfavoritar
                if (this.showOnlyFavorites) {
                    this.applyFilters();
                }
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

        // Eventos de Paginação
        document.querySelector('.pagination-previous-page')?.addEventListener('click', () => this.loadPage(this.currentPage - 1));
        document.querySelector('.pagination-next-page')?.addEventListener('click', () => this.loadPage(this.currentPage + 1));
        document.querySelector('.pagination-first-page')?.addEventListener('click', () => this.loadPage(1));
        document.querySelector('.pagination-last-page')?.addEventListener('click', () => this.loadPage(this.totalPages));
        document.querySelector('.pagination-input')?.addEventListener('change', (e) => {
            const newPage = parseInt(e.target.value);
            if (!isNaN(newPage)) this.loadPage(newPage);
        });

        // Evento de Texto
        document.querySelector('.search-input')?.addEventListener('input', () => this.applyFilters());

        // Eventos dos Checkboxes de Tipo
        document.querySelectorAll('.type-filter-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.applyFilters());
        });

        // Evento do Botão de Favoritos
        const favBtn = document.getElementById('btn-favorites-filter');
        if (favBtn) {
            favBtn.addEventListener('click', () => {
                this.showOnlyFavorites = !this.showOnlyFavorites;
                favBtn.classList.toggle('active', this.showOnlyFavorites);
                favBtn.textContent = this.showOnlyFavorites ? '★ Mostrando Favoritos' : '★ Meus Favoritos';
                this.applyFilters();
            });
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const app = new PokedexApp();
    app.startApp();
});