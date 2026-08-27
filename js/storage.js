export {isFavorite};

// pega os favoritos do localStorage
function getFavorites() {
    return JSON.parse(localStorage.getItem('favorites')) || [];

}

// salva os favoritos no localStorage
function saveFavorites(list) {
    localStorage.setItem('favorites', JSON.stringify(list));
}

// adiciona ou remove um Pokémon dos favoritos
function toggleFavorite(pokemon) {
    const favorites = getFavorites();
    const isCurrentlyFavorite = isFavorite(pokemon.id);

    if (isCurrentlyFavorite) {
        const updatedFavorites = favorites.filter(p => p.id !== pokemon.id);
        saveFavorites(updatedFavorites);
    } else {
        saveFavorites([...favorites, pokemon]);
    }
}

// verifica se um Pokémon é favorito
function isFavorite(id) {
    if (getFavorites().some(p => p.id === id)) {
        return true;
    }
}

