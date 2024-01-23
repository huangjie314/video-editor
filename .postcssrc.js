module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
    "postcss-add-root-selector": {
      include: [/\.module\.(le|c)ss/],
      rootSelector: ":global(.theme-body)",
    },
  },
};
