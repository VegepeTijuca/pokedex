//Configurações da API
const URL = "https://pokeapi.co/api/v2/"

async function fetchPokemonDetail(nameOrId) {
    let endpoint = `${URL}/pokemon/${nameOrId}`

    try {
        const answer = await fetch(endpoint);

        if (!answer.ok) {
            throw new Error("Pokémon não encontrado")
        }

        const data = await answer.json()

        const pokemonInfo = {
            name: data.name,
            id: data.id,
            sprite: data.sprites.front_default,
            type: data.types,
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
        console.error ("Erro ao buscar:", Error)
    }
}
