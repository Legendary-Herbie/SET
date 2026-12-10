function toggleForm() {
    document.addEventListener('click', function(event) {
        if (event.target && event.target.id === 'toggle-form') {
            const expenseForm = document.getElementById('toogle-expense');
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
    const nameInput = document.getElementById(isIncome ? 'income-name' : 'expense-name') ||
        document.getElementById(isIncome ? 'income-input' : 'expense-input');
    const amountInput = document.getElementById(isIncome ? 'income-amount' : 'expense-amount') ||
        document.getElementById(isIncome ? 'income-input' : 'expense-input');
    const dateInput = document.getElementById(isIncome ? 'income-date' : 'expense-date');

    if (!nameInput || !amountInput) {
        return;
    }

    const nameInputValue = nameInput.value.trim();
    const name = nameInput.id === (isIncome ? 'income-name' : 'expense-name')
        ? nameInputValue
        : (isIncome ? 'Income' : 'Expense');
    const amount = parseFloat(amountInput.value);

    if (!name || !Number.isFinite(amount) || amount <= 0) {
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
        name: name,
        amount: amount,
        date: dateInput ? dateInput.value : ''
    });
    localStorage.setItem('transactions', JSON.stringify(transactions));

    nameInput.value = '';
    amountInput.value = '';
    if (dateInput) {
        dateInput.value = '';
    }
}

toggleForm();
addIncome();
addExpense();