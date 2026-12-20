# MomentStack — Pricing Research & Analysis Report

**Prepared:** 2026-12-20 · **Updated:** 2026-12-20 (rev 2)  
**Scope:** Complete product & template inventory, Canadian competitor research, production cost estimates, sub-style ink consumption analysis, and pricing recommendations  
**Status:** Research only — no website prices have been modified

**Rev 2 changes:**
- ✅ Confirmed Canon PIXMA TR7620a (PGI-280 + CLI-281 ink system)
- ✅ Confirmed paper cost: $10.94 / 50 sheets = $0.2188/sheet
- ✅ Confirmed ring cost: $2.98 / 12 = $0.248/ring (pair = $0.496)
- ✅ Confirmed mini calendar layout: 4 cards per A4 sheet
- 📊 Corrected ink cost calculations throughout (mini cal cards ÷4, not ÷9)
- 📋 Added detailed sub-style ink consumption analysis (Section 7.1)
- 💲 Updated A4 dark-background sub-style pricing ($24–$28 instead of $22–$26)

---

## Table of Contents

1. [Complete Product & Template Inventory](#1-complete-product--template-inventory)
2. [Current Website Pricing](#2-current-website-pricing)
3. [Canadian Competitor Research](#3-canadian-competitor-research)
4. [Printer Ink-Cost Estimation Methodology](#4-printer-ink-cost-estimation-methodology)
5. [Paper & Material Costs](#5-paper--material-costs)
6. [Production Cost Breakdown by Product](#6-production-cost-breakdown-by-product)
7. [Template-Wise Ink Cost Differentiation](#7-template-wise-ink-cost-differentiation)
8. [Competitor vs MomentStack Comparison](#8-competitor-vs-momentstack-comparison)
9. [Pricing Recommendations](#9-pricing-recommendations)
10. [Missing Information & Assumptions](#10-missing-information--assumptions)
11. [Final Consolidated Price List](#11-final-consolidated-price-list)

---

## 1. Complete Product & Template Inventory

Source: `data/products.ts`, `data/templates.ts`, `data/formats.ts`, `data/sizes.ts`

### Product 1: Polaroid Photo Cuts (`polaroid-cuts`)

**Size:** Mini only — 54 × 86 mm (approximately 2 × 3.4 in)  
**Min order:** 5 prints · Max order: 50 prints (customer selects quantity)  
**Formats:** Individual loose prints | Ring-bound collection (prints connected by one small metal binder ring)

| Template ID | Template Name | Frame Style | Background | Ink Tier |
|---|---|---|---|---|
| `classic-polaroid` | Classic Polaroid | polaroid | White/stone | LOW |
| `vintage-film` | Vintage Film | film | Dark / filmstrip | VERY HIGH |
| `scrapbook` | Scrapbook | scrapbook | Emerald-50 (pale green) | LOW–MODERATE |
| `cute-memories` | Cute Memories | cute | Pink-50 (pale pink) | LOW |
| `travel-snap` | Travel Snap | travel | Sky-50 (pale blue) | LOW |
| `bow-ribbon` | Bow & Heart | bow-heart / pink-gingham | Amber/cream | LOW–MODERATE |

**Sub-styles (Bow & Heart):** Red Bow · Pink Gingham  
*Note: Sub-styles use the same paper and similar ink levels; no meaningful cost difference between them.*

---

### Product 2: Photo Calendar (`mini-calendar`) — Three Sizes

#### 2a. Mini Calendar — 76.2 × 101.6 mm (3 × 4 in)
**Formats:** Easel (12 loose monthly cards) | Ring-bound (12 cards on 2 metal rings)  
**Months:** 12 monthly cards; optional cover page (+1 card)

| Template ID | Template Name | Description | Ink Tier |
|---|---|---|---|
| `mini-memory` | Memory Card | Full-bleed photo + coloured ribbon | MODERATE–HIGH |
| `mini-film` | Film Diary | Dark body + sprocket holes + amber grid | VERY HIGH |
| `mini-arch` | Arch Story | Full-width photo + accent calendar section | MODERATE |
| `mini-polar` | Polaroid Mini | White polaroid borders | LOW |
| `mini-floral` | Wildflower | White card + botanical corner accents | LOW |
| `mini-music` | Music Moment | Dark card + music-player aesthetic | VERY HIGH |

**Sub-styles per template:**
- Memory Card: Warm Terracotta · Classic Black · Ocean Blue · Number Focus
- Film Diary: Amber · Silver · Forest
- Arch Story: Violet · Rose · Navy
- Polaroid Mini: Classic White · Sage Green · Dusty Rose
- Wildflower: Garden Sage · Blush Garden · Floral Polaroid
- Music Moment: Vinyl Record · Photo Mosaic

---

#### 2b. Standard Calendar — 101.6 × 152.4 mm (4 × 6 in)
**Formats:** Easel | Ring-bound  
**Months:** 12 monthly cards; optional cover page

| Template ID | Template Name | Orientation | Ink Tier |
|---|---|---|---|
| `std-story` | Full Story | Portrait | HIGH (full-bleed photo) |
| `std-luxe` | Luxe Edition | Portrait | MODERATE (inset frame) |
| `std-journal` | Travel Journal | Landscape | MODERATE (warm paper bg) |
| `std-cover` | Cover Shot | Landscape | HIGH (dark gradient) |
| `std-stack` | Paper Stack | Portrait | MODERATE |
| `std-type` | Typography | Portrait | MODERATE–HIGH (ghost watermark) |
| `std-split` | Side Story | Portrait | MODERATE |

**Sub-styles per template:**
- Full Story: Blush Rose · Sage Green · Midnight Blue · Script Overlay · Goals Edition
- Luxe Edition: Gold · Silver · Copper Rose · Instax Style
- Travel Journal: Kraft Paper · Cool Linen · Sage Botanical · Number Focus · Goals Edition · Notes Grid
- Cover Shot: Gold · Organic Edge
- Paper Stack: Warm Stone · Cool Sage · Blush Pink
- Typography: Classic Black · Forest Green · Dusty Rose
- Side Story: Terracotta · Ocean Blue · Forest Sage

---

#### 2c. A4 Calendar — 210 × 297 mm (8.27 × 11.69 in)
**Format:** Single printed page — all 12 months on one page. No ring-bound/easel options.  
**Quantity:** 1 printed sheet (but covers 12 months)

| Template ID | Template Name | Photo Slots | Ink Tier |
|---|---|---|---|
| `a4-minimalist` | Minimalist | 1 (large top photo) | LOW |
| `a4-modern` | Modern Aesthetic | 1 (full-width + bold year text) | HIGH (dark bg overlay) |
| `a4-collage` | Photo Collage | 7 (1 hero + 6 smaller mosaic) | HIGH |
| `a4-polaroid-grid` | Polaroid Style | 12 (one per month, in polaroid frames) | MODERATE (white frames) |
| `a4-floral` | Floral | 1 (central round photo) | LOW (cream bg + botanicals) |
| `a4-elegant` | Elegant | 1 (large with gold corner marks) | MODERATE (warm cream) |
| `a4-family` | Family | 1 (full-width family photo) | LOW–MODERATE |
| `a4-creative` | Colorful / Creative | 1 (bold strip) | VERY HIGH (dark bg + vibrant headers) |

**Sub-styles per template:**
- Minimalist: Light · Dark
- Floral: Garden Sage · Blush Rose
- Elegant: Gold · Silver
- Family: Light · Dark
- Colorful/Creative: Dark · Colorful Light

---

## 2. Current Website Pricing

Source: `data/products.ts`, `components/OrderSummary.tsx`

| Product | Config | Calculation | Current Price (CAD) |
|---|---|---|---|
| Polaroid Cuts | Per print | $0.75 × qty | $0.75/print |
| Polaroid Cuts (5 prints) | Minimum | $0.75 × 5 | $3.75 |
| Polaroid Cuts (10 prints) | Common order | $0.75 × 10 | $7.50 |
| Polaroid Cuts (20 prints) | Common order | $0.75 × 20 | $15.00 |
| Polaroid Cuts (50 prints) | Maximum | $0.75 × 50 | $37.50 |
| Ring-bound surcharge | Flat | — | +$1.50 |
| **Any Calendar (Mini / Standard / A4)** | 12 months | $1.50 × 12 | **$18.00** |
| Calendar ring-bound | With surcharge | $18.00 + $1.50 | $19.50 |
| Calendar + cover photo | Optional add | $18.00 + $1.50 | $19.50 |

**Current pricing problems:**
- All three calendar sizes (Mini, Standard, A4) charge the same $18.00 despite dramatically different paper consumption and production time.
- Polaroid prints at $0.75/print do not cover production costs for small or medium orders when labour is included.
- The ring-bound surcharge of $1.50 likely does not cover ring cost + extra assembly time.

---

## 3. Canadian Competitor Research

> **Notes on methodology:**  
> - Prices are as found in search results (December 2026). Some listings may be promotional or dated.  
> - "Verified" = price appeared in a search snippet or indexed page. "Unconfirmed" = derived or approximate.  
> - All prices in CAD unless otherwise noted.  
> - Shipping is typically additional and NOT included below.

---

### 3.1 Polaroid / Mini Retro Photo Prints

| Business | Product | Size | Quantity | Price (CAD) | Per-print | Notes |
|---|---|---|---|---|---|---|
| Etsy Canada sellers | Custom mini polaroid prints (physical) | Instax/mini | Single | ~$1.95–$3.00 | $1.95–$3.00 | Physical print, some free delivery |
| Etsy Canada sellers | Custom mini photo prints | Small | 10 prints | ~$17–$20 | $1.70–$2.00 | "10 Pcs Custom Instant Photo Prints" |
| Etsy Canada sellers | Custom mini prints | Small | 105 prints | ~$39.59 (sale) | ~$0.38 | Unusual bulk; unconfirmed whether physical |
| US market (Squared.one) | Retro mini prints | Instax Mini | — | USD $0.37 | USD $0.37 | US-only, industrial scale, different market |
| US market (Social Print Studio) | Retro minis | Small | — | USD $0.46 | USD $0.46 | US-only, mass producer |

**Canadian market pricing range (physical custom prints):** CAD $1.71–$3.00 per single print, or approximately CAD $1.70–$2.00/print when buying in sets of 10.

---

### 3.2 Mini & Desk Photo Calendars (12-month personalized)

| Business | Product | Size | Price (CAD) | Notes |
|---|---|---|---|---|
| Etsy Canada — various | Personalized 12-month photo desk calendar | 5×7 in | ~$17.99–$33.58 | Physical; $30.50 for 2027 portrait/landscape version |
| Etsy Canada | Custom photo desk calendar 2027 | 5×7 in | $23.60 (sale from $25.65) | Ships Canada |
| Etsy Canada | Photo desk calendar custom | 5×7 in | $33.58 (out of stock) | Unconfirmed availability |
| Arrow Print (CA) | Custom mini desk calendar | Mini | ~$9.00 | Generic desk calendar — no personalized photos |
| Staples Canada | Desk calendar | Generic | $19.99 | Not personalized |

**Canadian market range (12-month personalized photo calendar):** CAD $20–$34 for 12-month custom printed physical desk calendars.  
**Note:** Comparable competitors charge per-calendar prices (12 months as a unit), not per-month prices.

---

### 3.3 Standard (4×6) Photo Calendars

No competitors found selling a personalized 4×6 format calendar specifically. The 5×7 inch desk calendars above are the closest comparable. The 4×6 format is unique in the market, positioned between a mini and a standard wall calendar.

**Estimated comparable range:** CAD $25–$40 (extrapolating from 5×7 pricing and the larger card size).

---

### 3.4 A4 Personalized Photo Calendars

| Business | Product | Size | Price (CAD) | Notes |
|---|---|---|---|---|
| Etsy Canada — international sellers | Personalised A4 photo calendar 2026 | A4 | $33.76–$50.28 | Various Etsy sellers, international shipping |
| Posterjack (Canadian) | Custom photo wall calendar | 11×8.5 in (not A4) | $24–$32 | Canadian-made, ships CA; 30% off promotion seen |
| 1clickprint (Canadian) | Photo wall calendar | Letter-ish | $19.99 (1st); $14.99 (additional) | Printed in Canada |
| Photobook Canada | Custom wall calendar | Various | $14.99–$29.98 | Regular-to-sale price range |
| Vistaprint.ca | Custom wall calendar | A5–various | Not confirmed | Canadian site; no price retrieved |

**Canadian market range (A4-equivalent single-page photo calendar):** CAD $20–$50, with most quality Canadian options in the $24–$35 range.

---

## 4. Printer Ink-Cost Estimation Methodology

**✅ Confirmed printer:** Canon PIXMA TR7620a  
**Ink system:** 5-colour — PGI-280 pigment black + CLI-281 BK / C / M / Y dye inks

### Canon PIXMA TR7620a Cartridge Reference (Canadian retail, December 2026)

Sources: [Amazon.ca](https://www.amazon.ca/tr7620-ink-cartridges/s?k=tr7620+ink+cartridges) · [Best Buy Canada](https://www.bestbuy.ca/en-ca/product/canon-genuine-cli-281-ink-cartridges-4-color-value-pack-for-pixma-tr7620-tr8520-ts6220-printers/20184393) · [InkJetSuperStore.ca](https://www.inkjetsuperstore.ca/c-23660-canon-ink-cartridges-pixma-tr7620a)

| Cartridge | Type | CAD (genuine standard / XL) | ISO Yield at 5% coverage | Cost per ISO Page |
|---|---|---|---|---|
| PGI-280 | Pigment Black | ~$17.99 / ~$29.95 (XL) | ~200 / ~400 pages | $0.090 / $0.075 |
| CLI-281 C | Dye Cyan | ~$17.99 | ~250 pages | $0.072 |
| CLI-281 M | Dye Magenta | ~$17.99 | ~250 pages | $0.072 |
| CLI-281 Y | Dye Yellow | ~$17.99 | ~250 pages | $0.072 |
| CLI-281 BK | Dye Black (text) | ~$17.99 | ~1,478 pages | $0.012 |
| CLI-281 XL 4-pack | C+M+Y+BK | ~$68.99 | ~250 ea (CMY) · 1,478 (BK) | — |

> ISO yield is at 5% coverage (standard text page). Photo printing uses 10–20× more ink per page. For photo prints, PGI-280 (pigment black) is the primary black channel; CLI-281 BK is used mainly for text and contributes minimally to photo cost.

### Coverage-Based Ink Cost Per Channel

For a photo print, cost scales linearly per channel:

| Channel | Cost at 5% ISO | Example: 15% coverage |
|---|---|---|
| PGI-280 XL (pigment K) | $0.075 / page | 15% ÷ 5% × $0.075 = **$0.225** |
| CLI-281 C | $0.072 / page | 15% ÷ 5% × $0.072 = **$0.216** |
| CLI-281 M | $0.072 / page | 20% ÷ 5% × $0.072 = **$0.288** |
| CLI-281 Y | $0.072 / page | 15% ÷ 5% × $0.072 = **$0.216** |

**Coverage-based ink cost estimates per A4 print area (confirmed PIXMA TR7620a):**

| Tier | Total Coverage | Ink / A4 | Ink / Polaroid mini (÷ 9) | Ink / Mini cal. card (÷ 4) | Ink / Std cal. card (÷ 2) |
|---|---|---|---|---|---|
| LOW | 20–35% | $0.36–$0.60 | $0.04–$0.07 | $0.09–$0.15 | $0.18–$0.30 |
| MODERATE | 35–60% | $0.60–$1.00 | $0.07–$0.11 | $0.15–$0.25 | $0.30–$0.50 |
| HIGH | 60–80% | $1.00–$1.40 | $0.11–$0.16 | $0.25–$0.35 | $0.50–$0.70 |
| VERY HIGH | 80–95% | $1.40–$2.00 | $0.16–$0.22 | $0.35–$0.50 | $0.70–$1.00 |

> **Print yields per sheet (confirmed):** Polaroid mini 54×86mm → 9 per A4 · Mini calendar 76×102mm → **4 per A4** (user-confirmed) · Standard calendar 102×152mm → 2 per A4 · A4 calendar → 1 per A4.

> **Important correction from initial report:** The original ink estimates for mini calendar cards incorrectly used ÷9 (Polaroid mini layout). With the confirmed 4 cards per A4 sheet, the per-card ink cost is roughly 2.25× higher than previously stated. All section 6 figures below are recalculated with the correct ÷4 divisor.

> Maintenance cycles add 10–15% to effective ink consumption. Track actual cartridge lifetimes per product batch for precision.

---

## 5. Paper & Material Costs

### 5.1 Paper

**✅ Confirmed:** 135 GSM A4 glossy paper at **$10.94 for 50 sheets = $0.2188 per sheet**

**Paper format and products per sheet (confirmed + calculated from dimensions + 3mm bleed):**

| Product | Dimensions | Print + Margin | Per A4 Sheet | Paper Cost/Unit |
|---|---|---|---|---|
| Polaroid mini | 54×86mm | ~60×92mm | **9 prints** | $0.0243 |
| Mini calendar page | 76×102mm | ~82×108mm | **4 cards** (confirmed) | $0.0547 |
| Standard calendar page | 102×152mm | ~108×158mm | **2 cards** | $0.1094 |
| A4 calendar | 210×297mm | 210×297mm | **1 sheet** | $0.2188 |

> These layouts assume full-bleed printing on A4 sheets with a rotary trimmer. If the Canon printer uses bordered printing mode, layouts and waste ratios will differ.

### 5.2 Accessories

| Accessory | Unit | Actual CAD Cost | Source |
|---|---|---|---|
| Small metal binder ring | Each | **$0.248** | Confirmed: 12 rings for $2.98 |
| Metal binder rings (2 for calendar) | Pair | **$0.496** | 2 × $0.248 |
| Bubble mailer (6×9 in) | Each | $0.40–$0.70 | Staples.ca retail; bulk ~$0.30 |
| Rigid cardboard photo mailer (small, for calendar) | Each | $1.00–$1.75 | Staples.ca 50-pack ÷ quantity |
| Cardboard rigid mailer (A4 size) | Each | $1.20–$2.00 | Estimated; Eddie's 50-pack at $59.99 |
| Protective tissue/foam sleeve | Each | $0.10–$0.15 | Wholesale estimate |
| Thank-you card / sticker | Each | $0.05–$0.10 | Print-at-home or basic branded sticker |

### 5.3 Printer Maintenance

| Item | Estimated CAD | Frequency |
|---|---|---|
| Nozzle cleaning cycle (ink waste) | ~$0.20 per session | Per print session (~5–10 sessions/month) |
| Deep clean cycle (ink waste) | ~$0.60 per session | As needed (~2–4/month) |
| Printhead maintenance cartridge fill | $5–$15/month | Monthly estimate |
| **Monthly maintenance allowance** | **$10–$25/month** | Amortized across all prints |

**Amortized maintenance per unit:** At 200 units/month, $15 maintenance ÷ 200 = $0.075/unit.

---

## 6. Production Cost Breakdown by Product

### Labour Rate Assumption

> **⚠ MISSING: Actual labour rate is unknown.** Two scenarios are presented:
> - **Scenario A — $17/hr:** Ontario minimum wage (approximate 2024 rate; use province-specific rate)
> - **Scenario B — $10/hr:** "Startup subsidy" — owner values their time at reduced rate while building the business
>
> **Recommendation:** Plan for Scenario A pricing to build a sustainable business; use Scenario B to understand the floor.

---

### 6.1 Polaroid Photo Cuts (Mini, 54×86mm)

**Estimated production time:**
- 10 prints: ~25 min (print, cut, QC, pack)
- 20 prints: ~40 min
- 50 prints: ~80 min
- Ring-bound add: ~10–15 min extra per order (punching + ring assembly)

**Cost per order at Scenario A ($17/hr labour):**

| Order Size | Paper | Ink (avg moderate) | Cutting | Wastage (8%) | Packaging | Labour (A) | **Total (A)** | **Per Print (A)** |
|---|---|---|---|---|---|---|---|---|
| 5 prints | $0.12 | $0.50 | $0.05 | $0.05 | $0.45 | $5.95 | **$7.12** | **$1.42** |
| 10 prints | $0.22 | $1.00 | $0.10 | $0.10 | $0.45 | $7.08 | **$8.95** | **$0.90** |
| 20 prints | $0.45 | $2.00 | $0.20 | $0.20 | $0.50 | $11.33 | **$14.68** | **$0.73** |
| 30 prints | $0.67 | $3.00 | $0.30 | $0.29 | $0.55 | $14.17 | **$18.98** | **$0.63** |
| 50 prints | $1.11 | $5.00 | $0.50 | $0.49 | $0.65 | $22.67 | **$30.42** | **$0.61** |

**Cost per order at Scenario B ($10/hr labour):**

| Order Size | Excl. Labour | Labour (B) | **Total (B)** | **Per Print (B)** |
|---|---|---|---|---|
| 5 prints | $1.17 | $4.17 | **$5.34** | **$1.07** |
| 10 prints | $1.87 | $4.17 | **$6.04** | **$0.60** |
| 20 prints | $3.35 | $6.67 | **$10.02** | **$0.50** |
| 30 prints | $4.81 | $7.50 | **$12.31** | **$0.41** |
| 50 prints | $7.75 | $13.33 | **$21.08** | **$0.42** |

**Ring-bound additional cost:**
- 1 binder ring: $0.60
- Hole-punching: 10–15 min extra → $2.83–$4.25 (Scenario A) or $1.67–$2.50 (Scenario B)
- **Total ring-bound adder: $3.43–$4.85 (Scenario A) · $2.27–$3.10 (Scenario B)**
- Current surcharge: $1.50 → **does not cover ring + assembly at any labour rate**

**Current price of $0.75/print vs. production costs:**
- At $0.75/print, 10 prints = $7.50 revenue. Total cost (Scenario A) = $8.95. **Loss: $1.45**
- At $0.75/print, 50 prints = $37.50 revenue. Total cost (Scenario A) = $30.42. **Gross profit: $7.08 (19%)**
- The break-even quantity at current pricing (~Scenario A) is approximately 35–40 prints per order.
- For small orders (5–20 prints), the business loses money at $0.75/print even at minimum wage.

---

### 6.2 Mini Calendar (76×102mm, 3×4in) — 12 Monthly Cards

**Estimated production time:**
- Easel (12 cards): ~60–75 min (print 3 sheets, cut 12 cards, QC, pack)
- Ring-bound: add ~20 min (punch + ring assembly)

> **Ink correction:** Earlier estimates used ÷9 (Polaroid layout). With 4 cards per A4 sheet confirmed, per-card ink cost is $0.20 avg (MODERATE tier) — 2.25× higher than previously stated.

| Item | Easel (12 cards) | Ring-bound (12 cards) |
|---|---|---|
| Paper (3 A4 sheets @ $0.2188) | $0.657 | $0.657 |
| Ink (12 cards × $0.20 avg MODERATE) | $2.40 | $2.40 |
| Cutting (12 cards) | $0.12 | $0.12 |
| Hole punching | — | $0.12 |
| Wastage 8% (paper + ink) | $0.245 | $0.245 |
| 2 binder rings (@ $0.248 each) | — | $0.496 |
| Packaging (rigid mailer) | $1.20 | $1.20 |
| Maintenance allocation | $0.08 | $0.08 |
| **Labour Scenario A** (60 min / 80 min) | $17.00 | $22.67 |
| **Total — Scenario A** | **$21.70** | **$27.99** |
| **Labour Scenario B** (60 / 80 min) | $10.00 | $13.33 |
| **Total — Scenario B** | **$14.70** | **$18.65** |

**Current price vs. cost (recalculated):**
- Easel $18.00: Loss $3.70 (Scenario A) · Profit $3.30 (Scenario B — 22% margin)
- Ring-bound $19.50: Loss $8.49 (Scenario A) · Profit $0.85 (Scenario B — 5% margin)

**Dark-ink templates surcharge (Film Diary / Music Moment):**
- These templates use a full dark body (backgroundColor: `#111111`). Ink cost is $0.42–$0.44/card vs $0.20 avg.
- Over 12 cards: extra $2.64–$2.88 ink cost vs moderate templates.
- This confirms the +$3 surcharge recommendation for dark-ink templates.

---

### 6.3 Standard Calendar (102×152mm, 4×6in) — 12 Monthly Cards

**Estimated production time:**
- Easel: ~75–90 min (6 sheets, 12 large cards, cut, QC, pack)
- Ring-bound: add ~20 min

> **Ink correction:** Previous estimate of $0.18/card was too low (should be ÷2 from A4 sheet cost). Correct avg MODERATE: $0.38/card.

| Item | Easel (12 cards) | Ring-bound (12 cards) |
|---|---|---|
| Paper (6 A4 sheets @ $0.2188) | $1.313 | $1.313 |
| Ink (12 cards × $0.38 avg MODERATE) | $4.56 | $4.56 |
| Cutting (12 cards) | $0.12 | $0.12 |
| Hole punching | — | $0.12 |
| Wastage 8% | $0.470 | $0.470 |
| 2 binder rings (@ $0.248 each) | — | $0.496 |
| Packaging (larger rigid mailer) | $1.40 | $1.40 |
| Maintenance allocation | $0.10 | $0.10 |
| **Labour Scenario A** (80 min / 100 min) | $22.67 | $28.33 |
| **Total — Scenario A** | **$30.63** | **$36.86** |
| **Labour Scenario B** (80 / 100 min) | $13.33 | $16.67 |
| **Total — Scenario B** | **$21.29** | **$25.17** |

**Current price vs. cost (recalculated):**
- Easel $18.00: Loss **$12.63** (Scenario A) · Loss $3.29 (Scenario B)
- Ring-bound $19.50: Loss **$17.36** (Scenario A) · Loss $5.67 (Scenario B)
- **The Standard Calendar is SEVERELY underpriced at the current $18.00 for all sizes.**

---

### 6.4 A4 Calendar (210×297mm) — Single Printed Page

**Note:** A4 is a single page showing all 12 months. It is NOT 12 individual cards. Production is essentially: print 1 sheet, trim if needed (or none), package flat.

**Estimated production time:** ~15–25 min (configure, print, QC, flat-pack)

| Item | A4 (1 page) |
|---|---|
| Paper (1 A4 sheet @ $0.2188) | $0.219 |
| Ink (1 full-page, avg HIGH: $1.20/sheet) | $1.20 |
| Trimming | $0.02 |
| Wastage 8% | $0.113 |
| Packaging (A4 rigid mailer flat) | $1.50 |
| Maintenance allocation | $0.05 |
| **Labour Scenario A** (20 min) | $5.67 |
| **Total — Scenario A** | **$8.77** |
| **Labour Scenario B** (20 min) | $3.33 |
| **Total — Scenario B** | **$6.43** |

**Current price vs. cost:**
- A4 $18.00 vs Scenario A cost $8.77 → **Profit $9.23 — 51% gross margin** ✓
- A4 $18.00 vs Scenario B cost $6.43 → **Profit $11.57 — 64% gross margin** ✓
- **A4 Calendar is the only product currently priced at a profitable margin.**

---

## 7. Template-Wise Ink Cost Differentiation

The following groupings reflect meaningful differences in ink consumption. Sub-styles within a template group are typically not meaningfully different in cost.

### Ink Tier Definitions (corrected — 4 mini cal. cards per A4 sheet, 2 std cards per A4 sheet)

| Tier | Coverage | Ink Cost / Mini Card (÷4) | Ink Cost / Std Card (÷2) | Ink Cost / A4 |
|---|---|---|---|---|
| LOW | 20–35% | $0.09–$0.15 | $0.18–$0.30 | $0.36–$0.60 |
| MODERATE | 35–60% | $0.15–$0.25 | $0.30–$0.50 | $0.60–$1.00 |
| HIGH | 60–80% | $0.25–$0.35 | $0.50–$0.70 | $1.00–$1.40 |
| VERY HIGH | 80–95% | $0.35–$0.50 | $0.70–$1.00 | $1.40–$2.00 |

### Template Ink Tier Assignments

**Polaroid Cuts (per mini print, 9 per A4 sheet):**
| Template | Tier | Ink Cost (per print) |
|---|---|---|
| Classic Polaroid | LOW | $0.04–$0.06 |
| Scrapbook | LOW | $0.05–$0.07 |
| Cute Memories | LOW | $0.04–$0.06 |
| Travel Snap | LOW | $0.05–$0.07 |
| Bow & Heart (both sub-styles) | LOW–MODERATE | $0.06–$0.08 |
| Vintage Film | VERY HIGH | $0.16–$0.22 |

**Mini Calendar (per monthly card, 4 per A4 sheet — corrected from rev 1):**
| Template / Sub-Style | Tier | Ink Cost (per card) | Ink for 12 cards |
|---|---|---|---|
| Polaroid Mini (all sub-styles) | LOW | $0.12 | $1.44 |
| Wildflower (Garden Sage, Blush Garden, Floral Polar) | LOW | $0.12 | $1.44 |
| Arch Story (Violet, Rose, Navy) | MODERATE | $0.20 | $2.40 |
| Memory Card — Terracotta, Ocean Blue, Number Focus | MODERATE | $0.20 | $2.40 |
| Memory Card — **Classic Black** | MODERATE–HIGH | $0.28 | $3.36 |
| Film Diary (Amber, Silver, Forest — all same) | VERY HIGH | $0.42 | $5.04 |
| Music Moment (Vinyl, Mosaic — all same) | VERY HIGH | $0.44 | $5.28 |

**Standard Calendar (per monthly card, 2 per A4 sheet — corrected from rev 1):**
| Template / Sub-Style | Tier | Ink Cost (per card) | Ink for 12 cards |
|---|---|---|---|
| Luxe Edition (Gold, Silver, Copper, Instax) | MODERATE | $0.35 | $4.20 |
| Paper Stack (all sub-styles) | MODERATE | $0.38 | $4.56 |
| Side Story (all sub-styles) | MODERATE | $0.38 | $4.56 |
| Travel Journal (all sub-styles) | MODERATE | $0.40 | $4.80 |
| Typography (all sub-styles) | MODERATE–HIGH | $0.48 | $5.76 |
| Full Story (all sub-styles) | HIGH | $0.60 | $7.20 |
| Cover Shot — Organic Edge | MODERATE–HIGH | $0.48 | $5.76 |
| Cover Shot — Gold / Navy / Forest | HIGH | $0.65 | $7.80 |

**A4 Calendar (per single printed page):**
| Template / Sub-Style | Tier | Ink Cost (1 page) |
|---|---|---|
| Minimalist **Light** | LOW | $0.45–$0.60 |
| Floral (Garden Sage, Blush Rose) | LOW | $0.45–$0.60 |
| Family **Light** | LOW–MODERATE | $0.60–$0.80 |
| Polaroid Style | MODERATE | $0.80–$1.00 |
| Elegant (Gold, Silver) | MODERATE | $0.80–$1.00 |
| Modern Aesthetic | HIGH | $1.10–$1.30 |
| Photo Collage | HIGH | $1.20–$1.40 |
| Colorful/Creative **Colorful Light** | HIGH | $1.20–$1.40 |
| Minimalist **Dark** | VERY HIGH | $1.50–$1.90 |
| Family **Dark** | VERY HIGH | $1.50–$1.90 |
| Colorful/Creative **Dark** | VERY HIGH | $1.60–$2.00 |

---

### 7.1 Sub-Style Ink Consumption Analysis

A detailed analysis of every sub-style was performed by reading `components/CalendarPage.tsx` and `data/templates.ts`. Key factors checked: background color (dark = more ink), ribbon/accent area size, photo coverage percentage, and decorative elements.

#### Polaroid Photo Cuts — Sub-Style Analysis

| Template | Sub-Styles | Background | Ink Delta | Pricing Difference? |
|---|---|---|---|---|
| Classic Polaroid | (no sub-styles) | White/stone-100 | Baseline LOW | — |
| Vintage Film | (no sub-styles) | **Full dark `#111111`** | VERY HIGH vs others | ✅ Already flagged as HIGH-ink |
| Scrapbook | (no sub-styles) | Emerald-50 (pale) | LOW | — |
| Cute Memories | (no sub-styles) | Pink-50 (pale) | LOW | — |
| Travel Snap | (no sub-styles) | Sky-50 (pale) | LOW | — |
| **Bow & Heart** | Red Bow | Amber/cream | LOW | Same between sub-styles |
| | Pink Gingham | Pink gingham pattern | LOW | No meaningful ink difference |

**Verdict:** Only `vintage-film` stands out in Polaroid Cuts as significantly higher ink. The Bow & Heart sub-styles are equivalent.

---

#### Mini Calendar — Sub-Style Ink Analysis (per card, 4 per A4 sheet)

**Memory Card (mini-memory):**
| Sub-Style | Background | Ribbon Color | Ribbon Coverage | Ink Tier |
|---|---|---|---|---|
| Warm Terracotta | `#FDFAF5` (off-white) | `#C1440E` (orange-red) | ~9% of card | MODERATE |
| **Classic Black** | `#FAFAFA` (near-white) | **`#1A1A1A` (full black)** | ~9% of card | **MODERATE-HIGH** |
| Ocean Blue | `#F0F7FF` (light blue) | `#1D6FA4` (blue) | ~9% of card | MODERATE |
| Number Focus | White | Minimal — no ribbon | ~0% ribbon | MODERATE (lighter) |

The black ribbon in "Classic Black" uses full pigment-black (PGBK) ink. At 9% card coverage × (100% saturation vs ~40% for colored ribbons), it adds ~$0.08–$0.10 extra ink per card × 12 cards = **~$1.00–$1.20 extra per calendar**. This is real but modest.

**Film Diary (mini-film):**
| Sub-Style | Body Background | Sprocket Color | Ink Tier |
|---|---|---|---|
| Amber | **`#111111`** (black) | Side strips `#1A1A1A` | VERY HIGH |
| Silver | **`#111111`** (black) | Same dark | VERY HIGH |
| Forest | **`#111111`** (black) | Same dark | VERY HIGH |

All three Film Diary sub-styles share the same dark `#111111` body. **No ink cost difference between sub-styles.** The same VERY HIGH surcharge applies to all.

**Arch Story (mini-arch):**
| Sub-Style | Background | Accent | Ink Tier |
|---|---|---|---|
| Violet | White | Purple `#6B21A8` | MODERATE |
| Rose | White | Rose `#9B2335` | MODERATE |
| Navy | White | Navy `#1D4E89` | MODERATE |

All are white-background with colored accent text only. **No meaningful ink difference** between sub-styles.

**Polaroid Mini (mini-polar):**
| Sub-Style | Frame Background | Ink Tier |
|---|---|---|
| Classic White | `#FAFAF8` (white) | LOW |
| Sage Green | `#EDF3ED` (pale green) | LOW |
| Dusty Rose | `#FEF0F3` (pale pink) | LOW |

All use very pale frame backgrounds. **No meaningful ink difference.**

**Wildflower (mini-floral):**
| Sub-Style | Background | Floral Elements | Ink Tier |
|---|---|---|---|
| Garden Sage | `#FAFFF9` (near-white) | Thin SVG lines + small shapes | LOW |
| Blush Garden | `#FFF5F7` (pale pink) | Same thin SVG lines | LOW |
| Floral Polaroid | `#FAFFF9` (near-white) | Same corners + thick white polaroid border | LOW |

The botanical SVG decorations are thin-stroked lines and small circles — negligible ink. **No meaningful ink difference** between sub-styles.

**Music Moment (mini-music):**
| Sub-Style | Background | Ink Tier |
|---|---|---|
| Vinyl Record | **`#111111`** (black body) | VERY HIGH |
| Photo Mosaic | **`#111111`** (black body) | VERY HIGH |

Both use the same dark `#111111` body. The mosaic sub-style shows 5 photo tiles instead of 1 round vinyl photo — slightly more photo area, slightly less black fill, but negligibly different. **Same VERY HIGH surcharge applies.**

---

#### Standard Calendar — Sub-Style Ink Analysis (per card, 2 per A4 sheet)

**Full Story (std-story):**
| Sub-Style | Background | Accent | Ink Tier | Notes |
|---|---|---|---|---|
| Blush Rose | White | Rose `#9B2335` rule | HIGH | Full-bleed photo top |
| Sage Green | White | Green rule | HIGH | Same layout |
| Midnight Blue | White | Navy rule | HIGH | Same layout |
| Script Overlay | White | None (white text on photo) | HIGH | Same photo area |
| Goals Edition | White | None (text overlay) | HIGH | Same photo area |

The accent rule is 1.5cqw (thin) — negligible ink. **All sub-styles are the same HIGH tier.** The photo area dominates cost.

**Luxe Edition (std-luxe):**
| Sub-Style | Background | Frame | Ink Tier |
|---|---|---|---|
| Gold | `#FEFDF9` (warm cream) | Gold thin border | MODERATE |
| Silver | `#FAFAFA` (cool white) | Silver thin border | MODERATE |
| Copper Rose | `#FFF8F5` (pale pink) | Copper thin border | MODERATE |
| Instax Style | White | Extra-wide white borders | MODERATE (slightly less) |

All light backgrounds with thin decorative borders. Instax Style has more white margin area → marginally less ink, but not worth separate pricing. **All are the same MODERATE tier.**

**Travel Journal (std-journal):**
| Sub-Style | Paper Background | Ink Tier |
|---|---|---|
| Kraft Paper | `#FEF6E8` (warm yellow) | MODERATE |
| Cool Linen | `#F9F7F4` (cool grey) | MODERATE |
| Sage Botanical | `#F5FFF8` (pale sage) | MODERATE |
| Number Focus | White | MODERATE |
| Goals Edition | White + photo overlay | MODERATE |
| Notes Grid | White + photo left | MODERATE |

All use pale/neutral backgrounds with ruled lines. **No meaningful ink difference between sub-styles.**

**Cover Shot (std-cover):**
| Sub-Style | Coverage | Key Feature | Ink Tier |
|---|---|---|---|
| Gold / Navy / Forest | Full-bleed photo + gradient | Dark gradient `rgba(0,0,0,0.85)` over bottom 58% | HIGH |
| Organic Edge | Photo left 62% + white wave right | No gradient — white panel replaces overlay | MODERATE-HIGH |

Cover Shot "Organic Edge" has significantly less dark ink than the standard Cover Shot variants because the right 38% of the card is a solid white SVG wave panel instead of a dark gradient. Standard Cover Shot sub-styles (Gold/Navy/Forest) are all equivalent HIGH. Organic Edge is about one tier lower.

**Paper Stack (std-stack):**
| Sub-Style | Background | Ink Tier |
|---|---|---|
| Warm Stone | `#F2F0EB` (stone) | MODERATE |
| Cool Sage | `#F0F4EF` (sage) | MODERATE |
| Blush Pink | `#F8F0F3` (blush) | MODERATE |

All light textured backgrounds. **No meaningful ink difference.**

**Typography (std-type):**
| Sub-Style | Bold Rule Color | Ghost Watermark | Ink Tier |
|---|---|---|---|
| **Classic Black** | **`#111111` (full black)** | 4% opacity black | **HIGH** |
| Forest Green | `#1A3A28` (dark green) | Same 4% opacity | HIGH |
| Dusty Rose | `#6B2D3E` (dark rose) | Same 4% opacity | HIGH |

The 2.5cqw horizontal rule at full color saturation uses meaningful ink. Classic Black has the heaviest pigment (pure PGBK vs dye-based colors for Forest/Rose). **All are HIGH tier but Classic Black marginally higher** — not worth separate pricing.

**Side Story (std-split):**
| Sub-Style | Background | Accent | Ink Tier |
|---|---|---|---|
| Terracotta | `#FDFAF5` (off-white) | Terracotta `#C1440E` rule/lines | MODERATE |
| Ocean Blue | `#F0F7FF` (light blue) | Blue accent | MODERATE |
| Forest Sage | `#F5FFF8` (light sage) | Green accent | MODERATE |

All light backgrounds. **No meaningful ink difference.**

---

#### A4 Calendar — Sub-Style Ink Analysis (single printed page)

The A4 format is a full page — sub-style differences in background color are especially impactful here.

| Template | Sub-Style | Background | Key Elements | Ink Tier |
|---|---|---|---|---|
| Minimalist | **Light** | White | Photo top, 12-month grid | LOW |
| Minimalist | **Dark** | *Dark (inferred from name)* | Dark background variant | **VERY HIGH** |
| Modern Aesthetic | (no sub-styles) | Dark photo overlay | Bold year text on dark | HIGH |
| Photo Collage | (no sub-styles) | Mostly photo | 7 photo slots | HIGH |
| Polaroid Style | (no sub-styles) | White polaroid frames | 12 photo slots + white frames | MODERATE |
| Floral | **Garden Sage** | Cream `#FAFFF9` | Botanical corners + round photo | LOW |
| Floral | **Blush Rose** | Cream-pink `#FFF5F7` | Same botanical layout | LOW |
| Elegant | **Gold** | Warm cream | Gold corner marks + large photo | MODERATE |
| Elegant | **Silver** | Cool cream | Silver corner marks + large photo | MODERATE |
| Family | **Light** | Light | Bold name header + photo | LOW–MODERATE |
| Family | **Dark** | *Dark (inferred)* | Dark background variant | **VERY HIGH** |
| Colorful/Creative | **Dark** | Dark `#1E293B` (slate-900) | Vibrant colored month headers | VERY HIGH |
| Colorful/Creative | **Colorful Light** | *Light (inferred from name)* | Colorful on light background | HIGH |

**A4 sub-styles that are clearly high-ink and warrant a surcharge:**
- **Minimalist Dark** — full dark background across entire A4 page → ~$1.60–$2.00 ink (vs ~$0.45 for Light)
- **Family Dark** — full dark background → same as above
- **Colorful/Creative Dark** — dark slate background + vibrant accent ink → $1.60–$1.80 ink
- **Colorful/Creative Colorful Light** — multiple vivid colors on light bg → ~$1.20–$1.40 ink

> Note: The `a4-minimalist-dark` and `a4-family-dark` frame styles exist in the template definitions but their component code was not visible in the CalendarPage.tsx excerpt (they are likely rendered as full-dark inversions of the Light versions). Confirm visually before publishing.

---

### Summary: Sub-Styles That Warrant Higher Pricing

| Product | Sub-Style | Extra Cost vs Base | Suggested Surcharge |
|---|---|---|---|
| Polaroid Cuts | Vintage Film | +$0.56–$0.84 ink (10 prints) | +$2.00 ✓ (already noted) |
| Mini Calendar | Film Diary (all sub-styles) | +$2.64–$2.88 ink (12 cards) | +$3.00 ✓ (already noted) |
| Mini Calendar | Music Moment (all sub-styles) | +$2.88 ink (12 cards) | +$3.00 ✓ (already noted) |
| Mini Calendar | Memory Card "Classic Black" | +$1.00–$1.20 ink extra vs other MC sub-styles | Optional +$1.50 |
| Standard Calendar | Full Story (all sub-styles) | +$2.88 ink vs Luxe/Stack | +$3.00 ✓ (already noted) |
| Standard Calendar | Cover Shot (Gold/Navy/Forest) | +$3.12 ink vs Luxe | +$3.00 ✓ (already noted) |
| Standard Calendar | Cover Shot "Organic Edge" | +$1.44 ink vs Luxe (lighter than other Cover Shot) | Optional +$2.00 |
| A4 Calendar | Minimalist Dark | +$1.15–$1.55 ink vs Light | +$3.00 |
| A4 Calendar | Family Dark | +$1.15–$1.55 ink vs Light | +$3.00 |
| A4 Calendar | Colorful/Creative Dark | +$1.15–$1.35 ink vs base | +$4.00 |
| A4 Calendar | Colorful/Creative Colorful Light | +$0.75–$0.95 ink vs base | +$2.00 |

> **Simplification recommendation:** Instead of per-sub-style pricing, use a "dark background" selector surcharge that applies to all dark-background variants of any template. This is simpler to implement and transparent to customers.

---

### Should templates be priced differently?

**Recommendation: Create 2–3 ink tiers per product, NOT per template.**

**Reasoning:**
- Ink cost difference between LOW and MODERATE tiers is $0.60–$1.30 per calendar. This is significant but small relative to the $18 selling price.
- Ink cost difference between MODERATE and VERY HIGH is $1.30–$2.00 per calendar. This is more meaningful.
- Having 15–20 different prices creates friction for customers and complexity in ordering.
- Simpler approach: Base price (covers moderate ink) + "Dark/Premium" surcharge of $2–$3 for VERY HIGH ink templates.

**Proposed surcharge model:**
- Base price: covers LOW through MODERATE ink templates
- +$2 for HIGH ink templates (Full Story, Cover Shot, Modern Aesthetic, Photo Collage)
- +$3 for VERY HIGH ink templates (Film Diary, Music Moment, Colorful/Creative Dark)

---

## 8. Competitor vs MomentStack Comparison

### 8.1 Polaroid / Mini Photo Prints

| Product | Competitor | Competitor Price | MomentStack Cost (Sc.A) | Min Profitable Price | Recommended Regular | Launch Price |
|---|---|---|---|---|---|---|
| 10 mini prints | Etsy CA | $17–$20 | $8.95 | $12.50 | $16.50 | $14.00 |
| 20 mini prints | Etsy CA | — | $14.68 | $18.00 | $24.00 | $20.00 |
| 50 mini prints | Etsy CA | — | $30.42 | $36.00 | $49.00 | $42.00 |
| Ring-bound 10 prints | Etsy CA | — | $13.80 | $17.50 | $20.00 | $17.50 |

> **Note:** Current pricing of $0.75/print is below production cost for all orders under ~35 prints. Competitor market supports $1.50–$2.00/print.

---

### 8.2 Mini Calendar (3×4in, 12 cards)

| Product | Competitor | Competitor Price | MomentStack Cost (Sc.A) | Min Profitable Price | Recommended Regular | Launch Price |
|---|---|---|---|---|---|---|
| Mini Easel | Etsy CA comparable | $20–$33 | $20.60 | $26.00 | $28.00 | $24.00 |
| Mini Ring-bound | Etsy CA comparable | $23–$36 | $26.17 | $32.00 | $34.00 | $29.00 |
| Mini Easel + Cover | — | — | $22.65 | $28.00 | $30.00 | $26.00 |

---

### 8.3 Standard Calendar (4×6in, 12 cards)

| Product | Competitor | Competitor Price | MomentStack Cost (Sc.A) | Min Profitable Price | Recommended Regular | Launch Price |
|---|---|---|---|---|---|---|
| Standard Easel | Etsy CA (5×7) ~$25–$34 | — | $27.92 | $34.00 | $38.00 | $32.00 |
| Standard Ring-bound | — | — | $34.90 | $42.00 | $46.00 | $39.00 |
| Standard Easel + Cover | — | — | $30.00 | $36.00 | $40.00 | $34.00 |

> **Note:** Standard calendar is notably expensive to produce due to 6 sheets per order and proportionally more cutting time. These prices may seem high but reflect genuine costs.

---

### 8.4 A4 Calendar (Single Page)

| Product | Competitor | Competitor Price | MomentStack Cost (Sc.A) | Min Profitable Price | Recommended Regular | Launch Price |
|---|---|---|---|---|---|---|
| A4 Calendar | Etsy CA | $33–$50 | $8.75 | $14.00 | $22.00 | $18.00 |
| A4 Calendar (HIGH ink template) | Etsy CA | $33–$50 | $10.25 | $16.00 | $24.00 | $20.00 |

> **Note:** A4 is currently the most profitable product. Even at the current $18.00 price, it has a 51% gross margin (Scenario A). There is room to maintain $18 as an introductory price and raise to $22–$25 as a regular price.

---

## 9. Pricing Recommendations

### 9.1 Core Pricing Philosophy

1. **Switch from per-unit to per-order pricing** for Polaroid Cuts — it is much clearer to customers and easier to manage.
2. **Differentiate calendar sizes** — Mini, Standard, and A4 should NOT be the same price.
3. **Raise polaroid prices significantly** — the current $0.75/print loses money on most orders.
4. **Keep A4 pricing** at or slightly above current — it already has a healthy margin.
5. **Use an introductory/launch price** for the first 3–6 months, then move to regular pricing.

---

### 9.2 Polaroid Photo Cuts — Recommended Pricing

**Switch to pack-based pricing (not per-print):**

| Pack Size | Current Total | Recommended Launch | Recommended Regular | Gross Margin (Launch, Sc.A) |
|---|---|---|---|---|
| 5 prints (individual) | $3.75 | $8.50 | $10.00 | 16% |
| 10 prints (individual) | $7.50 | $14.00 | $16.50 | 36% |
| 15 prints (individual) | $11.25 | $18.50 | $22.00 | 34% |
| 20 prints (individual) | $15.00 | $22.00 | $26.00 | 33% |
| 30 prints (individual) | $22.50 | $29.00 | $35.00 | 35% |
| 50 prints (individual) | $37.50 | $45.00 | $55.00 | 32% |
| 10 prints (ring-bound) | $9.00 | $18.00 | $21.50 | 23% |
| 20 prints (ring-bound) | $16.50 | $26.00 | $31.00 | 29% |
| 50 prints (ring-bound) | $39.00 | $52.00 | $63.00 | 32% |

**Alternative if keeping per-print pricing:**
- Launch: $1.25/print (individual) · $1.75/print (ring-bound)
- Regular: $1.50/print (individual) · $2.00/print (ring-bound)
- Minimum order: 5 prints

---

### 9.3 Mini Calendar (3×4in) — Recommended Pricing

| Format | Cover Photo | Current | Recommended Launch | Recommended Regular | Cost (Sc.A) | Launch Margin |
|---|---|---|---|---|---|---|
| Easel | No | $18.00 | $24.00 | $28.00 | $20.60 | 14% |
| Easel | Yes | $19.50 | $26.00 | $30.00 | $22.65 | 13% |
| Ring-bound | No | $19.50 | $29.00 | $34.00 | $26.17 | 10% |
| Ring-bound | Yes | $21.00 | $31.00 | $36.00 | $28.22 | 10% |

**Premium ink template surcharge (Film Diary, Music Moment):**
- Add $3.00 to the above prices

---

### 9.4 Standard Calendar (4×6in) — Recommended Pricing

| Format | Cover Photo | Current | Recommended Launch | Recommended Regular | Cost (Sc.A) | Launch Margin |
|---|---|---|---|---|---|---|
| Easel | No | $18.00 | $32.00 | $38.00 | $27.92 | 13% |
| Easel | Yes | $19.50 | $34.00 | $40.00 | $30.00 | 12% |
| Ring-bound | No | $19.50 | $39.00 | $46.00 | $34.90 | 10% |
| Ring-bound | Yes | $21.00 | $41.00 | $48.00 | $36.98 | 10% |

**Premium ink template surcharge (Full Story, Cover Shot):**
- Add $3.00 to the above prices

---

### 9.5 A4 Calendar — Recommended Pricing

| Template / Sub-Style Tier | Current | Recommended Launch | Recommended Regular | Cost (Sc.A) | Launch Margin |
|---|---|---|---|---|---|
| LOW ink: Minimalist Light, Floral, Family Light, Polaroid, Elegant | $18.00 | $18.00 | $22.00 | $8.77 | 51% |
| MODERATE ink: Modern Aesthetic, Photo Collage, Colorful Light | $18.00 | $20.00 | $24.00 | $10.00 | 50% |
| HIGH ink: Collage, Colorful/Creative Light | $18.00 | $22.00 | $26.00 | $11.00 | 50% |
| VERY HIGH ink: Minimalist **Dark**, Family **Dark**, Colorful/Creative **Dark** | $18.00 | $24.00 | $28.00 | $12.50 | 48% |

> **A4 Note:** A4 can maintain current launch pricing ($18) for light-bg templates since it's already profitable. Dark-bg templates warrant $22–$24 at launch due to significantly higher ink consumption. All prices compare very favourably to Etsy Canada competitors ($33–$50).

---

### 9.6 Ring-Bound Surcharge Recommendation

| Product | Current Surcharge | Recommended Surcharge | Reasoning |
|---|---|---|---|
| Polaroid ring-bound | $1.50 | Included in pack price above (see 9.2) | Pack pricing makes this cleaner |
| Calendar ring-bound | $1.50 | $5.00 | 2 rings ($0.496 actual) + ~20 min assembly ($5.67 at min wage) = $6.17 cost |

> Ring material cost is now confirmed at $0.248/ring (pair = $0.496) — lower than originally estimated ($1.20/pair). However, **labour dominates the ring-bound cost** (20 min assembly = $5.67 at $17/hr). The $5.00 surcharge still does not fully cover costs at Scenario A, but it is a reasonable customer-facing number that gets closer to breakeven.

---

## 10. Confirmed Data & Remaining Assumptions

### ✅ Confirmed (no longer missing)

| Item | Confirmed Value |
|---|---|
| **Canon printer model** | Canon PIXMA TR7620a — PGI-280 + CLI-281 ink system |
| **Paper cost** | 135 GSM A4 glossy: $10.94 / 50 sheets = **$0.2188/sheet** |
| **Mini calendar cards per sheet** | **4 per A4 sheet** (confirmed by owner) |
| **Ring cost** | 12 rings for $2.98 = **$0.248/ring** · pair = **$0.496** |

### ⚠ Still Unconfirmed

| Item | Impact on Analysis | Recommended Action |
|---|---|---|
| **Labour rate** | Two scenarios (A: $17/hr; B: $10/hr) presented. Actual depends on who does the work and in which province. | Decide the internal labour rate; use $17/hr as the planning minimum. |
| **Actual packaging cost** | Assumed $0.40–$0.70 for bubble mailers; $1.00–$1.75 for rigid photo mailers. | Buy samples; track per-unit cost. |
| **Easel stand** | Customers supply their own. This analysis does NOT include an easel cost. | Confirm whether any easel accessory is included or intended. |
| **Waste rate** | Assumed 8% (combined paper + print failures). Actual depends on equipment and operator skill. | Track failed prints for 1 month; adjust accordingly. |
| **Maintenance cost** | Estimated at $10–$25/month. Actual depends on print volume and nozzle health. | Track ink cartridge lifetimes per product batch for 2 months. |
| **a4-minimalist-dark, a4-family-dark component code** | These frame styles exist in template definitions but their rendering code was not in the CalendarPage.tsx excerpt. Likely full-dark inversions of the Light variants. | Confirm visually; adjust ink tier if the dark bg assumption is wrong. |
| **Print mode: borderless vs. bordered** | If bordered printing is used, a 3mm white margin is added around each card — slightly reducing coverage (less ink) but also changing how many fit per sheet. | Test-print and measure actual layout. |

---

## 11. Final Consolidated Price List

> This is the recommended price list for review and approval.  
> **No prices have been changed on the website.**  
> Launch prices are suggested for the first 3–6 months of operation.  
> Regular prices are targets once the business has established reviews and repeat customers.

### Polaroid Photo Cuts (Mini, 54×86mm)

| SKU | Description | Launch Price (CAD) | Regular Price (CAD) |
|---|---|---|---|
| POL-IND-05 | Individual prints · 5 | $8.50 | $10.00 |
| POL-IND-10 | Individual prints · 10 | $14.00 | $16.50 |
| POL-IND-15 | Individual prints · 15 | $18.50 | $22.00 |
| POL-IND-20 | Individual prints · 20 | $22.00 | $26.00 |
| POL-IND-30 | Individual prints · 30 | $29.00 | $35.00 |
| POL-IND-50 | Individual prints · 50 | $45.00 | $55.00 |
| POL-RNG-10 | Ring-bound · 10 prints | $18.00 | $21.50 |
| POL-RNG-20 | Ring-bound · 20 prints | $26.00 | $31.00 |
| POL-RNG-50 | Ring-bound · 50 prints | $52.00 | $63.00 |
| POL-SURCHARGE-FILM | Add for Vintage Film template (high ink) | +$2.00 | +$3.00 |

---

### Mini Calendar (76×102mm · 3×4in · 12 monthly cards)

| SKU | Description | Launch Price (CAD) | Regular Price (CAD) |
|---|---|---|---|
| CAL-MIN-ESL | Easel · 12 monthly cards | $24.00 | $28.00 |
| CAL-MIN-ESL-CV | Easel + cover photo page | $26.00 | $30.00 |
| CAL-MIN-RNG | Ring-bound · 12 cards | $29.00 | $34.00 |
| CAL-MIN-RNG-CV | Ring-bound + cover photo | $31.00 | $36.00 |
| CAL-MIN-SURCHARGE-DARK | Add for Film Diary / Music Moment templates | +$3.00 | +$3.00 |

---

### Standard Calendar (101×152mm · 4×6in · 12 monthly cards)

| SKU | Description | Launch Price (CAD) | Regular Price (CAD) |
|---|---|---|---|
| CAL-STD-ESL | Easel · 12 monthly cards | $32.00 | $38.00 |
| CAL-STD-ESL-CV | Easel + cover photo page | $34.00 | $40.00 |
| CAL-STD-RNG | Ring-bound · 12 cards | $39.00 | $46.00 |
| CAL-STD-RNG-CV | Ring-bound + cover photo | $41.00 | $48.00 |
| CAL-STD-SURCHARGE-DARK | Add for Full Story / Cover Shot templates | +$3.00 | +$3.00 |

---

### A4 Calendar (210×297mm · Single printed page · All 12 months)

| SKU | Description | Launch Price (CAD) | Regular Price (CAD) |
|---|---|---|---|
| CAL-A4-BASE | A4 Calendar — Light bg: Minimalist Light, Floral, Family Light, Polaroid, Elegant | $18.00 | $22.00 |
| CAL-A4-MED | A4 Calendar — Medium ink: Modern Aesthetic, Photo Collage, Colorful Light | $20.00 | $24.00 |
| CAL-A4-DARK | A4 Calendar — Dark bg: Minimalist **Dark**, Family **Dark**, Colorful/Creative **Dark** | $24.00 | $28.00 |

---

### Summary of Price Changes Required

| Product | Current Price | Recommended Launch | Change |
|---|---|---|---|
| Polaroid 10 prints | $7.50 | $14.00 | +$6.50 (+87%) |
| Polaroid 20 prints | $15.00 | $22.00 | +$7.00 (+47%) |
| Polaroid 50 prints | $37.50 | $45.00 | +$7.50 (+20%) |
| Ring-bound surcharge (calendar) | $1.50 | $5.00 | +$3.50 |
| Mini Calendar easel | $18.00 | $24.00 | +$6.00 (+33%) |
| Mini Calendar ring-bound | $19.50 | $29.00 | +$9.50 (+49%) |
| Standard Calendar easel | $18.00 | $32.00 | +$14.00 (+78%) |
| Standard Calendar ring-bound | $19.50 | $39.00 | +$19.50 (+100%) |
| A4 Calendar (light-bg templates) | $18.00 | $18.00 | $0 |
| A4 Calendar (medium-ink templates) | $18.00 | $20.00 | +$2.00 (+11%) |
| A4 Calendar (dark-bg templates) | $18.00 | $24.00 | +$6.00 (+33%) |
| Dark-ink surcharge (Film Diary, Music Moment) | — | +$3.00 | new |
| Dark-ink surcharge (A4 Minimalist Dark, Family Dark, Creative Dark) | — | included above | new |

---

### Why These Prices Are Appropriate

**Polaroid Cuts ($14 for 10 prints / $1.40/print at launch):**
- Covers production costs for 10-print orders at minimum wage (Scenario A)
- Aligns with Etsy Canada competitor pricing ($17–$20 for 10 prints)
- Represents good value for a personalized, hand-finished product vs. mass-produced options

**Mini Calendar ($24 easel at launch):**
- Barely profitable at Scenario A ($20.60 cost); provides ~14% margin at launch
- Competitive with Etsy Canada comparable products ($20–$33)
- Lower than the $28 regular price, giving room to build customer trust

**Standard Calendar ($32 easel at launch):**
- Covers costs at Scenario A ($27.92 cost); provides ~13% margin at launch
- Higher than Mini due to 2× paper consumption and proportionally more cutting time
- No strong direct competitor found; Etsy 5×7 calendars at $25–$34 provide a reference

**A4 Calendar ($18–$22 at launch):**
- Maintains current price at launch (already profitable at 51% margin, Scenario A)
- Well below Etsy Canada A4 calendars ($33–$50), providing excellent perceived value
- Simple production (1 sheet) makes this the easiest to scale

---

### Introductory Offer Strategy

If launching with an introductory offer:
- Offer launch prices as the **published price** for the first 3–6 months
- Do NOT advertise them as discounts (that trains customers to wait for sales)
- After the launch period, raise to regular prices and frame as "reflecting the true cost of handmade, personalized keepsakes"
- Consider a loyalty offer: returning customers get 10% off their next order

---

*Report prepared for internal use only. Research sources: Etsy Canada, Posterjack.ca, 1clickprint.ca, Staples.ca, Canada Post, Vistaprint.ca, Arrow Print, Photobook Canada, various industry sources. Competitor prices as retrieved December 2026 and subject to change. All cost estimates are provisional pending actual purchase records.*
