import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    "out/**",
    "build/**",
    "next-env.d.ts",
  ]),
  {
    // Tests are excluded: their assertion messages quote the banned patterns
    // by name in order to explain a failure, which is diagnostic output for a
    // developer rather than copy a visitor reads.
    files: ["src/**/*.{ts,tsx}"],
    ignores: ["src/**/*.test.{ts,tsx}"],
    rules: {
      "no-restricted-syntax": [
        "error",
        {
          // Opacity utilities on text multiply against the ground and
          // silently break WCAG AA — `opacity-70` on ink measured 1.7:1.
          // Use the measured .t-muted / --color-*-muted tokens instead.
          selector:
            "JSXAttribute[name.name='className'] > Literal[value=/\\bopacity-(0|[1-8][0-9]?|90)\\b/]",
          message:
            "Do not use opacity-* utilities on text — they break contrast (D-11). Use .t-muted or a --color-*-muted token.",
        },
        {
          // Colour lives in tokens (build guide). A raw hex in a component
          // is invisible to the contrast test that parses globals.css.
          selector:
            "JSXAttribute[name.name='style'] Literal[value=/#[0-9a-fA-F]{3,8}/]",
          message:
            "No hard-coded hex in components. Add a token to globals.css and reference it.",
        },
        {
          // D-22: copy follows the write-landing-page rules, which ban the
          // rhetorical em dash outright. It is the single strongest tell that
          // a machine wrote the sentence, and nine had already shipped —
          // including the page title and the OG title — because the copy was
          // written without invoking the skill.
          //
          // Scoped to JSX text and string literals so prose is caught while
          // code is left alone. En dashes in numeric ranges (4–9, 5–50) are
          // correct typography and deliberately not matched.
          selector: "JSXText[value=/\\u2014/]",
          message:
            "No em dashes in copy (D-22). Use a full stop, a comma, or a line break.",
        },
        {
          selector: "Literal[value=/\\u2014/]",
          message:
            "No em dashes in copy (D-22). Use a full stop, a comma, or a line break.",
        },
      ],
    },
  },
]);

export default eslintConfig;
