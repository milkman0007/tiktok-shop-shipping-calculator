# TikTok Shop FBS vs FBT Shipping Calculator

A web-based calculator to compare TikTok Shop's **FBS (Fulfilled by Seller)** label costs versus **FBT (Fulfilled by TikTok)** all-inclusive fulfillment costs.

## Features

- **Real-time cost comparison** between FBS and FBT shipping options
- **Automatic weight calculations** including dimensional weight (L × W × H ÷ 166)
- **Multi-unit pricing analysis** showing FBT discounts for 2, 3, and 4+ item orders
- **Editable FBT rate card** so you can update rates when TikTok changes pricing
- **Product presets** saved to localStorage for quick access
- **Dark/light mode** toggle
- **Export to CSV** for record keeping
- **Mobile-responsive** design

## How to Use

1. **Open `index.html`** in your browser (or serve via local server)
2. **Enter your product details**:
   - Product name
   - Actual weight (lb)
   - Dimensions (L × W × H in inches)
   - Product cost (COGS)
3. **Enter the FBS label cost** that TikTok charges you for the shipping label
4. **Optionally add** packing materials and labor costs for a true FBS comparison
5. **Click "Calculate & Compare"** to see the results

## Understanding the Results

### FBS (Fulfilled by Seller)
- You buy the shipping label from TikTok
- You handle packing and labeling
- Total = Label Cost + Packing Materials + Labor

### FBT (Fulfilled by TikTok)
- TikTok handles everything: pick, pack, packaging, and last-mile shipping
- All-inclusive fulfillment fee based on weight tier
- Multi-unit discounts for orders with 2+ items from same seller

### Chargeable Weight Rules
- If actual weight ≤ 1 lb AND volume ≤ 166 in³: use actual weight
- Otherwise: max(actual weight, dimensional weight)
- Dimensional weight = L × W × H ÷ 166 (in inches)

## FBT Rate Card (January 2026)

| Weight Tier | Single Unit | 2 Units | 3 Units | 4+ Units |
|-------------|-------------|---------|---------|----------|
| 0 - 8 oz    | $3.58       | $2.86   | $2.70   | $2.50    |
| 8 oz - 1 lb | $4.00       | $3.20   | $3.00   | $2.80    |
| 1 - 2 lb    | $4.75       | $3.80   | $3.60   | $3.40    |
| 2 - 3 lb    | $5.50       | $4.40   | $4.15   | $3.90    |
| 3 - 4 lb    | $6.25       | $5.00   | $4.70   | $4.45    |
| 4 - 5 lb    | $7.00       | $5.60   | $5.25   | $5.00    |
| 5 - 10 lb   | $8.50       | $6.80   | $6.40   | $6.10    |
| 10+ lb      | Scales up   | ...     | ...     | ...      |

*Rates can be edited in the calculator's Rate Card Editor section*

## Example Calculation

**Product:** Rugged Ranch Mouseinator Mouse Trap
- Weight: 2.00 lb
- Dimensions: 10 × 7 × 2 in
- FBS Label Cost: $6.22

**Results:**
| Method | Cost | Notes |
|--------|------|-------|
| FBS Total | $7.72 | Label + $0.50 packing + $1.00 labor |
| FBT Total | $4.75 | 1-2 lb tier, single unit |
| **Savings** | **$2.97/order** | FBT is 38.5% cheaper |

## File Structure

```
├── index.html          # Main calculator app
├── css/
│   └── styles.css      # Styling (dark/light mode, responsive)
├── js/
│   ├── calculator.js   # Core calculation logic
│   ├── rateCard.js     # FBT rate card data
│   └── storage.js      # LocalStorage for presets
└── README.md           # This file
```

## Local Development

To run locally with a web server:

```bash
# Python 3
python -m http.server 8080

# Then open http://localhost:8080
```

## Notes

- Rates are estimates based on TikTok's published rate cards
- Actual fees may vary based on promotions, seller status, etc.
- FBT eligibility limits: max 50 lbs weight, max 26 inches per side
- Multi-unit pricing only applies to orders from the same seller in one checkout

## Data Sources

- [TikTok FBT Rate Card (Official)](https://seller-us.tiktok.com/university/essay?knowledge_id=3507056320268087)
- Rates effective January 12, 2026

## License

MIT License - Feel free to use and modify for your TikTok Shop business!
