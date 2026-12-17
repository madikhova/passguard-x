// Тек GitHub Pages-тегі 404.html беті қолданады.
// /passguard-x/request?x=1  ->  /passguard-x/#/request?x=1
;(function () {
  var script = document.currentScript
  var base = (script && script.getAttribute('data-base')) || '/'
  var path = window.location.pathname
  var rest = path.indexOf(base) === 0 ? path.slice(base.length) : path.replace(/^\/+/, '')
  window.location.replace(base + '#/' + rest + window.location.search)
})()
