# Página web de M.O Construcciones · Cómo se usa

Sitio público: https://www.moconstrucciones.com.ar/ (registrado en NIC Argentina). Es la única dirección para compartir. La vieja de Vercel todavía abre, pero no se usa más; los links de Vercel con letras raras son vistas previas para revisar cambios, no para compartir.

Este archivo explica cómo cambiar cosas de la página sin tener que entender el código.
Se va completando a medida que se suman mejoras.

---

## 1. Qué es cada archivo

| Archivo | Qué tiene |
|---|---|
| `index.html` | Los textos y el orden de las secciones de la página. |
| `estilos.css` | Colores, tipografías, tamaños y espaciados (el diseño). |
| `sitio.js` | Lo que se mueve: las obras y testimonios (los lee de `datos/`), la página de cada casa con su línea del tiempo, el menú del celular, el formulario que abre WhatsApp. |
| `datos/obras.json` | Las obras: nombre, año, tipo, fotos… (punto 4). |
| `datos/testimonios.json` | Los testimonios (punto 5). |
| `fotos/<obra>/` | Las fotos de cada obra, preparadas con `herramientas/preparar_fotos.py`. |
| `img/textura.jpg` | La textura de fondo del encabezado (al bajar) y del pie de página. |
| `video/` | El video de portada: `portada.mp4` (computadora), `portada-vertical.mp4` (celular) y sus imágenes fijas `portada.jpg` y `portada-vertical.jpg`. |
| `fuentes/` | Las tipografías Jost y Cormorant Garamond (de Google Fonts, licencia libre), guardadas en la página para que abra más rápido. |
| `herramientas/video_portada.py` | El programa que arma esos tres archivos a partir del video original. |
| `img/logo-chico-construcciones.svg` / `img/logo-principal.svg` | El logo M.O. En el encabezado, el símbolo chico (trazo grueso) con CONSTRUCCIONES al lado, más grande que en la horizontal para que se lea en el teléfono; lo arma `Plan Constructora\Paso 10 - Web\armar_logo_web.py` con la geometría de `M.O/Logo/Entrega`. En el pie, la versión principal. En el encabezado, blanco al 70 % sobre el video y grafito al 70 % al bajar; en el pie, grafito al 80 %. |
| `favicon.ico` / `favicon.svg` / `img/apple-touch-icon.png` | El ícono de la pestaña del navegador y del acceso directo en el celular (copias de `M.O\Logo\Entrega\05 Web`). |
| `img/og.jpg` | La imagen que aparece al compartir el link por WhatsApp, Instagram o Facebook (1200×630). Hoy es un cuadro del video con el logo; cuando haya fotos de obra conviene cambiarla. |
| `img/iconos/` | Los íconos de la página (de Tabler Icons, licencia MIT). |
| `cartel/index.html` | La dirección del QR del cartel de obra (`moconstrucciones.com.ar/cartel`): cuenta el escaneo y lleva a Instagram (punto 8). |
| `robots.txt` / `sitemap.xml` | Para Google: qué puede leer y cuál es la dirección de la página. |
| `LEEME_WEB.md` | Este archivo. |

**Dominio:** `moconstrucciones.com.ar`, registrado en NIC Argentina (se renueva una vez por año en nic.ar, con Clave Fiscal).
Está delegado a Vercel (`ns1.vercel-dns.com` y `ns2.vercel-dns.com`). La dirección principal es `https://www.moconstrucciones.com.ar/`:
`moconstrucciones.com.ar` sin "www" redirige ahí. Si alguna vez cambia, hay que actualizarla en `index.html` (canonical, `og:url`,
`og:image` y los datos de empresa), en `robots.txt` y en `sitemap.xml`.

---

## 2. Cómo se aprueba un cambio (nada se publica sin tu OK)

1. Claude Code trabaja siempre en una **rama** aparte (se llama `mejoras-web-<tema>`), nunca en `main`.
2. Cuando termina, sube la rama a GitHub y se abre un **pull request** (un pedido de cambio).
3. Vercel arma solo una **vista previa** con ese cambio. Para verla:
   - Entrá al pull request en GitHub. Abajo aparece un comentario de Vercel con el link "Preview" (o "Visit Preview").
   - Ese link pide iniciar sesión en Vercel: entrá con tu cuenta. **No compartas ese link**: es solo para revisar.
4. Si está todo bien, en el pull request tocá **Merge pull request** y después **Confirm merge**.
   En uno o dos minutos el cambio aparece en la página pública.
5. Si algo no te gusta, no hagas el merge y avisale a Claude Code qué cambiar.

---

## 3. Cómo cambiar el video de portada

El video actual es `OneDrive\CONSTRUCCIONES\M.O\WEB\M.0.mp4` entero, tal cual está editado, sin sonido. Dura 53 segundos y se repite.

Para cambiarlo (o pedírselo a Claude Code):

1. En la carpeta del repositorio, abrí una terminal y escribí:
   ```
   python herramientas/video_portada.py "C:\ruta\del\video nuevo.mp4"
   ```
   - Sin nada más, usa el video entero.
   - `--tramos` (opcional): solo algunas partes, en segundos. Por ejemplo `--tramos 5-12 20-35 40-fin`.
   - `--poster` (opcional): en qué segundo se toma la imagen fija (por defecto, el 2).
2. El programa reemplaza los tres archivos de `video/` con el mismo nombre y muestra cuánto pesa cada uno
   (objetivo: 10 MB el horizontal y 4 MB el vertical; ajusta la calidad solo para no pasarse).
3. Subí el cambio en una rama, revisá la vista previa y hacé el merge (punto 2).

Qué mostrar (guía de estilo §2.4): obra terminada y limpia, sin personas.

---

## 4. Cómo agregar una obra

Las obras están en `datos/obras.json`. **Una obra aparece en la página solo si tiene 2 fotos o más.**
En la portada se ven las que tienen `"portada": 1`, `2`, `3`… (en ese orden); el resto aparece con el botón
"Ver todas las obras". TT y AD no van en la portada: TT ya está en el video y AD en Quiénes somos.
Si ninguna tiene, la sección "Nuestras obras" y su link del menú no se muestran (nunca quedan cuadros vacíos).

1. **Exportá las fotos** desde Lightroom con el ajuste **"MO Web"** (2400 px, sRGB, JPG al 80 %, sin logo) a una carpeta cualquiera.
   El orden de la web es el orden alfabético de los archivos: la primera es la portada de la tarjeta.
2. **Prepará las fotos** (o pedíselo a Claude Code). En la carpeta del repositorio, en una terminal:
   ```
   python herramientas/preparar_fotos.py "C:\carpeta\de las fotos exportadas" casa-tt
   ```
   `casa-tt` es el `slug` de la obra (ver abajo). El programa muestra qué va a hacer y pregunta antes:
   - copia las fotos a `fotos/casa-tt/` como `01.jpg`, `02.jpg`… y una versión chica `01-1200.jpg`… para que la página cargue rápido;
   - **les borra la ubicación GPS y todos los datos de la cámara**, y lo verifica;
   - completa la lista `fotos` de esa obra en `datos/obras.json`.
   Los originales no se tocan. Si lo volvés a correr, reemplaza las fotos de esa obra.
3. **Revisá los datos de la obra** en `datos/obras.json` (se abre con el Bloc de notas):

   | Campo | Qué poner |
   |---|---|
   | `slug` | Nombre de la carpeta de fotos: minúsculas y guiones, sin tildes (`casa-el-cebu`). |
   | `codigo` | El código interno (TT, CB…). No se muestra. |
   | `nombre_publico` | El nombre que se ve en la web (el Nombre público del maestro). Nunca el apellido del cliente. |
   | `anio` | Año de terminación, sin comillas: `2026`. |
   | `tipo` | `"Casa nueva"` o `"Ampliación"`. |
   | `ubicacion` | Siempre `"Pilar"`. Si se pone otra cosa, la web igual muestra "Pilar". |
   | `destacada` | `true` en una sola obra: sale primera y en grande. Las demás, `false`. |
   | `proyecto` | Vacío (`""`) si el proyecto es nuestro. Si es de otro estudio, su nombre: la web muestra "Proyecto: …". |
   | `estudio_instagram` | El usuario de Instagram del estudio (`"@estudio"`), para el link. Opcional. |
   | `permiso_estudio` | Fecha en que el estudio dio permiso (`"DD-MM-AAAA"`). **Si hay `proyecto` y esto está vacío, la obra no se muestra.** |
   | `permiso_dueno` | Fecha en que el dueño dijo que sí (`"DD-MM-AAAA"`). **Si está vacío, la casa no se muestra en la web**; solo se ve en la computadora de prueba. |
   | `antes` / `despues` | Opcional: dos fotos desde el mismo lugar, en obra y terminada. Arman la foto que se desliza. La de obra se carga en color: la web la pasa sola a blanco y negro. `texto_antes` es el cartelito ("En obra, marzo de 2025"). |
   | `proceso` | Opcional: las etapas de la línea del tiempo, en orden: `{ "foto": "…", "etapa": "Muros", "fecha": "2025-03" }`. La última puede ir sin fecha: dice "Final". Si la etapa tiene un video corto, se agrega `"video": "fotos/…/linea-1.mp4"` y en `foto` va la imagen que se ve antes de que arranque. Corre solo, sin sonido. |
   | `comparaciones` | Opcional: varias fotos que se deslizan. Lista de `{ "antes": "…", "despues": "…", "texto_antes": "Abril de 2024", "texto_despues": "Junio de 2024" }`. Reemplaza a `antes` / `despues`. |
   | `videos` | Opcional: los videos más largos, con botón para darles play. Lista de `{ "titulo": "La obra en video", "video": "fotos/…/recorrido.mp4" }`. Al lado de cada video va una foto con el mismo nombre (`recorrido.jpg`). |
   | `fotos_obra` | Opcional: más fotos de la obra, abajo de todo. |
   | `interior` | Opcional: las fotos de "La casa por dentro". |
   | `video` | Ruta a un video de la obra (`"video/obras/casa-tt.mp4"`), o `""`. |
   | `publicar` | `true` para mostrarla, `false` para ocultarla sin borrarla. |

   Cuidado con las comas y las comillas: cada campo termina en coma, salvo el último de la obra.
   Cada casa se abre en su propia dirección (`…/#casa-ad`), que se puede mandar por WhatsApp. Lo que no tiene fotos no aparece.
4. Subí el cambio en una rama, mirá la vista previa y hacé el merge (punto 2).

**Agregar una obra nueva a la lista:** copiá un bloque `{ … }` entero de otra obra, pegalo después de la última
(con una coma entre `}` y `{`) y cambiá los datos.

Reglas firmes: la ubicación es siempre **"Pilar"** (nunca barrio, lote, dirección ni apellido del cliente),
nunca precios ni m² con números, y las obras de otros estudios necesitan crédito y permiso.

**Obras que se están construyendo hoy:** con `"en_proceso": true` la tarjeta y la casa dicen "En proceso". Se saca cuando la obra se entrega.

**Obras sin foto terminada:** con `"solo_obra": true` y la lista `proceso` (foto, etapa y fecha) la casa se muestra solo con la línea del tiempo. En `fotos` va la última foto de la obra, que es la de la tarjeta. Cuando haya fotos de la casa terminada, se cargan en `fotos` y se saca `solo_obra`.

---

## 5. Cómo cargar un testimonio

Los testimonios están en `datos/testimonios.json`. Hoy está vacío (`[]`), así que la sección "Testimonios" y su link
del menú no se muestran. Para agregar uno, el archivo queda así:

```
[
  { "texto": "Lo que dijo el cliente, sin comillas adentro.", "nombre": "Familia P.", "tipo": "Casa nueva", "real_con_permiso": true }
]
```

- Solo se muestran los que tienen `"real_con_permiso": true`: tiene que ser real y el cliente tiene que haber dicho que sí.
- `nombre`: solo nombre de pila ("Laura y Martín") o "Familia" + inicial ("Familia P."). **Nunca el apellido completo.**
- **Sin lugar**: no se pone barrio ni localidad.
- Para agregar otro, se separa con una coma: `[ {…}, {…} ]`.

---

## 6. Cómo cambiar las fotos de "Quiénes somos"

Son dos fotos de la misma casa, sacadas desde el mismo lugar: una en obra y otra terminada. Están en `fotos/nosotros`, cada una en dos tamaños:
- `obra.jpg` y `obra-1200.jpg` (en blanco y negro)
- `casa.jpg` y `casa-1200.jpg` (en color)

Para cambiarlas se reemplazan las cuatro, con los mismos nombres. Las dos fotos tienen que tener la misma medida.

---

## 7. Cómo crear el Perfil de Empresa en Google (gratis)

Sirve para aparecer en Google Maps y en las búsquedas de "construcción de casas en Pilar".

1. Entrá a https://business.google.com con la cuenta de Google de la empresa y tocá **Administrar ahora**.
2. Nombre de la empresa: **M.O Construcciones**.
3. Categoría: **Contratista de obras** (en inglés, "General contractor").
4. Cuando pregunte si tenés un lugar que los clientes pueden visitar, respondé **No**.
   Así la dirección **no** se muestra (es una regla: nunca dirección pública).
5. Área de servicio: **Pilar, Buenos Aires** (podés sumar las localidades vecinas donde trabajan).
6. Teléfono: +54 11 2575-6087. Sitio web: https://www.moconstrucciones.com.ar/
7. Google pide verificar la empresa (por video, llamada o correo postal, según lo que ofrezca). Seguí sus pasos.
8. Ya verificado, completá:
   - **Horario:** lunes a viernes, de 8 a 18 h.
   - **Descripción:** la misma de la página ("Empresa con 30 años construyendo casas…"), sin precios.
   - **Fotos:** las de obras terminadas, exportadas con "MO Web". Sin personas, sin carteles con direcciones.

---

## 8. El QR del cartel de obra

El QR del cartel lleva a **`https://www.moconstrucciones.com.ar/cartel`** (`cartel/index.html`): una página chica, con el estilo del cartel,
que anota el escaneo en Google Analytics y ofrece tres opciones:

1. **Ver nuestras obras:** el catálogo de la web (`/#obras`). **Aparece sola** cuando la sección Obras tiene obras publicadas con fotos
   (la misma regla de la web: al menos 3 fotos). Mientras tanto no se muestra.
2. **Obras en proceso:** el Instagram (@m.o__construcciones), el día a día. Es la primera opción mientras no haya catálogo.
3. **Consultanos por WhatsApp:** abre WhatsApp con el mensaje ya escrito *"Hola, vi el cartel de M.O en una obra y quería hacer una consulta."*,
   así sabés que la consulta viene del cartel.

Abajo hay además un link a la web.

- **Ver cuánta gente lo escaneó:** Google Analytics → Informes → Interacción → **Eventos** → `qr_cartel`.
- **Ver qué eligen:** el evento **`cartel_opcion`**, con el dato `opcion` (`obras`, `instagram`, `whatsapp` o `web`).
- **Un QR por obra:** si el QR lleva a `/cartel?obra=SF`, Analytics separa los escaneos por obra y el mensaje de WhatsApp dice "(SF)".
  El cartel se rehace con `Automatizaciones\05-Logo\generar_cartel.py`.
- **Cambiar textos, links o el teléfono:** en `cartel/index.html`. Se aprueba como siempre (punto 2).
- **No borres ni cambies de nombre la carpeta `cartel/`:** hay lonas impresas que apuntan ahí.
