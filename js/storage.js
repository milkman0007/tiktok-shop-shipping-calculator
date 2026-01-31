/**
 * Preset Storage Manager
 * Handles saving and loading product presets from localStorage
 */

class PresetStorageManager {
    constructor() {
        this.storageKey = 'tiktok_shipping_presets';
    }
    
    /**
     * Get all saved presets
     * @returns {Array} Array of preset objects
     */
    getAllPresets() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                const presets = JSON.parse(stored);
                // Sort by most recently created
                return presets.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
            }
        } catch (e) {
            console.warn('Error loading presets:', e);
        }
        return [];
    }
    
    /**
     * Get a single preset by ID
     * @param {string} presetId - The preset ID
     * @returns {object|null} The preset or null if not found
     */
    getPreset(presetId) {
        const presets = this.getAllPresets();
        return presets.find(p => p.id === presetId) || null;
    }
    
    /**
     * Save a new preset
     * @param {object} preset - The preset object to save
     */
    savePreset(preset) {
        const presets = this.getAllPresets();
        
        // Check if preset with same name already exists
        const existingIndex = presets.findIndex(p => 
            p.name.toLowerCase() === preset.name.toLowerCase()
        );
        
        if (existingIndex >= 0) {
            // Update existing preset
            presets[existingIndex] = {
                ...presets[existingIndex],
                ...preset,
                updatedAt: new Date().toISOString()
            };
        } else {
            // Add new preset
            presets.push(preset);
        }
        
        this.saveAll(presets);
    }
    
    /**
     * Delete a preset by ID
     * @param {string} presetId - The preset ID to delete
     */
    deletePreset(presetId) {
        const presets = this.getAllPresets();
        const filtered = presets.filter(p => p.id !== presetId);
        this.saveAll(filtered);
    }
    
    /**
     * Save all presets to localStorage
     * @param {Array} presets - Array of presets to save
     */
    saveAll(presets) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(presets));
        } catch (e) {
            console.error('Error saving presets:', e);
            // Handle quota exceeded error
            if (e.name === 'QuotaExceededError') {
                alert('Storage is full. Please delete some presets.');
            }
        }
    }
    
    /**
     * Clear all presets
     */
    clearAll() {
        localStorage.removeItem(this.storageKey);
    }
    
    /**
     * Export all presets as JSON
     * @returns {string} JSON string of all presets
     */
    exportPresets() {
        const presets = this.getAllPresets();
        return JSON.stringify(presets, null, 2);
    }
    
    /**
     * Import presets from JSON string
     * @param {string} jsonString - JSON string containing presets
     * @param {boolean} merge - If true, merge with existing; if false, replace
     */
    importPresets(jsonString, merge = true) {
        try {
            const imported = JSON.parse(jsonString);
            
            if (!Array.isArray(imported)) {
                throw new Error('Invalid preset format');
            }
            
            if (merge) {
                const existing = this.getAllPresets();
                const combined = [...existing];
                
                imported.forEach(preset => {
                    const existingIndex = combined.findIndex(p => p.id === preset.id);
                    if (existingIndex >= 0) {
                        combined[existingIndex] = preset;
                    } else {
                        combined.push(preset);
                    }
                });
                
                this.saveAll(combined);
            } else {
                this.saveAll(imported);
            }
            
            return true;
        } catch (e) {
            console.error('Error importing presets:', e);
            return false;
        }
    }
}

/**
 * Calculator Settings Manager
 * Handles saving calculator preferences
 */
class SettingsManager {
    constructor() {
        this.storageKey = 'tiktok_calc_settings';
        this.defaults = {
            autoCalculate: true,
            defaultQuantity: 1,
            includePackingCost: true,
            includeLaborCost: true,
            defaultPackingCost: 0.50,
            defaultLaborCost: 1.00,
            monthlyOrderEstimate: 100
        };
    }
    
    /**
     * Get all settings
     * @returns {object} Settings object with defaults applied
     */
    getSettings() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                return { ...this.defaults, ...JSON.parse(stored) };
            }
        } catch (e) {
            console.warn('Error loading settings:', e);
        }
        return { ...this.defaults };
    }
    
    /**
     * Save settings
     * @param {object} settings - Settings to save (partial or full)
     */
    saveSettings(settings) {
        try {
            const current = this.getSettings();
            const updated = { ...current, ...settings };
            localStorage.setItem(this.storageKey, JSON.stringify(updated));
        } catch (e) {
            console.error('Error saving settings:', e);
        }
    }
    
    /**
     * Reset settings to defaults
     */
    resetToDefaults() {
        localStorage.removeItem(this.storageKey);
    }
    
    /**
     * Get a single setting value
     * @param {string} key - Setting key
     * @returns {*} Setting value
     */
    get(key) {
        const settings = this.getSettings();
        return settings[key];
    }
    
    /**
     * Set a single setting value
     * @param {string} key - Setting key
     * @param {*} value - Setting value
     */
    set(key, value) {
        this.saveSettings({ [key]: value });
    }
}

/**
 * History Manager
 * Tracks calculation history for analytics
 */
class HistoryManager {
    constructor() {
        this.storageKey = 'tiktok_calc_history';
        this.maxEntries = 100; // Keep last 100 calculations
    }
    
    /**
     * Get calculation history
     * @returns {Array} Array of history entries
     */
    getHistory() {
        try {
            const stored = localStorage.getItem(this.storageKey);
            if (stored) {
                return JSON.parse(stored);
            }
        } catch (e) {
            console.warn('Error loading history:', e);
        }
        return [];
    }
    
    /**
     * Add a calculation to history
     * @param {object} entry - Calculation details
     */
    addEntry(entry) {
        const history = this.getHistory();
        
        history.unshift({
            ...entry,
            timestamp: new Date().toISOString()
        });
        
        // Trim to max entries
        if (history.length > this.maxEntries) {
            history.length = this.maxEntries;
        }
        
        this.saveHistory(history);
    }
    
    /**
     * Save history to localStorage
     * @param {Array} history - History array to save
     */
    saveHistory(history) {
        try {
            localStorage.setItem(this.storageKey, JSON.stringify(history));
        } catch (e) {
            console.error('Error saving history:', e);
        }
    }
    
    /**
     * Clear all history
     */
    clearHistory() {
        localStorage.removeItem(this.storageKey);
    }
    
    /**
     * Get summary statistics from history
     * @returns {object} Summary stats
     */
    getSummary() {
        const history = this.getHistory();
        
        if (history.length === 0) {
            return null;
        }
        
        let totalFBSSavings = 0;
        let totalFBTSavings = 0;
        let fbsWins = 0;
        let fbtWins = 0;
        
        history.forEach(entry => {
            if (entry.winner === 'FBS') {
                fbsWins++;
                totalFBSSavings += entry.savings || 0;
            } else if (entry.winner === 'FBT') {
                fbtWins++;
                totalFBTSavings += entry.savings || 0;
            }
        });
        
        return {
            totalCalculations: history.length,
            fbsWins,
            fbtWins,
            totalFBSSavings,
            totalFBTSavings,
            avgFBSSavings: fbsWins > 0 ? totalFBSSavings / fbsWins : 0,
            avgFBTSavings: fbtWins > 0 ? totalFBTSavings / fbtWins : 0
        };
    }
}

// Export for use in other modules
window.PresetStorageManager = PresetStorageManager;
window.SettingsManager = SettingsManager;
window.HistoryManager = HistoryManager;
