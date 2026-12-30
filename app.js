"use strict";
// =====================================
// 1. TYPES AND INTERFACES
// =====================================
const categories = [
    "Food", "Travel", "Shopping",
    "Bills", "Education", "Other"
];
const paymentMethods = [
    "Cash", "Card", "UPI"
];
const STORAGE_KEY = "personalExpenseTrackerExpenses";
// =====================================
// 2. SAMPLE EXPENSE DATA
// =====================================
const sampleExpenses = [
    {
        id: 1,
        title: "Lunch",
        amount: 250,
        category: "Food",
        date: "2026-12-01",
        paymentMethod: "UPI"
    },
    {
        id: 2,
        title: "Bus Ticket",
        amount: 80,
        category: "Travel",
        date: "2026-12-02",
        paymentMethod: "Cash"
    },
    {
        id: 3,
        title: "T-Shirt",
        amount: 799,
        category: "Shopping",
        date: "2026-12-03",
        paymentMethod: "Card"
    },
    {
        id: 4,
        title: "Electricity Bill",
        amount: 1200,
        category: "Bills",
        date: "2026-12-04",
        paymentMethod: "UPI"
    },
    {
        id: 5,
        title: "Online Course",
        amount: 1999,
        category: "Education",
        date: "2026-12-05",
        paymentMethod: "Card"
    },
    {
        id: 6,
        title: "Coffee",
        amount: 150,
        category: "Food",
        date: "2026-12-06",
        paymentMethod: "Cash"
    },
    {
        id: 7,
        title: "Taxi",
        amount: 450,
        category: "Travel",
        date: "2026-12-07",
        paymentMethod: "UPI"
    },
    {
        id: 8,
        title: "Mobile Recharge",
        amount: 299,
        category: "Bills",
        date: "2026-12-08",
        paymentMethod: "UPI"
    }
];
// =====================================
// 3. VALIDATION HELPERS
// =====================================
function isExpenseCategory(value) {
    return categories.some(category => category === value);
}
function isPaymentMethod(value) {
    return paymentMethods.some(method => method === value);
}
function isValidDate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return false;
    }
    const [year, month, day] = value.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1, day));
    return (date.getUTCFullYear() === year &&
        date.getUTCMonth() + 1 === month &&
        date.getUTCDate() === day);
}
function isExpense(value) {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const item = value;
    return (typeof item.id === "number" &&
        Number.isSafeInteger(item.id) &&
        item.id > 0 &&
        typeof item.title === "string" &&
        item.title.trim().length > 0 &&
        typeof item.amount === "number" &&
        Number.isFinite(item.amount) &&
        item.amount > 0 &&
        typeof item.category === "string" &&
        isExpenseCategory(item.category) &&
        typeof item.date === "string" &&
        isValidDate(item.date) &&
        typeof item.paymentMethod === "string" &&
        isPaymentMethod(item.paymentMethod));
}
// =====================================
// 4. LOCAL STORAGE
// =====================================
function loadExpenses() {
    try {
        const saved = localStorage.getItem(STORAGE_KEY);
        // First visit: use sample expenses
        if (saved === null) {
            return sampleExpenses.map(expense => ({ ...expense }));
        }
        const parsed = JSON.parse(saved);
        if (!Array.isArray(parsed) || !parsed.every(isExpense)) {
            console.warn("Invalid saved expense data");
            return [];
        }
        const ids = parsed.map(expense => expense.id);
        if (new Set(ids).size !== ids.length) {
            console.warn("Duplicate expense IDs in storage");
            return [];
        }
        return parsed;
    }
    catch (error) {
        console.error("Could not load expenses:", error);
        return [];
    }
}
let expenses = loadExpenses();
let editingExpenseId = null;
let nextExpenseId = Math.max(0, ...expenses.map(expense => expense.id)) + 1;
function saveExpenses() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(expenses));
    }
    catch (error) {
        console.error("Could not save expenses:", error);
        showMessage("Changes could not be saved in browser storage.", false);
    }
}
// =====================================
// 5. DOM ELEMENTS
// =====================================
const expenseForm = document.querySelector("#expenseForm");
const titleInput = document.querySelector("#expenseTitle");
const amountInput = document.querySelector("#expenseAmount");
const categoryInput = document.querySelector("#expenseCategory");
const dateInput = document.querySelector("#expenseDate");
const paymentInput = document.querySelector("#paymentMethod");
const searchInput = document.querySelector("#searchExpense");
const categoryFilter = document.querySelector("#filterCategory");
const monthFilter = document.querySelector("#filterMonth");
const sortSelect = document.querySelector("#sortExpense");
const tableBody = document.querySelector("#expenseTableBody");
// =====================================
// 6. DASHBOARD CALCULATIONS
// =====================================
function getTotalExpenses() {
    return expenses.reduce((total, expense) => total + expense.amount, 0);
}
function getTransactionCount() {
    return expenses.length;
}
function getHighestExpense() {
    return expenses.reduce((highest, expense) => Math.max(highest, expense.amount), 0);
}
function formatCurrency(amount) {
    return "₹" + amount.toLocaleString("en-IN", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    });
}
function updateDashboard() {
    const total = document.getElementById("totalExpenses");
    const count = document.getElementById("transactionCount");
    const highest = document.getElementById("highestExpense");
    if (total)
        total.textContent = formatCurrency(getTotalExpenses());
    if (count)
        count.textContent = getTransactionCount().toString();
    if (highest)
        highest.textContent = formatCurrency(getHighestExpense());
}
// =====================================
// 7. SEARCH, FILTER AND SORT
// =====================================
function getFilteredExpenses() {
    const search = searchInput?.value.trim().toLowerCase() || "";
    const category = categoryFilter?.value || "";
    const month = monthFilter?.value || "";
    const sort = (sortSelect?.value || "");
    // Filter without changing original data
    const filtered = expenses.filter(expense => {
        const matchesSearch = expense.title.toLowerCase().includes(search) ||
            expense.category.toLowerCase().includes(search);
        const matchesCategory = category === "" || expense.category === category;
        const matchesMonth = month === "" || expense.date.startsWith(month + "-");
        return matchesSearch && matchesCategory && matchesMonth;
    });
    // Sort a copy
    const sorted = [...filtered];
    switch (sort) {
        case "amountAsc":
            sorted.sort((a, b) => a.amount - b.amount);
            break;
        case "amountDesc":
            sorted.sort((a, b) => b.amount - a.amount);
            break;
        case "dateAsc":
            sorted.sort((a, b) => a.date.localeCompare(b.date));
            break;
        case "dateDesc":
            sorted.sort((a, b) => b.date.localeCompare(a.date));
            break;
    }
    return sorted;
}
// =====================================
// 8. DISPLAY EXPENSE TABLE
// =====================================
function displayExpenses() {
    const emptyMessage = document.getElementById("emptyMessage");
    if (!tableBody || !emptyMessage) {
        return;
    }
    tableBody.innerHTML = "";
    const filteredExpenses = getFilteredExpenses();
    if (filteredExpenses.length === 0) {
        emptyMessage.textContent = expenses.length === 0
            ? "No expenses added yet."
            : "No matching expenses found.";
        emptyMessage.classList.remove("d-none");
        return;
    }
    emptyMessage.classList.add("d-none");
    filteredExpenses.forEach(expense => {
        const row = document.createElement("tr");
        // Use textContent for user-entered values
        const values = [
            String(expense.id),
            expense.title,
            formatCurrency(expense.amount),
            expense.category,
            expense.date,
            expense.paymentMethod
        ];
        values.forEach(value => {
            const cell = document.createElement("td");
            cell.textContent = value;
            row.appendChild(cell);
        });
        const actions = document.createElement("td");
        const editButton = document.createElement("button");
        editButton.type = "button";
        editButton.className = "btn btn-warning btn-sm me-2 edit-btn";
        editButton.textContent = "Edit";
        editButton.dataset.id = String(expense.id);
        const deleteButton = document.createElement("button");
        deleteButton.type = "button";
        deleteButton.className = "btn btn-danger btn-sm delete-btn";
        deleteButton.textContent = "Delete";
        deleteButton.dataset.id = String(expense.id);
        actions.append(editButton, deleteButton);
        row.appendChild(actions);
        tableBody.appendChild(row);
    });
}
// =====================================
// 9. MONTHLY CATEGORY SUMMARY
// =====================================
function updateMonthlySummary() {
    const summaryElement = document.getElementById("categorySummary");
    if (!summaryElement)
        return;
    summaryElement.innerHTML = "";
    const selectedMonth = monthFilter?.value || "";
    const monthlyExpenses = expenses.filter(expense => selectedMonth === "" ||
        expense.date.startsWith(selectedMonth + "-"));
    const totals = monthlyExpenses.reduce((result, expense) => {
        result[expense.category] += expense.amount;
        return result;
    }, {
        Food: 0,
        Travel: 0,
        Shopping: 0,
        Bills: 0,
        Education: 0,
        Other: 0
    });
    const heading = document.createElement("p");
    heading.className = "fw-bold";
    heading.textContent = selectedMonth
        ? `Summary for ${selectedMonth}`
        : "Summary for all months";
    summaryElement.appendChild(heading);
    if (monthlyExpenses.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No expenses for this period.";
        summaryElement.appendChild(message);
        return;
    }
    categories.forEach(category => {
        const paragraph = document.createElement("p");
        paragraph.className = "mb-2";
        paragraph.textContent =
            `${category}: ${formatCurrency(totals[category])}`;
        summaryElement.appendChild(paragraph);
    });
}
// =====================================
// 10. REFRESH APPLICATION
// =====================================
function refreshUI() {
    displayExpenses();
    updateDashboard();
    updateMonthlySummary();
}
// =====================================
// 11. SHOW MESSAGES
// =====================================
function showMessage(message, isSuccess) {
    const element = document.getElementById("expenseMessage");
    if (!element)
        return;
    element.className = isSuccess
        ? "alert alert-success mt-3"
        : "alert alert-danger mt-3";
    element.textContent = message;
}
function clearErrors() {
    [
        "titleError",
        "amountError",
        "categoryError",
        "dateError",
        "paymentError"
    ].forEach(id => {
        const element = document.getElementById(id);
        if (element)
            element.textContent = "";
    });
}
// =====================================
// 12. VALIDATE FORM
// =====================================
function validateExpense(title, amount, category, date, payment) {
    clearErrors();
    let valid = true;
    function setError(id, message) {
        const element = document.getElementById(id);
        if (element)
            element.textContent = message;
        valid = false;
    }
    if (!title.trim()) {
        setError("titleError", "Expense title is required.");
    }
    if (!Number.isFinite(amount) || amount <= 0) {
        setError("amountError", "Enter an amount greater than zero.");
    }
    if (!isExpenseCategory(category)) {
        setError("categoryError", "Select a valid category.");
    }
    if (!isValidDate(date)) {
        setError("dateError", "Select a valid date.");
    }
    if (!isPaymentMethod(payment)) {
        setError("paymentError", "Select a valid payment method.");
    }
    return valid;
}
// =====================================
// 13. ADD, UPDATE AND DELETE
// =====================================
function addExpense(expense) {
    expenses.push(expense);
    saveExpenses();
    refreshUI();
}
function updateExpense(expense) {
    const index = expenses.findIndex(item => item.id === expense.id);
    if (index === -1)
        return;
    expenses[index] = expense;
    saveExpenses();
    refreshUI();
}
function deleteExpense(id) {
    const expense = expenses.find(item => item.id === id);
    if (!expense)
        return;
    if (!window.confirm(`Delete "${expense.title}"?`)) {
        return;
    }
    expenses = expenses.filter(item => item.id !== id);
    if (editingExpenseId === id) {
        expenseForm?.reset();
        editingExpenseId = null;
        updateSubmitButton();
    }
    saveExpenses();
    refreshUI();
    showMessage("Expense deleted successfully!", true);
}
// =====================================
// 14. EDIT MODE
// =====================================
function updateSubmitButton() {
    const button = expenseForm?.querySelector('button[type="submit"]');
    if (button) {
        button.textContent =
            editingExpenseId === null
                ? "Add Expense"
                : "Update Expense";
    }
}
function editExpense(id) {
    const expense = expenses.find(item => item.id === id);
    if (!expense ||
        !titleInput ||
        !amountInput ||
        !categoryInput ||
        !dateInput ||
        !paymentInput)
        return;
    editingExpenseId = id;
    titleInput.value = expense.title;
    amountInput.value = String(expense.amount);
    categoryInput.value = expense.category;
    dateInput.value = expense.date;
    paymentInput.value = expense.paymentMethod;
    clearErrors();
    updateSubmitButton();
    document.getElementById("addExpense")?.scrollIntoView({
        behavior: "smooth"
    });
}
// =====================================
// 15. FORM SUBMISSION
// =====================================
expenseForm?.addEventListener("submit", event => {
    event.preventDefault();
    if (!titleInput ||
        !amountInput ||
        !categoryInput ||
        !dateInput ||
        !paymentInput)
        return;
    const title = titleInput.value.trim();
    const amount = amountInput.value.trim() === ""
        ? NaN
        : Number(amountInput.value);
    const category = categoryInput.value;
    const date = dateInput.value;
    const payment = paymentInput.value;
    if (!validateExpense(title, amount, category, date, payment)) {
        return;
    }
    // Type guards narrow the form values
    if (!isExpenseCategory(category) || !isPaymentMethod(payment)) {
        return;
    }
    const isEditing = editingExpenseId !== null;
    const expense = {
        id: editingExpenseId ?? nextExpenseId++,
        title,
        amount,
        category,
        date,
        paymentMethod: payment
    };
    if (isEditing) {
        updateExpense(expense);
    }
    else {
        addExpense(expense);
    }
    editingExpenseId = null;
    expenseForm?.reset();
    updateSubmitButton();
    showMessage(isEditing
        ? "Expense updated successfully!"
        : "Expense added successfully!", true);
});
// =====================================
// 16. RESET BUTTON
// =====================================
expenseForm?.addEventListener("reset", () => {
    editingExpenseId = null;
    clearErrors();
    updateSubmitButton();
    const message = document.getElementById("expenseMessage");
    if (message) {
        message.classList.add("d-none");
    }
});
// =====================================
// 17. TABLE BUTTON EVENTS
// =====================================
tableBody?.addEventListener("click", event => {
    const target = event.target;
    if (!(target instanceof Element))
        return;
    const button = target.closest("button[data-id]");
    if (!button)
        return;
    const id = Number(button.dataset.id);
    if (!Number.isSafeInteger(id) || id <= 0)
        return;
    if (button.classList.contains("edit-btn")) {
        editExpense(id);
    }
    else if (button.classList.contains("delete-btn")) {
        deleteExpense(id);
    }
});
// =====================================
// 18. FILTER EVENTS
// =====================================
searchInput?.addEventListener("input", displayExpenses);
categoryFilter?.addEventListener("change", displayExpenses);
monthFilter?.addEventListener("change", () => {
    displayExpenses();
    updateMonthlySummary();
});
sortSelect?.addEventListener("change", displayExpenses);
// =====================================
// 19. INITIALIZE APPLICATION
// =====================================
refreshUI();
