// configurações da API
const URL = "https://pokeapi.co/api/v2/"

export {fetchPokemonDetail, fetchPokemonList, fetchTypeDetail, createCard, renderPokemonGrid };

// busca dados do Pokémon na API pelo nome ou ID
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

        return pokemonInfo;

    } catch (error) {
        console.error ("Erro ao buscar:", error)
    }
}

// busca de 20 em 20 pokémon na API pra exibir na tela
async function fetchPokemonList(offset = 0, limit = 20) {
    try {
        const response = await fetch(`${URL}/pokemon?offset=${offset}&limit=${limit}`)
        const data = await response.json();
        return data.results;
    } catch (error) {
        console.error("Erro ao buscar a lista:", error);
    }
}

// busca dados dos tipos dos pokémon na API pelo nome do tipo
async function fetchTypeDetail(types) {
    let endpoint = `${URL}/type/${types}`

    try {
           const response = await fetch(endpoint);
           const data = await response.json();

           const typeDetail = {
                name: data.name,
                // dados de fraqueza, força e resistência do tipo
                resistantAgainst: data.damage_relations.half_damage_from.map(t => t.name),
                weakAgainst: data.damage_relations.double_damage_from.map(t => t.name),
                notVeryEffective: data.damage_relations.half_damage_to.map(t => t.name),
                superEffective: data.damage_relations.double_damage_to.map(t => t.name),
                ineffective: data.damage_relations.no_damage_from.map(t => t.name),


                // sprite do tipo (gen 9)
                sprite: data.sprites['generation-ix']['scarlet-violet'].name_icon,
           }
           
           return typeDetail;
    } catch (error) {
        console.error("Erro ao buscar o tipo:", error);
    }
}

async function createCard(pokemon) {
    const typeData = await Promise.all(pokemon.types.map(t => fetchTypeDetail(t.type.name)));

    const typesHTML = typeData.map(t => `<img class="type-icon" src="${t.sprite}" alt="Tipo ${t.name}">`).join("");

    const card = `
        <div class="card">
            <p class="pokemon-name">${pokemon.name}</p>
            <p class="id">#${pokemon.id}</p>
            <img src="${pokemon.sprite}" alt="${pokemon.name}">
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



