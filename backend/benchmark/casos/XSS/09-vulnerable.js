// caso: una función auxiliar muestra avisos con innerHTML y recibe el parámetro error de la URL
function mostrarAviso(texto) {
  document.querySelector('#aviso').innerHTML = texto;
}

const params = new URLSearchParams(window.location.search);
if (params.has('error')) {
  mostrarAviso(params.get('error'));
}
