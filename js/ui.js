// ui.js
import { favoriteManager } from './storage.js';

export class PokedexUI {
    constructor(apiInstance) {
        this.api = apiInstance; // Recebe o objeto da API
        this.gridContainer = document.querySelector(".flex-container");
    }

    async createCardHTML(pokemon) {
        // Busca os tipos usando o objeto da API
        const typeData = await Promise.all(pokemon.types.map(t => this.api.getTypeDetail(t.type.name)));
        const typesHTML = typeData.map(t => `<img class="type-icon" src="${t.sprite}" alt="Tipo ${t.name}">`).join("");

        const isFav = favoriteManager.isFavorite(pokemon.id);
        const favoriteIcon = isFav ? "./assets/images/favorited.png" : "./assets/images/normal.png";

        return `
            <div class="card">
                <div class="card-header">
                    <p class="pokemon-name">${pokemon.name}</p>
                    <p class="id">#${pokemon.id}</p>
                </div>
                <div class="favorite-button-container">
                    <button class="favorite-button" data-pokemon-id="${pokemon.id}">
                        <img src="${favoriteIcon}" alt="Favoritar" class="favorite-icon">
                    </button>
                </div>
                <img src="${pokemon.sprite}" alt="${pokemon.name}" class="pokemon-sprite">
                <div class="types-container">
                    ${typesHTML}
                </div>
            </div>
        `;
    }

    async renderGrid(pokemonList) {
        this.gridContainer.innerHTML = "<p>Carregando...</p>";
        let allCards = "";

        for (const item of pokemonList) {
            // Se vier da lista (tem URL) busca o detalhe, senão já é o objeto pokemon
            const pokemon = item.url ? await this.api.getPokemonDetail(item.name) : item;
            
            if (pokemon && pokemon.id <= 1025) {
                allCards += await this.createCardHTML(pokemon);
            }
        }

        this.gridContainer.innerHTML = allCards;
    }
}