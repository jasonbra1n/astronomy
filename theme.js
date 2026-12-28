document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;
    const themeKey = (typeof ASTRONOMY_CONFIG !== 'undefined' && ASTRONOMY_CONFIG.storageKeys?.theme) || 'theme';
    const allowedOrigins = (typeof ASTRONOMY_CONFIG !== 'undefined' && ASTRONOMY_CONFIG.allowedParentOrigins) || [
        'https://lab.jasonbrain.com',
        'https://www.lab.jasonbrain.com',
        'http://localhost',
        'http://127.0.0.1',
    ];

    const isAllowedOrigin = (origin) => {
        if (!origin) return false;
        if (origin === window.location.origin) return true;
        return allowedOrigins.some((allowed) => origin === allowed || origin.startsWith(`${allowed}:`));
    };

    const applyTheme = (theme) => {
        const isDark = theme === 'dark';
        htmlElement.classList.toggle('dark-theme', isDark);

        if (themeToggle) {
            const icon = themeToggle.querySelector('.theme-toggle-icon');
            const label = themeToggle.querySelector('.theme-toggle-label');
            if (icon) icon.textContent = isDark ? '☀️' : '🌙';
            if (label) label.textContent = isDark ? 'Light' : 'Dark';
            themeToggle.setAttribute(
                'aria-label',
                isDark ? 'Switch to light mode' : 'Switch to dark mode'
            );
        }

        try {
            localStorage.setItem(themeKey, theme);
        } catch (e) {
            // Ignore storage errors
        }
    };

    // Check for saved theme preference, or use device preference
    let currentTheme = null;
    try {
        currentTheme = localStorage.getItem(themeKey);
    } catch (e) {
        currentTheme = null;
    }
    if (!currentTheme) {
        currentTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    applyTheme(currentTheme);

    themeToggle?.addEventListener('click', () => {
        const newTheme = htmlElement.classList.contains('dark-theme') ? 'light' : 'dark';
        applyTheme(newTheme);
    });

    /**
     * Listen for theme changes from an allowed parent application when embedded in an iframe.
     * This allows the tool's theme to stay in sync with the main application safely.
     */
    window.addEventListener('message', (event) => {
        if (!isAllowedOrigin(event.origin)) return;
        if (event.data && event.data.type === 'themeChange') {
            const newTheme = event.data.theme === 'dark-theme' ? 'dark' : 'light';
            if (newTheme !== (htmlElement.classList.contains('dark-theme') ? 'dark' : 'light')) {
                applyTheme(newTheme);
            }
        }
    });

    // On load, ask an allowed parent window for its current theme.
    if (window.parent && window.parent !== window && document.referrer) {
        try {
            const parentOrigin = new URL(document.referrer).origin;
            if (isAllowedOrigin(parentOrigin)) {
                window.parent.postMessage({ type: 'requestTheme' }, parentOrigin);
            }
        } catch (e) {
            // Ignore invalid referrer URL
        }
    }
});
