/**
 * TikTok Shop Shipping Calculator
 * Main calculator logic and UI interactions
 */

class ShippingCalculator {
    constructor() {
        this.rateManager = new RateCardManager();
        this.storageManager = new PresetStorageManager();
        this.init();
    }
    
    init() {
        this.bindEvents();
        this.initTheme();
        this.initCollapsibles();
        this.populateRateCardEditor();
        this.loadPresets();
        this.calculate(); // Initial calculation with default values
    }
    
    /**
     * Bind all event listeners
     */
    bindEvents() {
        // Calculate button
        document.getElementById('calculate-btn').addEventListener('click', () => this.calculate());
        
        // Auto-calculate on input change
        const inputs = document.querySelectorAll('input[type="number"], input[type="text"]');
        inputs.forEach(input => {
            input.addEventListener('input', () => this.updateCalculatedInfo());
            input.addEventListener('change', () => this.calculate());
        });
        
        // Theme toggle
        document.getElementById('theme-toggle').addEventListener('click', () => this.toggleTheme());
        
        // Save preset
        document.getElementById('save-preset-btn').addEventListener('click', () => this.savePreset());
        
        // Export CSV
        document.getElementById('export-btn').addEventListener('click', () => this.exportToCSV());
        
        // Rate card actions
        document.getElementById('save-rates-btn').addEventListener('click', () => this.saveRateCard());
        document.getElementById('reset-rates-btn').addEventListener('click', () => this.resetRateCard());
    }
    
    /**
     * Initialize collapsible sections
     */
    initCollapsibles() {
        document.querySelectorAll('.collapsible-header').forEach(header => {
            header.addEventListener('click', () => {
                const card = header.closest('.card') || header.closest('.collapsible');
                const content = card.querySelector('.collapsible-content');
                const icon = header.querySelector('.collapse-icon');
                
                if (content) {
                    content.classList.toggle('expanded');
                    icon.textContent = content.classList.contains('expanded') ? '-' : '+';
                }
            });
        });
    }
    
    /**
     * Initialize theme from localStorage
     */
    initTheme() {
        const savedTheme = localStorage.getItem('theme') || 'light';
        document.body.setAttribute('data-theme', savedTheme);
    }
    
    /**
     * Toggle between light and dark theme
     */
    toggleTheme() {
        const currentTheme = document.body.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.body.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    }
    
    /**
     * Get all input values
     */
    getInputValues() {
        return {
            productName: document.getElementById('product-name').value,
            weight: parseFloat(document.getElementById('weight').value) || 0,
            length: parseFloat(document.getElementById('length').value) || 0,
            width: parseFloat(document.getElementById('width').value) || 0,
            height: parseFloat(document.getElementById('height').value) || 0,
            cogs: parseFloat(document.getElementById('cogs').value) || 0,
            quantity: parseInt(document.getElementById('quantity').value) || 1,
            zipCode: document.getElementById('zip-code').value,
            fbsLabelCost: parseFloat(document.getElementById('fbs-label-cost').value) || 0,
            packingCost: parseFloat(document.getElementById('packing-cost').value) || 0,
            laborCost: parseFloat(document.getElementById('labor-cost').value) || 0
        };
    }
    
    /**
     * Calculate dimensional weight
     * Formula: L × W × H ÷ 166 (in inches)
     */
    calculateDimensionalWeight(length, width, height) {
        const volume = length * width * height;
        return volume / 166;
    }
    
    /**
     * Calculate chargeable weight
     * Rules:
     * - If actual weight <= 1 lb AND volume <= 166 in³: use actual weight
     * - Otherwise: max(actual weight, dimensional weight)
     */
    calculateChargeableWeight(actualWeight, length, width, height) {
        const volume = length * width * height;
        const dimWeight = this.calculateDimensionalWeight(length, width, height);
        
        // If weight <= 1 lb and volume <= 166 in³, use actual weight
        if (actualWeight <= 1 && volume <= 166) {
            return actualWeight;
        }
        
        // Otherwise, use greater of actual or dimensional weight
        return Math.max(actualWeight, dimWeight);
    }
    
    /**
     * Update the calculated info display (volume, dim weight, chargeable weight)
     */
    updateCalculatedInfo() {
        const values = this.getInputValues();
        const volume = values.length * values.width * values.height;
        const dimWeight = this.calculateDimensionalWeight(values.length, values.width, values.height);
        const chargeableWeight = this.calculateChargeableWeight(
            values.weight, values.length, values.width, values.height
        );
        
        document.getElementById('volume-display').textContent = `${volume.toFixed(1)} in³`;
        document.getElementById('dim-weight-display').textContent = `${dimWeight.toFixed(2)} lb`;
        document.getElementById('chargeable-weight-display').textContent = `${chargeableWeight.toFixed(2)} lb`;
    }
    
    /**
     * Main calculation function
     */
    calculate() {
        const values = this.getInputValues();
        
        // Calculate weights
        const volume = values.length * values.width * values.height;
        const dimWeight = this.calculateDimensionalWeight(values.length, values.width, values.height);
        const chargeableWeight = this.calculateChargeableWeight(
            values.weight, values.length, values.width, values.height
        );
        
        // Update info display
        this.updateCalculatedInfo();
        
        // Check FBT eligibility
        const eligibility = this.rateManager.checkEligibility(
            values.weight, values.length, values.width, values.height
        );
        
        // Calculate FBS costs
        const fbsCosts = {
            label: values.fbsLabelCost * values.quantity,
            packing: values.packingCost * values.quantity,
            labor: values.laborCost * values.quantity,
            total: (values.fbsLabelCost + values.packingCost + values.laborCost) * values.quantity
        };
        
        // Calculate FBT costs
        const fbtResult = this.rateManager.getFBTCost(chargeableWeight, values.quantity);
        
        // Update FBS display
        document.getElementById('fbs-label').textContent = this.formatCurrency(fbsCosts.label);
        document.getElementById('fbs-packing').textContent = this.formatCurrency(fbsCosts.packing);
        document.getElementById('fbs-labor').textContent = this.formatCurrency(fbsCosts.labor);
        document.getElementById('fbs-total').textContent = this.formatCurrency(fbsCosts.total);
        
        // Update FBT display
        if (fbtResult.error) {
            document.getElementById('fbt-fulfillment').textContent = 'N/A';
            document.getElementById('fbt-tier').textContent = fbtResult.error;
            document.getElementById('fbt-total').textContent = 'N/A';
            document.getElementById('fbt-qty-label').textContent = `${values.quantity} unit${values.quantity > 1 ? 's' : ''}`;
        } else {
            document.getElementById('fbt-fulfillment').textContent = this.formatCurrency(fbtResult.total);
            document.getElementById('fbt-tier').textContent = fbtResult.tier.label;
            document.getElementById('fbt-total').textContent = this.formatCurrency(fbtResult.total);
            document.getElementById('fbt-qty-label').textContent = `${values.quantity} unit${values.quantity > 1 ? 's' : ''} @ ${this.formatCurrency(fbtResult.perUnit)}/ea`;
        }
        
        // Update savings display
        this.updateSavingsDisplay(fbsCosts.total, fbtResult.total, fbtResult.error);
        
        // Update multi-unit table
        this.updateMultiUnitTable(chargeableWeight, values.fbsLabelCost, values.packingCost, values.laborCost);
    }
    
    /**
     * Update the savings comparison display
     */
    updateSavingsDisplay(fbsTotal, fbtTotal, fbtError) {
        const savingsCard = document.getElementById('savings-card');
        const savingsIcon = document.getElementById('savings-icon');
        const savingsTitle = document.getElementById('savings-title');
        const savingsAmount = document.getElementById('savings-amount');
        const savingsPercent = document.getElementById('savings-percent');
        const monthlySavings = document.getElementById('monthly-savings');
        const yearlySavings = document.getElementById('yearly-savings');
        
        if (fbtError || fbtTotal === null) {
            savingsCard.classList.add('error');
            savingsCard.classList.remove('fbt-wins', 'fbs-wins');
            savingsIcon.textContent = '!';
            savingsTitle.textContent = 'FBT Not Available';
            savingsAmount.textContent = 'Product exceeds FBT limits';
            savingsPercent.textContent = 'Consider splitting into smaller packages';
            monthlySavings.textContent = '-';
            yearlySavings.textContent = '-';
            return;
        }
        
        const savings = fbsTotal - fbtTotal;
        const percentSavings = (savings / fbsTotal) * 100;
        
        savingsCard.classList.remove('error');
        
        if (savings > 0) {
            // FBT is cheaper
            savingsCard.classList.add('fbt-wins');
            savingsCard.classList.remove('fbs-wins');
            savingsIcon.textContent = '✓';
            savingsTitle.textContent = 'FBT Saves You Money!';
            savingsAmount.textContent = `${this.formatCurrency(savings)} per order`;
            savingsPercent.textContent = `${percentSavings.toFixed(1)}% cheaper than FBS`;
            monthlySavings.textContent = this.formatCurrency(savings * 100);
            yearlySavings.textContent = this.formatCurrency(savings * 1200);
        } else if (savings < 0) {
            // FBS is cheaper
            savingsCard.classList.add('fbs-wins');
            savingsCard.classList.remove('fbt-wins');
            savingsIcon.textContent = '✓';
            savingsTitle.textContent = 'FBS is Cheaper!';
            savingsAmount.textContent = `${this.formatCurrency(Math.abs(savings))} per order`;
            savingsPercent.textContent = `${Math.abs(percentSavings).toFixed(1)}% cheaper than FBT`;
            monthlySavings.textContent = this.formatCurrency(Math.abs(savings) * 100);
            yearlySavings.textContent = this.formatCurrency(Math.abs(savings) * 1200);
        } else {
            // Equal
            savingsCard.classList.remove('fbt-wins', 'fbs-wins');
            savingsIcon.textContent = '=';
            savingsTitle.textContent = 'Costs Are Equal';
            savingsAmount.textContent = '$0.00 difference';
            savingsPercent.textContent = 'Choose based on convenience';
            monthlySavings.textContent = '$0.00';
            yearlySavings.textContent = '$0.00';
        }
    }
    
    /**
     * Update the multi-unit comparison table
     */
    updateMultiUnitTable(chargeableWeight, fbsLabel, packingCost, laborCost) {
        const tbody = document.getElementById('multi-unit-table');
        tbody.innerHTML = '';
        
        const fbsPerUnit = fbsLabel + packingCost + laborCost;
        
        for (let qty = 1; qty <= 4; qty++) {
            const fbtResult = this.rateManager.getFBTCost(chargeableWeight, qty);
            const fbsTotal = fbsPerUnit * qty;
            
            const row = document.createElement('tr');
            
            if (fbtResult.error) {
                row.innerHTML = `
                    <td>${qty}</td>
                    <td>N/A</td>
                    <td>N/A</td>
                    <td>-</td>
                `;
            } else {
                const diff = fbsTotal - fbtResult.total;
                const diffClass = diff > 0 ? 'positive' : (diff < 0 ? 'negative' : '');
                const diffText = diff > 0 ? `-${this.formatCurrency(diff)}` : 
                               (diff < 0 ? `+${this.formatCurrency(Math.abs(diff))}` : '$0.00');
                
                row.innerHTML = `
                    <td>${qty}${qty >= 4 ? '+' : ''}</td>
                    <td>${this.formatCurrency(fbtResult.perUnit)}</td>
                    <td>${this.formatCurrency(fbtResult.total)}</td>
                    <td class="${diffClass}">${diffText}</td>
                `;
            }
            
            tbody.appendChild(row);
        }
    }
    
    /**
     * Populate the rate card editor table
     */
    populateRateCardEditor() {
        const tbody = document.querySelector('#rate-card-table tbody');
        tbody.innerHTML = '';
        
        const tiers = this.rateManager.getAllTiers();
        
        tiers.forEach(tier => {
            const row = document.createElement('tr');
            row.setAttribute('data-tier-id', tier.id);
            
            row.innerHTML = `
                <td>${tier.label}</td>
                <td><input type="number" class="rate-input" data-field="single" value="${tier.single}" step="0.01" min="0"></td>
                <td><input type="number" class="rate-input" data-field="multi2" value="${tier.multi2}" step="0.01" min="0"></td>
                <td><input type="number" class="rate-input" data-field="multi3" value="${tier.multi3}" step="0.01" min="0"></td>
                <td><input type="number" class="rate-input" data-field="multi4plus" value="${tier.multi4plus}" step="0.01" min="0"></td>
            `;
            
            tbody.appendChild(row);
        });
    }
    
    /**
     * Save the rate card from editor inputs
     */
    saveRateCard() {
        const rows = document.querySelectorAll('#rate-card-table tbody tr');
        
        rows.forEach(row => {
            const tierId = row.getAttribute('data-tier-id');
            const inputs = row.querySelectorAll('.rate-input');
            
            const newRates = {};
            inputs.forEach(input => {
                const field = input.getAttribute('data-field');
                newRates[field] = parseFloat(input.value) || 0;
            });
            
            this.rateManager.updateTier(tierId, newRates);
        });
        
        this.rateManager.saveRates();
        this.showToast('Rate card saved successfully!');
        this.calculate(); // Recalculate with new rates
    }
    
    /**
     * Reset rate card to default values
     */
    resetRateCard() {
        if (confirm('Reset all rates to default values?')) {
            this.rateManager.resetToDefault();
            this.populateRateCardEditor();
            this.showToast('Rate card reset to defaults');
            this.calculate();
        }
    }
    
    /**
     * Save current inputs as a preset
     */
    savePreset() {
        const values = this.getInputValues();
        
        if (!values.productName.trim()) {
            this.showToast('Please enter a product name', 'error');
            return;
        }
        
        const preset = {
            id: Date.now().toString(),
            name: values.productName,
            weight: values.weight,
            length: values.length,
            width: values.width,
            height: values.height,
            cogs: values.cogs,
            fbsLabelCost: values.fbsLabelCost,
            packingCost: values.packingCost,
            laborCost: values.laborCost,
            createdAt: new Date().toISOString()
        };
        
        this.storageManager.savePreset(preset);
        this.loadPresets();
        this.showToast(`Saved preset: ${values.productName}`);
    }
    
    /**
     * Load and display all presets
     */
    loadPresets() {
        const presets = this.storageManager.getAllPresets();
        const container = document.getElementById('presets-list');
        
        if (presets.length === 0) {
            container.innerHTML = '<p class="empty-state">No saved presets yet. Save your first product above!</p>';
            return;
        }
        
        container.innerHTML = presets.map(preset => `
            <div class="preset-item" data-preset-id="${preset.id}">
                <div class="preset-info">
                    <strong>${preset.name}</strong>
                    <span>${preset.weight} lb | ${preset.length}x${preset.width}x${preset.height} in</span>
                </div>
                <div class="preset-actions">
                    <button class="btn btn-small btn-primary" onclick="calculator.loadPreset('${preset.id}')">Load</button>
                    <button class="btn btn-small btn-danger" onclick="calculator.deletePreset('${preset.id}')">Delete</button>
                </div>
            </div>
        `).join('');
    }
    
    /**
     * Load a preset into the form
     */
    loadPreset(presetId) {
        const preset = this.storageManager.getPreset(presetId);
        if (!preset) return;
        
        document.getElementById('product-name').value = preset.name;
        document.getElementById('weight').value = preset.weight;
        document.getElementById('length').value = preset.length;
        document.getElementById('width').value = preset.width;
        document.getElementById('height').value = preset.height;
        document.getElementById('cogs').value = preset.cogs;
        document.getElementById('fbs-label-cost').value = preset.fbsLabelCost;
        document.getElementById('packing-cost').value = preset.packingCost;
        document.getElementById('labor-cost').value = preset.laborCost;
        
        this.calculate();
        this.showToast(`Loaded: ${preset.name}`);
    }
    
    /**
     * Delete a preset
     */
    deletePreset(presetId) {
        if (confirm('Delete this preset?')) {
            this.storageManager.deletePreset(presetId);
            this.loadPresets();
            this.showToast('Preset deleted');
        }
    }
    
    /**
     * Export results to CSV
     */
    exportToCSV() {
        const values = this.getInputValues();
        const chargeableWeight = this.calculateChargeableWeight(
            values.weight, values.length, values.width, values.height
        );
        
        const fbsTotal = (values.fbsLabelCost + values.packingCost + values.laborCost) * values.quantity;
        const fbtResult = this.rateManager.getFBTCost(chargeableWeight, values.quantity);
        
        const csvContent = [
            ['TikTok Shop Shipping Comparison Report'],
            ['Generated', new Date().toLocaleString()],
            [''],
            ['Product Information'],
            ['Product Name', values.productName],
            ['Actual Weight (lb)', values.weight],
            ['Dimensions (in)', `${values.length} x ${values.width} x ${values.height}`],
            ['Chargeable Weight (lb)', chargeableWeight.toFixed(2)],
            ['Quantity', values.quantity],
            [''],
            ['FBS Costs'],
            ['Label Cost', values.fbsLabelCost],
            ['Packing Materials', values.packingCost],
            ['Labor', values.laborCost],
            ['FBS Total', fbsTotal.toFixed(2)],
            [''],
            ['FBT Costs'],
            ['Weight Tier', fbtResult.tier ? fbtResult.tier.label : 'N/A'],
            ['Per Unit Rate', fbtResult.perUnit ? fbtResult.perUnit.toFixed(2) : 'N/A'],
            ['FBT Total', fbtResult.total ? fbtResult.total.toFixed(2) : 'N/A'],
            [''],
            ['Comparison'],
            ['Savings', fbtResult.total ? (fbsTotal - fbtResult.total).toFixed(2) : 'N/A'],
            ['Better Option', fbtResult.total ? (fbsTotal > fbtResult.total ? 'FBT' : 'FBS') : 'N/A']
        ];
        
        const csv = csvContent.map(row => row.join(',')).join('\n');
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        
        const a = document.createElement('a');
        a.href = url;
        a.download = `tiktok-shipping-comparison-${Date.now()}.csv`;
        a.click();
        
        URL.revokeObjectURL(url);
        this.showToast('CSV exported successfully!');
    }
    
    /**
     * Format a number as currency
     */
    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }
    
    /**
     * Show a toast notification
     */
    showToast(message, type = 'success') {
        const toast = document.getElementById('toast');
        toast.textContent = message;
        toast.className = `toast ${type} show`;
        
        setTimeout(() => {
            toast.classList.remove('show');
        }, 3000);
    }
}

// Initialize calculator when DOM is loaded
let calculator;
document.addEventListener('DOMContentLoaded', () => {
    calculator = new ShippingCalculator();
});
