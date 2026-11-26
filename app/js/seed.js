// Seed data for HomeLedger: the Alvarez household, November 2026.
// Two adults and one school-age child, one salary plus freelance work.
// All totals on the site are computed from these rows, so the dashboard,
// the charts and the tables can never disagree. "Today" in this data is
// 26 November 2026, which is what the bills page measures due dates against.
export const SEED = {
  household: "The Alvarez household",
  members: "Maya, Jordan & Leo (age 9)",
  month: "November 2026",
  today: "2026-11-26",
  incomeSources: [
    { id: "inc-salary", name: "Maya — school office salary", monthly: 3600, note: "Paid on the 1st" },
    { id: "inc-freelance", name: "Jordan — freelance design", monthly: 1640, note: "Two client invoices this month" }
  ],
  categories: [
    { id: "housing", name: "Housing", color: "#0e7c6b", budget: 1450 },
    { id: "groceries", name: "Groceries", color: "#e8a13a", budget: 620 },
    { id: "utilities", name: "Utilities", color: "#4a90a4", budget: 210 },
    { id: "transport", name: "Transport", color: "#7a6bb5", budget: 340 },
    { id: "dining", name: "Dining out", color: "#d95f43", budget: 180 },
    { id: "kids", name: "Kids & school", color: "#5a9e4b", budget: 260 },
    { id: "health", name: "Health", color: "#c96a9b", budget: 150 },
    { id: "fun", name: "Fun & streaming", color: "#b5892e", budget: 120 },
    { id: "clothing", name: "Clothing", color: "#8a7a5c", budget: 90 },
    { id: "household", name: "Household & misc", color: "#6b7a78", budget: 140 }
  ],
  transactions: [
    { id: "t01", date: "2026-11-01", kind: "income", category: "", payee: "Maya — salary", note: "School office, monthly pay", amount: 3600 },
    { id: "t02", date: "2026-11-01", kind: "expense", category: "housing", payee: "Maple Court Apartments", note: "November rent", amount: 1450 },
    { id: "t03", date: "2026-11-02", kind: "expense", category: "transport", payee: "Shell — fuel", note: "Fill-up, family car", amount: 45.00 },
    { id: "t04", date: "2026-11-03", kind: "expense", category: "groceries", payee: "FreshMart", note: "Weekly shop", amount: 96.40 },
    { id: "t05", date: "2026-11-04", kind: "expense", category: "fun", payee: "StreamPlus", note: "Monthly streaming", amount: 15.99 },
    { id: "t06", date: "2026-11-05", kind: "expense", category: "kids", payee: "School Supply Co.", note: "Notebooks, pens, glue", amount: 85.00 },
    { id: "t07", date: "2026-11-06", kind: "expense", category: "dining", payee: "Nonna's Pizzeria", note: "Friday family pizza", amount: 34.50 },
    { id: "t08", date: "2026-11-07", kind: "income", category: "", payee: "Jordan — client invoice", note: "Logo work, cafe chain", amount: 920 },
    { id: "t09", date: "2026-11-07", kind: "expense", category: "health", payee: "City Pharmacy", note: "Vitamins + cold medicine", amount: 45.00 },
    { id: "t10", date: "2026-11-08", kind: "expense", category: "groceries", payee: "FreshMart", note: "Weekly shop", amount: 128.75 },
    { id: "t11", date: "2026-11-08", kind: "expense", category: "household", payee: "Home & Co.", note: "Cleaning supplies", amount: 28.90 },
    { id: "t12", date: "2026-11-09", kind: "expense", category: "transport", payee: "Shell — fuel", note: "Fill-up, family car", amount: 52.30 },
    { id: "t13", date: "2026-11-10", kind: "expense", category: "kids", payee: "Riverside Chess Club", note: "Leo's after-school term", amount: 120.00 },
    { id: "t14", date: "2026-11-11", kind: "expense", category: "clothing", payee: "Kids' Corner", note: "Winter jacket for Leo", amount: 47.50 },
    { id: "t15", date: "2026-11-12", kind: "expense", category: "utilities", payee: "City Power", note: "Electricity, October use", amount: 96.10 },
    { id: "t16", date: "2026-11-13", kind: "expense", category: "dining", payee: "Sushi Bay", note: "Dinner with grandparents", amount: 58.20 },
    { id: "t17", date: "2026-11-14", kind: "income", category: "", payee: "Jordan — client invoice", note: "Menu design, bakery", amount: 720 },
    { id: "t18", date: "2026-11-14", kind: "expense", category: "groceries", payee: "FreshMart", note: "Weekly shop", amount: 142.30 },
    { id: "t19", date: "2026-11-15", kind: "expense", category: "utilities", payee: "FastNet Internet", note: "Monthly broadband", amount: 64.99 },
    { id: "t20", date: "2026-11-15", kind: "expense", category: "fun", payee: "Cineplex", note: "Family movie afternoon", amount: 54.00 },
    { id: "t21", date: "2026-11-16", kind: "expense", category: "transport", payee: "Shell — fuel", note: "Fill-up, family car", amount: 38.00 },
    { id: "t22", date: "2026-11-17", kind: "expense", category: "health", payee: "Bright Smile Dental", note: "Leo's check-up copay", amount: 87.00 },
    { id: "t23", date: "2026-11-18", kind: "expense", category: "utilities", payee: "City Water", note: "Water bill", amount: 37.40 },
    { id: "t24", date: "2026-11-19", kind: "expense", category: "groceries", payee: "FreshMart", note: "Weekly shop", amount: 118.20 },
    { id: "t25", date: "2026-11-19", kind: "expense", category: "household", payee: "Home & Co.", note: "Light bulbs + batteries", amount: 42.15 },
    { id: "t26", date: "2026-11-20", kind: "expense", category: "dining", payee: "Taco Truck", note: "Lunch out, Saturday", amount: 41.75 },
    { id: "t27", date: "2026-11-21", kind: "expense", category: "fun", payee: "Toy Chest", note: "Board game for family night", amount: 32.00 },
    { id: "t28", date: "2026-11-22", kind: "expense", category: "dining", payee: "Burger Barn", note: "Dinner after Leo's match", amount: 62.40 },
    { id: "t29", date: "2026-11-23", kind: "expense", category: "household", payee: "Fix-It Hardware", note: "Tap washer + hooks", amount: 25.30 },
    { id: "t30", date: "2026-11-24", kind: "expense", category: "groceries", payee: "FreshMart", note: "Weekly shop", amount: 98.35 },
    { id: "t31", date: "2026-11-25", kind: "expense", category: "dining", payee: "Noodle House", note: "Takeaway, busy evening", amount: 17.80 },
    { id: "t32", date: "2026-11-25", kind: "expense", category: "transport", payee: "Metro Card", note: "Monthly bus pass, Maya", amount: 60.00 },
    { id: "t33", date: "2026-11-25", kind: "expense", category: "fun", payee: "City Concerts", note: "Two tickets, school fundraiser", amount: 39.00 },
    { id: "t34", date: "2026-11-26", kind: "expense", category: "kids", payee: "Shoe Stop", note: "Leo's school shoes", amount: 38.40 },
    { id: "t35", date: "2026-11-26", kind: "expense", category: "transport", payee: "City Parking", note: "Downtown parking", amount: 24.00 },
    { id: "t36", date: "2026-11-26", kind: "expense", category: "transport", payee: "SafeDrive Insurance", note: "Monthly car insurance", amount: 84.00 }
  ],
  bills: [
    { id: "b01", name: "Rent — Maple Court", amount: 1450, dueDay: 1, paid: true, note: "Auto-pay on the 1st" },
    { id: "b02", name: "StreamPlus", amount: 15.99, dueDay: 4, paid: true, note: "Monthly streaming" },
    { id: "b03", name: "City Power — electricity", amount: 96.10, dueDay: 12, paid: true, note: "October use" },
    { id: "b04", name: "FastNet Internet", amount: 64.99, dueDay: 15, paid: true, note: "Broadband" },
    { id: "b05", name: "City Water", amount: 37.40, dueDay: 18, paid: true, note: "Water bill" },
    { id: "b06", name: "Mobile — Maya", amount: 78.00, dueDay: 22, paid: false, note: "Overdue — pay now" },
    { id: "b07", name: "Home insurance", amount: 132.00, dueDay: 25, paid: false, note: "Overdue since yesterday — pay now" },
    { id: "b08", name: "Riverside Gym", amount: 39.00, dueDay: 28, paid: false, note: "Family membership" }
  ],
  goals: [
    { id: "g01", name: "Emergency fund", target: 6000, saved: 4350, note: "Three months of rent and bills, for a rainy day." },
    { id: "g02", name: "Summer holiday", target: 1800, saved: 920, note: "A week by the coast in July — train tickets first." },
    { id: "g03", name: "New fridge", target: 750, saved: 410, note: "The old one hums louder every month." },
    { id: "g04", name: "Leo's bike fund", target: 320, saved: 185, note: "Leo chips in from his allowance too." }
  ],
  trend: [
    { month: "Jun", income: 4980, spent: 4210 },
    { month: "Jul", income: 5120, spent: 4380 },
    { month: "Aug", income: 5050, spent: 4290 },
    { month: "Sep", income: 5240, spent: 4450 },
    { month: "Oct", income: 5180, spent: 4310 },
    { month: "Nov", income: 5240, spent: 0 }
  ]
};
