import { favoriteManager } from './storage.js';

// pra animação de giro do fav button
const FAST_SPIN_SPEED = 1600;
const SLOW_SPIN_SPEED = 70;
const DECEL_DURATION_MS = 900;

export class PokedexUI {
    constructor(apiInstance) {
        this.api = apiInstance;
        this.gridContainer = document.querySelector(".flex-container");
        this.modalOverlay = document.querySelector(".modal-overlay");
        this.favoritesPanel = document.querySelector(".favorites-panel");
        this.favoritesPanelBackdrop = document.querySelector(".favorites-panel-backdrop");
        this.spinStates = new Map();
        this.initModalEvents();
        this.initFavoritesPanelEvents();
    }

    titleCaseSlug(slug) {
        return slug
            .split("-")
            .map(part => part.charAt(0).toUpperCase() + part.slice(1))
            .join(" ");
    }

    getDisplayName(pokemon) {
        const speciesSlug = pokemon.speciesSlug || pokemon.name;
        return this.titleCaseSlug(speciesSlug);
    }

    startSpin(icon, { fast }) {
        this.stopSpin(icon);

        const state = { rotation: 0, startTime: null, lastTime: null, frameId: null };
        this.spinStates.set(icon, state);

        const step = (timestamp) => {
            if (state.startTime === null) {
                state.startTime = timestamp;
                state.lastTime = timestamp;
            }

            const delta = timestamp - state.lastTime;
            state.lastTime = timestamp;

            let speed = SLOW_SPIN_SPEED;
            if (fast) {
                const elapsed = timestamp - state.startTime;
                if (elapsed < DECEL_DURATION_MS) {
                    const t = elapsed / DECEL_DURATION_MS;
                    const eased = 1 - Math.pow(1 - t, 3);
                    speed = FAST_SPIN_SPEED - (FAST_SPIN_SPEED - SLOW_SPIN_SPEED) * eased;
                }
            }

            state.rotation = (state.rotation + speed * (delta / 1000)) % 360;
            icon.style.transform = `rotate(${state.rotation}deg)`;

            state.frameId = requestAnimationFrame(step);
        };

        state.frameId = requestAnimationFrame(step);
    }

    stopSpin(icon) {
        const state = this.spinStates.get(icon);
        if (state) {
            cancelAnimationFrame(state.frameId);
            this.spinStates.delete(icon);
        }
        icon.style.transform = "";
    }

    stopAllSpins() {
        Array.from(this.spinStates.keys()).forEach(icon => this.stopSpin(icon));
    }

    animateFavoriteIcon(icon, isNowFavorite) {
        if (isNowFavorite) {
            this.startSpin(icon, { fast: true });
        } else {
            this.stopSpin(icon);
        }
    }

    initModalEvents() {
        if (!this.modalOverlay) return;

        this.modalOverlay.querySelector(".modal-close")?.addEventListener("click", () => this.closeModal());

        this.modalOverlay.addEventListener("click", (e) => {
            if (e.target === this.modalOverlay) this.closeModal();
        });
    }

    async openModal(pokemon) {
        if (!this.modalOverlay) return;

        const accentColor = `var(--type-${pokemon.types[0]?.type.name || "normal"})`;
        this.modalOverlay.querySelector(".modal").style.setProperty("--modal-accent", accentColor);

        this.modalOverlay.querySelector(".modal-name").textContent = this.getDisplayName(pokemon);
        this.modalOverlay.querySelector(".modal-id").textContent = `#${String(pokemon.id).padStart(4, "0")}`;

        const sprite = this.modalOverlay.querySelector(".modal-sprite");
        sprite.src = pokemon.sprite;
        sprite.alt = pokemon.name;

        const typeData = await Promise.all(pokemon.types.map(t => this.api.getTypeDetail(t.type.name)));
        this.modalOverlay.querySelector(".modal-types").innerHTML = typeData
            .map(t => `<img class="type-icon" src="${t.sprite}" alt="Tipo ${t.name}">`)
            .join("");

        this.modalOverlay.querySelector(".modal-height").textContent = `Altura: ${(pokemon.height / 10).toFixed(1)} m`;
        this.modalOverlay.querySelector(".modal-weight").textContent = `Peso: ${(pokemon.weight / 10).toFixed(1)} kg`;

        const cryButton = this.modalOverlay.querySelector(".modal-cry-button");
        const cryAudio = this.modalOverlay.querySelector(".modal-cry-audio");
        if (pokemon.cry) {
            cryAudio.src = pokemon.cry;
            cryButton.disabled = false;
            cryButton.onclick = () => {
                cryAudio.currentTime = 0;
                cryAudio.play();
            };
        } else {
            cryButton.disabled = true;
            cryButton.onclick = null;
        }

        this.modalOverlay.querySelector(".modal-abilities-list").innerHTML = pokemon.abilities
            .map(a => `<li>${a.replace("-", " ")}</li>`)
            .join("");

        this.renderStats(pokemon.stats);

        this.modalOverlay.classList.remove("hidden");
    }

    closeModal() {
        this.modalOverlay?.classList.add("hidden");
    }

    renderStats(stats) {
        const statLabels = {
            hp: "HP",
            attack: "ATK",
            defense: "DEF",
            "special-attack": "SP. ATK",
            "special-defense": "SP. DEF",
            speed: "SPD"
        };

        const container = this.modalOverlay.querySelector(".modal-stats");
        container.innerHTML = stats.map((s, i) => {
            const label = statLabels[s.stat.name] || s.stat.name.toUpperCase();
            const value = s.base_stat;
            const percent = Math.min(100, (value / 180) * 100);
            return `
                <div class="stat-container">
                    <div class="stat-info">
                        <span class="stat-name">${label}</span>
                        <span class="stat-value">${value}</span>
                    </div>
                    <div class="stat-bar-background">
                        <div class="stat-bar-fill" data-target="${percent}" style="width: 0%; transition-delay: ${i * 0.08}s"></div>
                    </div>
                </div>
            `;
        }).join("");

        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                container.querySelectorAll(".stat-bar-fill").forEach(bar => {
                    bar.style.width = `${bar.dataset.target}%`;
                });
            });
        });
    }

    async createCardHTML(pokemon, index = 0) {
        const typeData = await Promise.all(pokemon.types.map(t => this.api.getTypeDetail(t.type.name)));
        const typesHTML = typeData.map(t => `<img class="type-icon" src="${t.sprite}" alt="Tipo ${t.name}">`).join("");

        const displayName = this.getDisplayName(pokemon);
        const typeNames = pokemon.types.map(t => t.type.name).join(",");

        const isFav = favoriteManager.isFavorite(pokemon.id);
        const favoriteIcon = isFav ? "./assets/images/favorited.png" : "./assets/images/normal.png";

        const accentColor = `var(--type-${pokemon.types[0]?.type.name || "normal"})`;

        return `
            <div class="card" style="animation-delay: ${Math.min(index, 20) * 0.04}s; --card-accent: ${accentColor}">
                <div class="card-header">
                    <p class="pokemon-name" title="${displayName}">${displayName}</p>
                    <p class="id">#${String(pokemon.id).padStart(4, "0")}</p>
                </div>
                <div class="favorite-button-container">
                    <button class="favorite-button"
                        data-pokemon-id="${pokemon.id}"
                        data-pokemon-name="${displayName}"
                        data-pokemon-image="${pokemon.sprite}"
                        data-pokemon-types="${typeNames}">
                        <img src="${favoriteIcon}" alt="Favoritar" class="favorite-icon">
                    </button>
                </div>
                <img src="${pokemon.sprite}" alt="${displayName}" class="pokemon-sprite">
                <div class="types-container">
                    ${typesHTML}
                </div>
            </div>
        `;
    }

    async renderGrid(pokemonList, isStale = () => false) {
        this.showState("loading");
        let allCards = "";
        let index = 0;

        for (const item of pokemonList) {
            const pokemon = item.url ? await this.api.getPokemonDetail(item.name) : item;
            if (isStale()) return;

            if (pokemon && pokemon.id <= 1025) {
                allCards += await this.createCardHTML(pokemon, index);
                if (isStale()) return;
                index++;
            }
        }

        if (isStale()) return;

        this.stopAllSpins();
        this.gridContainer.innerHTML = allCards;

        this.gridContainer.querySelectorAll(".favorite-button").forEach(btn => {
            const id = parseInt(btn.dataset.pokemonId);
            if (favoriteManager.isFavorite(id)) {
                this.startSpin(btn.querySelector(".favorite-icon"), { fast: false });
            }
        });
    }

    showState(type) {
        this.stopAllSpins();

        const states = {
            loading: `
                <div class="state-container">
                    <div class="spinner"></div>
                    <p>Carregando Pokémon...</p>
                </div>
            `,
            error: `
                <div class="state-container">
                    <p>⚠️ Não foi possível conectar à PokéAPI.</p>
                    <p class="state-subtext">Verifique sua conexão e tente novamente.</p>
                </div>
            `,
            emptySearch: `
                <div class="state-container">
                    <img src="../assets/images/nonefound.png" alt="Nenhumresultado" class="no-results-image">
                    <p>Nenhum Pokémon encontrado com esses filtros.</p>

                </div>
            `
        };

        this.gridContainer.innerHTML = states[type] || states.error;
    }

    async loadTypeFilterIcons() {
        const labels = Array.from(document.querySelectorAll(".type-filter label"));

        await Promise.all(labels.map(async (label) => {
            const checkbox = label.querySelector(".type-filter-checkbox");
            if (!checkbox) return;

            const typeName = checkbox.value;
            label.style.setProperty("--type-color", `var(--type-${typeName})`);

            const typeData = await this.api.getTypeDetail(typeName);
            if (typeData?.filterIcon && !label.querySelector(".type-filter-icon")) {
                const img = document.createElement("img");
                img.src = typeData.filterIcon;
                img.alt = "";
                img.className = "type-filter-icon";
                label.insertBefore(img, checkbox.nextSibling);
            }
        }));
    }

    initFavoritesPanelEvents() {
        if (!this.favoritesPanel) return;

        this.favoritesPanel.querySelector(".favorites-panel-close")
            ?.addEventListener("click", () => this.closeFavoritesPanel());

        this.favoritesPanelBackdrop
            ?.addEventListener("click", () => this.closeFavoritesPanel());

        this.favoritesPanel.querySelector(".favorites-panel-list")
            ?.addEventListener("click", async (e) => {
                const removeBtn = e.target.closest(".favorites-panel-remove");
                if (removeBtn) {
                    const id = parseInt(removeBtn.dataset.pokemonId);
                    favoriteManager.toggleFavorite(id);

                    const cardIcon = document.querySelector(`.favorite-button[data-pokemon-id="${id}"] .favorite-icon`);
                    if (cardIcon) {
                        cardIcon.src = "./assets/images/normal.png";
                        this.stopSpin(cardIcon);
                    }

                    const item = removeBtn.closest(".favorites-panel-item");
                    item.classList.add("removing");
                    item.addEventListener("animationend", () => this.renderFavoritesPanel(), { once: true });
                    return;
                }

                const item = e.target.closest(".favorites-panel-item");
                if (item) {
                    const id = parseInt(item.dataset.pokemonId);
                    const pokemon = await this.api.getPokemonDetail(id);
                    if (pokemon) this.openModal(pokemon);
                }
            });
    }

    toggleFavoritesPanel() {
        if (!this.favoritesPanel) return false;
        const isOpen = this.favoritesPanel.classList.contains("open");
        if (isOpen) {
            this.closeFavoritesPanel();
            return false;
        }
        this.openFavoritesPanel();
        return true;
    }

    openFavoritesPanel() {
        this.favoritesPanel?.classList.add("open");
        this.favoritesPanelBackdrop?.classList.add("open");
        this.renderFavoritesPanel();
    }

    closeFavoritesPanel() {
        this.favoritesPanel?.classList.remove("open");
        this.favoritesPanelBackdrop?.classList.remove("open");
    }

    refreshFavoritesPanelIfOpen() {
        if (this.favoritesPanel?.classList.contains("open")) {
            this.renderFavoritesPanel();
        }
    }

    renderFavoritesPanel() {
        const listEl = this.favoritesPanel.querySelector(".favorites-panel-list");
        const favorites = favoriteManager.getFavorites();

        if (favorites.length === 0) {
            listEl.innerHTML = `
                <li class="favorites-panel-empty">
                    <img src="./assets/images/nofavorites.png" alt="Nenhum favorito" class="no-favorites-image">
                    <p>Você ainda não tem nenhum Pokémon favoritado.</p>
                </li>
            `;
            return;
        }

        listEl.innerHTML = favorites
            .map(p => `
                <li class="favorites-panel-item" data-pokemon-id="${p.id}">
                    <img src="${p.image}" alt="${p.name}" class="favorites-panel-sprite">
                    <span class="favorites-panel-name">${p.name}</span>
                    <button class="favorites-panel-remove" data-pokemon-id="${p.id}" aria-label="Remover dos favoritos">✕</button>
                </li>
            `).join("");
    }
}
