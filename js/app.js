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

        this.mode = 'browse';
        this.filteredList = [];

        // atributos pra pesquisa não trocar os cards a cada letra
        this.searchDebounceTimer = null;
        this.renderToken = 0;

        this.initEvents();
    }

    get isFiltering() {
        return this.mode === 'filtered';
    }

    // calcula o total de páginas dependendo das correspondências
    getTotalPages() {
        return this.isFiltering
            ? Math.max(1, Math.ceil(this.filteredList.length / this.limit))
            : this.totalPages;
    }

    async startApp() {
        this.ui.showState('loading');
        this.allPokemonNames = await this.api.getAllPokemonList();

        if (this.allPokemonNames === null) {
            this.allPokemonNames = [];
            this.ui.showState('error');
            return;
        }

        this.loadPage(1);
        this.ui.loadTypeFilterIcons();
    }

    async loadPage(page) {
        const myToken = ++this.renderToken;
        const totalPages = this.getTotalPages();

        // impede que a paginação desça abaixo de 1 e suba acima do total
        if (page < 1) page = 1;
        if (page > totalPages) page = totalPages;

        this.ui.showState('loading');

        let pageItems;

        if (this.isFiltering) {
            const start = (page - 1) * this.limit;
            pageItems = this.filteredList.slice(start, start + this.limit);
        } else {
            const offset = (page - 1) * this.limit;
            pageItems = await this.api.getPokemonList(offset, this.limit);

            // interrompe a requisição antiga da pesquisa
            if (myToken !== this.renderToken) return;

            if (pageItems === null) {
                this.ui.showState('error');
                return;
            }
        }

        if (pageItems.length === 0) {
            if (myToken !== this.renderToken) return;
            this.ui.showState('emptySearch');
        } else {
            await this.ui.renderGrid(pageItems, () => myToken !== this.renderToken);
            if (myToken !== this.renderToken) return;
        }

        this.currentPage = page;

        const pageInput = document.querySelector('.pagination-input');
        if (pageInput) pageInput.value = this.currentPage;

        const pageTotal = document.querySelector('.pagination-total');
        if (pageTotal) pageTotal.textContent = `de ${totalPages}`;
    }

    async applyFilters() {
        const searchInput = document.querySelector('.search-input');

        // se tiver valores na pesquisa, deixa minúsculo e tira espaços
        const searchTerm = searchInput ? searchInput.value.trim().toLowerCase() : "";

        // pega os valores dos filtros marcados
        const checkedBoxes = Array.from(document.querySelectorAll('.type-filter-checkbox:checked'));
        const selectedTypes = checkedBoxes.map(cb => cb.value);

        // volta à página 1 ao remover pesquisa e filtros
        if (searchTerm === "" && selectedTypes.length === 0) {
            this.mode = 'browse';
            this.filteredList = [];
            this.loadPage(1);
            return;
        }

        const myToken = ++this.renderToken;
        this.ui.showState('loading');

        let resultList = this.allPokemonNames;

        if (selectedTypes.length > 0) {
            const typeResults = await Promise.all(
                selectedTypes.map(type => this.api.getPokemonByType(type))
            );

            if (myToken !== this.renderToken) return;

            let allowedNames = typeResults[0].map(p => p.name);
            for (let i = 1; i < typeResults.length; i++) {
                const namesInType = typeResults[i].map(p => p.name);
                allowedNames = allowedNames.filter(name => namesInType.includes(name));
            }

            resultList = resultList.filter(p => allowedNames.includes(p.name));
        }

        if (searchTerm !== "") {
            resultList = resultList.filter(pokemon => {
                const matchesName = pokemon.name.toLowerCase().includes(searchTerm);
                const pokemonId = pokemon.url.split('/').at(-2);
                const matchesId = pokemonId === searchTerm;
                return matchesName || matchesId;
            });
        }

        if (myToken !== this.renderToken) return;

        this.mode = 'filtered';
        this.filteredList = resultList;
        this.loadPage(1);
    }

    initEvents() {
        document.querySelector('.flex-container').addEventListener('click', async (e) => {
            const favoriteBtn = e.target.closest('.favorite-button');

            if (favoriteBtn) {
                const pokemonData = {
                    id: parseInt(favoriteBtn.dataset.pokemonId),
                    name: favoriteBtn.dataset.pokemonName,
                    image: favoriteBtn.dataset.pokemonImage,
                    types: favoriteBtn.dataset.pokemonTypes ? favoriteBtn.dataset.pokemonTypes.split(',') : []
                };

                const isNowFavorite = favoriteManager.toggleFavorite(pokemonData);
                const icon = favoriteBtn.querySelector('.favorite-icon');
                icon.src = isNowFavorite ? "./assets/images/favorited.png" : "./assets/images/normal.png";
                this.ui.animateFavoriteIcon(icon, isNowFavorite);

                this.ui.refreshFavoritesPanelIfOpen();
                return;
            }

            const card = e.target.closest('.card');
            if (card) {
                const pokemonId = parseInt(card.querySelector('.id').textContent.replace('#', ''), 10);
                const pokemon = await this.api.getPokemonDetail(pokemonId);
                if (pokemon) {
                    this.ui.openModal(pokemon);
                }
            }
        });

        document.querySelector('.pagination-previous-page')?.addEventListener('click', () => this.loadPage(this.currentPage - 1));
        document.querySelector('.pagination-next-page')?.addEventListener('click', () => this.loadPage(this.currentPage + 1));
        document.querySelector('.pagination-first-page')?.addEventListener('click', () => this.loadPage(1));
        document.querySelector('.pagination-last-page')?.addEventListener('click', () => this.loadPage(this.getTotalPages()));
        document.querySelector('.pagination-input')?.addEventListener('change', (e) => {
            const newPage = parseInt(e.target.value);
            if (!isNaN(newPage)) this.loadPage(newPage);
        });

        document.querySelector('.search-input')?.addEventListener('input', () => {
            clearTimeout(this.searchDebounceTimer);
            this.searchDebounceTimer = setTimeout(() => this.applyFilters(), 350);
        });

        document.querySelectorAll('.type-filter-checkbox').forEach(checkbox => {
            checkbox.addEventListener('change', () => this.applyFilters());
        });

        const favBtn = document.getElementById('btn-favorites-filter');
        if (favBtn) {
            favBtn.addEventListener('click', () => {
                const isOpen = this.ui.toggleFavoritesPanel();
                favBtn.classList.toggle('active', isOpen);
            });
        }
    }
}

document.addEventListener("DOMContentLoaded", () => {
    const app = new PokedexApp();
    app.startApp();
});
