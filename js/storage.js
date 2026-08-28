const STORAGE_KEY = "pokemonFavorites";

function getFavorites() {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
}

function saveFavorites(favorites) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(favorites));
}

function isFavorite(id) {
    return getFavorites().some(p => p.id === id);
}

function toggleFavorite(pokemon) {
    const id = typeof pokemon === "object" && pokemon !== null ? pokemon.id : pokemon;
    const favorites = getFavorites();
    const index = favorites.findIndex(p => p.id === id);
    let isNowFavorite;

    if (index >= 0) {
        favorites.splice(index, 1);
        isNowFavorite = false;
    } else {
        favorites.push(pokemon);
        isNowFavorite = true;
    }

    saveFavorites(favorites);
    return isNowFavorite;
}

export const favoriteManager = { getFavorites, saveFavorites, isFavorite, toggleFavorite };
