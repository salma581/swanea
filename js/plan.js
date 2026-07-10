// script.js

document.addEventListener('DOMContentLoaded', function() {

    // ---------- ÉLÉMENTS ----------
    const body = document.body;
    const darkModeBtn = document.querySelector('.dark-mode-btn');
    const searchInput = document.getElementById('searchInput');
    const filterButtons = document.querySelectorAll('.filter');
    const cards = document.querySelectorAll('.idea-card');
    const favoriteIcons = document.querySelectorAll('.favorite-icon');
    const viewAllBtns = document.querySelectorAll('.view-all');

    // ---------- DARK MODE ----------
    // Vérifier si le mode sombre est sauvegardé
    if (localStorage.getItem('darkMode') === 'true') {
        body.classList.add('dark-mode');
        darkModeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
    }

    darkModeBtn.addEventListener('click', function() {
        body.classList.toggle('dark-mode');
        const isDark = body.classList.contains('dark-mode');
        darkModeBtn.innerHTML = isDark ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
        localStorage.setItem('darkMode', isDark);
    });

    // ---------- RECHERCHE ----------
    searchInput.addEventListener('input', function() {
        const query = this.value.toLowerCase().trim();
        filterCards(query);
    });

    function filterCards(query) {
        // On combine avec le filtre actif
        const activeFilter = document.querySelector('.filter.active');
        const filterValue = activeFilter ? activeFilter.dataset.filter : 'all';

        cards.forEach(card => {
            const category = card.dataset.category;
            const text = card.textContent.toLowerCase();
            const matchSearch = text.includes(query);
            const matchFilter = (filterValue === 'all' || category === filterValue);

            // Gestion du filtre "Favoris"
            let matchFavorite = true;
            if (filterValue === 'favoris') {
                const isFavorite = card.dataset.favorite === 'true';
                matchFavorite = isFavorite;
            }

            if (matchSearch && matchFilter && matchFavorite) {
                card.classList.remove('hidden');
            } else {
                card.classList.add('hidden');
            }
        });
    }

    // ---------- FILTRES ----------
    filterButtons.forEach(btn => {
        btn.addEventListener('click', function() {
            // Désactiver tous les filtres
            filterButtons.forEach(b => b.classList.remove('active'));
            this.classList.add('active');

            // Réappliquer la recherche + filtre
            const query = searchInput.value.toLowerCase().trim();
            filterCards(query);
        });
    });

    // ---------- FAVORIS ----------
    favoriteIcons.forEach(icon => {
        icon.addEventListener('click', function(e) {
            e.stopPropagation();
            const card = this.closest('.idea-card');
            const isFavorite = card.dataset.favorite === 'true';

            // Basculer
            const newFavorite = !isFavorite;
            card.dataset.favorite = newFavorite;

            // Changer l'icône
            if (newFavorite) {
                this.classList.remove('fa-regular');
                this.classList.add('fa-solid');
            } else {
                this.classList.remove('fa-solid');
                this.classList.add('fa-regular');
            }

            // Mettre à jour l'affichage si le filtre "Favoris" est actif
            const activeFilter = document.querySelector('.filter.active');
            if (activeFilter && activeFilter.dataset.filter === 'favoris') {
                const query = searchInput.value.toLowerCase().trim();
                filterCards(query);
            }

            // Mettre à jour le compteur de favoris dans le dashboard (optionnel)
            updateFavoritesCount();
        });
    });

    // Compter et afficher le nombre de favoris (met à jour la stat "Idées" ou autre)
    function updateFavoritesCount() {
        const favorisCards = document.querySelectorAll('.idea-card[data-favorite="true"]');
        const count = favorisCards.length;
        // On pourrait mettre à jour une stat, mais ici on ne le fait pas pour rester simple.
        // Vous pouvez modifier le texte de la stat "Conseils" ou autre.
        // Exemple : document.querySelector('.stat-card:last-child h2').textContent = count;
        // Mais attention aux autres stats. Je ne modifie pas pour ne pas casser le design.
        // Je laisse juste la fonction.
    }

    // Initialiser les favoris depuis le localStorage (optionnel)
    function loadFavorites() {
        // On pourrait stocker les IDs mais ici on ne le fait pas pour rester simple.
        // On peut sauvegarder dans localStorage à chaque clic.
    }

    // Sauvegarder les favoris dans localStorage
    function saveFavorites() {
        const favorites = [];
        document.querySelectorAll('.idea-card').forEach(card => {
            if (card.dataset.favorite === 'true') {
                // On pourrait utiliser un identifiant unique, mais on n'en a pas.
                // On utilise le contenu du titre comme clé (pas parfait).
                const title = card.querySelector('h3')?.textContent || '';
                favorites.push(title);
            }
        });
        localStorage.setItem('favorites', JSON.stringify(favorites));
    }

    // Charger les favoris depuis localStorage
    function loadFavoritesFromStorage() {
        const stored = localStorage.getItem('favorites');
        if (!stored) return;
        const favorites = JSON.parse(stored);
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

    // Sauvegarder les favoris à chaque changement
    document.addEventListener('favoriteChanged', saveFavorites);

    // Override du clic favori pour sauvegarder
    favoriteIcons.forEach(icon => {
        const originalClick = icon.click;
        icon.addEventListener('click', function(e) {
            // le changement est déjà fait dans l'event listener ci-dessus
            // On déclenche un événement personnalisé pour sauvegarder
            const event = new Event('favoriteChanged');
            document.dispatchEvent(event);
        });
    });

    // Charger les favoris au démarrage
    loadFavoritesFromStorage();

    // ---------- BOUTONS "VOIR TOUT" ----------
    viewAllBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            // Réinitialiser le filtre à "Tous" et la recherche
            filterButtons.forEach(b => b.classList.remove('active'));
            const allFilter = document.querySelector('.filter[data-filter="all"]');
            if (allFilter) allFilter.classList.add('active');
            searchInput.value = '';
            filterCards('');
        });
    });

    // ---------- GESTION DES STATS (optionnel) ----------
    // On pourrait mettre à jour les stats en fonction du contenu, mais on garde les valeurs statiques.

    // ---------- INIT ----------
    // Afficher toutes les cartes au chargement
    filterCards('');

    // Sauvegarder les favoris avant de quitter
    window.addEventListener('beforeunload', function() {
        saveFavorites();
    });

});