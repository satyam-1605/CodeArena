/** @type {import('tailwindcss').Config} */
export default {
  // Note: Tailwind CSS v4 uses CSS-based configuration
  // This file is mainly for shadcn/ui CLI compatibility
  // Most configuration should be in index.css
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {},
  },
  plugins: [],
}
