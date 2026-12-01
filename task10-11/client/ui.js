function formatCurrency(amount) {
    return `${Number(amount).toFixed(2)} ₽`;
}

export function getTodayIsoDate() {
    return new Date().toISOString().slice(0, 10);
}

export function createElementsMap() {
    return {
        serverStatusEl: document.getElementById('server-status'),
        reconnectBtn: document.getElementById('reconnect-btn'),
        themeToggleBtn: document.getElementById('theme-toggle'),
        alertBox: document.getElementById('alert-box'),
        totalIncomeEl: document.getElementById('total-income'),
        totalExpenseEl: document.getElementById('total-expense'),
        totalBalanceEl: document.getElementById('total-balance'),
        formTitleEl: document.getElementById('form-title'),
        txForm: document.getElementById('transaction-form'),
        txType: document.getElementById('tx-type'),
        txCategory: document.getElementById('tx-category'),
        txAmount: document.getElementById('tx-amount'),
        txDate: document.getElementById('tx-date'),
        txComment: document.getElementById('tx-comment'),
        txSubmitBtn: document.getElementById('tx-submit-btn'),
        txCancelBtn: document.getElementById('tx-cancel-btn'),
        categoryForm: document.getElementById('category-form'),
        catName: document.getElementById('cat-name'),
        catType: document.getElementById('cat-type'),
        filterType: document.getElementById('filter-type'),
        filterCategory: document.getElementById('filter-category'),
        filterFrom: document.getElementById('filter-from'),
        filterTo: document.getElementById('filter-to'),
        filterResetBtn: document.getElementById('filter-reset-btn'),
        transactionsList: document.getElementById('transactions-list'),
    };
}

export function showAlert(elements, message, isSuccess = false) {
    if (!message) {
        elements.alertBox.hidden = true;
        elements.alertBox.textContent = '';
        elements.alertBox.className = 'alert';
        return;
    }

    elements.alertBox.hidden = false;
    elements.alertBox.textContent = message;
    elements.alertBox.className = isSuccess ? 'alert is-success' : 'alert';
}

export function setServerStatus(elements, isOnline) {
    elements.serverStatusEl.textContent = isOnline
        ? 'Сервер: localhost:3001'
        : 'Сервер: не запущен';
    elements.serverStatusEl.className = isOnline
        ? 'status-pill is-online'
        : 'status-pill is-offline';
    elements.reconnectBtn.hidden = isOnline;
}

export function applyTheme(elements, theme) {
    const isDark = theme === 'dark';
    document.body.classList.toggle('theme-dark', isDark);
    elements.themeToggleBtn.textContent = isDark ? 'Светлая тема' : 'Тёмная тема';
}

export function renderCategorySelect(selectEl, categories, includeAllOption = false) {
    selectEl.innerHTML = '';

    if (includeAllOption) {
        const allOption = document.createElement('option');
        allOption.value = '';
        allOption.textContent = 'Все категории';
        selectEl.appendChild(allOption);
    }

    if (!includeAllOption && categories.length === 0) {
        const emptyOption = document.createElement('option');
        emptyOption.value = '';
        emptyOption.textContent = 'Нет категорий для типа';
        selectEl.appendChild(emptyOption);
        return;
    }

    categories.forEach((cat) => {
        const option = document.createElement('option');
        option.value = String(cat.id);
        option.textContent = includeAllOption
            ? `${cat.name} (${cat.type === 'income' ? 'доход' : 'расход'})`
            : cat.name;
        selectEl.appendChild(option);
    });
}

export function renderSummary(elements, transactions) {
    let income = 0;
    let expense = 0;

    transactions.forEach((tx) => {
        if (tx.type === 'income') {
            income += Number(tx.amount);
        } else {
            expense += Number(tx.amount);
        }
    });

    const balance = income - expense;
    elements.totalIncomeEl.textContent = formatCurrency(income);
    elements.totalExpenseEl.textContent = formatCurrency(expense);
    elements.totalBalanceEl.textContent = formatCurrency(balance);
}

export function renderTransactions(elements, transactions, { onEdit, onDelete }) {
    elements.transactionsList.innerHTML = '';

    if (transactions.length === 0) {
        const empty = document.createElement('p');
        empty.className = 'empty-state';
        empty.textContent = 'Операций по выбранным условиям нет.';
        elements.transactionsList.appendChild(empty);
        return;
    }

    transactions.forEach((tx) => {
        const card = document.createElement('article');
        const typeClass = tx.type === 'income' ? 'is-income' : 'is-expense';
        card.className = `tx-card ${typeClass}`;

        const info = document.createElement('div');
        info.className = 'tx-info';

        const categoryTitle = document.createElement('span');
        categoryTitle.className = 'tx-category';
        categoryTitle.textContent = tx.category_name;

        const meta = document.createElement('span');
        meta.className = 'tx-meta';
        meta.textContent = tx.comment ? `${tx.date} · ${tx.comment}` : tx.date;

        info.append(categoryTitle, meta);

        const right = document.createElement('div');
        right.className = 'tx-right';

        const amountSpan = document.createElement('span');
        amountSpan.className = `tx-amount ${typeClass}`;
        const sign = tx.type === 'income' ? '+' : '−';
        amountSpan.textContent = `${sign}${formatCurrency(tx.amount)}`;

        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'secondary-btn';
        editBtn.textContent = 'Изм.';
        editBtn.addEventListener('click', () => onEdit(tx));

        const deleteBtn = document.createElement('button');
        deleteBtn.type = 'button';
        deleteBtn.className = 'danger-btn';
        deleteBtn.textContent = 'Удалить';
        deleteBtn.addEventListener('click', () => onDelete(tx));

        right.append(amountSpan, editBtn, deleteBtn);
        card.append(info, right);
        elements.transactionsList.appendChild(card);
    });
}

export function setEditingState(elements, isEditing) {
    elements.formTitleEl.textContent = isEditing ? 'Редактировать операцию' : 'Новая операция';
    elements.txSubmitBtn.textContent = isEditing ? 'Сохранить' : 'Добавить';
    elements.txCancelBtn.hidden = !isEditing;
}
