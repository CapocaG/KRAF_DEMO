# KRAF_TATOO

Frontend en español para un estudio de tatuajes en Perú. La versión inicial funciona con contenido de demostración, sin servidores de aplicación, pagos, cuentas ni almacenamiento remoto. No se ha desplegado.

## Ejecución

Se probó con Node 24 y npm 11. Desde la raíz del proyecto, en una instalación normal de Node con npm, ejecuta

```sh
npm ci
npm run dev
```

Abre la dirección local que imprime Vite. En el entorno Windows de desarrollo que incluye Node pero carece de npm en PATH, se dejó una copia local de npm. Con las dependencias ya instaladas puedes ejecutar `node package/bin/npm-cli.js run dev` o `node node_modules/vite/bin/vite.js`. La carpeta package es local y no forma parte de los fuentes versionados.

## Organización

- React, TypeScript estricto, Vite, React Router DOM y Tailwind CSS. La ruta / usa anclas de sección.
- `src/main.tsx` y `App.tsx` montan el router, la política de movimiento y la composición de la página.
- `src/components/layout` y `shared` contienen navegación, pie, diálogo nativo y contacto.
- `src/features` separa hero, portfolio, artists, quotation, reviews, location, booking y chatbot.
- `src/config/studio.ts` reúne los datos locales, categorías, artistas, imágenes, trabajos y reseñas. Sustituye los ejemplos y actualiza los avisos de demostración de las respectivas secciones solo tras verificar el contenido.
- `src/styles/main.css` define tokens Tailwind, composición y puntos de corte. Lucide proporciona iconos. Swiper controla las reseñas.
- `src/animations/scroll.ts` conecta Lenis con el reloj de GSAP en escritorio. ScrollTrigger controla foto, firma y película cuando cabe completa en altura. En pantallas bajas se mantienen las flechas y el desplazamiento manual. Motion gestiona cambios de interfaz.
- `src/stores`, `validations` y `services` separan estado, reglas y adaptadores. Los favoritos usan Zustand y localStorage en la funcionalidad de portafolio.

## Configuración comercial

Copia .env.example como .env.local y reinicia Vite. Todas las variables VITE_ son públicas. Nunca incluyas claves privadas.

| Variable | Uso |
| --- | --- |
| VITE_WHATSAPP_NUMBER | Número internacional con código de país, preferiblemente solo dígitos. En blanco activa la vista previa sin envío. |
| VITE_INSTAGRAM_URL, VITE_FACEBOOK_URL, VITE_TIKTOK_URL | Enlaces HTTPS oficiales. La red individual de cada artista se configura en social. |
| VITE_ADDRESS, VITE_HOURS | Dirección verificada y horario local. |
| VITE_GOOGLE_MAPS_URL | Enlace oficial para abrir indicaciones. |
| VITE_GOOGLE_MAPS_EMBED_URL | Solo el valor src del iframe de Google Maps, desde Compartir e Insertar un mapa. Requiere también la dirección. |
| VITE_API_URL | Base futura de Axios. No se realizan peticiones de negocio. |
| VITE_SITE_URL | Origen HTTPS definitivo. Al compilar activa canonical, imagen absoluta y sitemap. Con dirección y teléfono también añade JSON-LD. |

Si cambia la marca, revisa también el título, los metadatos de index.html y el nombre de negocio en vite.config.ts. Confirma las redes, el dominio, las reseñas autorizadas y el contenido antes de publicar.

## Recursos

Los originales del cliente están intactos en references. El monograma blanco de public/logo.png procede de 1.1.webp, sin el texto inferior para poder componerlo en HTML. Los tres PNG guiaron la composición y el trazado independiente src/assets/svg/kraf.svg. No se muestran pantallas de referencia como fondos.

Los WebP de public se generaron con OpenAI ImageGen para esta maqueta y se optimizaron con Sharp. Sustituye hero1942 y hero960 por dos tamaños de la misma fotografía panorámica, con el sujeto a la derecha. foto0 a foto5 son ejemplos de tatuajes, foto6 y foto7 son retratos ficticios en proporción 3:4. estilo0 a estilo5 son ilustraciones cuadradas. Usa material autorizado y actualiza nombres, descripciones y textos alternativos. Manrope y The Nautigal se sirven localmente mediante Fontsource con licencias OFL incluidas en sus paquetes.

## Cotizador y asistente

React Hook Form gestiona los cuatro pasos. Zod valida estilo, zona, medidas positivas, color e idea. Se puede elegir la zona con el dibujo o el selector. El borrador de sesión conserva preferencias sin la descripción ni los archivos. Al recargar se vuelve al primer paso. Reiniciar limpia la selección. La referencia JPG, PNG o WebP de hasta 5 MB usa una URL temporal del navegador. No se sube y debe adjuntarse manualmente al chat. En el resumen se pueden editar datos antes de abrir el mensaje codificado. No hay estimaciones automáticas.

Kraf Assistant usa las respuestas de src/services/assistant.ts, con historial en memoria hasta recargar. El servicio implementa AssistantService. El adaptador de contacto distingue consultas, citas, diseños de referencia y cotizaciones. Abrir WhatsApp deja al visitante el envío final.

## Verificación

```sh
npm run lint
npm run test
npm run build
npm run test:browser
npm run preview
```

ESLint revisa src. Vitest y React Testing Library cubren menú, filtros, favoritos, diálogos, validación, navegación del cotizador, mensajes y asistente. Ejecuta las pruebas sin datos comerciales. La compilación ejecuta tsc antes de Vite. La prueba de navegador requiere Chrome instalado y el directorio dist recién generado. Playwright Core sirve los archivos desde disco mediante interceptación local, mide diez anchos y crea capturas qa-*.png. No envía mensajes. Para formatear usa `npx prettier --write src`. Mide Lighthouse y Web Vitals de nuevo con fotos, mapa y dominio definitivos.

## Próxima integración con Spring Boot

Usa el cliente de src/services/api.ts con DTO tipados y validación de respuestas. Una posible API versionada incluye GET /api/v1/artists, /works, /reviews y /studio, y POST /api/v1/quotes. Conserva identificadores estables para favoritos. Sustituye el arreglo de reseñas por datos verificados mediante un adaptador de servidor para Google. Define en el servidor las tarifas en PEN y reemplaza el cálculo vacío de pricing una vez aprobadas las reglas. Valida medidas y adjuntos en el servidor, acuerda consentimiento y retención antes de almacenar imágenes. Mantén MySQL y credenciales exclusivamente detrás de Spring Boot. Restringe CORS al origen desplegado. Para el asistente reemplaza respond por una petición al backend y conserva las opciones locales como alternativa.

## Vercel

Importa el repositorio cuando se autorice publicar. Selecciona Vite, raíz del proyecto, Node 24, instalación npm ci, compilación npm run build y salida dist. Configura las variables públicas por entorno, comprueba la vista previa y verifica metadatos, mapa y mensajes antes de promover a producción. La navegación actual por anclas no requiere reglas de reescritura.

## Probador en foto
En el cotizador abre «Probar en foto o cámara». Encuadra una sola zona de piel visible con buena iluminación. Se admiten fotos y diseños JPG, PNG y WebP de hasta 5 MB. El diseño inicial corresponde al estilo seleccionado. Puedes cambiarlo por una ilustración o un diseño sobre blanco o transparente.

El navegador ejecuta Google MediaPipe Selfie Multiclass 256 (modelo float32 v1 de https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/1/selfie_multiclass_256x256.tflite en public/skin.tflite). El modelo y el motor WASM suman unos 31 MB sin comprimir y se solicitan al cargar la primera foto. Se utiliza la máscara de piel corporal para buscar una superficie amplia y calcular su eje. Si falta contexto se estima una región por color y se muestra un aviso. La luz, la ropa, el fondo y la presencia de varias personas pueden afectar al ajuste. Si falla, prueba con un encuadre más cercano.

Tamaño y rotación son relativos a la colocación automática. Restablecer recupera el ajuste calculado. Toca o arrastra sobre la piel para elegir la posición. Con el foco sobre la foto, usa las flechas o Mayús y flechas para desplazamientos mayores. La proyección estima una superficie cilíndrica de radio variable a partir de cortes transversales de la silueta y aplica la tinta según el arco visible. Es una aproximación especialmente útil en brazos y piernas. Una foto no permite medir profundidad real ni centímetros. La foto se procesa localmente y no se adjunta a WhatsApp. Guarda el montaje antes de cerrar si deseas conservarlo. La muestra tests/fixtures/arm.webp fue generada con ImageGen para pruebas locales.

## Cámara en vivo

En el cotizador, abre «Probar en foto o cámara» y pulsa «Activar cámara». Acepta el permiso del navegador y encuadra una sola zona de piel con luz uniforme. La cámara trasera es la preferida. «Cambiar cámara» solicita la otra orientación si está disponible. Toca o arrastra el diseño para colocarlo y ajusta tamaño y giro. «Capturar» guarda un JPEG del fotograma con el tatuaje. La aplicación no graba vídeo ni solicita el micrófono. Apagar, cerrar o dejar la página en segundo plano detiene la cámara.

Para probar en un teléfono, abre la web en un origen HTTPS de confianza. Una dirección HTTP de la red local no habilita la cámara del navegador. Localhost sirve para pruebas en el propio dispositivo. Si falta permiso o cámara se mantiene la opción de subir una foto.

El procesamiento local usa MediaPipe para detectar piel corporal y compara la textura alrededor del punto elegido entre fotogramas. La proyección recalcula el eje, la escala y la curvatura aproximada. Si se pierde la zona se oculta la tinta y se vuelve a colocar automáticamente al recuperar la detección. Evita mover el brazo bruscamente o superponer varias extremidades. La precisión y la frecuencia dependen del dispositivo. El primer uso requiere descargar los recursos de visión.

Tras compilar, ejecuta npm run test:camera con Chrome instalado. La prueba usa una secuencia simulada de la imagen de muestra, comprueba el movimiento de la tinta, la denegación de acceso, la captura, la recuperación y el cierre de los flujos sin abrir una cámara física.

## Pantalla completa y portafolio

Pulsa Probar en una obra o abre su foto y selecciona Probar en foto o cámara. El probador ocupa la ventana. En navegadores compatibles el botón de expansión oculta también las barras del navegador. El cierre devuelve al contexto anterior y apaga la cámara. El permiso de cámara se solicita al activarla.

Toca para elegir una posición sobre la piel o arrastra con un dedo. Separa o acerca dos dedos para cambiar el tamaño del 30 al 140 %, gíralos para rotar y desplaza ambos para mover el centro. Los deslizadores y las flechas del teclado siguen disponibles. El selector permite cambiar de obra sin volver a subir la foto.

Las ilustraciones public/tinta0.webp a public/tinta5.webp son reinterpretaciones generadas con ImageGen a partir de las obras de muestra. Para publicar diseños reales, configura stencil en src/config/studio.ts con la plantilla autorizada de cada obra sobre blanco o transparente. Ejecuta npm run test:gestures tras compilar para verificar la entrada desde la película, la ampliación, el giro y la vuelta a la galería en Chrome con dos contactos emulados.

## Composición y manga japonesa
En el probador selecciona «Añadir tatuaje» para crear una segunda pieza y luego elige otra ilustración o carga tu diseño. Las miniaturas numeradas seleccionan la pieza que se va a modificar. Los gestos, el restablecimiento y el botón de quitar afectan a la selección. La cámara, la comparación de la foto original y la exportación trabajan con el conjunto.

«Manga japonesa» sustituye la pieza activa por una plantilla generada con ImageGen a partir de la referencia facilitada por el cliente. El archivo public/manga-japonesa.webp es una reinterpretación para demostración. «Cubrir brazo» adapta la pieza seleccionada al perfil visible de la piel. Para este modo usa una plantilla vertical, un brazo extendido y separado del torso y una foto que incluya hombro y muñeca. El resultado depende de la segmentación de la piel y no estima la parte oculta del brazo.

### Extraer un tatuaje de otra foto

En el probador, usa «Subir mi foto» para el brazo de destino y «Extraer de otra foto» para la referencia. Usa «Subir mi diseño» si ya tienes el dibujo limpio. Revisa la transparencia, ajusta sombras y bordes y comprueba «Adaptar como manga» antes de aplicar. Solo se reemplaza la capa seleccionada. Para conservarla, añade primero otro tatuaje.

El navegador estima la tinta por contraste y color. La iluminación uniforme y un fondo sencillo ayudan a separar la piel. Pueden quedar sombras o perderse detalles claros. No se reconstruyen las partes ocultas del brazo. Las fotos se procesan localmente.

Tras compilar, ejecuta `node qa-extraction.mjs` o `node qa-extraction.mjs "ruta-a-la-referencia.png"` para probar el flujo. Las capturas locales de prueba pueden contener la referencia.
