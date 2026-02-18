const RecipeApp = (function () {

    console.log("🚀 RecipeApp Initializing - Part 4");

    // =========================
    // Recipe Data
    // =========================

    const recipes = [
        {
            id: 1,
            title: "Classic Spaghetti Carbonara",
            time: 25,
            difficulty: "easy",
            description: "A creamy Italian pasta dish.",
            category: "pasta",
            ingredients: ["Spaghetti", "Eggs", "Parmesan", "Pancetta", "Black pepper"],
            steps: ["Boil pasta", "Prepare sauce", "Mix and serve"]
        },
        {
            id: 2,
            title: "Chicken Tikka Masala",
            time: 45,
            difficulty: "medium",
            description: "Spiced creamy chicken curry.",
            category: "curry",
            ingredients: ["Chicken", "Tomatoes", "Cream", "Spices", "Onion"],
            steps: ["Marinate chicken", "Cook chicken", "Prepare sauce"]
        }
    ];

    // =========================
    // State
    // =========================

    let currentFilter = "all";
    let currentSort = "none";
    let searchQuery = "";
    let debounceTimer;
    let favorites = JSON.parse(localStorage.getItem("recipeFavorites")) || [];

    // =========================
    // DOM References
    // =========================

    const recipeContainer = document.querySelector("#recipe-container");
    const filterButtons = document.querySelectorAll(".filter-btn");
    const sortButtons = document.querySelectorAll(".sort-btn");
    const searchInput = document.querySelector("#search-input");
    const clearSearchBtn = document.querySelector("#clear-search");
    const recipeCounter = document.querySelector("#recipe-counter");

    // =========================
    // Search Function
    // =========================

    const applySearch = (data, query) => {
        if (!query) return data;

        const lowerQuery = query.toLowerCase().trim();

        return data.filter(recipe => {

            const titleMatch = recipe.title.toLowerCase().includes(lowerQuery);

            const ingredientMatch = recipe.ingredients.some(ingredient =>
                ingredient.toLowerCase().includes(lowerQuery)
            );

            const descriptionMatch = recipe.description.toLowerCase().includes(lowerQuery);

            return titleMatch || ingredientMatch || descriptionMatch;
        });
    };

    // =========================
    // Filter Function
    // =========================

    const applyFilter = (data, filter) => {
        switch (filter) {
            case "easy":
                return data.filter(r => r.difficulty === "easy");
            case "medium":
                return data.filter(r => r.difficulty === "medium");
            case "quick":
                return data.filter(r => r.time < 30);
            case "favorites":
                return data.filter(r => favorites.includes(r.id));
            default:
                return data;
        }
    };

    // =========================
    // Sort Function
    // =========================

    const applySort = (data, sort) => {
        const copy = [...data];

        switch (sort) {
            case "name":
                return copy.sort((a, b) => a.title.localeCompare(b.title));
            case "time":
                return copy.sort((a, b) => a.time - b.time);
            default:
                return copy;
        }
    };

    // =========================
    // Recipe Counter
    // =========================

    const updateCounter = (visibleCount, totalCount) => {
        recipeCounter.textContent =
            `Showing ${visibleCount} of ${totalCount} recipes`;
    };

    // =========================
    // Favorites Logic
    // =========================

    const toggleFavorite = (recipeId) => {
        if (favorites.includes(recipeId)) {
            favorites = favorites.filter(id => id !== recipeId);
        } else {
            favorites.push(recipeId);
        }

        localStorage.setItem("recipeFavorites", JSON.stringify(favorites));
        updateDisplay();
    };

    const isFavorite = (recipeId) => favorites.includes(recipeId);

    // =========================
    // Create Card
    // =========================

    const createRecipeCard = (recipe) => {
        const favoriteClass = isFavorite(recipe.id) ? "favorite" : "";

        return `
            <div class="recipe-card">
                <h3>${recipe.title}</h3>

                <button class="favorite-btn ${favoriteClass}"
                    data-recipe-id="${recipe.id}">
                    ♥
                </button>

                <p>${recipe.description}</p>

                <div class="recipe-meta">
                    ⏱ ${recipe.time} min | ${recipe.difficulty}
                </div>
            </div>
        `;
    };

    const renderRecipes = (data) => {
        recipeContainer.innerHTML =
            data.map(createRecipeCard).join("");
    };

    // =========================
    // Update Display (Main Flow)
    // =========================

    const updateDisplay = () => {

        let result = applySearch(recipes, searchQuery);
        result = applyFilter(result, currentFilter);
        result = applySort(result, currentSort);

        updateCounter(result.length, recipes.length);
        renderRecipes(result);
        updateActiveButtons();
    };

    const updateActiveButtons = () => {
        filterButtons.forEach(btn =>
            btn.classList.toggle("active",
                btn.dataset.filter === currentFilter)
        );

        sortButtons.forEach(btn =>
            btn.classList.toggle("active",
                btn.dataset.sort === currentSort)
        );
    };

    // =========================
    // Event Handlers
    // =========================

    const handleSearch = () => {
        clearTimeout(debounceTimer);

        debounceTimer = setTimeout(() => {
            searchQuery = searchInput.value;
            updateDisplay();
        }, 300);

        clearSearchBtn.style.display =
            searchInput.value ? "inline-block" : "none";
    };

    const clearSearch = () => {
        searchInput.value = "";
        searchQuery = "";
        clearSearchBtn.style.display = "none";
        updateDisplay();
    };

    const handleFavoriteClick = (e) => {
        const btn = e.target.closest(".favorite-btn");
        if (!btn) return;

        const recipeId = Number(btn.dataset.recipeId);
        toggleFavorite(recipeId);
    };

    const setupEventListeners = () => {

        filterButtons.forEach(btn => {
            btn.addEventListener("click", (e) => {
                currentFilter = e.target.dataset.filter;
                updateDisplay();
            });
        });

        sortButtons.forEach(btn => {
            btn.addEventListener("click", (e) => {
                currentSort = e.target.dataset.sort;
                updateDisplay();
            });
        });

        searchInput.addEventListener("input", handleSearch);
        clearSearchBtn.addEventListener("click", clearSearch);

        recipeContainer.addEventListener("click", handleFavoriteClick);

        console.log("✅ Event listeners attached");
    };

    // =========================
    // Init
    // =========================

    const init = () => {
        console.log("🔥 Loading favorites from localStorage...");
        updateDisplay();
        setupEventListeners();
        console.log("✅ RecipeApp Ready!");
    };

    return { init };

})();

document.addEventListener("DOMContentLoaded", RecipeApp.init);
