// caso: pinta los comentarios que llegan de la API con un template literal dentro de innerHTML
async function cargarComentarios() {
  const respuesta = await fetch('/api/comentarios');
  const comentarios = await respuesta.json();
  const lista = document.querySelector('#lista-comentarios');
  lista.innerHTML = comentarios.map((c) => `<li><b>${c.autor}</b>: ${c.texto}</li>`).join('');
}

cargarComentarios();
