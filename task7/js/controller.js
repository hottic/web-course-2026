const SCROLL_THRESHOLD_PX = 200;
const SEARCH_DEBOUNCE_MS = 300;

export function createFeedController(model, view) {
    let debounceTimerId = null;

    function isNearBottom() {
        const viewportBottom = window.innerHeight + window.scrollY;
        const pageHeight = document.documentElement.scrollHeight;
        return viewportBottom >= pageHeight - SCROLL_THRESHOLD_PX;
    }

    async function fetchAndRender() {
        const before = model.getState();
        if (before.isLoading || before.isFinished) {
            return;
        }

        const loadingPromise = model.loadNextBatch();
        view.render(model.getState());
        await loadingPromise;
        view.render(model.getState());
    }

    async function fillViewportIfNeeded() {
        while (true) {
            const state = model.getState();
            if (state.isLoading || state.isFinished || state.errorMessage) {
                break;
            }
            if (!isNearBottom()) {
                break;
            }
            await fetchAndRender();
        }
    }

    function handleSearchInput(event) {
        const value = event.target.value;
        clearTimeout(debounceTimerId);
        debounceTimerId = setTimeout(async () => {
            model.setSearchQuery(value);
            view.render(model.getState());
            await fillViewportIfNeeded();
        }, SEARCH_DEBOUNCE_MS);
    }

    async function handleAuthorChange(event) {
        model.setSelectedAuthor(event.target.value);
        view.render(model.getState());
        await fillViewportIfNeeded();
    }

    async function handleScroll() {
        const state = model.getState();
        if (state.errorMessage || state.isLoading || state.isFinished) {
            return;
        }
        if (isNearBottom()) {
            await fillViewportIfNeeded();
        }
    }

    async function handleRetry() {
        model.clearError();
        await fetchAndRender();
        await fillViewportIfNeeded();
    }

    async function init() {
        view.searchInputEl.addEventListener('input', handleSearchInput);
        view.authorSelectEl.addEventListener('change', handleAuthorChange);
        view.retryBtn.addEventListener('click', handleRetry);
        window.addEventListener('scroll', handleScroll);

        view.render(model.getState());
        await fillViewportIfNeeded();
    }

    return { init };
}
