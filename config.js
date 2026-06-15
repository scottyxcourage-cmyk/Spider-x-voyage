// TMDB API Configuration
// IMPORTANT: Keep your API key secure!
// For production, use environment variables or a backend proxy

const TMDB_CONFIG = {
    API_KEY: '00abfeff5aca77b5e8ab34f08bd95109',
    BASE_URL: 'https://api.themoviedb.org/3',
    IMAGE_BASE_URL: 'https://image.tmdb.org/t/p/w500'
};

// Export for use in script.js
if (typeof module !== 'undefined' && module.exports) {
    module.exports = TMDB_CONFIG;
}