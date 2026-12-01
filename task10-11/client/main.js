import {
    fetchCategories,
    createCategory,
    fetchTransactions,
    createTransaction,
    updateTransaction,
    deleteTransaction,
} from './api.js';
import {
    getTodayIsoDate,
    createElementsMap,
    showAlert,
    setServerStatus,
    applyTheme,
    renderCategorySelect,
    renderSummary,
    renderTransactions,
    setEditingState,
} from './ui.js';

const SETTINGS_STORAGE_KEY = 'zen-money-ui-settings-v1';
const DEFAULT_FILTERS = { type: '', category_id: '', from: '', to: '' };

function loadUiSettings() {
    try {
        const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : {};
        return {
            theme: parsed.theme === 'dark' ? 'dark' : 'light',
            filters: { ...DEFAULT_FILTERS, ...(parsed.filters || {}) },
        };
    } catch {
        return { theme: 'light', filters: { ...DEFAULT_FILTERS } };
    }
}

function saveUiSettings(settings) {
    try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
        // Ignore storage errors.
    }
}

function createAppController() {
    const elements = createElementsMap();
    const state = {
        categories: [],
        editingId: null,
        settings: loadUiSettings(),
    };

    function syncFormCategories() {
        const selectedType = elements.txType.value;
        const matching = state.categories.filter((cat) => cat.type === selectedType);
        renderCategorySelect(elements.txCategory, matching, false);
    }

    function syncFilterControls() {
        elements.filterType.value = state.settings.filters.type;
        elements.filterCategory.value = state.settings.filters.category_id;
        elements.filterFrom.value = state.settings.filters.from;
        elements.filterTo.value = state.settings.filters.to;
    }

    async function loadCategories() {
        try {
            state.categories = await fetchCategories();
            syncFormCategories();
            renderCategorySelect(elements.filterCategory, state.categories, true);
            elements.filterCategory.value = state.settings.filters.category_id;
            setServerStatus(elements, true);
            return true;
        } catch (err) {
            setServerStatus(elements, false);
            showAlert(elements, err.message);
            return false;
        }
    }

    async function loadTransactions() {
        try {
            const transactions = await fetchTransactions(state.settings.filters);
            renderTransactions(elements, transactions, {
                onEdit: beginEdit,
                onDelete: handleDeleteTransaction,
            });
            renderSummary(elements, transactions);
            setServerStatus(elements, true);
            return true;
        } catch (err) {
            setServerStatus(elements, false);
            showAlert(elements, err.message);
            return false;
        }
    }

    function beginEdit(tx) {
        state.editingId = tx.id;
        elements.txType.value = tx.type;
        syncFormCategories();
        elements.txCategory.value = String(tx.category_id);
        elements.txAmount.value = String(tx.amount);
        elements.txDate.value = tx.date;
        elements.txComment.value = tx.comment || '';
        setEditingState(elements, true);
        elements.txAmount.focus();
    }

    function resetTransactionForm() {
        state.editingId = null;
        elements.txAmount.value = '';
        elements.txComment.value = '';
        elements.txDate.value = getTodayIsoDate();
        setEditingState(elements, false);
    }

    function validateTransactionForm(payload) {
        if (!Number.isFinite(payload.amount) || payload.amount <= 0) {
            return 'Введите сумму больше 0.';
        }
        if (!payload.category_id) {
            return 'Выберите категорию.';
        }
        if (!payload.date) {
            return 'Укажите дату операции.';
        }
        return '';
    }

    async function handleTransactionSubmit(event) {
        event.preventDefault();
        showAlert(elements, '');

        const payload = {
            amount: Number(elements.txAmount.value),
            category_id: Number(elements.txCategory.value),
            date: elements.txDate.value,
            comment: elements.txComment.value.trim(),
        };

        const error = validateTransactionForm(payload);
        if (error) {
            showAlert(elements, error);
            return;
        }

        try {
            if (state.editingId !== null) {
                await updateTransaction(state.editingId, payload);
                showAlert(elements, 'Операция обновлена', true);
            } else {
                await createTransaction(payload);
                showAlert(elements, 'Операция добавлена', true);
            }
            resetTransactionForm();
            await loadTransactions();
        } catch (err) {
            showAlert(elements, err.message);
        }
    }

    async function handleDeleteTransaction(tx) {
        showAlert(elements, '');
        try {
            await deleteTransaction(tx.id);
            if (state.editingId === tx.id) {
                resetTransactionForm();
            }
            await loadTransactions();
        } catch (err) {
            showAlert(elements, err.message);
        }
    }

    async function handleCategorySubmit(event) {
        event.preventDefault();
        showAlert(elements, '');

        const name = elements.catName.value.trim();
        const type = elements.catType.value;
        if (!name) {
            showAlert(elements, 'Введите название категории.');
            return;
        }

        try {
            const createdCategory = await createCategory({ name, type });
            elements.catName.value = '';
            await loadCategories();
            if (createdCategory && createdCategory.id) {
                elements.txType.value = createdCategory.type;
                syncFormCategories();
                elements.txCategory.value = String(createdCategory.id);
            }
            showAlert(elements, 'Категория создана', true);
        } catch (err) {
            showAlert(elements, err.message);
        }
    }

    function handleFilterChange() {
        state.settings.filters = {
            type: elements.filterType.value,
            category_id: elements.filterCategory.value,
            from: elements.filterFrom.value,
            to: elements.filterTo.value,
        };
        saveUiSettings(state.settings);
        loadTransactions();
    }

    function handleFilterReset() {
        state.settings.filters = { ...DEFAULT_FILTERS };
        saveUiSettings(state.settings);
        syncFilterControls();
        loadTransactions();
    }

    function handleThemeToggle() {
        state.settings.theme = state.settings.theme === 'dark' ? 'light' : 'dark';
        applyTheme(elements, state.settings.theme);
        saveUiSettings(state.settings);
    }

    async function reconnectAll() {
        showAlert(elements, '');
        const categoriesOk = await loadCategories();
        syncFilterControls();
        if (categoriesOk) {
            await loadTransactions();
        }
    }

    async function init() {
        applyTheme(elements, state.settings.theme);
        elements.txDate.value = getTodayIsoDate();

        elements.reconnectBtn.addEventListener('click', reconnectAll);
        elements.themeToggleBtn.addEventListener('click', handleThemeToggle);
        elements.txType.addEventListener('change', syncFormCategories);
        elements.txForm.addEventListener('submit', handleTransactionSubmit);
        elements.txCancelBtn.addEventListener('click', resetTransactionForm);
        elements.categoryForm.addEventListener('submit', handleCategorySubmit);
        elements.filterResetBtn.addEventListener('click', handleFilterReset);
        [
            elements.filterType,
            elements.filterCategory,
            elements.filterFrom,
            elements.filterTo,
        ].forEach((input) => input.addEventListener('change', handleFilterChange));

        await reconnectAll();
    }

    return { init };
}

document.addEventListener('DOMContentLoaded', () => {
    const app = createAppController();
    app.init();
});
