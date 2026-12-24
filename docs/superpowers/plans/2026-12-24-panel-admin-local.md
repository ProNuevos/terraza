# Panel de administración local Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Administrar toda la web de El Taita desde `/admin`, persistiendo en el navegador.

**Architecture:** `ContentStore` (signals) sobre `ContentRepository` (localStorage) y `MediaStore` (IndexedDB), sustituibles por HTTP. Web pública y panel leen el mismo modelo.

**Tech Stack:** Angular 22, Tailwind 4, Tiptap 3, DOMPurify, @fontsource, Vitest.

**Spec:** `docs/superpowers/specs/2026-12-24-panel-admin-local-design.md`

## Global Constraints
- `@if`/`@for`, `signal()`/`computed()`; sin comentarios salvo un porqué no obvio.
- Credenciales `geidis` / `Geidis.123`; atajo `Ctrl+Alt+A`.
- Claves: `taita.published`, `taita.draft`; sesión `taita.session` en sessionStorage.
- Presupuestos de `angular.json`: inicial 1MB máx., estilo de componente 8kB máx.
- Ejecución nativa, un commit por tarea.

## Review Focus
- JSON corrupto en localStorage: carga valores iniciales, avisa y no borra lo guardado.
- Cuota llena al guardar: aviso visible, el cambio sigue en memoria.
- HTML malicioso en un respaldo importado: se elimina.
- Borrar una foto usada en borrador o publicado: bloqueado.
- Carta sin categorías o categoría vacía: estado vacío, sin error.

---

### Task 1: Tailwind y fuentes locales
**Files:** `.postcssrc.json`, `src/styles.css`, `src/styles/public.css`, `src/index.html`, `src/app/app.ts`, `src/app/app.css` (se elimina).
- [ ] Instalar dependencias, mover estilos a `public.css` en `@layer components`, quitar CDN.
- [ ] `npm run build` pasa; captura comparada. Commit.

### Task 2: Datos
**Files:** `src/app/core/content/{content.model,default-content,sanitize,normalize,content.repository,content.store,media.store,media.library}.ts` y specs.
**Produces:**
- `SiteContent`, `Category`, `MenuItem`, `ImageRef` (`''`, ruta `/images/…` o `media:<id>`), `FONTS`.
- `sanitizeHtml(html: string): string`; `normalizeContent(raw: unknown): SiteContent | null`.
- `ContentStore`: `draft`, `published`, `hasChanges`, `error`; `init()`, `update(mutator)`, `publish()`, `discard()`, `restoreDefaults()`, `replaceDraft(content)`, `reload()`.
- `MediaLibrary`: `items`, `init()`, `url(ref)`, `upload(file)`, `replace(id, file)`, `remove(id)`, `isUsed(id)`.
- [ ] Tests: update/publish/discard persisten; corrupto conserva el dato; cuota llena deja `error`; sanitize elimina `<script>`, `onerror`, `javascript:` y conserva color/fuente; normalize rechaza no-objetos; `remove` de foto usada lanza.
- [ ] Ver fallar, implementar, ver pasar. Commit.

### Task 3: Web pública
**Files:** `src/app/public-site/*`, `src/app/shared/{rich.directive,reveal.directive}.ts`, `app.ts`, `app.routes.ts`, `app.config.ts`, `src/app/core/theme.service.ts`.
**Produces:** ruta `''` con `PublicSite`; `?preview=1` muestra el borrador y se recarga con el evento `storage`.
- [ ] Trasladar las 3 pruebas; añadir carta vacía y mensaje de WhatsApp (número solo dígitos, nombre del negocio).
- [ ] Implementar. Commit.

### Task 4: Acceso
**Files:** `src/app/core/auth/{auth.service,auth.guard}.ts`, `src/app/auth/login-dialog.*`, `src/app/admin/{admin.routes,admin-shell}.*`.
**Produces:** `AuthService.login(user, password): boolean`, `logout()`, `isAuthenticated`, `loginOpen`.
- [ ] Tests: credenciales malas/buenas, sesión persiste y se borra; guard abre login; atajo abre login.
- [ ] Implementar. Commit.

### Task 5: Componentes del panel
**Files:** `src/app/admin/shared/{text-field,rich-field,image-field,confirm,list.utils}.ts`, `admin.css`.
**Produces:** `<app-text-field label value (valueChange)>`, `<app-rich-field label value (valueChange)>`, `<app-image-field label value (valueChange)>`, `ConfirmService.ask(message): Promise<boolean>`, `move(list, index, delta)`.
- [ ] Test de `move` en los bordes. Implementar. Commit.

### Task 6: Pantallas
**Files:** `src/app/admin/pages/{business,appearance,hero,about,menu,gallery,reservations,photos,sections,backup}.page.ts`, `src/app/core/content/backup.ts`.
**Produces:** `exportBackup()`, `importBackup(text)`.
- [ ] Tests: ida y vuelta de respaldo; respaldo inválido no altera; crear/ordenar/borrar categoría y producto desde la página Carta.
- [ ] Implementar. Commit.

### Task 7: Publicar y vista previa
**Files:** `admin-shell.*`.
- [ ] Barra con estado, Publicar, Descartar, iframe PC/móvil. Commit.

### Task 8: Verificación
- [ ] `npm test`, `npm run build`, recorrido en navegador, móvil, revisión de código. Commit.
