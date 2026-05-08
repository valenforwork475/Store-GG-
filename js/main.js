// main.js
// Logic execution

let currentRecipeId = null;
let ingredientIdCounter = 0;
let hiddenCostIdCounter = 0;
let overheadIdCounter = 0;

document.addEventListener('DOMContentLoaded', () => {
    UI.init();
    
    // --- INITIALIZE DATA ---
    refreshDbView();
    refreshRecipeSelect();
    refreshStartupView();
    
    // Default empty state
    addIngredientRow();
    addHiddenCostRow();
    addOverheadRow();
    calculateAll();

    // --- EVENT LISTENERS ---
    
    // UI Events
    UI.elements.addIngredientBtn.addEventListener('click', () => addIngredientRow());
    UI.elements.addHiddenCostBtn.addEventListener('click', () => addHiddenCostRow());
    UI.elements.addOverheadBtn.addEventListener('click', () => addOverheadRow());
    
    UI.elements.profitModeToggle.forEach(radio => {
        radio.addEventListener('change', calculateAll);
    });
    
    UI.elements.customProfitInput.addEventListener('input', calculateAll);
    UI.elements.recipeYield.addEventListener('input', calculateAll);

    // Modal Events
    UI.elements.btnManageDb.addEventListener('click', () => UI.elements.dbModal.showModal());
    UI.elements.closeDbBtn.addEventListener('click', () => UI.elements.dbModal.close());
    
    UI.elements.btnDashboard.addEventListener('click', () => {
        refreshDashboard();
        UI.elements.dashboardModal.showModal();
    });
    UI.elements.closeDashboardBtn.addEventListener('click', () => UI.elements.dashboardModal.close());
    
    UI.elements.btnCompareBulk.addEventListener('click', () => UI.elements.compareModal.showModal());
    UI.elements.closeCompareBtn.addEventListener('click', () => UI.elements.compareModal.close());

    UI.elements.btnStartupCost.addEventListener('click', () => {
        refreshStartupView();
        UI.elements.startupModal.showModal();
    });
    UI.elements.closeStartupBtn.addEventListener('click', () => UI.elements.startupModal.close());

    const compareInputs = [
        UI.elements.cmpRetailPrice, UI.elements.cmpRetailQty,
        UI.elements.cmpWholesalePrice, UI.elements.cmpWholesaleQty,
        UI.elements.cmpSimSales
    ];
    compareInputs.forEach(input => input.addEventListener('input', calculateCompare));
    
    // Print Event
    UI.elements.btnPrint.addEventListener('click', () => window.print());

    // DB Add Ingredient Event
    UI.elements.dbBtnSave.addEventListener('click', () => {
        const name = UI.elements.dbIngName.value.trim();
        const price = parseFloat(UI.elements.dbIngPrice.value);
        const weight = parseFloat(UI.elements.dbIngWeight.value);
        const stockQuantity = parseFloat(UI.elements.dbIngStock.value) || 0;
        
        if (name && price > 0 && weight > 0) {
            Storage.saveIngredient({ name, price, weight, stockQuantity });
            UI.elements.dbIngName.value = '';
            UI.elements.dbIngPrice.value = '';
            UI.elements.dbIngWeight.value = '';
            UI.elements.dbIngStock.value = '';
            refreshDbView();
        } else {
            alert('กรุณากรอกข้อมูลวัตถุดิบให้ครบถ้วนและถูกต้อง (ชื่อ, ราคา, ปริมาณ/ถุง)');
        }
    });

    // Startup Cost Add Event
    UI.elements.btnAddStartup.addEventListener('click', () => {
        const name = UI.elements.suName.value.trim();
        const category = UI.elements.suCategory.value;
        const qty = parseFloat(UI.elements.suQty.value);
        const price = parseFloat(UI.elements.suPrice.value);
        
        if (name && qty > 0 && price >= 0) {
            Storage.saveStartupCost({ name, category, qty, price });
            UI.elements.suName.value = '';
            UI.elements.suQty.value = '1';
            UI.elements.suPrice.value = '';
            refreshStartupView();
        } else {
            alert('กรุณากรอกข้อมูลให้ครบถ้วน');
        }
    });

    // Recipe Management
    UI.elements.btnSaveRecipe.addEventListener('click', saveCurrentRecipe);
    UI.elements.btnDeleteRecipe.addEventListener('click', deleteCurrentRecipe);
    UI.elements.recipeSelect.addEventListener('change', (e) => {
        if (e.target.value) {
            loadRecipe(e.target.value);
        } else {
            // New recipe mode
            currentRecipeId = null;
            UI.clearForm();
            addIngredientRow();
            addHiddenCostRow();
            calculateAll();
        }
    });
});

// --- CORE FUNCTIONS ---

function addIngredientRow(name = '', price = '', weight = '', used = '') {
    ingredientIdCounter++;
    const row = UI.createIngredientRow(ingredientIdCounter, name, price, weight, used);
    
    // Attach events
    const inputs = row.querySelectorAll('input');
    inputs.forEach(input => input.addEventListener('input', calculateAll));
    
    // Datalist auto-fill logic
    const nameInput = row.querySelector('.ing-name');
    nameInput.addEventListener('change', (e) => {
        const selectedOption = Array.from(UI.elements.datalist.options).find(opt => opt.value === e.target.value);
        if (selectedOption) {
            row.querySelector('.ing-price').value = selectedOption.dataset.price;
            row.querySelector('.ing-weight').value = selectedOption.dataset.weight;
            calculateAll();
        }
    });

    row.querySelector('.btn-remove').addEventListener('click', () => {
        row.remove();
        calculateAll();
    });
    
    if(name || price || weight || used) calculateAll();
}

function addHiddenCostRow(name = '', price = '', pieces = '', used = '1') {
    hiddenCostIdCounter++;
    const row = UI.createHiddenCostRow(hiddenCostIdCounter, name, price, pieces, used);
    
    const inputs = row.querySelectorAll('input');
    inputs.forEach(input => input.addEventListener('input', calculateAll));
    
    row.querySelector('.btn-remove').addEventListener('click', () => {
        row.remove();
        calculateAll();
    });
    
    if(name || price || pieces) calculateAll();
}

function addOverheadRow(name = '', cost = '') {
    overheadIdCounter++;
    const row = UI.createOverheadRow(overheadIdCounter, name, cost);
    
    const inputs = row.querySelectorAll('input');
    inputs.forEach(input => input.addEventListener('input', calculateAll));
    
    row.querySelector('.btn-remove').addEventListener('click', () => {
        row.remove();
        calculateAll();
    });
    
    if(name || cost) calculateAll();
}

function calculateAll() {
    let totalIngredients = 0;
    let totalHidden = 0;
    let totalOverhead = 0;

    // Calculate Ingredients
    const ingRows = UI.elements.ingredientsList.querySelectorAll('.ingredient-row');
    ingRows.forEach(row => {
        const price = parseFloat(row.querySelector('.ing-price').value) || 0;
        const weight = parseFloat(row.querySelector('.ing-weight').value) || 0;
        const used = parseFloat(row.querySelector('.ing-used').value) || 0;
        
        const cost = Calculator.calculateIngredientCost(price, weight, used);
        row.querySelector('.ing-cost-val').innerText = cost.toFixed(2);
        totalIngredients += cost;
    });
    UI.elements.totalIngredientsCostVal.innerText = `${totalIngredients.toFixed(2)} บาท`;

    // Calculate Hidden/Packaging Costs
    const hcRows = UI.elements.hiddenCostsList.querySelectorAll('.hidden-cost-row');
    hcRows.forEach(row => {
        const price = parseFloat(row.querySelector('.hc-price').value) || 0;
        const pieces = parseFloat(row.querySelector('.hc-pieces').value) || 0;
        const used = parseFloat(row.querySelector('.hc-used').value) || 0;
        
        const cost = Calculator.calculatePackagingCost(price, pieces, used);
        row.querySelector('.hc-cost-val').innerText = cost.toFixed(2);
        totalHidden += cost;
    });
    UI.elements.totalHiddenCostVal.innerText = `${totalHidden.toFixed(2)} บาท`;

    // Calculate Overhead Costs
    const ohRows = UI.elements.overheadCostsList.querySelectorAll('.overhead-row');
    ohRows.forEach(row => {
        const cost = parseFloat(row.querySelector('.oh-cost').value) || 0;
        totalOverhead += cost;
    });
    UI.elements.totalOverheadCostVal.innerText = `${totalOverhead.toFixed(2)} บาท`;

    // Total Base Cost & Yield
    const totalBatchCost = totalIngredients + totalHidden + totalOverhead;
    const yieldAmount = parseFloat(UI.elements.recipeYield.value) || 1;
    
    const costPerCup = Calculator.calculateCostPerCup(totalBatchCost, yieldAmount);
    UI.elements.finalBaseCost.innerText = costPerCup.toFixed(2);

    // Calculate Profits
    const mode = Array.from(UI.elements.profitModeToggle).find(r => r.checked).value;
    UI.renderPresetResults(mode, costPerCup, Calculator);

    // Custom Profit
    const customProfit = parseFloat(UI.elements.customProfitInput.value) || 0;
    let customPrice = 0;
    if (customProfit > 0) {
        customPrice = mode === 'amount' 
            ? Calculator.calculatePriceByAmount(costPerCup, customProfit)
            : Calculator.calculatePriceByMargin(costPerCup, customProfit);
    }
    UI.elements.priceCustom.innerText = `${customPrice.toFixed(2)} บาท`;
}

function calculateCompare() {
    const retailPrice = parseFloat(UI.elements.cmpRetailPrice.value) || 0;
    const retailQty = parseFloat(UI.elements.cmpRetailQty.value) || 1;
    const retailCost = retailPrice / retailQty;
    UI.elements.cmpRetailCost.innerText = retailCost.toFixed(2);

    const wholesalePrice = parseFloat(UI.elements.cmpWholesalePrice.value) || 0;
    const wholesaleQty = parseFloat(UI.elements.cmpWholesaleQty.value) || 1;
    let wholesaleCost = 0;
    if (wholesalePrice > 0 && wholesaleQty > 0) {
        wholesaleCost = wholesalePrice / wholesaleQty;
    }
    UI.elements.cmpWholesaleCost.innerText = wholesaleCost.toFixed(2);

    const savingsPerPiece = retailCost - wholesaleCost;
    let savingsText = '0.00 บาท/ชิ้น';
    if (savingsPerPiece > 0 && wholesaleCost > 0) {
        const percent = (savingsPerPiece / retailCost) * 100;
        savingsText = `ประหยัดต้นทุน ${savingsPerPiece.toFixed(2)} บาท/ชิ้น (${percent.toFixed(0)}%)`;
    } else if (savingsPerPiece < 0) {
        savingsText = `แพงกว่าปลีก ${Math.abs(savingsPerPiece).toFixed(2)} บาท/ชิ้น ❌`;
    }
    UI.elements.cmpSavingsUnit.innerText = savingsText;

    const simSales = parseFloat(UI.elements.cmpSimSales.value) || 0;
    let totalSavings = 0;
    if (savingsPerPiece > 0) {
        totalSavings = savingsPerPiece * simSales;
    }
    UI.elements.cmpSimSavings.innerText = `${totalSavings.toLocaleString()} บาท`;
}

// --- DB AND RECIPE LOGIC ---

function refreshDbView() {
    const ingredients = Storage.getIngredients();
    UI.renderDbTable(ingredients, (id) => {
        if (confirm('คุณต้องการลบวัตถุดิบนี้ใช่หรือไม่?')) {
            Storage.deleteIngredient(id);
            refreshDbView();
        }
    }, (id, amount) => {
        // onAddStock callback
        Storage.addIngredientStock(id, amount);
        refreshDbView();
    });
}

function refreshStartupView() {
    const costs = Storage.getStartupCosts();
    
    // Render Table
    UI.renderStartupTable(costs, (id) => {
        if (confirm('คุณต้องการลบรายการนี้ใช่หรือไม่?')) {
            Storage.deleteStartupCost(id);
            refreshStartupView();
        }
    });
    
    // Calculate Totals & Breakdown
    let total = 0;
    const breakdown = {};
    
    costs.forEach(item => {
        const itemTotal = item.qty * item.price;
        total += itemTotal;
        breakdown[item.category] = (breakdown[item.category] || 0) + itemTotal;
    });
    
    UI.elements.startupTotalVal.innerText = `${total.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})} บาท`;
    
    // Render Breakdown
    UI.elements.startupBreakdown.innerHTML = '';
    if (total > 0) {
        Object.entries(breakdown).forEach(([cat, val]) => {
            const pct = ((val / total) * 100).toFixed(1);
            const div = document.createElement('div');
            div.className = 'breakdown-item';
            div.innerHTML = `<span>${cat}</span> <strong>${pct}%</strong>`;
            UI.elements.startupBreakdown.appendChild(div);
        });
    }
}

function refreshRecipeSelect() {
    const recipes = Storage.getRecipes();
    UI.renderRecipeSelect(recipes);
    if (currentRecipeId) {
        UI.elements.recipeSelect.value = currentRecipeId;
    }
}

async function saveCurrentRecipe() {
    const name = UI.elements.recipeNameInput.value.trim();
    if (!name) {
        alert('กรุณาตั้งชื่อสูตรก่อนบันทึก');
        return;
    }

    let imgUrl = undefined;
    const fileInput = document.getElementById('recipe-image');
    if (fileInput && fileInput.files && fileInput.files.length > 0) {
        try {
            imgUrl = await Storage.compressImage(fileInput.files[0], 300, 300) || '';
        } catch (e) {
            console.error("Error compressing recipe image", e);
        }
    }

    const ingredients = [];
    UI.elements.ingredientsList.querySelectorAll('.ingredient-row').forEach(row => {
        ingredients.push({
            name: row.querySelector('.ing-name').value,
            price: row.querySelector('.ing-price').value,
            weight: row.querySelector('.ing-weight').value,
            used: row.querySelector('.ing-used').value
        });
    });

    const hiddenCosts = [];
    UI.elements.hiddenCostsList.querySelectorAll('.hidden-cost-row').forEach(row => {
        hiddenCosts.push({
            name: row.querySelector('.hc-name').value,
            price: row.querySelector('.hc-price').value,
            pieces: row.querySelector('.hc-pieces').value,
            used: row.querySelector('.hc-used').value
        });
    });

    const overheadCosts = [];
    UI.elements.overheadCostsList.querySelectorAll('.overhead-row').forEach(row => {
        overheadCosts.push({
            name: row.querySelector('.oh-name').value,
            cost: row.querySelector('.oh-cost').value
        });
    });

    const mode = Array.from(UI.elements.profitModeToggle).find(r => r.checked).value;
    const yieldAmount = parseFloat(UI.elements.recipeYield.value) || 1;
    const sellingPrice = parseFloat(document.getElementById('final-selling-price').value) || 0;

    const recipe = {
        id: currentRecipeId, // null if new
        name,
        ingredients,
        hiddenCosts,
        overheadCosts,
        profitMode: mode,
        customProfit: UI.elements.customProfitInput.value,
        yieldAmount,
        sellingPrice
    };

    if (imgUrl !== undefined) {
        recipe.imgUrl = imgUrl;
    } else if (currentRecipeId) {
        const existing = Storage.getRecipes().find(r => r.id === currentRecipeId);
        if (existing && existing.imgUrl) {
            recipe.imgUrl = existing.imgUrl;
        }
    }

    const saved = Storage.saveRecipe(recipe);
    currentRecipeId = saved.id;
    
    refreshRecipeSelect();
    UI.elements.btnDeleteRecipe.classList.remove('hidden');
    UI.elements.recipeTitleDisplay.innerText = `สูตร: ${name}`;
    alert('บันทึกสูตรเรียบร้อยแล้ว!');
}

function loadRecipe(id) {
    const recipes = Storage.getRecipes();
    const recipe = recipes.find(r => r.id === id);
    if (!recipe) return;

    currentRecipeId = recipe.id;
    UI.clearForm();
    
    UI.elements.recipeNameInput.value = recipe.name;
    UI.elements.recipeTitleDisplay.innerText = `สูตร: ${recipe.name}`;
    UI.elements.btnDeleteRecipe.classList.remove('hidden');

    // Restore mode
    const modeRadio = Array.from(UI.elements.profitModeToggle).find(r => r.value === recipe.profitMode);
    if (modeRadio) modeRadio.checked = true;
    
    UI.elements.customProfitInput.value = recipe.customProfit || '';
    UI.elements.recipeYield.value = recipe.yieldAmount || 1;
    document.getElementById('final-selling-price').value = recipe.sellingPrice || '';

    // Restore ingredients
    if (recipe.ingredients && recipe.ingredients.length > 0) {
        recipe.ingredients.forEach(ing => addIngredientRow(ing.name, ing.price, ing.weight, ing.used));
    } else {
        addIngredientRow();
    }

    // Restore hidden costs
    if (recipe.hiddenCosts && recipe.hiddenCosts.length > 0) {
        recipe.hiddenCosts.forEach(hc => addHiddenCostRow(hc.name, hc.price, hc.pieces, hc.used));
    } else {
        addHiddenCostRow();
    }

    // Restore overhead costs
    if (recipe.overheadCosts && recipe.overheadCosts.length > 0) {
        recipe.overheadCosts.forEach(oh => addOverheadRow(oh.name, oh.cost));
    } else {
        // Migration/Empty state
        addOverheadRow();
    }

    calculateAll();
}

function refreshDashboard() {
    const recipes = Storage.getRecipes();
    UI.renderDashboard(recipes, Calculator, (id) => {
        UI.elements.dashboardModal.close();
        loadRecipe(id);
        UI.elements.recipeSelect.value = id;
    });
}

function deleteCurrentRecipe(e) {
    if (e) e.preventDefault();
    if (!currentRecipeId) return;
    
    try {
        if (confirm('คุณต้องการลบสูตรนี้อย่างถาวรใช่หรือไม่?')) {
            Storage.deleteRecipe(currentRecipeId);
            currentRecipeId = null;
            refreshRecipeSelect();
            UI.elements.recipeSelect.value = '';
            // Reset to new
            UI.clearForm();
            addIngredientRow();
            addHiddenCostRow();
            addOverheadRow();
            calculateAll();
            alert('ลบสูตรเรียบร้อยแล้ว');
        }
    } catch (err) {
        alert('เกิดข้อผิดพลาดในการลบสูตร: ' + err.message);
        console.error(err);
    }
}
