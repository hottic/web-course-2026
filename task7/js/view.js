export function createFeedView() {
    const postsListEl = document.getElementById('posts-list');
    const summaryEl = document.getElementById('posts-summary');
    const searchInputEl = document.getElementById('search-input');
    const authorSelectEl = document.getElementById('author-select');
    const loaderBoxEl = document.getElementById('loader-box');
    const errorBoxEl = document.getElementById('error-box');
    const errorTextEl = document.getElementById('error-text');
    const retryBtn = document.getElementById('retry-btn');
    const emptyBoxEl = document.getElementById('empty-box');
    const endBoxEl = document.getElementById('end-box');

    function renderAuthorOptions(authorIds, selectedAuthorId) {
        const prevValues = Array.from(authorSelectEl.options).map((opt) => opt.value);
        const nextValues = ['', ...authorIds.map(String)];
        const sameList =
            prevValues.length === nextValues.length &&
            prevValues.every((value, idx) => value === nextValues[idx]);

        if (!sameList) {
            authorSelectEl.innerHTML = '<option value="">Все авторы</option>';
            authorIds.forEach((id) => {
                const option = document.createElement('option');
                option.value = String(id);
                option.textContent = `Автор #${id}`;
                authorSelectEl.appendChild(option);
            });
        }
        authorSelectEl.value = selectedAuthorId;
    }

    function renderPosts(posts) {
        postsListEl.innerHTML = '';

        const fragment = document.createDocumentFragment();
        posts.forEach((post) => {
            const article = document.createElement('article');
            article.className = 'post-card';

            const meta = document.createElement('div');
            meta.className = 'post-meta';

            const author = document.createElement('span');
            author.className = 'author-badge';
            author.textContent = `Автор #${post.userId}`;

            const postId = document.createElement('span');
            postId.textContent = `Пост #${post.id}`;

            meta.append(author, postId);

            const title = document.createElement('h2');
            title.className = 'post-title';
            title.textContent = post.title;

            const body = document.createElement('p');
            body.className = 'post-body';
            body.textContent = post.body;

            article.append(meta, title, body);
            fragment.appendChild(article);
        });

        postsListEl.appendChild(fragment);
    }

    function render(state) {
        renderAuthorOptions(state.authorIds, state.selectedAuthorId);
        renderPosts(state.visiblePosts);

        summaryEl.textContent = `Показано ${state.visiblePosts.length} из ${state.totalLoaded} загруженных`;

        loaderBoxEl.hidden = !state.isLoading;
        errorBoxEl.hidden = !state.errorMessage;
        errorTextEl.textContent = state.errorMessage;

        const hasActiveFilter = Boolean(state.searchQuery || state.selectedAuthorId);
        emptyBoxEl.hidden =
            state.isLoading ||
            Boolean(state.errorMessage) ||
            state.visiblePosts.length > 0 ||
            !hasActiveFilter;

        endBoxEl.hidden = !state.isFinished || state.isLoading || Boolean(state.errorMessage);
    }

    return {
        searchInputEl,
        authorSelectEl,
        retryBtn,
        render,
    };
}
