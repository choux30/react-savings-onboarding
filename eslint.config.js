import js from "@eslint/js";
import ts from "typescript-eslint";
import a11y from "eslint-plugin-jsx-a11y";
import hooks from "eslint-plugin-react-hooks";
export default ts.config(js.configs.recommended, ...ts.configs.recommended, {
  files: ["**/*.tsx"],
  plugins: { "jsx-a11y": a11y, "react-hooks": hooks },
  rules: {
    ...a11y.flatConfigs.recommended.rules,
    "react-hooks/rules-of-hooks": "error",
    "react-hooks/exhaustive-deps": "error",
  },
});
