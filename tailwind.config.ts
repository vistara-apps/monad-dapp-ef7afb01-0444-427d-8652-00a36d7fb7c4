import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "hsl(240, 10%, 4%)",
        surface: "hsl(240, 10%, 8%)",
        primary: "hsl(280, 85%, 60%)",
        accent: "hsl(45, 95%, 55%)",
        success: "hsl(120, 60%, 40%)",
        danger: "hsl(0, 70%, 50%)",
      },
      borderRadius: {
        sm: "6px",
        md: "10px",
        lg: "16px",
      },
      boxShadow: {
        card: "0 8px 24px hsla(280, 85%, 60%, 0.12)",
        hover: "0 12px 30px hsla(280, 85%, 60%, 0.18)",
      },
    },
  },
  plugins: [],
};

export default config;
