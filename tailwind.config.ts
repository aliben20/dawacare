import type { Config } from "tailwindcss";
const config: Config = {
  content: ["./app/**/*.{js,ts,jsx,tsx}", "./components/**/*.{js,ts,jsx,tsx}"],
  theme: { extend: { colors: { emerald: { 950: "#052F25", 900: "#064B38", 800: "#0A6048" }, gold: "#C5A46D", ivory: "#F7F6F2", ink: "#202720" } } },
  plugins: []
};
export default config;