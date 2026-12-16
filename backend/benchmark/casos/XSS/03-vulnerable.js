// caso: el buscador del frontend (public/js) pone el parámetro q de la URL dentro de innerHTML
document.addEventListener('DOMContentLoaded', () => {
  const params = new URLSearchParams(window.location.search);
  const titulo = document.getElementById('titulo');
  titulo.innerHTML = 'Resultados para: ' + params.get('q');
});
