import next from "eslint-config-next";
import nextCoreWebVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const eslintConfig = [
  ...[next, nextCoreWebVitals, nextTypescript].flatMap((config) =>
    Array.isArray(config) ? config : [config],
  ),
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "src/generated/**",
      "next-env.d.ts",
    ],
  },
];

export default eslintConfig;
