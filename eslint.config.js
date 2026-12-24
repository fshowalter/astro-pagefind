import eslintConfigTyped from "@fshowalter/eslint-config-typed";

export default eslintConfigTyped({
  ignores: ["types/"],
  tsconfigRootDir: import.meta.dirname,
});
