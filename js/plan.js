// plan.js

document.addEventListener('DOMContentLoaded', function () {

    // ---------- ÉLÉMENTS ----------
    const body = document.body;
    const darkModeBtn = document.querySelector('.dark-mode-btn');
    const searchInput = document.getElementById('searchInput');
    const filterButtons = document.querySelectorAll('.filter');
    const cards = document.querySelectorAll('.idea-card');
    const viewAllBtns = document.querySelectorAll('.view-all');
    const noResult = document.getElementById('noResult');

    // ---------- MODE SOMBRE ----------
    if (localStorage.getItem('darkMode') === 'true') {
        body.classList.add('dark-mode');
        darkModeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    darkModeBtn.addEventListener('click', function () {
        body.classList.toggle('dark-mode');
        const isDark = body.classList.contains('dark-mode');
        darkModeBtn.innerHTML = isDark
            ? '<i class="fa-solid fa-sun"></i>'
            : '<i class="fa-solid fa-moon"></i>';
        localStorage.setItem('darkMode', isDark);
    });

    // ---------- FAVORIS (chargés depuis localStorage) ----------
    function loadFavorites() {
        const stored = localStorage.getItem('swanea_favorites');
        const favorites = stored ? JSON.parse(stored) : [];
        cards.forEach(card => {
            const title = card.querySelector('h3')?.textContent || '';
            if (favorites.includes(title)) {
                card.dataset.favorite = 'true';
                const icon = card.querySelector('.favorite-icon');
                if (icon) {
                    icon.classList.remove('fa-regular');
                    icon.classList.add('fa-solid');
                }
            }
        });
    }

    function saveFavorites() {
        const favorites = [];
        cards.forEach(card => {
            if (card.dataset.favorite === 'true') {
                const title = card.querySelector('h3')?.textContent || '';
                favorites.push(title);
            }
        });
        localStorage.setItem('swanea_favorites', JSON.stringify(favorites));
    }

    cards.forEach(card => {
        const icon = card.querySelector('.favorite-icon');
        if (!icon) return;
        icon.addEventListener('click', function (e) {
            e.stopPropagation();
            const isFavorite = card.dataset.favorite === 'true';
            card.dataset.favorite = String(!isFavorite);
            icon.classList.toggle('fa-regular', isFavorite);
            icon.classList.toggle('fa-solid', !isFavorite);
            saveFavorites();
            updateCounts();
            applyFilters();
        });
    });

    // ---------- RECHERCHE + FILTRES ----------
    function applyFilters() {
        const query = searchInput.value.toLowerCase().trim();
        const activeFilter = document.querySelector('.filter.active');
        const filterValue = activeFilter ? activeFilter.dataset.filter : 'all';

        let visibleCount = 0;

        cards.forEach(card => {
            const category = card.dataset.category;
            const text = card.textContent.toLowerCase();
            const matchSearch = text.includes(query);

            let matchFilter = (filterValue === 'all' || category === filterValue);
            if (filterValue === 'favoris') {
                matchFilter = card.dataset.favorite === 'true';
            }

            const show = matchSearch && matchFilter;
            card.classList.toggle('hidden', !show);
            if (show) visibleCount++;
        });

        if (noResult) {
            noResult.style.display = visibleCount === 0 ? 'block' : 'none';
        }
    }

    searchInput.addEventListener('input', applyFilters);

    filterButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            applyFilters();
        });
    });

    viewAllBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            filterButtons.forEach(b => b.classList.remove('active'));
            const allFilter = document.querySelector('.filter[data-filter="all"]');
            if (allFilter) allFilter.classList.add('active');
            searchInput.value = '';
            applyFilters();
            window.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    // ---------- COMPTEURS DU TABLEAU DE BORD ----------
    function updateCounts() {
        const countBy = (category) =>
            document.querySelectorAll(`.idea-card[data-category="${category}"]`).length;

        const countReels = document.getElementById('countReels');
        const countPublications = document.getElementById('countPublications');
        const countStories = document.getElementById('countStories');
        const countFavoris = document.getElementById('countFavoris');

        if (countReels) countReels.textContent = countBy('reels');
        if (countPublications) countPublications.textContent = countBy('publications');
        if (countStories) countStories.textContent = countBy('stories');
        if (countFavoris) {
            countFavoris.textContent = document.querySelectorAll('.idea-card[data-favorite="true"]').length;
        }
    }

    // ---------- INITIALISATION ----------
    loadFavorites();
    updateCounts();
    applyFilters();
});
