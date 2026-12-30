/** @type {import('tailwindcss').Config} */
module.exports = {
    darkMode: 'class',
    content: ['./*.html', './js/main.js'],
    theme: {
        extend: {
            fontFamily: {
                sans: ['Inter', 'sans-serif'],
            },
            colors: {
                charcoal: '#1a1a1a',
                charcoalLight: '#2d2d2d',
                amber: {
                    500: '#f59e0b',
                    600: '#d97706',
                    700: '#b45309',
                },
            },
        },
    },
    plugins: [],
};
