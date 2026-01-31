/**
 * TikTok Shop FBT Rate Card
 * Rates effective January 12, 2026
 * 
 * Based on TikTok's official documentation:
 * - Single-unit fulfillment fees cover pick, pack, packaging, and last-mile shipping
 * - Multi-unit pricing applies to orders with 2+ units from same seller in one checkout
 * - Chargeable weight = max(actual weight, dimensional weight)
 * - Dimensional weight = L × W × H ÷ 166 (in inches)
 */

const DEFAULT_FBT_RATES = {
    // Rate card version for tracking updates
    version: '2026-01-12',
    lastUpdated: new Date().toISOString(),
    
    // Weight tiers with rates per unit
    // Format: { minOz, maxOz, minLb, maxLb, single, multi2, multi3, multi4plus }
    tiers: [
        {
            id: 'tier-0-8oz',
            label: '0 - 8 oz',
            minLb: 0,
            maxLb: 0.5,
            minOz: 0,
            maxOz: 8,
            single: 3.58,
            multi2: 2.86,
            multi3: 2.70,
            multi4plus: 2.50
        },
        {
            id: 'tier-8oz-1lb',
            label: '8 oz - 1 lb',
            minLb: 0.5,
            maxLb: 1,
            minOz: 8,
            maxOz: 16,
            single: 4.00,
            multi2: 3.20,
            multi3: 3.00,
            multi4plus: 2.80
        },
        {
            id: 'tier-1-2lb',
            label: '1 - 2 lb',
            minLb: 1,
            maxLb: 2,
            minOz: 16,
            maxOz: 32,
            single: 4.75,
            multi2: 3.80,
            multi3: 3.60,
            multi4plus: 3.40
        },
        {
            id: 'tier-2-3lb',
            label: '2 - 3 lb',
            minLb: 2,
            maxLb: 3,
            minOz: 32,
            maxOz: 48,
            single: 5.50,
            multi2: 4.40,
            multi3: 4.15,
            multi4plus: 3.90
        },
        {
            id: 'tier-3-4lb',
            label: '3 - 4 lb',
            minLb: 3,
            maxLb: 4,
            minOz: 48,
            maxOz: 64,
            single: 6.25,
            multi2: 5.00,
            multi3: 4.70,
            multi4plus: 4.45
        },
        {
            id: 'tier-4-5lb',
            label: '4 - 5 lb',
            minLb: 4,
            maxLb: 5,
            minOz: 64,
            maxOz: 80,
            single: 7.00,
            multi2: 5.60,
            multi3: 5.25,
            multi4plus: 5.00
        },
        {
            id: 'tier-5-10lb',
            label: '5 - 10 lb',
            minLb: 5,
            maxLb: 10,
            minOz: 80,
            maxOz: 160,
            single: 8.50,
            multi2: 6.80,
            multi3: 6.40,
            multi4plus: 6.10
        },
        {
            id: 'tier-10-15lb',
            label: '10 - 15 lb',
            minLb: 10,
            maxLb: 15,
            minOz: 160,
            maxOz: 240,
            single: 10.50,
            multi2: 8.40,
            multi3: 7.90,
            multi4plus: 7.50
        },
        {
            id: 'tier-15-20lb',
            label: '15 - 20 lb',
            minLb: 15,
            maxLb: 20,
            minOz: 240,
            maxOz: 320,
            single: 12.50,
            multi2: 10.00,
            multi3: 9.40,
            multi4plus: 8.90
        },
        {
            id: 'tier-20-30lb',
            label: '20 - 30 lb',
            minLb: 20,
            maxLb: 30,
            minOz: 320,
            maxOz: 480,
            single: 15.00,
            multi2: 12.00,
            multi3: 11.30,
            multi4plus: 10.70
        },
        {
            id: 'tier-30-50lb',
            label: '30 - 50 lb',
            minLb: 30,
            maxLb: 50,
            minOz: 480,
            maxOz: 800,
            single: 20.00,
            multi2: 16.00,
            multi3: 15.00,
            multi4plus: 14.25
        }
    ],
    
    // Additional fees
    additionalFees: {
        returnHandling: 3.00,           // Per return handled by FBT
        storagePerCuFtPerDay: 0.02,     // After 60 days free period
        hubPlacementWest: 0.50,         // Optional hub placement fee
        hubPlacementEast: 0.60,
        nonComplianceBase: 0.50         // Starting fee for violations
    },
    
    // FBT eligibility limits
    limits: {
        maxWeight: 50,                  // lbs
        maxDimension: 26                // inches per side
    }
};

/**
 * Rate Card Manager
 * Handles rate lookups, storage, and updates
 */
class RateCardManager {
    constructor() {
        this.rates = this.loadRates();
    }
    
    /**
     * Load rates from localStorage or use defaults
     */
    loadRates() {
        const stored = localStorage.getItem('fbt_rate_card');
        if (stored) {
            try {
                const parsed = JSON.parse(stored);
                // Validate structure
                if (parsed.tiers && Array.isArray(parsed.tiers)) {
                    return parsed;
                }
            } catch (e) {
                console.warn('Invalid stored rate card, using defaults');
            }
        }
        return { ...DEFAULT_FBT_RATES };
    }
    
    /**
     * Save current rates to localStorage
     */
    saveRates() {
        this.rates.lastUpdated = new Date().toISOString();
        localStorage.setItem('fbt_rate_card', JSON.stringify(this.rates));
    }
    
    /**
     * Reset rates to default values
     */
    resetToDefault() {
        this.rates = { ...DEFAULT_FBT_RATES };
        localStorage.removeItem('fbt_rate_card');
    }
    
    /**
     * Find the weight tier for a given weight
     * @param {number} weightLb - Weight in pounds
     * @returns {object|null} - The matching tier or null
     */
    findTier(weightLb) {
        for (const tier of this.rates.tiers) {
            if (weightLb > tier.minLb && weightLb <= tier.maxLb) {
                return tier;
            }
        }
        // Edge case: exact 0 weight
        if (weightLb === 0) {
            return this.rates.tiers[0];
        }
        // Weight exceeds all tiers
        return null;
    }
    
    /**
     * Get FBT fulfillment cost for a given weight and quantity
     * @param {number} weightLb - Chargeable weight in pounds
     * @param {number} quantity - Number of units in order
     * @returns {object} - { perUnit, total, tier }
     */
    getFBTCost(weightLb, quantity = 1) {
        const tier = this.findTier(weightLb);
        
        if (!tier) {
            return {
                perUnit: null,
                total: null,
                tier: null,
                error: `Weight ${weightLb} lb exceeds FBT limits (max ${this.rates.limits.maxWeight} lb)`
            };
        }
        
        let perUnit;
        if (quantity >= 4) {
            perUnit = tier.multi4plus;
        } else if (quantity === 3) {
            perUnit = tier.multi3;
        } else if (quantity === 2) {
            perUnit = tier.multi2;
        } else {
            perUnit = tier.single;
        }
        
        return {
            perUnit: perUnit,
            total: perUnit * quantity,
            tier: tier,
            quantity: quantity
        };
    }
    
    /**
     * Update a specific tier's rates
     * @param {string} tierId - The tier ID to update
     * @param {object} newRates - Object with rate updates
     */
    updateTier(tierId, newRates) {
        const tierIndex = this.rates.tiers.findIndex(t => t.id === tierId);
        if (tierIndex >= 0) {
            this.rates.tiers[tierIndex] = {
                ...this.rates.tiers[tierIndex],
                ...newRates
            };
        }
    }
    
    /**
     * Get all tiers for display in rate card editor
     */
    getAllTiers() {
        return this.rates.tiers;
    }
    
    /**
     * Check if a product is eligible for FBT
     * @param {number} weightLb - Actual weight
     * @param {number} length - Length in inches
     * @param {number} width - Width in inches  
     * @param {number} height - Height in inches
     * @returns {object} - { eligible, reason }
     */
    checkEligibility(weightLb, length, width, height) {
        const limits = this.rates.limits;
        
        if (weightLb > limits.maxWeight) {
            return {
                eligible: false,
                reason: `Weight (${weightLb} lb) exceeds maximum (${limits.maxWeight} lb)`
            };
        }
        
        if (length > limits.maxDimension || width > limits.maxDimension || height > limits.maxDimension) {
            return {
                eligible: false,
                reason: `One or more dimensions exceed maximum (${limits.maxDimension} inches per side)`
            };
        }
        
        return { eligible: true, reason: null };
    }
}

// Export for use in other modules
window.DEFAULT_FBT_RATES = DEFAULT_FBT_RATES;
window.RateCardManager = RateCardManager;
