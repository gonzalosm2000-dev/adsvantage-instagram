# Cómo preparar una tanda nueva (para Claude)

Este archivo lo sigue la tarea programada de Claude que prepara, sola, las publicaciones de Instagram de **Ads Vantage** (@adsvantage.es), agencia de anuncios de pago (Google, YouTube, Instagram y Facebook) de Salamanca que trabaja para toda España.

> **Sin nicho (decisión de Gonzalo, 12/12/2026):** la agencia no se especializa en ningún sector de momento. Nada de publicaciones centradas en restaurantes, hostelería ni otro sector concreto; los ejemplos, variados y de pasada.

## Cuándo hay que preparar una tanda

1. Mira todas las publicaciones de `tandas/*/publicaciones.json` en `main` y las ramas `tanda-*` abiertas.
2. Si ya hay un pull request de tanda abierto, **no hagas nada** (Gonzalo aún no lo ha revisado).
3. Si a la última publicación programada le quedan **más de 21 días**, no hagas nada.
4. Si no, prepara una tanda nueva de **12 publicaciones**.

## Cómo es una tanda

- Carpeta `tandas/AAAA-MM/` (año y mes de la primera publicación; si ya existe, añade `-b`). Dentro, solo `publicaciones.json`: las imágenes las hace GitHub Actions.
- Ritmo: **lunes, miércoles y viernes a las 13:30** (hora de Madrid), empezando el primero de esos días que vaya después de la última publicación programada. Sáltate los festivos nacionales de España (1 ene, 6 ene, Viernes Santo, 1 may, 15 ago, 12 oct, 1 nov, 6 dic, 8 dic, 25 dic) y el 24 y 31 de diciembre.
- Formato de cada publicación (igual que en `tandas/2026-12/publicaciones.json`, que sirve de modelo):
  - `id`: `NN-tema-con-guiones`, **único en todo el repositorio** (empieza la numeración después del último id usado).
  - `fecha` (`AAAA-MM-DD`), `hora` (opcional, por defecto 13:30) y `pilar`.
  - `slides`: entre 5 y 8. La primera es `portada` (`kicker`, `title`, `sub`), las del medio son `punto` (`n`, `title`, `text`) y la última es `cierre` (`title`, `text`). El cierre ya pone solo el botón «Escríbenos un mensaje» y el correo.
  - `pie`: el texto de la publicación (menos de 900 caracteres) y `hashtags`: 8 como máximo.
- Límites para que quepa en la imagen: `title` de portada, 60 caracteres como máximo; `title` de un punto, 45; `text` de un punto, 190; `n`, 1-3 caracteres.

## Qué contar

Pilares, mezclados (más o menos 4 de errores, 4 de consejos, 2 de cómo trabajamos y 2 de mini-auditorías):

1. **Errores que cuestan clientes** (en anuncios, ficha de Google, web, Instagram). Válidos para cualquier negocio.
2. **Consejos rápidos** y aplicables (Google, YouTube, reseñas, Instagram, WhatsApp, anuncios, presupuesto, qué anuncio le conviene a cada negocio).
3. **Cómo trabaja Ads Vantage**: análisis gratis, creación de anuncios, ajustes cada semana, informe cada mes y la auditoría gratis («escríbenos el nombre de tu negocio»).
4. **Mini-auditorías tipo**: cómo se analizaría un negocio cualquiera, sin centrarse en un sector.

Ten en cuenta la época del año (rebajas, San Valentín, Semana Santa, verano, vuelta al cole, Black Friday, Navidad) cuando encaje.

**No repitas** temas de tandas anteriores: léelas antes.

## Reglas que no se rompen

- **Nada inventado**: ni cifras, ni porcentajes, ni estudios, ni clientes, ni casos, ni opiniones de clientes. Si no se puede demostrar, no se pone.
- **Sin precios** de Ads Vantage.
- Tuteo, cercano y claro, **sin jerga** de marketing (si hace falta una palabra técnica, explícala). Frases cortas. Español de España, con tildes y «comillas latinas».
- No prometas resultados («te garantizamos…»). Promete actividad y método.
- No nombres a negocios reales ni a la competencia.
- No menciones nunca a ningún cliente ni a ningún bar o negocio con el que trabaje Gonzalo.

## Al terminar

1. Crea la rama `tanda-AAAA-MM`, haz commit de `tandas/AAAA-MM/publicaciones.json` y súbela.
2. Abre un pull request hacia `main` con el título «Tanda AAAA-MM (12 publicaciones, del D mes al D mes)».
3. No hagas merge: lo aprueba Gonzalo desde el móvil. GitHub Actions hace las imágenes, deja la vista previa en el PR y le avisa por Telegram.
4. Si Gonzalo pide cambios en un comentario del PR, cámbialo en esa misma rama (las imágenes se rehacen solas).
