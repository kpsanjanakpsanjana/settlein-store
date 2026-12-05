/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        settle: {
          softPeach: "#FEC5BB",
          blush: "#FCD5CE",
          rose: "#FAE1DD",
          cream: "#F8EDEB",
          stone: "#E8E8E4",
          sage: "#D8E2DC",
          sand: "#ECE4DB",
          lightPeach: "#FFE5D9",
          peachAccent: "#FFD7BA",
          warmOrange: "#FEC89A",
          text: "#59443F",
          mutedText: "#8C7A75",
          darkText: "#3D2E2A",
        }
      },
      fontFamily: {
        serif: ['"Playfair Display"', 'Georgia', 'serif'],
        sans: ['"Plus Jakarta Sans"', 'Inter', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'subtle': '0 2px 10px rgba(89, 68, 63, 0.05)',
        'card': '0 4px 20px rgba(89, 68, 63, 0.08)',
        'float': '0 10px 30px rgba(89, 68, 63, 0.12)',
      },
      borderRadius: {
        'xl': '1rem',
        '2xl': '1.25rem',
        '3xl': '1.75rem',
      }
    },
  },
  plugins: [],
}
