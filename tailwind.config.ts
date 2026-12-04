import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        "club-red": "#DA291C",
        "club-yellow": "#FBE122",
        "club-black": "#151515",
      },
    },
  },
  plugins: [],
};

export default config;
