# Astronomy Information & LAB Digital Workshop - Styling Guide

This guide documents the theme variables, component patterns, and layout rules used by the Astronomy Information tool. It builds on the **LAB Digital Workshop** core CSS variables and theme-sync contract so the tool integrates smoothly when embedded via iframe while presenting a polished astronomy-themed UI standalone.

---

## Core Principles

- **Consistent with LAB:** Preserve the core LAB Digital Workshop CSS variable names and `postMessage` theme synchronization.
- **Celestial Atmosphere:** Use a midnight-sky palette (deep navy, subtle starfield, translucent glass cards) in dark mode and a daylight observatory palette (soft slate background, crisp white panels, light shadows) in light mode.
- **Scannable Data:** Separate labels (`.card-label`) from values (`.card-value`) and use `font-variant-numeric: tabular-nums` for dates, times, coordinates, and phase angles.
- **Responsive & Accessible:** Use semantic HTML, keyboard-accessible controls with visible `:focus-visible` outlines, and comfortable spacing across desktop, tablet, and mobile viewports.

---

## 1. Theme Variables

Keep the core LAB variables intact and extend them with surface, shadow, and lunar illustration tokens.

```css
:root {
    --font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif, "Apple Color Emoji", "Segoe UI Emoji", "Segoe UI Symbol";

    /* Light Theme (Daylight Observatory) */
    --background-color: #eef2f8;
    --container-background: #ffffff;
    --surface-subtle: #f5f7fc;
    --card-background: #ffffff;
    --text-color: #162033;
    --text-muted-color: #5b6780;
    --primary-color: #2563eb;
    --primary-color-hover: #1d4ed8;
    --accent-soft: rgba(37, 99, 235, 0.1);
    --border-color: #d8e0ee;
    --input-background: #ffffff;
    --input-border-color: #c6d1e3;
    --shadow-panel: 0 8px 28px rgba(15, 23, 42, 0.06);
    --shadow-hero: 0 12px 32px rgba(37, 99, 235, 0.09);
    --moon-dark: #cfd8ea;
    --moon-lit: #f8fafc;
    --moon-rim: rgba(71, 85, 105, 0.25);
    --moon-glow: 0 0 28px rgba(37, 99, 235, 0.16);
}

html.dark-theme {
    /* Dark Theme (Midnight Sky) */
    --background-color: #070b14;
    --container-background: rgba(15, 23, 42, 0.82);
    --surface-subtle: rgba(11, 18, 34, 0.78);
    --card-background: rgba(20, 30, 52, 0.72);
    --text-color: #e6ecf8;
    --text-muted-color: #93a4c3;
    --primary-color: #60a5fa;
    --primary-color-hover: #3b82f6;
    --accent-soft: rgba(96, 165, 250, 0.14);
    --border-color: rgba(148, 163, 184, 0.18);
    --input-background: rgba(9, 15, 29, 0.85);
    --input-border-color: rgba(148, 163, 184, 0.28);
    --shadow-panel: 0 12px 36px rgba(0, 0, 0, 0.35);
    --shadow-hero: 0 16px 40px rgba(0, 0, 0, 0.45);
    --moon-dark: #101828;
    --moon-lit: #e8eefc;
    --moon-rim: rgba(191, 219, 254, 0.28);
    --moon-glow: 0 0 36px rgba(147, 197, 253, 0.22);
}
```

### Atmospheric Background
- `body` applies `--page-glow` radial gradients with `background-attachment: fixed`.
- `html.dark-theme body::before` renders a subtle fixed CSS radial-gradient starfield behind the content (`pointer-events: none; z-index: -1`).

---

## 2. Layout & Breakpoints

- **Container:** `max-width: 1080px`, centered with generous body padding (`1.75rem 1.25rem 2.5rem`).
- **Hero Card (`.hero-card`):** Displays the dynamic SVG moon disc (`#moonVisual`) alongside today's phase, exact-time phase angle, and illumination pill. Stacks vertically on narrow screens (`<= 720px`).
- **Setup Grid (`.setup-grid`):** Two-column asymmetric layout (`1fr` for Date & Time, `1.35fr` for Location).
- **Details Grid (`.details-grid`):** Three-column equal grid for Moon Details, Sun Details, and Future Events.
- **Breakpoints:**
  - `<= 920px`: `.details-grid` shifts to 2 columns.
  - `<= 720px`: `.setup-grid`, `.details-grid`, and `.location-inputs` collapse to 1 column; header wraps cleanly and hero card centers vertically.

---

## 3. Component Patterns

### Header & Theme Toggle
Use a semantic `<button id="themeToggle" type="button" class="theme-toggle">` separate from the `<h1>` title. Update its icon, visible label, and `aria-label` in `theme.js` whenever the theme changes.

### Panels (`.panel`)
Rounded cards (`border-radius: 16px`) using `var(--container-background)`, `1px solid var(--border-color)`, `var(--shadow-panel)`, and `backdrop-filter: blur(12px)`.

### Buttons (`.btn`, `.btn-secondary`)
- `.btn`: Primary action button (`--primary-color` fill, `#fff` text).
- `.btn-secondary`: Subtle secondary action (`--surface-subtle` fill, `--border-color` outline, highlights with `--accent-soft` on hover).

### Form Controls
Style `input[type="text"]`, `input[type="number"]`, `select`, and `textarea` together using `--input-background`, `--input-border-color`, `border-radius: 10px`, and `font-variant-numeric: tabular-nums`. Explicitly style `select option` for dark mode so native dropdown lists stay legible.

### Data Cards (`.data-card`)
Structure every metric with two spans:
```html
<div class="data-card">
  <span class="card-label">Next Sunrise</span>
  <span id="nextSunrise" class="card-value"></span>
</div>
```
- `.card-label`: Small uppercase muted label (`0.72rem`, `letter-spacing: 0.06em`).
- `.card-value`: Stronger tabular value (`0.96rem`, `font-weight: 600`).

### Third-Party Overrides (Flatpickr)
Keep Flatpickr dark-theme overrides scoped under `html.dark-theme .flatpickr-*` in `styles.css` so the calendar popup, dropdown months, arrows, and time inputs match the midnight-sky theme without loading a separate theme stylesheet.

---

## 4. Accessibility Checklist

- Ensure all interactive elements use native `<button>`, `<input>`, `<select>`, or `<a>` elements.
- Keep visible `:focus-visible` outlines (`2px solid var(--primary-color); outline-offset: 2px`).
- Give dynamic illustrations like `#moonVisual` `role="img"` and update their `aria-label` when the phase changes.

---

## 5. Theme Synchronization with Main App

`theme.js` listens for `themeChange` messages from the parent LAB Digital Workshop window and requests the current theme on load:

```javascript
window.addEventListener('message', (event) => {
    if (event.data && event.data.type === 'themeChange') {
        const newTheme = event.data.theme === 'dark-theme' ? 'dark' : 'light';
        if (newTheme !== (htmlElement.classList.contains('dark-theme') ? 'dark' : 'light')) {
            applyTheme(newTheme);
        }
    }
});

if (window.parent && window.parent !== window) {
    window.parent.postMessage({ type: 'requestTheme' }, '*');
}
```
