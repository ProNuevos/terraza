# Bitácora de implementación

## 2026-10-24 — Etapa 1: revisión inicial

Estado: en curso. El usuario creó un proyecto Spring Boot; no se encontró `pom.xml`, Gradle ni fuentes Java dentro de `D:/DANILO/BAR-LA-TERRAZA`. Se solicitó la ruta exacta antes de modificar un backend.

### Verificaciones realizadas

- Plan revisado: Angular + Spring Boot + PostgreSQL, avance secuencial por etapas.
- No se encontraron archivos AGENTS.md en el workspace durante la búsqueda inicial.
- Git: `.claude/`, `docs/` y `src/environments/` sin seguimiento al comenzar. Preservados los archivos existentes; no se mostraron valores de environments.
- `npm test -- --watch=false`: 3 pruebas aprobadas, 1 archivo de pruebas.
- `npm run build`: falla al descargar Google Fonts con `connect EACCES`. No se considera un build de producción aprobado; la eliminación de esa dependencia está prevista en etapa 6.
- `npm run build -- --configuration development`: aprobado. No sustituye la comprobación de producción pendiente.
- `java -version`: Java 23.0.1 en PATH. El plan propone Java 21; comprobar el pom y JDK del proyecto creado antes de cambiar versiones.
- `mvn -version`: Apache Maven 3.9.9, ejecutándose con Java 23.0.1.
- Servicio local `postgresql-x64-18`: Running. Esto confirma el servicio, no credenciales, conectividad SQL ni existencia de una base de pruebas.
- Docker CLI instalado, pero `docker info` no conecta al motor: pipe `docker_engine` no disponible; además informa falta de acceso a su configuración. Testcontainers aún no está verificado.
- Google Chrome instalado. Capturas de esta ejecución pendientes.

### Pendientes de esta etapa

- Confirmar ruta del backend y leer sus instrucciones, pom/build, wrapper, fuentes y configuración con secretos redactados.
- Completar inventario Maven, JDKs y PostgreSQL/Docker; adaptar las rutas del plan al proyecto existente sin duplicarlo.
- Capturas móvil/escritorio y comprobación de reserva sin enviar mensajes.
- Registrar versiones definitivas y cerrar la etapa solo con la evidencia correspondiente.

No se modificó código Angular ni se creó un segundo backend. No se hizo commit de una etapa incompleta.
