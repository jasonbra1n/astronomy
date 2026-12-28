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

## Technical To-Do List

These are smaller-scale technical improvements and refactoring tasks.

-   [x] **Code Refactoring**: Break down the main `script.js` file into smaller, more manageable modules (e.g., `ui.js`, `calculations.js`). *(Initial refactoring of `updateInfo` complete).*
-   [x] **Add Unit Tests**: Implement the browser-based testing framework defined in `TESTING_PLAN.md` to verify core calculation functions. *(Added `tests.html` and `tests.js`).*
-   [x] **Improve Accessibility**: Replaced inline clickable emoji `<span>` with a keyboard-accessible `<button>`, added ARIA labels/focus rings, and labeled dynamic moon SVG. *(Further screen-reader audit can continue alongside the `core-cms` port).*
-   [x] **Configuration File**: Move hardcoded values (like moon phase name thresholds) into a separate configuration object or file. *(Extracted into `config.js`).*
-   [x] **Theme Synchronization**: Implement logic to sync the theme when embedded in the LAB Digital Workshop parent application. *(Complete; origin allowlist validation added in `theme.js`).*