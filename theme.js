document.addEventListener('DOMContentLoaded', () => {
    const themeToggle = document.getElementById('themeToggle');
    const htmlElement = document.documentElement;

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

        localStorage.setItem('theme', theme);
    };

    // Check for saved theme preference, or use device preference
    let currentTheme = localStorage.getItem('theme');
    if (!currentTheme) {
        currentTheme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    applyTheme(currentTheme);

    themeToggle?.addEventListener('click', () => {
        const newTheme = htmlElement.classList.contains('dark-theme') ? 'light' : 'dark';
        applyTheme(newTheme);
    });

    /**
     * Listen for theme changes from the parent LAB application when embedded in an iframe.
     * This allows the tool's theme to stay in sync with the main application.
     */
    window.addEventListener('message', (event) => {
        if (event.data && event.data.type === 'themeChange') {
            const newTheme = event.data.theme === 'dark-theme' ? 'dark' : 'light';
            if (newTheme !== (htmlElement.classList.contains('dark-theme') ? 'dark' : 'light')) {
                applyTheme(newTheme);
            }
        }
    });

    // On load, ask the parent window for its current theme.
    if (window.parent && window.parent !== window) {
        window.parent.postMessage({ type: 'requestTheme' }, '*');
    }
});
