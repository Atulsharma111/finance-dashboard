import { Transaction, MonthlyData } from '../types'

export const transactions: Transaction[] = [
  { id: '1', date: '2026-04-01', description: 'Salary', amount: 85000, category: 'Salary', type: 'income' },
  { id: '2', date: '2026-04-02', description: 'Swiggy Order', amount: 450, category: 'Food', type: 'expense' },
  { id: '3', date: '2026-04-03', description: 'Amazon Shopping', amount: 2500, category: 'Shopping', type: 'expense' },
  { id: '4', date: '2026-04-04', description: 'Electricity Bill', amount: 1800, category: 'Utilities', type: 'expense' },
  { id: '5', date: '2026-04-05', description: 'Freelance Project - Rajesh Kumar', amount: 15000, category: 'Freelance', type: 'income' },
  { id: '6', date: '2026-04-06', description: 'Uber Ride', amount: 320, category: 'Travel', type: 'expense' },
  { id: '7', date: '2026-04-07', description: 'Zomato Dinner', amount: 680, category: 'Food', type: 'expense' },
  { id: '8', date: '2026-04-08', description: 'Netflix Subscription', amount: 649, category: 'Entertainment', type: 'expense' },
  { id: '9', date: '2026-04-09', description: 'Flipkart Electronics', amount: 4500, category: 'Shopping', type: 'expense' },
  { id: '10', date: '2026-04-10', description: 'Dividend from Reliance', amount: 2500, category: 'Investment', type: 'income' },
  { id: '11', date: '2026-04-11', description: 'Petrol - Indian Oil', amount: 2000, category: 'Travel', type: 'expense' },
  { id: '12', date: '2026-04-12', description: 'Mobile Recharge - Jio', amount: 399, category: 'Utilities', type: 'expense' },
  { id: '13', date: '2026-04-13', description: 'Gym Membership - Cult Fit', amount: 1500, category: 'Health', type: 'expense' },
  { id: '14', date: '2026-04-14', description: 'Rent Payment to Sharma Ji', amount: 18000, category: 'Rent', type: 'expense' },
  { id: '15', date: '2026-04-15', description: 'Bonus from Infosys', amount: 25000, category: 'Salary', type: 'income' },
  { id: '16', date: '2026-04-16', description: 'Grocery - Big Bazaar', amount: 3500, category: 'Food', type: 'expense' },
  { id: '17', date: '2026-04-17', description: 'Ola Auto', amount: 150, category: 'Travel', type: 'expense' },
  { id: '18', date: '2026-04-18', description: 'Myntra Clothing', amount: 2800, category: 'Shopping', type: 'expense' },
  { id: '19', date: '2026-04-19', description: 'Interest from HDFC FD', amount: 3500, category: 'Investment', type: 'income' },
  { id: '20', date: '2026-04-20', description: 'Medicine - Apollo Pharmacy', amount: 850, category: 'Health', type: 'expense' },
]

export const monthlyData: MonthlyData[] = [
  { month: 'Nov', income: 95000, expense: 42000, balance: 53000 },
  { month: 'Dec', income: 110000, expense: 55000, balance: 55000 },
  { month: 'Jan', income: 88000, expense: 38000, balance: 50000 },
  { month: 'Feb', income: 92000, expense: 45000, balance: 47000 },
  { month: 'Mar', income: 105000, expense: 48000, balance: 57000 },
  { month: 'Apr', income: 131000, expense: 40546, balance: 90454 },
]

export const categories = [
  'Salary',
  'Food',
  'Shopping',
  'Utilities',
  'Travel',
  'Entertainment',
  'Health',
  'Rent',
  'Freelance',
  'Investment',
]
