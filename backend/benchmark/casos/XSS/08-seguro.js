// caso: pinta los mismos comentarios creando cada elemento y usando textContent
async function cargarComentarios() {
  const respuesta = await fetch('/api/comentarios');
  const comentarios = await respuesta.json();
  const lista = document.querySelector('#lista-comentarios');
  lista.replaceChildren();
  for (const c of comentarios) {
    const item = document.createElement('li');
    const autor = document.createElement('b');
    autor.textContent = c.autor;
    item.append(autor, ': ' + c.texto);
    lista.append(item);
  }
}

cargarComentarios();
