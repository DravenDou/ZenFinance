# ZenFinance

A modern, premium personal finance management application built with React and Supabase.

![ZenFinance](https://images.pexels.com/photos/6693655/pexels-photo-6693655.jpeg?auto=compress&cs=tinysrgb&w=1260&h=750&dpr=2)

## Features

- **Dashboard** - Get a complete overview of your finances with beautiful charts and statistics
- **Account Management** - Track multiple accounts (bank, cash, savings, credit cards)
- **Transaction Tracking** - Log income and expenses with categories and recurring transactions
- **Budget Categories** - Create custom categories with monthly budgets and track spending
- **Savings Goals** - Set financial goals with deadlines and track your progress
- **CSV Import** - Import transactions from your bank statements
- **Dark Theme** - Premium dark UI with neon green accents
- **Responsive Design** - Works seamlessly on desktop and mobile devices

## Tech Stack

- **Frontend**: React 18, TypeScript, Vite
- **Styling**: Tailwind CSS, Framer Motion
- **Backend**: Supabase (PostgreSQL, Auth, RLS)
- **Charts**: Recharts
- **Icons**: Lucide React
- **Date Handling**: date-fns

## Prerequisites

Before you begin, ensure you have the following installed:

- [Node.js](https://nodejs.org/) (v18 or higher)
- [npm](https://www.npmjs.com/) or [yarn](https://yarnpkg.com/)
- A [Supabase](https://supabase.com/) account

## Installation

### 1. Clone the repository

```bash
git clone https://github.com/yourusername/zenfinance.git
cd zenfinance
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up Supabase

1. Create a new project at [supabase.com](https://supabase.com/)
2. Go to **Settings > API** and copy your project URL and anon key
3. Create a `.env` file in the root directory:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

### 4. Set up the database

Run the SQL migrations in order from the `supabase/migrations` folder in your Supabase SQL Editor, or use the Supabase CLI:

```bash
# If using Supabase CLI
supabase db push
```

The migrations will create:
- User profiles table
- Accounts table
- Categories table (with default categories in Spanish)
- Transactions table
- Savings goals table
- Balance history table
- Row Level Security (RLS) policies

### 5. Start the development server

```bash
npm run dev
```

The app will be available at `http://localhost:5173`

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── accounts/       # Account-related components
│   ├── categories/     # Category-related components
│   ├── dashboard/      # Dashboard widgets
│   ├── layout/         # Layout components (Header, Sidebar, etc.)
│   ├── savings/        # Savings goals components
│   ├── transactions/   # Transaction-related components
│   └── ui/             # Generic UI components (Modal, Toast, etc.)
├── contexts/           # React contexts (Auth, Theme)
├── hooks/              # Custom React hooks
├── lib/                # Utilities and helpers
├── pages/              # Page components
├── types/              # TypeScript type definitions
└── main.tsx            # App entry point

supabase/
└── migrations/         # Database migrations
```

## Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Run TypeScript type checking
npm run typecheck

# Run ESLint
npm run lint
```

## Database Schema

### Tables

- **profiles** - User settings (currency, theme)
- **accounts** - Financial accounts with balances
- **categories** - Income/expense categories with optional budgets
- **transactions** - Financial transactions with support for recurring entries
- **savings_goals** - Savings goals with targets and deadlines
- **balance_history** - Daily balance snapshots for trend analysis

### Security

All tables are protected with Row Level Security (RLS) policies ensuring users can only access their own data.

## Customization

### Colors

The app uses a premium dark theme with neon green accents. Main colors are defined in `src/index.css`:

- Background: `#050506`
- Card background: `#0C0C0E`
- Primary (neon green): `#00FFaa`
- Danger (red): `#FF4D6A`
- Warning (yellow): `#FFB800`

### Currency

Users can change their currency in Settings. Supported currencies:
- USD (US Dollar)
- EUR (Euro)
- MXN (Mexican Peso)
- COP (Colombian Peso)

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## Acknowledgments

- [Supabase](https://supabase.com/) for the backend infrastructure
- [Tailwind CSS](https://tailwindcss.com/) for the styling system
- [Lucide](https://lucide.dev/) for the beautiful icons
- [Recharts](https://recharts.org/) for the charting library

---

Made with React + Supabase
