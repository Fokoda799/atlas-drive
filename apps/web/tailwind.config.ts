import type { Config } from "tailwindcss";

const config: Config = {
  theme: {
    extend: {
      fontFamily: {
        alexandria: ["var(--font-alexandria)", "sans-serif"],
      },
    },
  },
};

export default config;
