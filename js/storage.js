// storage.js
// Handles reading and writing to LocalStorage

const DB_KEYS = {
    RECIPES: 'beverage_recipes',
    INGREDIENTS: 'beverage_ingredients',
    STARTUP_COSTS: 'beverage_startup_costs',
    TRANSACTIONS: 'beverage_transactions',
    DAILY_REPORTS: 'beverage_daily_reports',
    TABLES: 'beverage_tables',
    ACTIVE_ORDERS: 'beverage_active_orders'
};

const Storage = {
    // --- Ingredients ---
    getIngredients() {
        const data = localStorage.getItem(DB_KEYS.INGREDIENTS);
        return data ? JSON.parse(data) : [];
    },
    
    saveIngredient(ingredient) {
        const ingredients = this.getIngredients();
        
        // Ensure stockQuantity is initialized if not provided
        if (ingredient.stockQuantity === undefined) {
            ingredient.stockQuantity = 0;
        }

        const index = ingredients.findIndex(i => i.id === ingredient.id);
        if (index > -1) {
            ingredients[index] = ingredient;
        } else {
            ingredient.id = Date.now().toString();
            ingredients.push(ingredient);
        }
        localStorage.setItem(DB_KEYS.INGREDIENTS, JSON.stringify(ingredients));
        return ingredient;
    },

    addIngredientStock(id, amount) {
        const ingredients = this.getIngredients();
        const index = ingredients.findIndex(i => String(i.id) === String(id));
        if (index > -1) {
            ingredients[index].stockQuantity = (parseFloat(ingredients[index].stockQuantity) || 0) + parseFloat(amount);
            localStorage.setItem(DB_KEYS.INGREDIENTS, JSON.stringify(ingredients));
            return ingredients[index];
        }
        return null;
    },

    deductIngredientStock(name, amount) {
        const ingredients = this.getIngredients();
        const index = ingredients.findIndex(i => i.name === name);
        if (index > -1) {
            ingredients[index].stockQuantity = (parseFloat(ingredients[index].stockQuantity) || 0) - parseFloat(amount);
            localStorage.setItem(DB_KEYS.INGREDIENTS, JSON.stringify(ingredients));
            return ingredients[index];
        }
        return null;
    },

    refundIngredientStock(name, amount) {
        const ingredients = this.getIngredients();
        const index = ingredients.findIndex(i => i.name === name);
        if (index > -1) {
            ingredients[index].stockQuantity = (parseFloat(ingredients[index].stockQuantity) || 0) + parseFloat(amount);
            localStorage.setItem(DB_KEYS.INGREDIENTS, JSON.stringify(ingredients));
            return ingredients[index];
        }
        return null;
    },

    deleteIngredient(id) {
        let ingredients = this.getIngredients();
        ingredients = ingredients.filter(i => String(i.id) !== String(id));
        localStorage.setItem(DB_KEYS.INGREDIENTS, JSON.stringify(ingredients));
    },

    // --- Recipes ---
    getRecipes() {
        const data = localStorage.getItem(DB_KEYS.RECIPES);
        return data ? JSON.parse(data) : [];
    },

    saveRecipe(recipe) {
        const recipes = this.getRecipes();
        const index = recipes.findIndex(r => r.id === recipe.id);
        if (index > -1) {
            recipes[index] = recipe;
        } else {
            recipe.id = Date.now().toString();
            recipes.push(recipe);
        }
        localStorage.setItem(DB_KEYS.RECIPES, JSON.stringify(recipes));
        return recipe;
    },

    deleteRecipe(id) {
        let recipes = this.getRecipes();
        recipes = recipes.filter(r => String(r.id) !== String(id));
        localStorage.setItem(DB_KEYS.RECIPES, JSON.stringify(recipes));
    },

    // --- Startup Costs ---
    getStartupCosts() {
        const data = localStorage.getItem(DB_KEYS.STARTUP_COSTS);
        return data ? JSON.parse(data) : [];
    },

    saveStartupCost(item) {
        const costs = this.getStartupCosts();
        item.id = Date.now().toString();
        costs.push(item);
        localStorage.setItem(DB_KEYS.STARTUP_COSTS, JSON.stringify(costs));
        return item;
    },

    deleteStartupCost(id) {
        let costs = this.getStartupCosts();
        costs = costs.filter(c => String(c.id) !== String(id));
        localStorage.setItem(DB_KEYS.STARTUP_COSTS, JSON.stringify(costs));
    },

    // --- POS Transactions ---
    getTransactions() {
        const data = localStorage.getItem(DB_KEYS.TRANSACTIONS);
        return data ? JSON.parse(data) : [];
    },

    saveTransaction(transaction) {
        const transactions = this.getTransactions();
        transactions.push(transaction);
        localStorage.setItem(DB_KEYS.TRANSACTIONS, JSON.stringify(transactions));
        return transaction;
    },

    clearTransactions() {
        localStorage.setItem(DB_KEYS.TRANSACTIONS, JSON.stringify([]));
    },

    voidTransaction(txId, reason) {
        let transactions = this.getTransactions();
        const index = transactions.findIndex(t => String(t.id) === String(txId));
        if (index > -1) {
            transactions[index].isVoided = true;
            transactions[index].voidReason = reason || 'ยกเลิก';
            localStorage.setItem(DB_KEYS.TRANSACTIONS, JSON.stringify(transactions));
        }
    },

    // --- Daily Reports (EOD) ---
    getDailyReports() {
        const data = localStorage.getItem(DB_KEYS.DAILY_REPORTS);
        return data ? JSON.parse(data) : [];
    },

    saveDailyReport(report) {
        const reports = this.getDailyReports();
        reports.push(report);
        localStorage.setItem(DB_KEYS.DAILY_REPORTS, JSON.stringify(reports));
        return report;
    },

    // --- Table Management & Active Orders ---
    getTables() {
        const data = localStorage.getItem(DB_KEYS.TABLES);
        // Default table is Takeaway if empty
        return data ? JSON.parse(data) : [{ id: 'takeaway', name: 'Takeaway (สั่งกลับบ้าน)' }];
    },

    saveTables(tables) {
        localStorage.setItem(DB_KEYS.TABLES, JSON.stringify(tables));
    },

    getActiveOrders() {
        const data = localStorage.getItem(DB_KEYS.ACTIVE_ORDERS);
        return data ? JSON.parse(data) : { 'takeaway': [] };
    },

    saveActiveOrders(orders) {
        localStorage.setItem(DB_KEYS.ACTIVE_ORDERS, JSON.stringify(orders));
    },

    // --- Utility: Image Compression ---
    compressImage(file, maxWidth = 400, maxHeight = 400) {
        return new Promise((resolve, reject) => {
            if (!file) {
                resolve(null);
                return;
            }
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = event => {
                const img = new Image();
                img.src = event.target.result;
                img.onload = () => {
                    let width = img.width;
                    let height = img.height;

                    if (width > height) {
                        if (width > maxWidth) {
                            height *= maxWidth / width;
                            width = maxWidth;
                        }
                    } else {
                        if (height > maxHeight) {
                            width *= maxHeight / height;
                            height = maxHeight;
                        }
                    }

                    const canvas = document.createElement('canvas');
                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    // Output as JPEG to save space
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                    resolve(dataUrl);
                };
                img.onerror = error => reject(error);
            };
            reader.onerror = error => reject(error);
        });
    }
};
