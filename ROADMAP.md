# Project Roadmap & To-Do

This document outlines the planned features and tasks for future versions of the Astronomy Information Web Page.

## Future Enhancements

These are the major features planned for implementation:

-   **Port to `core-cms` Plugin**: Package the Astronomy tool as a reusable plugin for the `core-cms` project. Key prep work includes:
    -   Separating pure calculation logic from DOM rendering so any host UI (standalone, LAB iframe, or `core-cms` plugin) can consume it.
    -   Scoping CSS selectors and DOM IDs under a container namespace (e.g., `.astronomy-widget`) to avoid collisions with host styles.
-   **Revisit LAB Digital Workshop Integration**: Verify and refine iframe/SPA embedding in `lab.jasonbrain.com` (including `postMessage` theme sync and origin checks).
-   **Local Eclipse Visibility**: Enhance the eclipse feature to indicate whether an eclipse will be visible from the user's specified location, and if so, provide local event times.
-   **Planetary Positions**: Add a new section to display the current positions of major planets (e.g., visibility, constellation).
-   **Enhanced Moon Visualization**: *(Initial SVG phase disc & illumination percentage complete).* Consider optional Canvas craters/libration detail in the future.
-   **Additional Celestial Events**: Include information about meteor showers, solstices, and equinoxes.
-   **Moon Phase Pages (Root & Per-City)**: Add a dynamic root moon phases page plus dedicated, shareable pages for every major city in `ASTRONOMY_CONFIG.popularCities` (`config.js`, currently 49 cities), inspired by [timeanddate.com/moon/phases/](https://www.timeanddate.com/moon/phases/) and [timeanddate.com/moon/phases/canada/toronto](https://www.timeanddate.com/moon/phases/canada/toronto).
    -   **Root Page (`/moon/phases/`)**: Dynamically builds the moon phases view based on the user's detected, saved, or selected location (with fallback to a default or prompt to pick a location/city).
    -   **URL Structure & Routing**: Country/city slugs (e.g., `/moon/phases/canada/toronto`) generated from `popularCities` (with country/IANA timezone metadata added to each city entry).
    -   **Page Content**: Location and local time zone display, current moon phase & illumination, rise/set/transit times, upcoming major phases table (New Moon, First Quarter, Full Moon, Third Quarter) for the month/year, and links to browse other cities.
    -   **Static Generation / SEO**: Pre-render per-city HTML pages (or a clean template build step for GitHub Pages) with city-specific `<title>`, meta description, and Open Graph tags, plus a city index/directory on the root page.
-   **Interactive Map Integration**: Explore adding a lightweight map view to make location and daylight data more visual:
    -   **Location Picker**: Allow users to select or fine-tune their viewing coordinates by clicking or dragging a pin on the map.
    -   **Device Location Preview**: Pinpoint the coordinates returned by device geolocation so users can visually confirm their detected location.
    -   **Daylight & Terminator Overlay**: Display current day/night (solar terminator) regions across the map for a quick visual representation of global daylight.
-   **Birth Chart Calculator**: Build a client-side natal/birth chart calculator powered by Astronomy Engine, inspired by [Natal Almanac](https://natalalmanac.com/). *(Needs research into the astronomical/astrological math and historical time zone handling).*
    -   **Inputs & Time Zone Transparency**: Birth date, time (with an *"I don't know my birth time"* option that omits houses/rising sign), and place/city lookup showing the exact time zone and DST rule applied.
    -   **Placements & Aspects**: Calculate tropical zodiac sign, degree/minute, house, and retrograde status for Sun, Moon, Mercury–Pluto, Ascendant (Rising), Midheaven (MC), and optionally North Node / Lilith, plus major aspects (Opposition, Trine, Square, Sextile).
    -   **SVG Chart Wheel & Export**: Render the interactive zodiac wheel with houses, MC/IC/DC/Rising axes, planet glyphs, and aspect lines, alongside a placements table, print view, and copy-as-text export.

## Technical To-Do List

These are smaller-scale technical improvements and refactoring tasks.

-   [x] **Code Refactoring**: Break down the main `script.js` file into smaller, more manageable modules (e.g., `ui.js`, `calculations.js`). *(Initial refactoring of `updateInfo` complete).*
-   [x] **Add Unit Tests**: Implement the browser-based testing framework defined in `TESTING_PLAN.md` to verify core calculation functions. *(Added `tests.html` and `tests.js`).*
-   [x] **Improve Accessibility**: Replaced inline clickable emoji `<span>` with a keyboard-accessible `<button>`, added ARIA labels/focus rings, and labeled dynamic moon SVG. *(Further screen-reader audit can continue alongside the `core-cms` port).*
-   [x] **Configuration File**: Move hardcoded values (like moon phase name thresholds) into a separate configuration object or file. *(Extracted into `config.js`).*
-   [x] **Theme Synchronization**: Implement logic to sync the theme when embedded in the LAB Digital Workshop parent application. *(Complete; origin allowlist validation added in `theme.js`).*