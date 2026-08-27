// storage.js

class FavoriteManager {
    constructor() {
        this.storageKey = 'favorites';
        // Ao instanciar a classe, já carregamos os favoritos para a memória
        this.favorites = this.loadFavorites();
    }

    // Método privado (convenção) apenas para ler do localStorage inicial
    loadFavorites() {
        const stored = localStorage.getItem(this.storageKey);
        return stored ? JSON.parse(stored) : [];
    }

    // Método para salvar no localStorage
    saveFavorites() {
        localStorage.setItem(this.storageKey, JSON.stringify(this.favorites));
    }

    // Método principal de ação
    toggleFavorite(pokemonId) {
        let isNowFavorite = false;

        if (this.favorites.includes(pokemonId)) {
            // Remove da lista em memória
            this.favorites = this.favorites.filter(id => id !== pokemonId);
        } else {
            // Adiciona na lista em memória
            this.favorites.push(pokemonId);
            isNowFavorite = true;
        }

        // Persiste a mudança no navegador
        this.saveFavorites();
        
        return isNowFavorite;
    }

    // Checa rapidamente usando a lista que já está na memória
    isFavorite(id) {
        return this.favorites.includes(id);
    }
}

// Exportamos uma instância pronta para uso
export const favoriteManager = new FavoriteManager();