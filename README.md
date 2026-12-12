# Instagram de Ads Vantage, en automático

Publicaciones de [@adsvantage.es](https://www.instagram.com/adsvantage.es/) que se preparan y se publican solas. Gonzalo solo las **aprueba desde el móvil**.

## Cómo funciona

1. **Cada lunes** una tarea de Claude mira si quedan menos de 3 semanas de publicaciones. Si quedan pocas, prepara 12 más (siguiendo [INSTRUCCIONES-TANDA.md](INSTRUCCIONES-TANDA.md)) y abre un *pull request*.
2. GitHub hace las imágenes, deja la **vista previa** en el pull request y avisa por **Telegram** con el enlace.
3. Gonzalo lo mira en el móvil y pulsa **Merge pull request → Confirm merge**. Eso es aprobarla.
4. Cada 30 minutos GitHub mira si toca publicar y, a su hora (lunes, miércoles y viernes a las 13:30), lo **publica en Instagram** y avisa por Telegram.
5. Cada lunes se renueva solo el permiso de Instagram (caduca a los 60 días).

¿Cambios? Un comentario en el pull request, o decírselo a Claude.

## Qué hay aquí

| Carpeta | Para qué |
|---|---|
| `tandas/AAAA-MM/` | `publicaciones.json` (textos y fechas) e `imagenes/` (las hace GitHub) |
| `plantilla/` | Diseño de las imágenes (negro y dorado) y el programa que las hace |
| `scripts/` | Publicar, vista previa, avisos de Telegram y renovar el permiso |
| `estado/publicadas.json` | Lo que ya se ha publicado (lo apunta GitHub solo) |

## Secretos (Settings → Secrets and variables → Actions)

| Nombre | Qué es |
|---|---|
| `IG_TOKEN` | Permiso PERMANENTE de Instagram: identificador del usuario del sistema «Publicador AV» del porfolio de Meta «Ads Vantage» (business.facebook.com > Usuarios del sistema) |
| `TELEGRAM_TOKEN`, `TELEGRAM_CHAT` | Bot y chat de Telegram para los avisos |

Las contraseñas y los tokens **nunca** van en archivos del repositorio.

## Probar sin publicar

Actions → «Publicar en Instagram» → Run workflow (con «Solo probar» marcado).
