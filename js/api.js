// api.js

export class PokeAPI {
    constructor() {
        this.baseURL = "https://pokeapi.co/api/v2/";
    }

    async getPokemonDetail(nameOrId) {
        try {
            const response = await fetch(`${this.baseURL}pokemon/${nameOrId}`);
            if (!response.ok) throw new Error("Pokémon não encontrado");
            const data = await response.json();
            
            // Retorna o objeto formatado que você já havia criado
            return {
                name: data.name,
                id: data.id,
                sprite: data.sprites.other['official-artwork'].front_default,
                types: data.types,
                height: data.height,
                weight: data.weight,
                stats: data.stats
            };
        } catch (error) {
            console.error("Erro ao buscar detalhes:", error);
            return null;
        }
    }

    async getPokemonList(offset = 0, limit = 20) {
        try {
            const response = await fetch(`${this.baseURL}pokemon?offset=${offset}&limit=${limit}`);
            const data = await response.json();
            return data.results;
        } catch (error) {
            console.error("Erro ao buscar a lista:", error);
            return [];
        }
    }

    async getTypeDetail(typeName) {
        try {
            const response = await fetch(`${this.baseURL}type/${typeName}`);
            const data = await response.json();
            return {
                name: data.name,
                sprite: data.sprites['generation-ix']['scarlet-violet'].name_icon
            };
        } catch (error) {
            console.error("Erro ao buscar o tipo:", error);
            return null;
        }
    }

    async getAllPokemonList() {
        try {
            const response = await fetch(`${this.baseURL}pokemon?limit=1025`);
            const data = await response.json();
            return data.results;
        } catch (error) {
            console.error("Erro ao buscar a lista completa:", error);
            return [];
        }
    }

    // Adicione dentro da classe PokeAPI no api.js

    async getPokemonByType(typeName) {
        try {
            const response = await fetch(`${this.baseURL}type/${typeName}`);
            if (!response.ok) return [];
            const data = await response.json();
            // Retorna a lista de objetos { name, url } dos Pokémon desse tipo
            return data.pokemon.map(p => p.pokemon);
        } catch (error) {
            console.error(`Erro ao buscar Pokémon do tipo ${typeName}:`, error);
            return [];
        }
    }
}

