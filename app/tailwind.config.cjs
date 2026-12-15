/** @type {import('tailwindcss').Config} */
const path = require('path');

const uiRoot = path.dirname(require.resolve('@repo/ui/package.json'));

module.exports = {
  presets: [require('@repo/ui/tailwind-preset')],
  content: ['./src/**/*.{js,ts,jsx,tsx}', path.join(uiRoot, 'src/**/*.{ts,tsx}')],
};
