import { fetchPokemonList, renderPokemonGrid, fetchPokemonDetail } from './api.js';

const totalPokemon = 1025;
const totalPages = Math.ceil(totalPokemon / 20);

// Estado da aplicação
let currentPage = 1;
const limit = 20;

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

// início na página 1
document.addEventListener("DOMContentLoaded", () => {
    goToPage(1);
});

document.addEventListener("DOMContentLoaded", () => {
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
        
});

function searchPokemon(name) {
    const searchInput = document.querySelector('.search-input');
    const searchButton = document.querySelector('.search-button');

    searchButton.addEventListener('click', async () => {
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