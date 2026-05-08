// ui.js
// Handles all DOM manipulation and rendering

const UI = {
    elements: {},

    init() {
        this.elements = {
            recipeSelect: document.getElementById('recipe-select'),
            recipeNameInput: document.getElementById('recipe-name'),
            recipeTitleDisplay: document.getElementById('recipe-title-display'),
            btnSaveRecipe: document.getElementById('btn-save-recipe'),
            btnDeleteRecipe: document.getElementById('btn-delete-recipe'),
            btnManageDb: document.getElementById('btn-manage-db'),
            btnPrint: document.getElementById('btn-print'),
            btnDashboard: document.getElementById('btn-dashboard'),
            
            recipeYield: document.getElementById('recipe-yield'),
            
            dashboardModal: document.getElementById('dashboard-modal'),
            closeDashboardBtn: document.getElementById('close-dashboard-btn'),
            dashboardTableBody: document.getElementById('dashboard-table-body'),
            
            compareModal: document.getElementById('compare-modal'),
            closeCompareBtn: document.getElementById('close-compare-btn'),
            btnCompareBulk: document.getElementById('btn-compare-bulk'),
            
            startupModal: document.getElementById('startup-modal'),
            closeStartupBtn: document.getElementById('close-startup-btn'),
            btnStartupCost: document.getElementById('btn-startup-cost'),
            
            suName: document.getElementById('su-name'),
            suCategory: document.getElementById('su-category'),
            suQty: document.getElementById('su-qty'),
            suPrice: document.getElementById('su-price'),
            btnAddStartup: document.getElementById('btn-add-startup'),
            
            startupTableBody: document.getElementById('startup-table-body'),
            startupTotalVal: document.getElementById('startup-total-val'),
            startupBreakdown: document.getElementById('startup-breakdown'),
            
            cmpRetailPrice: document.getElementById('cmp-retail-price'),
            cmpRetailQty: document.getElementById('cmp-retail-qty'),
            cmpRetailCost: document.getElementById('cmp-retail-cost'),
            
            cmpWholesalePrice: document.getElementById('cmp-wholesale-price'),
            cmpWholesaleQty: document.getElementById('cmp-wholesale-qty'),
            cmpWholesaleCost: document.getElementById('cmp-wholesale-cost'),
            
            cmpSavingsUnit: document.getElementById('cmp-savings-unit'),
            cmpSimSales: document.getElementById('cmp-sim-sales'),
            cmpSimSavings: document.getElementById('cmp-sim-savings'),
            
            ingredientsList: document.getElementById('ingredients-list'),
            addIngredientBtn: document.getElementById('add-ingredient-btn'),
            totalIngredientsCostVal: document.getElementById('total-ingredients-cost-val'),
            
            hiddenCostsList: document.getElementById('hidden-costs-list'),
            addHiddenCostBtn: document.getElementById('add-hidden-cost-btn'),
            totalHiddenCostVal: document.getElementById('total-hidden-cost-val'),
            
            overheadCostsList: document.getElementById('overhead-costs-list'),
            addOverheadBtn: document.getElementById('add-overhead-btn'),
            totalOverheadCostVal: document.getElementById('total-overhead-cost-val'),
            
            finalBaseCost: document.getElementById('final-base-cost'),
            
            profitModeToggle: document.querySelectorAll('input[name="profit-mode"]'),
            presetResultsGrid: document.getElementById('preset-results-grid'),
            customProfitInput: document.getElementById('custom-profit'),
            customProfitUnit: document.getElementById('custom-profit-unit'),
            priceCustom: document.getElementById('price-custom'),
            
            dbModal: document.getElementById('ingredient-db-modal'),
            closeDbBtn: document.getElementById('close-db-btn'),
            dbIngName: document.getElementById('db-ing-name'),
            dbIngPrice: document.getElementById('db-ing-price'),
            dbIngWeight: document.getElementById('db-ing-weight'),
            dbIngStock: document.getElementById('db-ing-stock'),
            dbBtnSave: document.getElementById('db-btn-save'),
            dbTableBody: document.getElementById('db-table-body'),
            
            datalist: document.getElementById('saved-ingredients-list')
        };
    },

    createIngredientRow(id, name = '', price = '', weight = '', used = '') {
        const row = document.createElement('div');
        row.className = 'ingredient-row';
        row.dataset.id = id;
        
        row.innerHTML = `
            <div class="ing-input-group name-group">
                <input type="text" placeholder="ชื่อวัตถุดิบ (เช่น เมล็ดกาแฟ)" class="ing-name" list="saved-ingredients-list" value="${name}">
            </div>
            <div class="ing-input-group">
                <label>ราคาต่อถุง/แพ็ค</label>
                <input type="number" placeholder="บาท" class="ing-price" min="0" step="0.1" value="${price}">
            </div>
            <div class="ing-input-group">
                <label>ปริมาณรวม (g/ml)</label>
                <input type="number" placeholder="กรัม/มล." class="ing-weight" min="0" step="0.1" value="${weight}">
            </div>
            <div class="ing-input-group">
                <label>ปริมาณที่ใช้</label>
                <input type="number" placeholder="กรัม/มล." class="ing-used" min="0" step="0.1" value="${used}">
            </div>
            <div class="ing-result-group">
                <span class="ing-cost-label">ต้นทุน</span>
                <strong class="ing-cost-val">0.00</strong>
            </div>
            <button class="btn-remove" title="ลบวัตถุดิบ">×</button>
        `;
        this.elements.ingredientsList.appendChild(row);
        return row;
    },

    createHiddenCostRow(id, name = '', price = '', pieces = '', used = '1') {
        const row = document.createElement('div');
        row.className = 'hidden-cost-row';
        row.dataset.id = id;
        
        row.innerHTML = `
            <div class="ing-input-group name-group">
                <input type="text" placeholder="ชื่อแพ็คเกจจิ้ง (เช่น แก้ว)" class="hc-name" value="${name}">
            </div>
            <div class="ing-input-group">
                <label>ราคาต่อแพ็ค</label>
                <input type="number" placeholder="บาท" class="hc-price" min="0" step="0.1" value="${price}">
            </div>
            <div class="ing-input-group">
                <label>จำนวนใบ/แพ็ค</label>
                <input type="number" placeholder="ชิ้น" class="hc-pieces" min="1" step="1" value="${pieces}">
            </div>
            <div class="ing-input-group">
                <label>จำนวนที่ใช้</label>
                <input type="number" placeholder="ชิ้น" class="hc-used" min="0" step="0.1" value="${used}">
            </div>
            <div class="ing-result-group">
                <span class="ing-cost-label">ต้นทุน</span>
                <strong class="hc-cost-val">0.00</strong>
            </div>
            <button class="btn-remove" title="ลบรายการ">×</button>
        `;
        this.elements.hiddenCostsList.appendChild(row);
        return row;
    },

    createOverheadRow(id, name = '', cost = '') {
        const row = document.createElement('div');
        row.className = 'overhead-row';
        row.dataset.id = id;
        
        row.innerHTML = `
            <div class="ing-input-group name-group">
                <input type="text" placeholder="ชื่อต้นทุนแฝง (เช่น ค่าแรง, ค่าน้ำ)" class="oh-name" value="${name}">
            </div>
            <div class="ing-input-group">
                <label>ต้นทุนต่อแก้ว (บาท)</label>
                <input type="number" placeholder="บาท" class="oh-cost" min="0" step="0.1" value="${cost}">
            </div>
            <button class="btn-remove" title="ลบรายการ">×</button>
        `;
        this.elements.overheadCostsList.appendChild(row);
        return row;
    },

    renderPresetResults(mode, baseCost, calculator) {
        this.elements.presetResultsGrid.innerHTML = '';
        
        let presets = [];
        if (mode === 'amount') {
            presets = [5, 10, 15];
            this.elements.customProfitUnit.innerText = 'บาท';
        } else {
            presets = [30, 40, 50]; // Margin percentages
            this.elements.customProfitUnit.innerText = '%';
        }

        presets.forEach(preset => {
            const price = mode === 'amount' 
                ? calculator.calculatePriceByAmount(baseCost, preset)
                : calculator.calculatePriceByMargin(baseCost, preset);
                
            const badgeText = mode === 'amount' ? `+${preset} บาท` : `กำไร ${preset}%`;

            const card = document.createElement('div');
            card.className = 'result-card';
            card.innerHTML = `
                <div class="profit-badge">${badgeText}</div>
                <div class="price-display">
                    <span class="label">ราคาขายแนะนำ</span>
                    <span class="value">${price.toFixed(2)}</span>
                    <span class="currency">บาท</span>
                </div>
            `;
            this.elements.presetResultsGrid.appendChild(card);
        });
    },

    renderDbTable(ingredients, onDelete, onAddStock) {
        this.elements.dbTableBody.innerHTML = '';
        this.elements.datalist.innerHTML = '';

        ingredients.forEach(ing => {
            // Add to datalist
            const option = document.createElement('option');
            option.value = ing.name;
            option.dataset.price = ing.price;
            option.dataset.weight = ing.weight;
            this.elements.datalist.appendChild(option);

            // Add to table
            const tr = document.createElement('tr');
            
            // Highlight low stock (assuming < 20% of original package weight is low, or < 100 for absolute value)
            // Or just if stock <= 0
            const stock = parseFloat(ing.stockQuantity) || 0;
            const isLowStock = stock <= (parseFloat(ing.weight) * 0.2) || stock <= 0;
            const stockColor = isLowStock ? '#ef4444' : '#10b981';

            tr.innerHTML = `
                <td>${ing.name}</td>
                <td>${ing.price}</td>
                <td>${ing.weight}</td>
                <td>
                    <strong style="color: ${stockColor};">${stock.toFixed(1)}</strong>
                    <button class="btn-success btn-sm add-stock-btn" data-id="${ing.id}" style="margin-left: 10px; padding: 2px 6px;">+ เติม</button>
                </td>
                <td><button class="btn-danger btn-sm delete-db-ing" data-id="${ing.id}">ลบ</button></td>
            `;
            
            tr.querySelector('.delete-db-ing').addEventListener('click', () => {
                onDelete(ing.id);
            });
            
            tr.querySelector('.add-stock-btn').addEventListener('click', () => {
                const addAmount = prompt(`เติมสต็อกสำหรับ "${ing.name}" (ระบุปริมาณที่เติม):`);
                if (addAmount && !isNaN(addAmount) && parseFloat(addAmount) > 0) {
                    onAddStock(ing.id, parseFloat(addAmount));
                }
            });

            this.elements.dbTableBody.appendChild(tr);
        });
    },

    renderRecipeSelect(recipes) {
        // Keep the first option
        const firstOption = this.elements.recipeSelect.options[0];
        this.elements.recipeSelect.innerHTML = '';
        this.elements.recipeSelect.appendChild(firstOption);

        recipes.forEach(recipe => {
            const option = document.createElement('option');
            option.value = recipe.id;
            option.innerText = recipe.name;
            this.elements.recipeSelect.appendChild(option);
        });
    },

    renderDashboard(recipes, calculator, onLoadRecipe) {
        this.elements.dashboardTableBody.innerHTML = '';
        
        if (recipes.length === 0) {
            this.elements.dashboardTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">ยังไม่มีสูตรที่บันทึกไว้</td></tr>';
            return;
        }

        recipes.forEach(recipe => {
            // Re-calculate basic metrics for dashboard display
            let totalCost = 0;
            if (recipe.ingredients) {
                recipe.ingredients.forEach(i => totalCost += calculator.calculateIngredientCost(i.price, i.weight, i.used));
            }
            if (recipe.hiddenCosts) {
                recipe.hiddenCosts.forEach(h => totalCost += calculator.calculatePackagingCost(h.price, h.pieces, h.used));
            }
            
            const costPerCup = calculator.calculateCostPerCup(totalCost, recipe.yieldAmount || 1);
            
            let finalPrice = 0;
            if (recipe.customProfit > 0) {
                finalPrice = recipe.profitMode === 'amount'
                    ? calculator.calculatePriceByAmount(costPerCup, recipe.customProfit)
                    : calculator.calculatePriceByMargin(costPerCup, recipe.customProfit);
            }

            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><strong>${recipe.name}</strong></td>
                <td>${recipe.yieldAmount || 1}</td>
                <td>${costPerCup.toFixed(2)}</td>
                <td>${recipe.profitMode === 'amount' ? 'บวกบาท' : 'กำไร%'} (${recipe.customProfit})</td>
                <td><strong style="color:#60a5fa;">${finalPrice.toFixed(2)}</strong></td>
                <td><button class="btn-success btn-sm load-dash-recipe" data-id="${recipe.id}">โหลดสูตร</button></td>
            `;

            tr.querySelector('.load-dash-recipe').addEventListener('click', () => {
                onLoadRecipe(recipe.id);
            });

            this.elements.dashboardTableBody.appendChild(tr);
        });
    },

    renderStartupTable(costs, onDelete) {
        this.elements.startupTableBody.innerHTML = '';
        
        if (costs.length === 0) {
            this.elements.startupTableBody.innerHTML = '<tr><td colspan="6" style="text-align:center;">ยังไม่มีรายการลงทุน</td></tr>';
            return;
        }

        costs.forEach(item => {
            const tr = document.createElement('tr');
            const total = item.qty * item.price;
            
            let badgeColor = '#94a3b8'; // Default
            if (item.category === 'อุปกรณ์') badgeColor = '#3b82f6';
            else if (item.category === 'ตกแต่ง') badgeColor = '#f59e0b';
            else if (item.category === 'ค่าเช่า') badgeColor = '#ec4899';
            else if (item.category === 'วัตถุดิบ') badgeColor = '#10b981';
            else if (item.category === 'ใบอนุญาต') badgeColor = '#8b5cf6';

            tr.innerHTML = `
                <td>${item.name}</td>
                <td><span style="background: ${badgeColor}; padding: 2px 8px; border-radius: 12px; font-size: 0.8rem; color: white;">${item.category}</span></td>
                <td>${item.qty}</td>
                <td>${item.price.toFixed(2)}</td>
                <td><strong style="color: #60a5fa;">${total.toFixed(2)}</strong></td>
                <td><button class="btn-danger btn-sm delete-startup-btn" data-id="${item.id}">ลบ</button></td>
            `;

            tr.querySelector('.delete-startup-btn').addEventListener('click', () => {
                onDelete(item.id);
            });

            this.elements.startupTableBody.appendChild(tr);
        });
    },

    clearForm() {
        this.elements.ingredientsList.innerHTML = '';
        this.elements.hiddenCostsList.innerHTML = '';
        this.elements.overheadCostsList.innerHTML = '';
        this.elements.recipeNameInput.value = '';
        this.elements.recipeSelect.value = '';
        this.elements.recipeYield.value = '1';
        document.getElementById('final-selling-price').value = '';
        const recipeImageInput = document.getElementById('recipe-image');
        if (recipeImageInput) recipeImageInput.value = '';
        this.elements.btnDeleteRecipe.classList.add('hidden');
        this.elements.recipeTitleDisplay.innerText = 'ระบบคำนวณราคาขายและกำไรสำหรับธุรกิจเครื่องดื่ม';
    }
};
