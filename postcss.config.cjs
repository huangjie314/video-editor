module.exports = {
  plugins: [
    require('postcss-add-root-selector')({
      include: [/\.module\.(le|c)ss/],
      rootSelector: ':global(.theme-body)',
    }),
  ]
}