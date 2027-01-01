# Personal Expense Tracker

## Project Description

Personal Expense Tracker is a responsive frontend web application
developed using HTML, CSS, Bootstrap and TypeScript.

The application allows users to record daily expenses, manage
transactions, track spending and view category-wise expense summaries.

This project was developed as part of Frontend Development
Project-Based Practice Assignment 2.

## Technologies Used

- HTML5
- CSS3
- Bootstrap 5
- TypeScript
- JavaScript (compiled from TypeScript)
- Browser localStorage

## Features

### Dashboard
- Total Expenses
- Number of Transactions
- Highest Expense
- Automatic dashboard updates

### Expense Management
- Add new expenses
- View expense records
- Edit existing expenses
- Delete expenses with confirmation
- Form validation

### Search and Filtering
- Search by expense title or category
- Filter expenses by category
- Filter expenses by month
- Combine search and filters

### Sorting
- Sort by amount (ascending)
- Sort by amount (descending)
- Sort by date (oldest first)
- Sort by date (newest first)

### Monthly Summary
- Category-wise expense totals
- Monthly expense filtering
- Automatic summary updates

### Data Storage
- Save expenses using localStorage
- Restore saved expenses after browser refresh
- Handle invalid stored data safely

### Responsive Design
- Bootstrap dashboard cards
- Responsive expense form
- Responsive transaction table
- Mobile-friendly layout

## Expense Categories

1. Food
2. Travel
3. Shopping
4. Bills
5. Education
6. Other

## Payment Methods

- Cash
- Card
- UPI

## Project Structure

```text
personal-expense-tracker/
├── index.html
├── styles.css
├── app.ts
├── app.js
└── README.md
```

## How to Run

1. Download or clone the repository.
2. Open the project folder in VS Code.
3. Make sure Node.js and npm are installed.
4. Install TypeScript if necessary:

```bash
npm install -g typescript
```

5. Compile the TypeScript file:

```bash
tsc app.ts --target ES2020
```

6. Open `index.html` in Chrome or Microsoft Edge.

## Validation Rules

- Expense title is required.
- Amount must be greater than zero.
- Category selection is required.
- A valid expense date is required.
- Payment method selection is required.

## TypeScript Concepts Used

- Interfaces
- Union types
- Typed arrays
- Functions
- DOM manipulation
- Event handling
- Array methods: find(), filter(), map(), reduce(), sort()
- Type guards
- JSON.stringify()
- JSON.parse()
- localStorage

## Sample Expenses

The application initially contains eight fictional expense records
for testing and demonstration.

## Testing

The following scenarios should be tested:

1. Add a valid expense.
2. Reject an empty expense title.
3. Reject zero and negative amounts.
4. Edit an existing expense.
5. Delete an expense.
6. Search expenses by title.
7. Filter expenses by category.
8. Filter expenses by month.
9. Sort expenses by amount.
10. Sort expenses by date.
11. Refresh the browser and verify saved expenses.
12. Test the application on mobile and desktop.

## Developer

Nagesh

## Assignment

Frontend Development Practice Assignment 2

## Backend

No backend or database is required.

All expense data is managed using TypeScript and browser localStorage.

Link:

file:///C:/Users/nages/OneDrive/Documents/personal-expense-tracker/index.html
