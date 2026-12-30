/** @type {import("stylelint").Config} */
export default {
  extends: ["stylelint-config-standard", "stylelint-config-html/astro"],
  plugins: ["stylelint-value-no-unknown-custom-properties", "stylelint-plugin-use-baseline"],
  rules: {
    // Newer features are fine inside @supports, which this rule respects.
    "plugin/use-baseline": [true, { available: "widely" }],
    "csstools/value-no-unknown-custom-properties": [
      true,
      { importFrom: ["./src/styles/global.css"] },
    ],
  },
};
