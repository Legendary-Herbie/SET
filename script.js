const TRANSACTION_CATEGORIES = {
    expense: [
        'Housing',
        'Food',
        'Transportation',
        'Tuition & Fees',
        'Books & Supplies',
        'Health & Personal Care',
        'Entertainment',
        'Clothing',
        'Other'
    ],
    income: [
        'Job',
        'Allowance',
        'Scholarship',
        'Grant',
        'Financial Aid',
        'Gift',
        'Business'.
        'Other'
    ]
};

function toggleForm() {
    const expenseButton = document.getElementById('show-expense-form');
    const incomeButton = document.getElementById('show-income-form');
    const expenseForm = document.getElementById('toggle-expense');
    const incomeForm = document.getElementById('toggle-income');

    if (!expenseButton || !incomeButton || !expenseForm || !incomeForm) {
        return;
    }

    expenseButton.addEventListener('click', function() {
        expenseForm.hidden = false;
        incomeForm.hidden = true;
        expenseButton.setAttribute('aria-pressed', 'true');
        incomeButton.setAttribute('aria-pressed', 'false');
    });

    incomeButton.addEventListener('click', function() {
        expenseForm.hidden = true;
        incomeForm.hidden = false;
        expenseButton.setAttribute('aria-pressed', 'false');
        incomeButton.setAttribute('aria-pressed', 'true');
    });
}

function getTodayDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return year + '-' + month + '-' + day;
}

function setDefaultDates() {
    ['expense-date', 'income-date'].forEach(function(id) {
        const dateInput = document.getElementById(id);
        if (dateInput && !dateInput.value) {
            dateInput.value = getTodayDate();
        }
    });
}

function initializeCategorySelects() {
    ['expense', 'income'].forEach(function(type) {
        const categorySelect = document.getElementById(type + '-category');
        if (categorySelect) {
            populateCategorySelect(categorySelect, type);
        }
    });
}

function populateCategorySelect(select, type, selectedValue) {
    select.replaceChildren();

    const placeholder = document.createElement('option');
    placeholder.value = '';
    placeholder.textContent = 'Choose a category';
    select.appendChild(placeholder);

    const categories = TRANSACTION_CATEGORIES[type] || [];
    categories.forEach(function(category) {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        select.appendChild(option);
    });

    if (selectedValue && !categories.includes(selectedValue)) {
        const option = document.createElement('option');
        option.value = selectedValue;
        option.textContent = selectedValue;
        select.appendChild(option);
    }

    select.value = selectedValue || '';
}

function addIncome() {
    document.addEventListener('click', function(event) {
        if (event.target && event.target.id === 'add-income-button') {
            event.preventDefault();
            addTransaction('income');
        }
    });

    const incomeForm = document.querySelector('.add-income form');
    if (incomeForm) {
        incomeForm.addEventListener('submit', function(event) {
            event.preventDefault();
            addTransaction('income');
        });
    }
}

function addExpense() {
    document.addEventListener('click', function(event) {
        if (event.target && event.target.id === 'add-expense-button') {
            event.preventDefault();
            addTransaction('expense');
        }
    });

    const expenseForm = document.querySelector('.add-expense form');
    if (expenseForm) {
        expenseForm.addEventListener('submit', function(event) {
            event.preventDefault();
            addTransaction('expense');
        });
    }
}

function addTransaction(type) {
    const isIncome = type === 'income';
    const descriptionInput = document.getElementById(isIncome ? 'income-description' : 'expense-description') ||
        document.getElementById(isIncome ? 'income-name' : 'expense-name');
    const amountInput = document.getElementById(isIncome ? 'income-amount' : 'expense-amount') ||
        document.getElementById(isIncome ? 'income-input' : 'expense-input');
    const categoryInput = document.getElementById(isIncome ? 'income-category' : 'expense-category');
    const dateInput = document.getElementById(isIncome ? 'income-date' : 'expense-date');

    if (!descriptionInput || !amountInput) {
        return;
    }

    const description = descriptionInput.value.trim();
    const category = categoryInput ? categoryInput.value.trim() : '';
    const amount = parseFloat(amountInput.value);

    if (!description || !Number.isFinite(amount) || amount <= 0) {
        return;
    }

    let transactions = [];
    try {
        transactions = JSON.parse(localStorage.getItem('transactions') || '[]');
        if (!Array.isArray(transactions)) {
            transactions = [];
        }
    } catch (error) {
        transactions = [];
    }
    transactions.push({
        type: type,
        name: description,
        description: description,
        category: category,
        amount: amount,
        date: dateInput ? dateInput.value : ''
    });
    localStorage.setItem('transactions', JSON.stringify(transactions));

    descriptionInput.value = '';
    amountInput.value = '';
    if (categoryInput) {
        categoryInput.value = '';
    }
    if (dateInput) {
        dateInput.value = getTodayDate();
    }
}

function renderTransactions() {
    const transactionList = document.getElementById('transaction-list');
    if (!transactionList) {
        return;
    }

    const transactions = getTransactions();
    const searchTerm = (document.getElementById('filter-search') || {}).value || '';
    const typeFilter = (document.getElementById('filter-type') || {}).value || '';
    const categoryFilter = (document.getElementById('filter-category') || {}).value || '';
    const normalizedSearch = searchTerm.trim().toLowerCase();
    transactionList.replaceChildren();
    let visibleCount = 0;
    transactions.forEach(function(transaction, index) {
        if (!transaction || typeof transaction !== 'object') {
            return;
        }

        const description = String(transaction.description || transaction.name || '');
        const category = String(transaction.category || 'Uncategorized');
        const date = String(transaction.date || '');
        const type = String(transaction.type || '');
        const searchableText = [description, category, date, type].join(' ').toLowerCase();
        if ((typeFilter && type !== typeFilter) ||
            (categoryFilter && category !== categoryFilter) ||
            (normalizedSearch && !searchableText.includes(normalizedSearch))) {
            return;
        }

        const row = transactionList.insertRow();
        const amount = Number(transaction.amount);
        [
            type,
            description,
            Number.isFinite(amount) ? amount.toFixed(2) : '',
            category,
            date
        ].forEach(function(value) {
            row.insertCell().textContent = value;
        });

        const actionsCell = row.insertCell();
        const editButton = document.createElement('button');
        editButton.type = 'button';
        editButton.textContent = 'Edit';
        editButton.setAttribute('data-edit-index', String(index));
        actionsCell.appendChild(editButton);
        visibleCount += 1;
    });

    if (visibleCount === 0) {
        const row = transactionList.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 6;
        cell.textContent = transactions.length === 0
            ? 'No transactions yet.'
            : 'No transactions match these filters.';
    }
}

function getTransactions() {
    let transactions = [];
    try {
        const savedTransactions = JSON.parse(localStorage.getItem('transactions') || '[]');
        if (Array.isArray(savedTransactions)) {
            transactions = savedTransactions;
        }
    } catch (error) {
        transactions = [];
    }

    return transactions;
}

function setupTransactionHistory() {
    const transactionList = document.getElementById('transaction-list');
    const searchFilter = document.getElementById('filter-search');
    const typeFilter = document.getElementById('filter-type');
    const categoryFilter = document.getElementById('filter-category');
    const editPanel = document.getElementById('edit-transaction');
    const editForm = document.getElementById('edit-transaction-form');
    const editType = document.getElementById('edit-type');
    const editCategory = document.getElementById('edit-category');

    if (!transactionList || !searchFilter || !typeFilter || !categoryFilter ||
        !editPanel || !editForm || !editType || !editCategory) {
        return;
    }

    populateCategoryFilter();
    searchFilter.addEventListener('input', renderTransactions);
    typeFilter.addEventListener('change', renderTransactions);
    categoryFilter.addEventListener('change', renderTransactions);

    transactionList.addEventListener('click', function(event) {
        const editButton = event.target.closest('[data-edit-index]');
        if (editButton) {
            openTransactionEditor(Number(editButton.getAttribute('data-edit-index')));
        }
    });

    editType.addEventListener('change', function() {
        populateCategorySelect(editCategory, editType.value);
    });

    editForm.addEventListener('submit', saveTransactionChanges);
    document.getElementById('cancel-edit').addEventListener('click', function() {
        editPanel.hidden = true;
    });
    renderTransactions();
}

function populateCategoryFilter() {
    const categoryFilter = document.getElementById('filter-category');
    if (!categoryFilter) {
        return;
    }

    const selectedCategory = categoryFilter.value;
    const categories = new Set();
    getTransactions().forEach(function(transaction) {
        if (transaction && typeof transaction === 'object') {
            categories.add(String(transaction.category || 'Uncategorized'));
        }
    });

    categoryFilter.replaceChildren();
    const allCategories = document.createElement('option');
    allCategories.value = '';
    allCategories.textContent = 'All categories';
    categoryFilter.appendChild(allCategories);

    Array.from(categories).sort().forEach(function(category) {
        const option = document.createElement('option');
        option.value = category;
        option.textContent = category;
        categoryFilter.appendChild(option);
    });
    categoryFilter.value = categories.has(selectedCategory) ? selectedCategory : '';
}

function openTransactionEditor(index) {
    const transaction = getTransactions()[index];
    if (!transaction || typeof transaction !== 'object') {
        return;
    }

    document.getElementById('edit-index').value = String(index);
    document.getElementById('edit-type').value = transaction.type === 'income' ? 'income' : 'expense';
    document.getElementById('edit-description').value = transaction.description || transaction.name || '';
    document.getElementById('edit-amount').value = transaction.amount;
    document.getElementById('edit-date').value = transaction.date || getTodayDate();

    const editType = document.getElementById('edit-type').value;
    const editCategory = document.getElementById('edit-category');
    populateCategorySelect(editCategory, editType, transaction.category || '');
    document.getElementById('edit-transaction').hidden = false;
    document.getElementById('edit-description').focus();
}

function saveTransactionChanges(event) {
    event.preventDefault();

    const index = Number(document.getElementById('edit-index').value);
    const transactions = getTransactions();
    const transaction = transactions[index];
    const type = document.getElementById('edit-type').value;
    const description = document.getElementById('edit-description').value.trim();
    const amount = Number(document.getElementById('edit-amount').value);
    const category = document.getElementById('edit-category').value;
    const date = document.getElementById('edit-date').value;

    if (!Number.isInteger(index) || !transaction || typeof transaction !== 'object' ||
        !description || !Number.isFinite(amount) || amount <= 0 || !category || !date) {
        return;
    }

    transactions[index] = Object.assign({}, transaction, {
        type: type,
        name: description,
        description: description,
        amount: amount,
        category: category,
        date: date
    });
    localStorage.setItem('transactions', JSON.stringify(transactions));
    document.getElementById('edit-transaction').hidden = true;
    populateCategoryFilter();
    renderTransactions();
}

function renderAnalytics() {
    const monthlyChart = document.getElementById('monthly-chart');
    const categoryChart = document.getElementById('category-chart');
    if (!monthlyChart || !categoryChart) {
        return;
    }

    const transactions = getTransactions().filter(function(transaction) {
        return transaction && typeof transaction === 'object';
    }).map(function(transaction) {
        return {
            type: transaction.type,
            amount: Number(transaction.amount),
            category: String(transaction.category || 'Uncategorized').trim() || 'Uncategorized',
            date: String(transaction.date || '')
        };
    }).filter(function(transaction) {
        return (transaction.type === 'income' || transaction.type === 'expense') &&
            Number.isFinite(transaction.amount) && transaction.amount > 0;
    });

    let totalIncome = 0;
    let totalExpenses = 0;
    const monthlyTotals = Object.create(null);
    const categoryTotals = Object.create(null);

    transactions.forEach(function(transaction) {
        const isIncome = transaction.type === 'income';
        if (/^\d{4}-(0[1-9]|1[0-2])-\d{2}$/.test(transaction.date)) {
            const month = transaction.date.slice(0, 7);
            if (!monthlyTotals[month]) {
                monthlyTotals[month] = { income: 0, expense: 0 };
            }
            monthlyTotals[month][transaction.type] += transaction.amount;
        }

        if (isIncome) {
            totalIncome += transaction.amount;
        } else {
            totalExpenses += transaction.amount;
            categoryTotals[transaction.category] = (categoryTotals[transaction.category] || 0) +
                transaction.amount;
        }
    });

    const balance = totalIncome - totalExpenses;
    document.getElementById('total-income').textContent = totalIncome.toFixed(2);
    document.getElementById('total-expenses').textContent = totalExpenses.toFixed(2);
    const balanceElement = document.getElementById('balance');
    balanceElement.textContent = balance.toFixed(2);
    balanceElement.classList.toggle('negative', balance < 0);

    renderMonthlyChart(monthlyChart, monthlyTotals);
    renderCategoryChart(categoryChart, categoryTotals);
}

function renderMonthlyChart(container, monthlyTotals) {
    container.replaceChildren();
    const months = Object.keys(monthlyTotals).sort();

    if (months.length === 0) {
        container.textContent = 'No transaction data yet.';
        return;
    }

    const maxAmount = Math.max.apply(null, months.map(function(month) {
        return Math.max(monthlyTotals[month].income, monthlyTotals[month].expense);
    }));

    months.forEach(function(month) {
        const label = new Date(Number(month.slice(0, 4)), Number(month.slice(5, 7)) - 1)
            .toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
        const row = document.createElement('div');
        row.className = 'chart-row';
        const monthLabel = document.createElement('h3');
        monthLabel.className = 'chart-label';
        monthLabel.textContent = label;
        row.appendChild(monthLabel);

        ['income', 'expense'].forEach(function(type) {
            const amount = monthlyTotals[month][type];
            const item = createBarItem(
                type === 'income' ? 'Income' : 'Expenses',
                amount,
                maxAmount,
                type,
                label + ' ' + type
            );
            row.appendChild(item);
        });
        container.appendChild(row);
    });
}

function renderCategoryChart(container, categoryTotals) {
    container.replaceChildren();
    const categories = Object.keys(categoryTotals).sort(function(a, b) {
        return categoryTotals[b] - categoryTotals[a];
    });

    if (categories.length === 0) {
        container.textContent = 'No expense data yet.';
        return;
    }

    const maxAmount = Math.max.apply(null, categories.map(function(category) {
        return categoryTotals[category];
    }));

    categories.forEach(function(category) {
        container.appendChild(createBarItem(
            category,
            categoryTotals[category],
            maxAmount,
            'expense',
            category + ' expenses'
        ));
    });
}

function createBarItem(label, amount, maxAmount, type, accessibleLabel) {
    const item = document.createElement('div');
    item.className = 'bar-item';

    const title = document.createElement('span');
    title.className = 'bar-title';
    title.textContent = label;
    item.appendChild(title);

    const track = document.createElement('div');
    track.className = 'bar-track';
    track.setAttribute('role', 'meter');
    track.setAttribute('aria-label', accessibleLabel);
    track.setAttribute('aria-valuemin', '0');
    track.setAttribute('aria-valuemax', '100');
    const percentage = maxAmount > 0 ? amount / maxAmount * 100 : 0;
    track.setAttribute('aria-valuenow', String(Math.round(percentage)));

    const fill = document.createElement('div');
    fill.className = 'bar-fill ' + type;
    fill.style.width = percentage + '%';
    track.appendChild(fill);
    item.appendChild(track);

    const value = document.createElement('span');
    value.className = 'bar-value';
    value.textContent = amount.toFixed(2);
    item.appendChild(value);
    return item;
}

toggleForm();
setDefaultDates();
initializeCategorySelects();
addIncome();
addExpense();
setupTransactionHistory();
renderAnalytics();