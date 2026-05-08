document.addEventListener('DOMContentLoaded', () => {
    const costInput = document.getElementById('cost');
    const customProfitInput = document.getElementById('custom-profit');
    
    const price5El = document.getElementById('price-5');
    const price10El = document.getElementById('price-10');
    const price15El = document.getElementById('price-15');
    const priceCustomEl = document.getElementById('price-custom');

    const addIngredientBtn = document.getElementById('add-ingredient-btn');
    const ingredientsList = document.getElementById('ingredients-list');
    const totalIngredientsCostVal = document.getElementById('total-ingredients-cost-val');

    let ingredientCount = 0;

    function createIngredientRow() {
        ingredientCount++;
        const row = document.createElement('div');
        row.className = 'ingredient-row';
        row.dataset.id = ingredientCount;
        
        row.innerHTML = `
            <div class="ing-input-group name-group">
                <input type="text" placeholder="ชื่อวัตถุดิบ (เช่น เมล็ดกาแฟ)" class="ing-name">
            </div>
            <div class="ing-input-group">
                <label>ราคาต่อถุง/แพ็ค</label>
                <input type="number" placeholder="บาท" class="ing-price" min="0" step="0.1">
            </div>
            <div class="ing-input-group">
                <label>ปริมาณรวม (g/ml)</label>
                <input type="number" placeholder="กรัม/มล." class="ing-weight" min="0" step="0.1">
            </div>
            <div class="ing-input-group">
                <label>ปริมาณที่ใช้</label>
                <input type="number" placeholder="กรัม/มล." class="ing-used" min="0" step="0.1">
            </div>
            <div class="ing-result-group">
                <span class="ing-cost-label">ต้นทุน</span>
                <strong class="ing-cost-val">0.00</strong>
            </div>
            <button class="btn-remove" title="ลบวัตถุดิบ">×</button>
        `;

        ingredientsList.appendChild(row);
        
        // Add event listeners to inputs
        const inputs = row.querySelectorAll('input[type="number"]');
        inputs.forEach(input => {
            input.addEventListener('input', () => calculateIngredientRow(row));
        });

        // Add event listener to remove button
        const removeBtn = row.querySelector('.btn-remove');
        removeBtn.addEventListener('click', () => {
            row.remove();
            calculateTotalIngredientsCost();
        });
    }

    function calculateIngredientRow(row) {
        const price = parseFloat(row.querySelector('.ing-price').value) || 0;
        const weight = parseFloat(row.querySelector('.ing-weight').value) || 0;
        const used = parseFloat(row.querySelector('.ing-used').value) || 0;
        const costValEl = row.querySelector('.ing-cost-val');

        let cost = 0;
        if (weight > 0) {
            cost = (price / weight) * used;
        }
        
        costValEl.innerText = cost.toFixed(2);
        calculateTotalIngredientsCost();
    }

    function calculateTotalIngredientsCost() {
        let totalCost = 0;
        const rows = document.querySelectorAll('.ingredient-row');
        rows.forEach(row => {
            const costText = row.querySelector('.ing-cost-val').innerText;
            totalCost += parseFloat(costText) || 0;
        });

        totalIngredientsCostVal.innerText = `${totalCost.toFixed(2)} บาท`;
        
        // Auto-update base cost input and recalculate final prices
        costInput.value = totalCost > 0 ? totalCost.toFixed(2) : '';
        calculatePrices();
    }

    addIngredientBtn.addEventListener('click', createIngredientRow);

    function calculatePrices() {
        const cost = parseFloat(costInput.value) || 0;
        
        // Animate numbers
        animateValue(price5El, parseFloat(price5El.innerText) || 0, cost + 5, 300);
        animateValue(price10El, parseFloat(price10El.innerText) || 0, cost + 10, 300);
        animateValue(price15El, parseFloat(price15El.innerText) || 0, cost + 15, 300);
        
        calculateCustomPrice(cost);
    }

    function calculateCustomPrice(cost) {
        const customProfit = parseFloat(customProfitInput.value) || 0;
        const total = cost + customProfit;
        priceCustomEl.innerText = `${total.toLocaleString()} บาท`;
    }

    function animateValue(obj, start, end, duration) {
        if (start === end) return;
        let startTimestamp = null;
        const step = (timestamp) => {
            if (!startTimestamp) startTimestamp = timestamp;
            const progress = Math.min((timestamp - startTimestamp) / duration, 1);
            
            // Format number
            const currentVal = (progress * (end - start) + start);
            obj.innerText = Number.isInteger(currentVal) ? currentVal.toString() : currentVal.toFixed(1);
            
            if (progress < 1) {
                window.requestAnimationFrame(step);
            } else {
                obj.innerText = Number.isInteger(end) ? end.toString() : end.toFixed(1);
            }
        };
        window.requestAnimationFrame(step);
    }

    costInput.addEventListener('input', calculatePrices);
    customProfitInput.addEventListener('input', () => {
        const cost = parseFloat(costInput.value) || 0;
        calculateCustomPrice(cost);
    });
});
