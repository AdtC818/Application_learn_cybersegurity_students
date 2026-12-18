// caso: la misma función auxiliar con textContent
function mostrarAviso(texto) {
  document.querySelector('#aviso').textContent = texto;
}

const params = new URLSearchParams(window.location.search);
if (params.has('error')) {
  mostrarAviso(params.get('error'));
}
