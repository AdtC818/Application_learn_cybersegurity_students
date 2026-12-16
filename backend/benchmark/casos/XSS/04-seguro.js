// caso: el mismo buscador usando textContent en lugar de innerHTML
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const titulo = document.getElementById('titulo');
  titulo.textContent = 'Resultados para: ' + params.get('q');
});
