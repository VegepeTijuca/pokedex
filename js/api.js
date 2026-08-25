// configurações da API
const URL = "https://pokeapi.co/api/v2/"

async function fetchPokemonDetail(nameOrId) {
    let endpoint = `${URL}/pokemon/${nameOrId}`

    try {
        const response = await fetch(endpoint);

        if (!response.ok) {
            throw new Error("Pokémon não encontrado")
        }

        const data = await response.json()

        const pokemonInfo = {
            name: data.name,
            id: data.id,
            sprite: data.sprites.front_default,
            types: data.types,
            height: data.height,
            weight: data.weight,
            abilities: data.abilities,
            forms: data.forms,
            areas: data.location_area_encounters,
            moves: data.moves,
            cry: data.cries,
            species: data.species,
            stats: data.stats,

        }

        console.log("Dados do Pokémon:", pokemonInfo);
        return pokemonInfo;

    } catch (error) {
        console.error ("Erro ao buscar:", error)
    }
}

async function fetchPokemonList(offset = 0, limit = 20) {
    try {
        const response = await fetch(`${URL}/pokemon?offset=${offset}&limit=${limit}`)
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Erro ao buscar a lista:", error);
    }
}

function formatTypes(types) {
    return types.map(typeInfo => typeInfo.type.name).join(" / ")
}

function createCard(pokemon) {
    const typesText = pokemon.types.map(t => t.type.name).join(', ')

    return `
        <div class="card">
            <p class="pokemon-name">${pokemon.name}</p>
            <p class="id">ID: ${pokemon.id}</p>
            <img src="${pokemon.sprite}" alt="${pokemon.name}">
            <div class="types">
                ${typesText}
            </div>
        </div>
    `
}

async function renderPokemonGrid(list) {
    const gridContainer = document.querySelector(".grid-container")

    let allCards = "";

    for (const item of list) {
        const pokemon = item.url ? await fetchPokemonDetail(item.name) : item;
        allCards += createCard(pokemon);


    }

    gridContainer.innerHTML = allCards;
}

document.addEventListener("DOMContentLoaded", renderPokemonGrid);

// Estado da aplicação
let currentPage = 0;
const LIMIT = 20;

async function goToPage(page) {
    currentPage = page;
    const offset = currentPage * LIMIT;

    // 1. Busca a lista com o offset atual
    const pokemonList = await fetchPokemonList(offset, LIMIT);

    // 2. Passa a lista para o renderizador
    await renderPokemonGrid(pokemonList);
}

// Inicializa a aplicação na primeira página (página 0)
document.addEventListener("DOMContentLoaded", () => {
    goToPage(0);
});