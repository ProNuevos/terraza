# Panel de administración local para El Taita

## Contexto
Hoy toda la web está fija en el código ([app.ts](src/app/app.ts), [app.html](src/app/app.html)), así que cambiar un precio o una foto exige programar. Se quiere que quien lleva el negocio administre todo desde un panel protegido, por ahora 100% en el navegador y con backend después.

Decidido por ti: editor de texto enriquecido por título/párrafo más tema global; textos en `localStorage`; fotos en IndexedDB; login `geidis` / `Geidis.123`.

**Límites que aceptas al aprobar:** los cambios solo se ven en el navegador donde se editan; las credenciales van en el código y no son seguridad real hasta tener backend.

## Enfoques considerados
| Enfoque | A favor | En contra |
|---|---|---|
| **Ruta `/admin` con formularios y vista previa (elegido)** | Ordenado para carta y categorías; capa de datos sustituible por API | Más piezas |
| Edición directa sobre la web | Muy visual | Incómodo para categorías, orden, altas y bajas |
| CMS externo | Ya hecho | No es local ni se integra con tu diseño |

## Qué podrás hacer
- **Acceso:** `Ctrl+Alt+A` abre el login en un modal. Entrar a `/admin` sin sesión abre el mismo modal (sirve en móvil). La sesión termina al cerrar la pestaña o al pulsar "Cerrar sesión".
- **Publicar:** editas un borrador, lo ves en vista previa (escritorio/móvil) y pulsas "Publicar cambios". Puedes descartar el borrador.
- **Secciones del panel:**
  - Negocio: nombre, logo, WhatsApp, teléfono, correo, dirección, horarios, moneda, título y descripción SEO.
  - Apariencia: colores de marca, fuente de títulos y de texto.
  - Portada: textos, botones, fondo, foto principal y 3 tarjetas. Marquesina.
  - Nosotros: textos, 3 fotos, estadísticas.
  - Carta: categorías (crear, renombrar, ordenar, ocultar, borrar) y productos (foto, nombre, descripción, precio, etiqueta y su color, disponible/oculto, orden).
  - Ambiente: galería y tarjetas de espacios/promos.
  - Reservas: textos, zonas, opciones de personas, plantilla del mensaje de WhatsApp.
  - Fotos: biblioteca con subida, reemplazo y borrado (bloqueado si está en uso).
  - Secciones visibles: mostrar u ocultar cada bloque.
  - Respaldo: exportar e importar todo (con fotos) a un archivo, y restaurar valores de fábrica.
- **Editor de texto:** negrita, cursiva, subrayado, color, fuente, tamaño, alineación, listas, enlaces, deshacer. Se aplica a títulos, párrafos, tarjetas y descripciones de producto. Nombres, precios, botones y datos de contacto son texto simple y toman las fuentes del tema.

## Diseño
La web pública conserva tu diseño; solo pasa a leer sus datos y colores del panel. Se diseñan nuevos el login y el panel.

- **Color:** carbón `#161A15` (barra lateral), hierro `#2A3027`, superficie `#F7F8F5`, brote `#1F7A1C` (acción principal, contraste AA), brasa `#C4431F` (peligro), humo `#5F6659` (texto secundario).
- **Tipo:** Fraunces solo en el nombre del negocio y el título de cada sección; Inter en el resto. Sin etiquetas en mayúsculas, textos en frase normal.
- **Elemento distintivo:** la vista previa en vivo junto al formulario. Lo demás, sobrio.
- **Calidad base:** responsive (barra lateral que se pliega, vista previa en pestaña en móvil), foco visible, movimiento reducido, confirmación antes de borrar, estados vacíos con la acción siguiente.

```
Login (modal)                     Panel
+--------------+---------------+  +---------+-------------------+-------------+
| foto parrilla| El Taita      |  | El Taita| Carta   [Publicar]| Vista previa|
| + logo       | Usuario  [  ] |  | Negocio | [categorías]      | [PC] [Móvil]|
|              | Clave [   ojo]|  | Carta   | producto  $  [ed] |  +-------+  |
|              | [  Entrar  ]  |  | Fotos   | producto  $  [ed] |  |  web  |  |
+--------------+---------------+  +---------+-------------------+-------------+
```
Login: mostrar clave, aviso de Bloq Mayús, error claro, Esc para cerrar.

## Arquitectura
```
src/app/
  core/content/  modelo tipado (schemaVersion 1), valores iniciales, ContentRepository
                 (abstracta) + implementación localStorage, MediaStore (IndexedDB),
                 ContentStore (signals)
  core/auth/     AuthService, guard, atajo de teclado
  public-site/   web actual dividida por secciones
  auth/          login-dialog (<dialog> nativo)
  admin/         shell y una pantalla por sección (carga diferida)
  shared/        editor de texto, vista de texto enriquecido, selector de imagen, confirmación
```
- El panel solo habla con `ContentStore`. Con backend se cambia la implementación de `ContentRepository`/`MediaStore` por HTTP; los métodos devuelven promesas desde ahora. El modelo sigue el del [plan Spring Boot](docs/superpowers/plans/2026-10-23-saas-admin-panel.md), que queda para la fase siguiente.
- Claves separadas para borrador y publicado. La vista previa es un `iframe` de `/?preview=1` que se actualiza con el evento `storage`.
- Editor: Tiptap v3 (`@tiptap/core`, `starter-kit`, `extension-text-style` con `TextStyleKit`, `extension-text-align`), cargado solo en el panel.
- El HTML se limpia con DOMPurify (lista blanca de etiquetas y estilos) al guardar, importar y mostrar, y después se marca como confiable; `[innerHTML]` de Angular por sí solo borraría colores y fuentes.
- Fotos: redimensionadas a 1600 px y WebP antes de guardar. Las actuales de `public/images` siguen como valores iniciales.
- Errores de almacenamiento (cuota llena, datos corruptos, navegador sin IndexedDB) se muestran en pantalla sin borrar lo guardado.
- Fuentes alojadas en local con `@fontsource`: Fraunces, Playfair Display, Lora, Inter, Montserrat, Oswald, Bebas Neue, Caveat.
- Tailwind CDN se sustituye por Tailwind v4 compilado (`@tailwindcss/postcss`).
- Angular 22: standalone, signals, `@if`/`@for`. Antes de usar cada librería, consultar su documentación actual.

## Correcciones incluidas
Marca unificada en "El Taita" (también en los mensajes de WhatsApp y el pie), marquesina sin `?`, correo roto del pie (queda vacío y oculto hasta que lo cargues), fotos de la carta ligadas a cada producto en lugar de a su posición.

Teléfono, dirección y WhatsApp actuales se cargan tal cual; debes revisarlos en el panel (+598 frente a +52, y moneda `$`).

## Orden de trabajo
0. Commit de línea base con tus cambios actuales (sin `src/environments/`); guardar este diseño en `docs/superpowers/specs/2026-12-24-panel-admin-local-design.md` y detallar tareas con la skill `writing-plans`.
1. Tailwind y fuentes locales; comparar la web antes y después en escritorio y móvil.
2. Modelo, repositorio, `MediaStore` y `ContentStore`, con pruebas primero.
3. Web pública extraída a `public-site/` leyendo del store.
4. Atajo, login, sesión, guard y shell del panel.
5. Componentes compartidos (editor, imagen, confirmación).
6. Pantallas del panel: Negocio y Apariencia; Carta; resto de secciones.
7. Borrador/publicar, vista previa y respaldo.
8. Revisión visual, accesibilidad y revisión de código.

Un commit por etapa.

## Verificación
- `npm test -- --watch=false`: se mantienen las 3 pruebas de [app.spec.ts](src/app/app.spec.ts) (trasladadas) y se añaden repositorio, store (categorías, orden, borrado), auth, saneado de HTML e importación de respaldo.
- `npm run build` de producción aprobado (hoy falla al descargar Google Fonts) y sin exceder los presupuestos de `angular.json`.
- En navegador con `npm start`: `Ctrl+Alt+A`, credenciales malas y buenas; editar título con fuente y color; subir foto; crear categoría y producto; previsualizar; publicar; recargar; exportar, restaurar, importar; cerrar sesión y comprobar que `/admin` pide login; revisar en ancho móvil; comprobar el mensaje de reserva sin enviarlo.
