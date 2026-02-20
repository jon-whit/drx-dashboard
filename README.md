# DRX Pharmacy Dashboard

A pharmacy reporting dashboard that integrates with the [DRX](https://www.getdrx.com/) API to display prescription fill and gross profit reports by provider.

## Features

- **Date range selection** with preset options (Last 7/30/90 days, Year to date)
- **Prescriptions filled by provider** - bar chart and paginated table
- **Gross profit by provider** - bar chart and paginated table with sortable gross profit column
- **Provider search** - filter both reports by provider name or NPI
- **Summary cards** - total prescriptions filled, unique providers, revenue, cost, and gross profit

## Prerequisites

### Node.js

This project requires Node.js (v18 or later). Install it using one of the following methods:

**macOS (Homebrew):**

```bash
brew install node
```

**Other platforms:**

Download and install from [https://nodejs.org](https://nodejs.org) (LTS version recommended).

Verify your installation:

```bash
node --version
npm --version
```

### DRX API Credentials

You need a DRX API key and your store slug. These can be obtained from your DRX account. The API reference is available at [https://getdrx.readme.io/reference/](https://getdrx.readme.io/reference/).

## Setup

1. **Clone the repository:**

   ```bash
   git clone https://github.com/jon-whit/drx-dashboard.git
   cd drx-dashboard
   ```

2. **Install dependencies:**

   ```bash
   npm install
   ```

3. **Configure environment variables:**

   Create a `.env.local` file in the project root:

   ```bash
   cp .env.local.example .env.local
   ```

   Or create it manually with the following contents:

   ```env
   # DRX API Configuration
   DRX_STORE_SLUG=your-store-slug
   DRX_API_KEY=DRXyour-api-key-here
   ```

   Replace `your-store-slug` with your DRX store slug and `DRXyour-api-key-here` with your DRX API key.

## Running the App

### Development

Start the development server with hot reload:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production

Build and start the production server:

```bash
npm run build
npm start
```

The app will be available at [http://localhost:3000](http://localhost:3000).

## Project Structure

```
drx-dashboard/
├── .env.local                 # DRX API credentials (not committed)
├── next.config.ts             # Next.js configuration
├── package.json               # Dependencies and scripts
├── postcss.config.mjs         # PostCSS / Tailwind CSS config
├── tsconfig.json              # TypeScript configuration
└── src/
    ├── app/
    │   ├── api/
    │   │   └── prescription-fills/
    │   │       └── route.ts   # Server-side API proxy to DRX
    │   ├── globals.css        # Global styles (Tailwind CSS)
    │   ├── layout.tsx         # Root layout
    │   └── page.tsx           # Main dashboard page
    ├── components/
    │   ├── DateRangePicker.tsx       # Date range selection
    │   ├── FillsByProviderChart.tsx  # Fills by provider chart + table
    │   ├── ProfitByProviderChart.tsx # Profit by provider chart + table
    │   └── ProviderSearch.tsx        # Provider search/filter
    └── lib/
        ├── aggregations.ts    # Data aggregation functions
        ├── drx-client.ts      # DRX API client with pagination
        └── types.ts           # TypeScript type definitions
```

## Architecture

- **Next.js App Router** with TypeScript
- **Server-side API proxy** - the DRX API key is kept on the server. The browser calls `/api/prescription-fills`, which proxies the request to the DRX API. This prevents exposing the API key in client-side code.
- **Recharts** for bar chart visualizations
- **Tailwind CSS** for styling
- **Client-side filtering** - all prescription data for the selected date range is fetched once, then provider search filters the data client-side for instant results

## Tech Stack

| Technology  | Version |
| ----------- | ------- |
| Next.js     | 16      |
| React       | 19      |
| TypeScript  | 5       |
| Tailwind CSS| 4       |
| Recharts    | 3       |
