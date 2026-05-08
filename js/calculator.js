// calculator.js
// Handles business logic and math calculations

const Calculator = {
    /**
     * Calculate cost for a single ingredient row
     * @param {number} price Total price of the bulk ingredient
     * @param {number} weight Total weight/volume of the bulk ingredient
     * @param {number} used Amount used per serving
     * @returns {number} Cost for the serving
     */
    calculateIngredientCost(price, weight, used) {
        if (!weight || weight <= 0) return 0;
        return (price / weight) * used;
    },

    /**
     * Calculate cost for packaging
     * @param {number} price Price per pack
     * @param {number} pieces Number of pieces in the pack
     * @param {number} used Amount used per serving
     * @returns {number} Cost for the serving
     */
    calculatePackagingCost(price, pieces, used) {
        if (!pieces || pieces <= 0) return 0;
        return (price / pieces) * used;
    },

    /**
     * Calculate cost per cup for bulk batches
     * @param {number} totalBatchCost Total cost of all ingredients and packaging
     * @param {number} yieldAmount How many cups the batch yields
     * @returns {number} Precise cost per cup
     */
    calculateCostPerCup(totalBatchCost, yieldAmount) {
        if (!yieldAmount || yieldAmount <= 0) return totalBatchCost;
        return totalBatchCost / yieldAmount;
    },

    /**
     * Calculate selling price based on fixed markup amount
     * @param {number} baseCost Total cost
     * @param {number} markup Profit amount to add
     * @returns {number} Final selling price
     */
    calculatePriceByAmount(baseCost, markup) {
        return baseCost + markup;
    },

    /**
     * Calculate selling price based on desired profit margin percentage
     * Formula: Price = Cost / (1 - Margin%)
     * @param {number} baseCost Total cost
     * @param {number} marginPercent Desired margin percentage (e.g., 50 for 50%)
     * @returns {number} Final selling price
     */
    calculatePriceByMargin(baseCost, marginPercent) {
        if (marginPercent >= 100) return baseCost; // Invalid margin
        const marginDecimal = marginPercent / 100;
        return baseCost / (1 - marginDecimal);
    }
};
