export {createCard, renderPokemonGrid};
import {fetchPokemonList, fetchPokemonDetail, fetchTypeDetail } from './api.js';
import {isFavorite} from './storage.js';


const totalPokemon = 1025;
const totalPages = Math.ceil(totalPokemon / 20);

// estado da aplicação
let currentPage = 1;
const limit = 20;

async function createCard(pokemon) {
    const typeData = await Promise.all(pokemon.types.map(t => fetchTypeDetail(t.type.name)));

    const typesHTML = typeData.map(t => `<img class="type-icon" src="${t.sprite}" alt="Tipo ${t.name}">`).join("");

    // pro botao de favorito
    const favStatus = isFavorite(pokemon.id);
    const favoriteIcon = favStatus ? "../assets/images/favorito.png" : "../assets/images/normal.png";

    const card = `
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
    `
    return card
}

async function renderPokemonGrid(list) {
    const gridContainer = document.querySelector(".flex-container")

    let allCards = "";

    for (const item of list) {

        const pokemon = item.url ? await fetchPokemonDetail(item.name) : item;

        if (!pokemon || pokemon.id > 1025) {
            continue;
        }
        allCards += await createCard(pokemon);
    }

    gridContainer.innerHTML = allCards;
}

async function goToPage(n) {
    if (n < 1) n = 1;
    if (n > totalPages) n = totalPages;


    currentPage = n;
    const offset = (currentPage - 1) * limit;

    const pokemonList = await fetchPokemonList(offset, limit);
    await renderPokemonGrid(pokemonList);

    const pageInput = document.querySelector('.pagination-input');
    pageInput.value = currentPage;

    
}

document.addEventListener("DOMContentLoaded", () => {
    goToPage(1);
    const previousPageButton = document.querySelector('.pagination-previous-page');
    const nextPageButton = document.querySelector('.pagination-next-page');
    const pageInput = document.querySelector('.pagination-input');
    const firstPageButton = document.querySelector('.pagination-first-page');
    const lastPageButton = document.querySelector('.pagination-last-page');

    // navegação por página

    previousPageButton.addEventListener('click', () => {
            currentPage -= 1;
            goToPage(currentPage);
        })

    nextPageButton.addEventListener('click', () => {
        currentPage += 1;
        goToPage(currentPage);
    })

    firstPageButton.addEventListener('click', () => {
        currentPage = 1;
        goToPage(currentPage);
    })

    lastPageButton.addEventListener('click', () => {
        currentPage = totalPages;
        goToPage(currentPage);
    })

    pageInput.addEventListener('change', () => {
        let pageNumber = parseInt(pageInput.value);
        
        currentPage = pageNumber;
        goToPage(currentPage);
    })
        
    searchPokemon();
});

function searchPokemon() {
    const searchInput = document.querySelector('.search-input');

    searchInput.addEventListener('change', async () => {
        const searchTerm = searchInput.value.trim().toLowerCase();

        if (searchTerm == "") {
            goToPage(1);
            return
        }

        const pokemon = await fetchPokemonDetail(searchTerm);

        if (pokemon && pokemon.id <= 1025) {
            await renderPokemonGrid([pokemon]);
        } else {
            const gridContainer = document.querySelector(".flex-container");
            gridContainer.innerHTML = "<p>Pokémon não encontrado.</p>";
        }
    })
}


