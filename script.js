// Initialize the page
document.addEventListener('DOMContentLoaded', function() {
    // Hide loading screen after animation completes
    setTimeout(function() {
        const loadingContainer = document.getElementById('loadingContainer');
        loadingContainer.style.display = 'none';
    }, 2500);

    // Initialize navigation
    initializeNavigation();
    
    // Initialize event listeners
    initializeEventListeners();

    // Fetch movies from TMDB
    loadAllMovies();
});

// TMDB API Helper Functions
async function fetchFromTMDB(endpoint, params = {}) {
    try {
        const url = new URL(`${TMDB_CONFIG.BASE_URL}${endpoint}`);
        url.searchParams.append('api_key', TMDB_CONFIG.API_KEY);
        
        // Add additional parameters
        for (const [key, value] of Object.entries(params)) {
            url.searchParams.append(key, value);
        }

        const response = await fetch(url);
        if (!response.ok) throw new Error(`API Error: ${response.status}`);
        
        return await response.json();
    } catch (error) {
        console.error('TMDB API Error:', error);
        return null;
    }
}

// Load all movies
async function loadAllMovies() {
    // Load different categories
    await loadTrendingMovies();
    await loadMoviesByGenre('Action', 28);
    await loadMoviesByGenre('Thriller', 53);
    await loadMoviesByGenre('Sci-Fi', 878);
    await loadMoviesByGenre('Comedy', 35);
}

// Load trending movies
async function loadTrendingMovies() {
    const data = await fetchFromTMDB('/trending/movie/week', { language: 'en-US' });
    
    if (data && data.results) {
        const movies = data.results.slice(0, 6);
        displayMovies(movies, 'trending');
        
        // Set hero banner with first movie
        if (movies.length > 0) {
            const heroMovie = movies[0];
            document.getElementById('heroTitle').textContent = heroMovie.title;
            document.getElementById('heroSubtitle').textContent = heroMovie.overview || 'Experience amazing content';
        }
    }
}

// Load movies by genre
async function loadMoviesByGenre(genreName, genreId) {
    const data = await fetchFromTMDB('/discover/movie', {
        with_genres: genreId,
        sort_by: 'popularity.desc',
        language: 'en-US'
    });
    
    if (data && data.results) {
        const movies = data.results.slice(0, 6);
        displayMovies(movies, genreName.toLowerCase());
    }
}

// Display movies in grid
function displayMovies(movies, sectionId) {
    const section = document.getElementById(sectionId);
    if (!section) return;

    section.innerHTML = '';

    movies.forEach(movie => {
        const movieCard = createMovieCard(movie);
        section.appendChild(movieCard);
    });
}

// Create movie card element
function createMovieCard(movie) {
    const card = document.createElement('div');
    card.className = 'movie-card';
    
    const posterUrl = movie.poster_path 
        ? `${TMDB_CONFIG.IMAGE_BASE_URL}${movie.poster_path}`
        : 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="150" height="225"%3E%3Crect fill="%23333" width="150" height="225"/%3E%3Ctext x="50%" y="50%" text-anchor="middle" dy=".3em" fill="%23999" font-size="14"%3ENo Image%3C/text%3E%3C/svg%3E';

    card.innerHTML = `
        <div class="movie-poster-img" style="background-image: url('${posterUrl}')">
            <div class="movie-overlay">
                <button class="play-btn">▶</button>
            </div>
        </div>
        <div class="movie-info">
            <h3>${movie.title}</h3>
            <p class="rating">⭐ ${movie.vote_average.toFixed(1)}/10</p>
            <p class="movie-year">${new Date(movie.release_date).getFullYear()}</p>
        </div>
    `;

    card.addEventListener('click', () => {
        showNotification(`Now playing: ${movie.title}`);
        showMovieDetails(movie);
    });

    return card;
}

// Show movie details (modal or expanded view)
function showMovieDetails(movie) {
    const modal = document.createElement('div');
    modal.className = 'movie-modal';
    modal.innerHTML = `
        <div class="modal-content">
            <button class="modal-close">&times;</button>
            <h2>${movie.title}</h2>
            <p><strong>Rating:</strong> ${movie.vote_average}/10</p>
            <p><strong>Release Date:</strong> ${movie.release_date}</p>
            <p><strong>Overview:</strong> ${movie.overview}</p>
            <button class="btn btn-primary">▶ Watch Now</button>
        </div>
    `;

    document.body.appendChild(modal);

    modal.querySelector('.modal-close').addEventListener('click', () => {
        modal.remove();
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

// Navigation functionality
function initializeNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    
    navItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            
            // Remove active class from all items
            navItems.forEach(nav => nav.classList.remove('active'));
            
            // Add active class to clicked item
            this.classList.add('active');
            
            // Optional: Scroll to section
            const section = this.getAttribute('data-section');
            scrollToSection(section);
        });
    });
}

// Scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}

// Event listeners
function initializeEventListeners() {
    // Play button functionality
    const playButtons = document.querySelectorAll('.btn-primary');
    playButtons.forEach(button => {
        button.addEventListener('click', function() {
            showNotification('Now playing your content...');
        });
    });

    // Add to list button functionality
    const addButtons = document.querySelectorAll('.btn-secondary');
    addButtons.forEach(button => {
        button.addEventListener('click', function() {
            showNotification('Added to your watchlist!');
        });
    });

    // Search functionality
    const searchInput = document.getElementById('searchInput');
    searchInput.addEventListener('input', debounce(async function(e) {
        const searchTerm = e.target.value.trim();
        if (searchTerm.length > 2) {
            await searchMovies(searchTerm);
        }
    }, 300));

    // Notification button
    const notificationBtn = document.querySelector('.btn-notification');
    notificationBtn.addEventListener('click', function() {
        showNotification('You have 3 new recommendations!');
    });

    // Settings button
    const settingsBtn = document.querySelector('.btn-settings');
    settingsBtn.addEventListener('click', function() {
        showNotification('Settings panel opened');
    });
}

// Search movies
async function searchMovies(query) {
    const data = await fetchFromTMDB('/search/movie', {
        query: query,
        language: 'en-US'
    });

    if (data && data.results) {
        // Display results (you can create a dedicated search results section)
        console.log('Search results:', data.results);
        showNotification(`Found ${data.results.length} movies matching "${query}"`);
    }
}

// Debounce function for search
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Show notification
function showNotification(message) {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: linear-gradient(90deg, #00d4ff, #ff006e);
        color: white;
        padding: 15px 25px;
        border-radius: 8px;
        z-index: 10000;
        font-weight: bold;
        box-shadow: 0 0 20px rgba(0, 212, 255, 0.5);
        animation: slideInRight 0.5s ease-out;
    `;
    
    document.body.appendChild(notification);
    
    // Remove notification after 3 seconds
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.5s ease-out';
        setTimeout(() => {
            notification.remove();
        }, 500);
    }, 3000);
}

// Add slide animations if not already present
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    
    @keyframes slideOutRight {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }

    .loading-skeleton {
        background: linear-gradient(90deg, rgba(0, 212, 255, 0.1), rgba(131, 56, 236, 0.1), rgba(0, 212, 255, 0.1));
        background-size: 200% 100%;
        animation: shimmer 1.5s infinite;
        border-radius: 12px;
        height: 250px;
    }

    @keyframes shimmer {
        0% {
            background-position: 200% 0;
        }
        100% {
            background-position: -200% 0;
        }
    }

    .movie-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.7);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 9999;
        animation: fadeIn 0.3s ease-out;
    }

    @keyframes fadeIn {
        from {
            opacity: 0;
        }
        to {
            opacity: 1;
        }
    }

    .modal-content {
        background: linear-gradient(135deg, rgba(15, 20, 41, 0.95), rgba(26, 31, 58, 0.95));
        border: 2px solid rgba(0, 212, 255, 0.3);
        border-radius: 15px;
        padding: 30px;
        max-width: 500px;
        position: relative;
        color: #e0e0e0;
    }

    .modal-close {
        position: absolute;
        top: 15px;
        right: 15px;
        background: transparent;
        border: none;
        color: #00d4ff;
        font-size: 28px;
        cursor: pointer;
    }
`;
document.head.appendChild(style);

// Keyboard shortcuts
document.addEventListener('keydown', function(e) {
    // Escape to close modal
    if (e.code === 'Escape') {
        const modal = document.querySelector('.movie-modal');
        if (modal) modal.remove();
    }
    
    // Forward slash to focus search
    if (e.code === 'Slash' && e.ctrlKey === false && e.metaKey === false) {
        e.preventDefault();
        document.getElementById('searchInput').focus();
    }
});

// Add parallax effect on scroll
window.addEventListener('scroll', function() {
    const parallaxElements = document.querySelectorAll('.hero-gradient');
    parallaxElements.forEach(element => {
        const scrollPosition = window.pageYOffset;
        element.style.transform = `translateY(${scrollPosition * 0.5}px)`;
    });
});

console.log('Spider-X Voyage loaded successfully! 🕷️');