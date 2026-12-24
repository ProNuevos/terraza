// Solo llegan aquí los archivos que faltan: las navegaciones las resuelve not_found_handling con index.html.
export default { fetch: () => new Response('Not found', { status: 404 }) };
