const API_URL = 'https://jsonplaceholder.typicode.com/posts';
const N_PER_FETCH = 10;

export function createFeedModel() {
    let posts = [];
    let isLoading = false;
    let isFinished = false;
    let errorMessage = '';
    let searchQuery = '';
    let selectedAuthorId = '';

    async function loadNextBatch() {
        if (isLoading || isFinished) {
            return;
        }

        isLoading = true;
        errorMessage = '';

        try {
            const url = `${API_URL}?_start=${posts.length}&_limit=${N_PER_FETCH}`;
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`Ошибка сервера: HTTP ${response.status}`);
            }

            const batch = await response.json();
            posts = [...posts, ...batch];

            if (batch.length < N_PER_FETCH) {
                isFinished = true;
            }
        } catch (error) {
            errorMessage = 'Не удалось загрузить посты. Проверьте подключение и попробуйте снова.';
        } finally {
            isLoading = false;
        }
    }

    function setSearchQuery(query) {
        searchQuery = String(query).trim().toLowerCase();
    }

    function setSelectedAuthor(authorId) {
        selectedAuthorId = String(authorId);
    }

    function clearError() {
        errorMessage = '';
    }

    function getFilteredPosts() {
        return posts.filter((post) => {
            const matchesTitle = !searchQuery || post.title.toLowerCase().includes(searchQuery);
            const matchesAuthor = !selectedAuthorId || String(post.userId) === selectedAuthorId;
            return matchesTitle && matchesAuthor;
        });
    }

    function getAuthorIds() {
        const unique = new Set(posts.map((post) => post.userId));
        return Array.from(unique).sort((a, b) => a - b);
    }

    function getState() {
        const visiblePosts = getFilteredPosts();
        return {
            visiblePosts,
            totalLoaded: posts.length,
            authorIds: getAuthorIds(),
            selectedAuthorId,
            searchQuery,
            isLoading,
            isFinished,
            errorMessage,
        };
    }

    return {
        loadNextBatch,
        setSearchQuery,
        setSelectedAuthor,
        clearError,
        getState,
    };
}
