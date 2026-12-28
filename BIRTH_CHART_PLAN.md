# Birth Chart Calculator — Project Plan

> **Goal:** Build a fast, transparent, 100% client-side natal (birth) chart calculator powered by the bundled `astronomy.browser.js` (Astronomy Engine), inspired by [Natal Almanac](https://natalalmanac.com/).
>
> **Core Principle:** All chart calculations run in the browser with no backend required, and every calculation transparently shows the exact place, IANA time zone, UTC offset, and DST rule used so users can verify their rising sign and placements.

---

## 1. Scope

### MVP (v1)
- **Inputs:** Date of birth, time of birth, *"I don't know my birth time"* toggle, and place of birth (city selection or manual lat/lon + IANA time zone).
- **Time Zone Transparency:** Display the resolved IANA time zone name, UTC offset, and DST status applied to the birth moment.
- **Core Calculations (Tropical Zodiac):**
  - Sun, Moon, Mercury, Venus, Mars, Jupiter, Saturn, Uranus, Neptune, Pluto.
  - Retrograde indicator for Mercury–Pluto.
  - Mean North Node (and optional Mean Lilith).
  - Ascendant (Rising), Midheaven (MC), Descendant (DC), and Imum Coeli (IC) when birth time is known.
  - House cusps: **Whole Sign** (simple baseline & polar fallback) and **Placidus** (default).
  - Major aspects: Conjunction (`0°`), Sextile (`60°`), Square (`90°`), Trine (`120°`), Opposition (`180°`).
- **Visualizations & Output:**
  - Interactive/crisp SVG natal chart wheel (zodiac ring, degree ticks, 12 houses, axes, planet glyphs with overlap avoidance, aspect lines).
  - Summary header (Sun, Moon, Rising) + full placements table (glyph, body, sign, degree/minute, retrograde, house).
  - Unknown-time mode that omits houses/Rising/MC and notes which placements (like the Moon sign) may shift during that day.
  - **Copy as text** and **Print** support.
- **Testing:** Unit tests comparing calculated outputs against known reference charts.

### Future / Stretch Goals (v2+)
- City autocomplete backed by a lightweight static dataset or optional geocoding lookup.
- Additional house systems (Koch, Equal, Porphyry).
- Minor aspects and customizable orbs.
- Synastry / *"Compare with someone"* two-wheel overlay.
- Shareable URLs (via hash fragment so birth data is never sent to a server).
- Packaging as a reusable widget for `core-cms` (keeping calculation logic strictly DOM-free).

---

## 2. Architecture & Proposed Files

To keep the main astronomy dashboard focused while sharing existing styles and theme support, build the calculator as a **dedicated page** with cleanly separated modules:

```text
astronomy/
├── birth-chart.html          # Dedicated page (linked from index.html)
├── birth-chart/
│   ├── calc.js               # Pure calculation engine (no DOM dependencies)
│   ├── chart-svg.js          # SVG natal chart wheel renderer
│   └── ui.js                 # Form handling, TZ resolution, table & export
├── birth-chart.css           # Scoped styles (.bc-*) reusing theme.js tokens
├── tests.js                  # Add birth-chart reference test cases
└── index.html                # Add navigation link to Birth Chart Calculator
```

**Design rules:**
- `calc.js` must take plain inputs (`{ utcDate, latitude, longitude, houseSystem, hasBirthTime }`) and return plain JSON-serializable objects so it can be unit-tested in Node or browser and reused later in `core-cms`.
- Reuse `astronomy.browser.js`, `theme.js`, and existing CSS custom properties for seamless light/dark mode support.

---

## 3. Technical Design & Math Breakdown

### 3.1 Planetary Ecliptic Longitudes (Tropical, Apparent of Date)
Using `astronomy.browser.js`:
- **Sun:** `Astronomy.SunPosition(date).elon`
- **Moon:** `Astronomy.EclipticGeoMoon(date).lon`
- **Mercury–Pluto:** `Astronomy.Ecliptic(Astronomy.GeoVector(body, date, true)).elon`
- Normalize every longitude to `[0, 360)`.

### 3.2 Zodiac Sign & Degree Formatting
- `signIndex = Math.floor(elon / 30)` → Aries (0) through Pisces (11).
- `degInSign = elon % 30`.
- Format as `D°MM′` (handle rounding edge case where `60′` carries over into the next degree).

### 3.3 Retrograde Detection
- Sample longitude at `date - 6h` and `date + 6h` (smaller window like `±1h` works too).
- Compute signed shortest angular difference in `(-180, 180]` to handle the `359° → 0°` Aries wrap-around.
- Negative delta = retrograde. (Skip for Sun and Moon.)

### 3.4 Sidereal Time, Midheaven (MC) & Ascendant (ASC)
- `gmstHours = Astronomy.SiderealTime(date)`
- Local Sidereal Time (RAMC) in degrees: `lst = normalize360(gmstHours * 15 + longitude)`
- Obliquity of the ecliptic `ε` (true/mean obliquity from `Astronomy.e_tilt(date)` or standard IAU J2000 polynomial).
- **Midheaven (MC):**
  $$\tan(\text{MC}) = \frac{\tan(\text{RAMC})}{\cos(\varepsilon)}$$
  *(Use `atan2(sin(RAMC), cos(RAMC) * cos(ε))` to get the correct quadrant.)*
- **Ascendant (ASC):**
  $$\text{ASC} = \operatorname{atan2}\left(\cos(\text{RAMC}),\; -\sin(\text{RAMC})\cos(\varepsilon) - \tan(\phi)\sin(\varepsilon)\right)$$
  where $\phi$ is observer latitude in radians. *(Verify quadrant carefully against reference charts.)*
- **IC** = `(MC + 180) % 360`, **DC** = `(ASC + 180) % 360`.

### 3.5 House Systems
1. **Whole Sign (Phase 1 baseline & fallback):** House 1 starts at `0°` of the Ascendant's zodiac sign; each subsequent house spans `30°`.
2. **Placidus (default once verified):** Uses iterative calculation of the trisected diurnal/nocturnal semi-arcs for cusps 11, 12, 2, 3 (with opposites for 5, 6, 8, 9).
   - **Polar edge case:** Placidus is undefined above roughly `|lat| ≥ 66.5°` (Arctic/Antarctic circles). Automatically fall back to Whole Sign/Porphyry and display a clear explanation to the user.

### 3.6 Lunar Node & Lilith
- **Mean North Node (Rahu):** Meeus polynomial using Julian centuries `T` since J2000.0 (deterministic, zero external libraries).
- **Mean Black Moon Lilith:** Meeus mean lunar apogee polynomial (optional for MVP, easy one-liner once `T` is computed).

### 3.7 Aspects
- Compute shortest separation `sep = min(|a - b|, 360 - |a - b|)`.
- Check against target angles and orbs:
  | Aspect | Angle | Default Orb | Line Style |
  | --- | --- | --- | --- |
  | Conjunction | `0°` | `8°` | Highlight / badge |
  | Opposition | `180°` | `8°` | Solid dark line |
  | Trine | `120°` | `7°` | Solid light line |
  | Square | `90°` | `7°` | Dashed line |
  | Sextile | `60°` | `5°` | Dotted line |

### 3.8 Historical Time Zone & DST Resolution
This is the most common source of wrong rising signs on astrology sites.
- **No external API needed:** Use the browser's built-in `Intl.DateTimeFormat` with IANA time zone identifiers (e.g., `America/Toronto`, `America/Los_Angeles`, `Europe/London`).
- Write a helper `localToUtc(year, month, day, hour, minute, timeZone)` that:
  1. Converts the entered local wall-clock time to a UTC `Date` using the exact historical offset for that date and IANA zone.
  2. Returns `{ utcDate, offsetMinutes, tzAbbr, isDst, warning }` (flagging ambiguous fall-back or nonexistent spring-forward DST hours).
- Display this metadata directly under the form/chart header (e.g., `14 April 1980 · 1:12 AM EST (UTC-5) · America/Toronto`).
- Start with a curated city list (extending `config.js` with `tz` fields) plus a manual `lat / lon / IANA timezone` override.

---

## 4. Phased Implementation Plan

### Phase 0 — Research & Math Validation
- [ ] Double-check `Astronomy.e_tilt` and exact `Astronomy.GeoVector` / `Astronomy.Ecliptic` signatures in the bundled `astronomy.browser.js`.
- [ ] Verify the exact MC/ASC formulas and Placidus iterative algorithm against two reference charts.
- [ ] Confirm how `localToUtc` behaves across historical DST changes (e.g., 1980 Toronto, 1991 Portland, pre-1970 dates) in modern browsers.

### Phase 1 — Core Calculation Engine (`birth-chart/calc.js`)
- [ ] Implement `localToUtc()` + time zone transparency metadata.
- [ ] Implement planetary ecliptic longitudes (Sun–Pluto) and zodiac formatting.
- [ ] Implement retrograde detection and Mean North Node (+ optional Mean Lilith).
- [ ] Implement Sidereal Time, MC, IC, ASC, DC.
- [ ] Implement Whole Sign house cusps, then Placidus house cusps with polar fallback.
- [ ] Implement major aspect calculation.
- [ ] Add unit tests in `tests.js` verifying against reference charts.

### Phase 2 — Page & Input UI (`birth-chart.html`, `birth-chart.css`, `birth-chart/ui.js`)
- [ ] Create `birth-chart.html` sharing header/theme conventions with `index.html`.
- [ ] Build birth details form (date, time, AM/PM, *"I don't know my birth time"* checkbox, city selector + manual lat/lon/timezone inputs).
- [ ] Add navigation link between `index.html` and `birth-chart.html`.
- [ ] Render the applied time zone / DST summary clearly.

### Phase 3 — Placements Table & Text/Print Export
- [ ] Build Sun / Moon / Rising summary block.
- [ ] Build full placements table (glyph, name, sign, degree/minute, retrograde badge, house).
- [ ] Handle unknown birth time cleanly (omit Rising/MC/Houses, show note on Moon sign range across that day).
- [ ] Add **Copy as text** button (formatted plain-text summary).
- [ ] Add `@media print` stylesheet and **Print** button.

### Phase 4 — SVG Natal Chart Wheel (`birth-chart/chart-svg.js`)
- [ ] Draw outer zodiac ring with 12 sign wedges, glyphs, and `1°`/`5°` degree ticks.
- [ ] Rotate wheel so Ascendant sits at the 9 o'clock (left) horizon position (standard Western chart layout).
- [ ] Draw house division lines, house numbers (`1–12`), and MC/IC/DC/ASC axis labels with Rising marker dot.
- [ ] Place planet glyphs with angular collision-avoidance (spreading crowded stelliums while keeping true degree tick marks).
- [ ] Draw aspect chords inside the inner wheel with legend (Opposition, Trine, Square, Sextile).
- [ ] Add accessible `<title>` / `<desc>` attributes and hover tooltips on glyphs/aspect lines.

### Phase 5 — Polish & Docs
- [ ] Check light & dark theme contrast on the SVG wheel and tables.
- [ ] Verify responsive layout on mobile viewports.
- [ ] Update `ROADMAP.md`, `CHANGELOG.md`, and `README.md`.

---

## 5. Verification & Test Cases

Use these reference charts (including the Natal Almanac samples) to catch sign/quadrant/DST bugs early:

1. **Toronto Sample:** `14 April 1980, 1:12 AM, Toronto, Ontario (America/Toronto, 43.6532, -79.3832)`
   - Expected (Placidus, Tropical):
     - Sun: Aries `24°27′` (House 3)
     - Moon: Aries `11°41′` (House 3)
     - Rising: Capricorn `11°18′` (House 1)
     - Midheaven: Scorpio `8°33′` (House 10)
     - Retrograde: Jupiter, Saturn, Uranus, Neptune, Pluto
2. **Portland Sample:** `14 March 1991, 3:42 PM, Portland, Oregon (America/Los_Angeles, 45.5152, -122.6784)`
   - Cross-check visual wheel layout, house cusps, and planet placements.
3. **Edge Cases:**
   - Planet near `0°` Aries (`359.9°` → `0.1°`) for formatting and retrograde math.
   - Southern hemisphere observer (e.g., Sydney, Australia).
   - High latitude (`> 66.5°`) triggering automatic Placidus → Whole Sign fallback.
   - Unknown birth time mode (verifies no houses/ASC/MC are displayed).
   - DST boundary dates (spring-forward skipped hour & fall-back repeated hour).

---

## 6. Open Decisions Before Starting
1. **Default house system:** Placidus (matching Natal Almanac) with Whole Sign toggle, or Whole Sign only for v1?
2. **Page structure:** Separate `birth-chart.html` page (recommended) vs. a tab/section inside `index.html`?
3. **City database:** Start with an expanded static city list in `config.js` (zero external network calls) or add optional live city search?
4. **Local storage:** Optionally remember the user's entered birth details locally with a *"Forget these details"* button (like Natal Almanac), or keep it session-only?
