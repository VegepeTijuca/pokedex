// api.js

export class PokeAPI {
    constructor() {
        this.baseURL = "https://pokeapi.co/api/v2/";

        this.speciesNameCache = new Map();
        this.typeDetailCache = new Map();
    }

    async getPokemonDetail(nameOrId) {
        try {
            // pega pokemon pelo endpoint
            const response = await fetch(`${this.baseURL}pokemon/${nameOrId}`);
            if (!response.ok) throw new Error("Pokémon não encontrado");
            const data = await response.json();

            const roundIcon =
                data.sprites?.versions?.["generation-viii"]?.icons?.front_default ||
                data.sprites?.versions?.["generation-vii"]?.icons?.front_default ||
                data.sprites?.front_default ||
                data.sprites.other["official-artwork"].front_default;

            return {
                name: data.name,
                id: data.id,
                sprite: data.sprites.other["official-artwork"].front_default,
                icon: roundIcon,
                types: data.types,
                height: data.height,
                weight: data.weight,
                stats: data.stats,
                abilities: data.abilities.map(a => a.ability.name),
                cry: data.cries?.latest || data.cries?.legacy || null,
                speciesSlug: data.species?.name || data.name,
                speciesUrl: data.species?.url || null
            };
        } catch (error) {
            console.error("Erro ao buscar detalhes:", error);
            return null;
        }
    }

    // pega 20 pokémon por pagina, atualizando o offset a cada paginação
    async getPokemonList(offset = 0, limit = 20) {
        try {
            const response = await fetch(`${this.baseURL}pokemon?offset=${offset}&limit=${limit}`);
            if (!response.ok) throw new Error("Falha ao buscar a lista");
            const data = await response.json();
            return data.results;
        } catch (error) {
            console.error("Erro ao buscar a lista:", error);
            return null; //
        }
    }

    // pra casos tipo o do dudunsparce que tava aparecendo Dudunsparce-two-section
    async getSpeciesName(speciesUrlOrId) {
        if (this.speciesNameCache.has(speciesUrlOrId)) {
            return this.speciesNameCache.get(speciesUrlOrId);
        }

        try {
            const url = typeof speciesUrlOrId === "string" && speciesUrlOrId.startsWith("http")
                ? speciesUrlOrId
                : `${this.baseURL}pokemon-species/${speciesUrlOrId}`;

            const response = await fetch(url);
            if (!response.ok) throw new Error("Espécie não encontrada");
            const data = await response.json();

            const name = data.name || null;

            this.speciesNameCache.set(speciesUrlOrId, name);
            return name;
        } catch (error) {
            console.error("Erro ao buscar nome oficial da espécie:", error);
            return null;
        }
    }

    async getTypeDetail(typeName) {
        if (this.typeDetailCache.has(typeName)) {
            return this.typeDetailCache.get(typeName);
        }

        try {
            const response = await fetch(`${this.baseURL}type/${typeName}`);
            const data = await response.json();
            const svSprites = data.sprites?.["generation-ix"]?.["scarlet-violet"];
            const result = {
                name: data.name,
                sprite: svSprites?.name_icon || null,
                filterIcon: svSprites?.symbol_icon || svSprites?.name_icon || null
            };
            this.typeDetailCache.set(typeName, result);
            return result;
        } catch (error) {
            console.error("Erro ao buscar o tipo:", error);
            return null;
        }
    }

    async getAllPokemonList() {
        try {
            const response = await fetch(`${this.baseURL}pokemon?limit=1025`);
            if (!response.ok) throw new Error("Falha ao buscar a lista completa");
            const data = await response.json();
            return data.results;
        } catch (error) {
            console.error("Erro ao buscar a lista completa:", error);
            return null;
        }
    }

    async getPokemonByType(typeName) {
        try {
            const response = await fetch(`${this.baseURL}type/${typeName}`);
            if (!response.ok) return [];
            const data = await response.json();
            return data.pokemon.map(p => p.pokemon);
        } catch (error) {
            console.error(`Erro ao buscar Pokémon do tipo ${typeName}:`, error);
            return [];
        }
    }
}
