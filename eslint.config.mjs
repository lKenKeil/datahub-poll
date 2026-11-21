import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Keep the new Hooks diagnostics visible without changing established
  // loading, authorization, or vote transitions in the dependency patch.
  {
    name: "askio/existing-effect-transitions",
    files: [
      "app/admin/page.tsx",
      "app/page.tsx",
      "app/vote/*/edit/page.tsx",
      "app/vote/*/page.tsx",
      "components/admin-report-queue.tsx",
      "components/content-report-dialog.tsx",
    ],
    rules: { "react-hooks/set-state-in-effect": "warn" },
  },
  {
    name: "askio/existing-vote-memoization",
    files: ["app/vote/*/edit/page.tsx", "app/vote/*/page.tsx"],
    rules: { "react-hooks/preserve-manual-memoization": "warn" },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
