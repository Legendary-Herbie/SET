function toggleForm() {
    document.addEventListener('click', function(event) {
        if (event.target && event.target.id === 'toggle-form') {
            const expenseForm = document.getElementById('toggle-expense');
            const incomeForm = document.getElementById('toggle-income');

            if (expenseForm) {
                expenseForm.hidden = !expenseForm.hidden;
            }
            if (incomeForm) {
                incomeForm.hidden = !incomeForm.hidden;
            }
        }
    });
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
        dateInput.value = '';
    }
}

function renderTransactions() {
    const transactionList = document.getElementById('transaction-list');
    if (!transactionList) {
        return;
    }

    let transactions = [];
    try {
        const savedTransactions = JSON.parse(localStorage.getItem('transactions') || '[]');
        if (Array.isArray(savedTransactions)) {
            transactions = savedTransactions;
        }
    } catch (error) {
        transactions = [];
    }

    transactions = transactions.filter(function(transaction) {
        return transaction && typeof transaction === 'object';
    });

    transactionList.replaceChildren();
    if (transactions.length === 0) {
        const row = transactionList.insertRow();
        const cell = row.insertCell();
        cell.colSpan = 5;
        cell.textContent = 'No transactions yet.';
        return;
    }

    transactions.forEach(function(transaction) {
        const row = transactionList.insertRow();
        const amount = Number(transaction.amount);
        [
            transaction.type || '',
            transaction.description || transaction.name || '',
            Number.isFinite(amount) ? amount.toFixed(2) : '',
            transaction.category || '',
            transaction.date || ''
        ].forEach(function(value) {
            row.insertCell().textContent = value;
        });
    });
}

toggleForm();
addIncome();
addExpense();
renderTransactions();