import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import prettier from "eslint-config-prettier/flat";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  prettier,
  globalIgnores([".next/**", "out/**", "next-env.d.ts", "drizzle/**", "public/sw.js"]),
  {
    rules: {
      "@typescript-eslint/no-unused-vars": "off",
      // Newer React-compiler lint rules flag patterns inherited from the original code
      // (state set in effects, Date.now()/Math.random() in render). Kept as warnings to review later.
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/purity": "warn",
      "@next/next/no-page-custom-font": "off",
    },
  },
]);
