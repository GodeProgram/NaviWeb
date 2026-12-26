# Naviweb

Convierte tu tele en un salón navideño con chimenea, y ponle tu propia música.

![Salón navideño con chimenea encendida, árbol con luces, ventana nevada y un gato durmiendo](docs/salon.jpg)

Naviweb es una web hecha con [Astro](https://astro.build) para dejarla puesta en la televisión durante las fiestas. Reproduce en bucle los MP3 que copies en una carpeta y no necesita cuentas ni servicios externos.

## Qué incluye

- **Escena animada:** fuego en movimiento, luces que parpadean, nieve tras la ventana, velas y un gato que respira mientras duerme.
- **Reloj de verdad:** el de la pared marca la hora actual.
- **Tu música:** la lista se crea sola con los archivos de `public/musica`, en orden aleatorio o seguido. Si un archivo está dañado, se lo salta.
- **Sonido de leña:** lo genera el propio navegador y se puede quitar.
- **Pensada para la tele:** se maneja con las flechas y OK, los textos son grandes y los controles se esconden solos.
- **Menos riesgo de marcas en pantallas OLED:** la imagen se desplaza muy despacio unos pocos píxeles.
- **Recuerda tus ajustes:** volumen, orden aleatorio y sonido de leña.

## Requisitos

- [Node.js](https://nodejs.org) 22.12 o superior
- Un navegador con WebGL, que es lo que dibuja el fuego

## Puesta en marcha

1. Descarga el proyecto (**Code → Download ZIP**, y descomprímelo) o clónalo con Git.
2. Abre una terminal en su carpeta e instala las dependencias:

   ```bash
   npm install
   ```

3. Copia tus canciones en `public/musica`.
4. Arranca la web:

   ```bash
   npm start
   ```

5. Abre <http://localhost:4321> y pulsa **Encender la chimenea**. Si tu navegador permite el sonido automático, empezará sola.

## Verla en la tele

**Con el navegador de la tele.** Conecta la tele y el ordenador a la misma red. Al ejecutar `npm start`, la terminal muestra una o varias direcciones **Network**, como `http://192.168.1.20:4321`. Escribe esa dirección en la tele. El ordenador tiene que seguir encendido.

**Por HDMI.** Conecta el ordenador a la tele, abre <http://localhost:4321> y pulsa `F` para verla a pantalla completa.

## Añadir música

Copia los archivos en `public/musica`; también puedes usar subcarpetas. Admite `.mp3`, `.m4a`, `.ogg`, `.wav` y `.flac`, siempre que tu navegador sepa reproducirlos.

El título y el artista salen del nombre del archivo:

| Archivo | En pantalla |
| --- | --- |
| `Coro del barrio - Noche de paz.mp3` | **Noche de paz**, Coro del barrio |
| `03 - Campana sobre campana.mp3` | **Campana sobre campana** |
| `Los_peces_en_el_rio.mp3` | **Los peces en el rio** |

Cuando añadas o quites canciones, detén la web con `Ctrl + C` y vuelve a ejecutar `npm start`.

El repositorio no incluye música, y Git ignora la que pongas tú, para que no la subas sin querer.

## Controles

| Mando o teclado | Acción |
| --- | --- |
| OK / Intro / Espacio | Reproducir o pausar |
| Izquierda / Derecha | Canción anterior o siguiente |
| Arriba / Abajo | Subir o bajar el volumen |
| `A` | Orden aleatorio |
| `L` | Sonido de leña |
| `F` | Pantalla completa |

También hay botones en pantalla, útiles si las flechas de tu tele mueven un cursor.

## Problemas frecuentes

**La tele no abre la dirección.** Comprueba que está en la misma red. Si aparecen varias direcciones Network, prueba las demás. En Windows, permite Node.js en redes privadas cuando lo pida el firewall.

**No suena nada al abrirla.** Muchos navegadores bloquean el sonido hasta que pulsas algo. Pulsa **Encender la chimenea** y revisa el volumen de la tele.

**No sale una canción nueva.** Vuelve a ejecutar `npm start`: la lista se crea al arrancar.

**La chimenea aparece sin llamas.** El navegador no tiene WebGL o lo tiene desactivado. Prueba con otro o conecta un ordenador por HDMI.

**La pantalla se apaga sola.** Desactiva el salvapantallas de la tele. La web pide mantenerla encendida, pero los navegadores solo lo permiten con HTTPS o en `localhost`.

## Publicarla en internet

`npm run build` genera una web estática en `dist`, que puedes subir a cualquier alojamiento de páginas estáticas. Si va en una subcarpeta del dominio, configura [`base`](https://docs.astro.build/en/reference/configuration-reference/#base) en `astro.config.mjs`.

Las canciones también se copian en `dist` y cualquiera podría descargarlas: publica solo música que tengas permiso para compartir.

## Cómo está hecha

| Ruta | Contenido |
| --- | --- |
| `src/components/Escena.astro` | El salón, dibujado en SVG; árbol, guirnalda y ladrillos se generan por código |
| `src/scripts/escena.js` | Fuego (shader WebGL), chispas, nieve y reloj |
| `src/scripts/reproductor.js` | Lista de canciones, mando, teclado y ajustes |
| `src/scripts/crepitar.js` | Sonido de leña con Web Audio |
| `src/pages/index.astro` | Página principal y lectura de la carpeta de música |
| `src/styles/global.css` | Portada y panel del reproductor |

La escena estática se dibuja una sola vez y las animaciones van a unos 30 fotogramas por segundo, para no exigir demasiado al navegador de una tele.

Para trabajar en el código, usa `npm run dev`: los cambios se ven al momento, solo en tu ordenador.

## Licencia

[MIT](LICENSE) © 2026 Gode. Puedes usar, modificar y compartir el proyecto, siempre que conserves el aviso de licencia.
