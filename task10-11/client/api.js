const BASE_URL = 'http://localhost:3001';

async function request(path, options = {}) {
    const response = await fetch(`${BASE_URL}${path}`, {
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {}),
        },
        ...options,
    });

    let payload = null;
    try {
        payload = await response.json();
    } catch {
        payload = null;
    }

    if (!response.ok) {
        const message = (payload && payload.error) || `Ошибка сервера (${response.status})`;
        throw new Error(message);
    }

    return payload;
}

export function fetchCategories() {
    return request('/categories');
}

export function createCategory(categoryData) {
    return request('/categories', {
        method: 'POST',
        body: JSON.stringify(categoryData),
    });
}

export function fetchTransactions(filters = {}) {
    const params = new URLSearchParams();
    Object.entries(filters).forEach(([key, value]) => {
        if (value) {
            params.set(key, value);
        }
    });
    const queryString = params.toString();
    return request(`/transactions${queryString ? `?${queryString}` : ''}`);
}

export function createTransaction(txData) {
    return request('/transactions', {
        method: 'POST',
        body: JSON.stringify(txData),
    });
}

export function updateTransaction(id, txData) {
    return request(`/transactions/${id}`, {
        method: 'PUT',
        body: JSON.stringify(txData),
    });
}

export function deleteTransaction(id) {
    return request(`/transactions/${id}`, {
        method: 'DELETE',
    });
}
