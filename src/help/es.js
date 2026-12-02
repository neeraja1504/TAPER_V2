/* Help in Spanish. Translated from src/help.js (topics start, read, translate, plan). Keep in step with it. */
export default {
  start: { title: "Primeros pasos", html: `
<p>TAPER te muestra un artículo de investigación en inglés en tu propio idioma y, cada semana, añade un poco más de inglés hasta que lees el original. Los términos técnicos se mantienen en inglés desde el principio, porque ese es el vocabulario que necesitas.</p>
<figure><img src="docs/help/read.png" alt="La página Read: una fila de controles y, debajo, el artículo traducido a la izquierda y el original en inglés a la derecha" loading="lazy"><figcaption>La página Read. La primera vez se abre aquí el artículo de ejemplo, ya traducido.</figcaption></figure>
<ol>
<li><b>Read.</b> (Leer.) TAPER se abre en la página <a href="#reader">Read</a> con un artículo de ejemplo que ya está traducido a todos los idiomas. No hay nada que configurar.</li>
<li><b>Elige tu idioma.</b> Selecciónalo en el menú <b>Language</b> (idioma) y establécelo como tu idioma en <a href="#plan">My plan</a>.</li>
<li><b>Trae tu propio artículo.</b> Pulsa <b>Upload a paper</b> (subir un artículo) y elige el PDF del artículo. TAPER te ofrecerá traducirlo. Este paso necesita una clave de modelo, que se añade una sola vez en <a href="#settings">Settings</a>.</li>
</ol>
<p>Cada artículo se traduce <b>una sola vez</b> por idioma. Volver a abrirlo y cambiar cuánto inglés lees nunca consume créditos.</p>
` },
  read: { title: "Leer un artículo", html: `
<p>La traducción está a la izquierda y el original en inglés a la derecha. Cada uno se desplaza por separado.</p>
<ul>
<li><b>Paper</b> (artículo) aparece cuando tienes más de un artículo y sirve para cambiar de uno a otro.</li>
<li><b>Language</b> (idioma) cambia el idioma de la traducción. Un idioma marcado como <em>not translated yet</em> (aún sin traducir) abre la propuesta de traducir el artículo a ese idioma.</li>
<li><b>Show only the translation / Show only the English original</b> (mostrar solo la traducción / mostrar solo el original en inglés), en la parte superior de cada artículo, le da a ese artículo toda la ventana. Pulsa <b>Show both papers</b> (mostrar ambos artículos) para volver.</li>
<li><b>− y +</b> reducen o amplían las páginas. Al principio, las páginas tienen el ancho de su panel.</li>
<li><b>Download</b> (descargar) guarda el artículo en tu nivel de lectura actual como PDF, o como código fuente LaTeX (.zip, con las fuentes tipográficas) para compilarlo por tu cuenta o en Overleaf con el compilador XeLaTeX.</li>
</ul>
<figure><img src="docs/help/term.png" alt="Un término técnico seleccionado con un clic en el artículo traducido, con un pequeño recuadro que muestra el término en inglés, su traducción y una definición en el idioma del lector" loading="lazy"><figcaption>Haz clic en un término de color para verlo en ambos idiomas, con una definición en tu idioma.</figcaption></figure>
<p><b>Los términos de color</b> son términos técnicos: azules cuando se muestran en inglés, ámbar cuando están traducidos. Haz clic en uno para ver ambas formas, con una definición breve en tu idioma y en inglés.</p>
<p>La cantidad de inglés que tiene el artículo es tu <b>nivel de lectura</b> (Reading level). Se muestra arriba a la derecha y se cambia en <a href="#plan">My plan</a>.</p>
` },
  translate: { title: "Subir y traducir un artículo", html: `
<p>Pulsa <b>Upload a paper</b> (subir un artículo) y elige el <b>PDF</b> del artículo, o suelta el archivo en cualquier parte de la página Read. Lo que ocurre después depende del artículo:</p>
<ul>
<li><b>Un PDF de arXiv.</b> TAPER lee el número de arXiv impreso en la primera página y obtiene por sí mismo el código fuente LaTeX del artículo. Así se consigue el resultado más exacto y no tiene ningún coste adicional.</li>
<li><b>Cualquier otro PDF.</b> El modelo traductor lee el PDF página por página y transcribe el texto, las ecuaciones y las tablas. Las figuras se recortan de las páginas. Esto cuesta una llamada al modelo por página y puede haber pequeños errores, por lo que el original se queda junto a la traducción para que puedas comprobarla.</li>
<li><b>Código fuente LaTeX.</b> Si lo tienes, súbelo tal cual: .tar.gz (lo que entrega <em>Download source</em> en arXiv), .zip, .gz o .tex. No hace falta descomprimir ni volver a comprimir nada.</li>
</ul>
<figure><img src="docs/help/translate.png" alt="Después de subir un artículo que aún no está traducido: su título, su tamaño, los modelos que se usarán, una estimación del coste y un único botón Translate" loading="lazy"><figcaption>Un artículo que todavía no está en tu idioma. Un solo botón lo traduce.</figcaption></figure>
<p>Si el artículo ya está traducido al idioma elegido, simplemente se abre. Si no, TAPER muestra lo que ha encontrado y un único botón: <b>Translate into …</b> (traducir al …). Mientras trabaja verás:</p>
<ol>
<li><b>Reading the PDF</b> (leyendo el PDF; solo para un PDF sin código fuente LaTeX): el modelo transcribe cada página.</li>
<li><b>Glossary</b> (glosario): el traductor enumera los términos técnicos del artículo con su traducción habitual y una definición en tu idioma.</li>
<li><b>Glossary check</b> (revisión del glosario): el verificador corrige los términos incorrectos y elimina las palabras que no son términos técnicos.</li>
<li><b>Translating</b> (traduciendo): las oraciones se traducen por lotes.</li>
<li><b>Checking</b> (comprobando): cada oración se comprueba automáticamente y después la revisa el modelo verificador. Las oraciones que no pasan se vuelven a intentar, y se dejan en inglés si siguen sin pasar.</li>
</ol>
<p>Las ecuaciones, las citas, las referencias, las tablas, el código y las figuras nunca se reescriben: se apartan y se vuelven a colocar exactamente igual. Puedes pulsar <b>Stop translating</b> (detener la traducción) en cualquier momento. El trabajo terminado se conserva, y <b>Resume translating</b> (reanudar la traducción) continúa donde se detuvo.</p>
<p>El botón aparece en gris hasta que se configura una clave de modelo. El mensaje que hay debajo indica qué falta, con un enlace a <a href="#settings">Settings</a>.</p>
` },
  plan: { title: "My plan y el nivel de lectura", html: `
<figure><img src="docs/help/plan.png" alt="My plan: un menú Reading level y, a continuación, About you con el nombre, la lengua materna, el área, el número de semanas, un control deslizante para indicar lo difíciles que resultan los artículos en inglés y un único botón Save" loading="lazy"><figcaption>My plan. El nivel de lectura de la parte superior se aplica en cuanto lo cambias.</figcaption></figure>
<p><b>Reading level</b> (nivel de lectura) es la cantidad de inglés que hay en cada artículo. Tiene dos partes:</p>
<ul>
<li><b>Technical terms</b> (términos técnicos): traducidos · traducidos con el término en inglés entre paréntesis · en inglés.</li>
<li><b>Sentences in English</b> (oraciones en inglés): la proporción de oraciones que se muestran en el inglés original. Las oraciones más cortas cambian primero, y una oración que está en inglés en un nivel sigue en inglés en todos los niveles superiores.</li>
</ul>
<p>Deja el menú en <b>Follow my plan</b> (seguir mi plan) y el nivel subirá por sí solo cada semana. También puedes elegir un nivel para usarlo siempre, o <b>Custom level…</b> (nivel personalizado) para ajustar tú las dos partes. El cambio se aplica al instante y es gratuito. Vuelve a Read para verlo.</p>
<p><b>About you</b> (sobre ti) se rellena una sola vez: tu nombre o identificador de participante, tu lengua materna, tu área, cuántas semanas quieres tardar en llegar a leer todo en inglés y lo difíciles que te resultan ahora los artículos en inglés. Responde <b>Yes</b> (sí) a <em>Is there anything else the plan should consider?</em> (¿hay algo más que el plan deba tener en cuenta?) para añadir una nota con tus propias palabras.</p>
<p>Pulsa <b>Save my plan</b> (guardar mi plan). El plan empieza el día en que lo guardas por primera vez. Si hay un modelo configurado en Settings, TAPER le pide que ajuste las semanas a tus respuestas y a tu nota, y te cuenta lo que ha decidido. Sin modelo recibes el plan estándar: términos técnicos en inglés en la semana 1 y, después, un aumento uniforme hasta llegar a todo en inglés en la última semana.</p>
<p><b>Week-by-week plan (optional)</b> (plan semana a semana, opcional), al final de la página, muestra todas las semanas y te permite editar una a mano, volver al plan estándar o empezar de nuevo desde la semana 1.</p>
<p>Varias personas pueden compartir un mismo ordenador: cada lector tiene su propio plan (el menú <b>Reading as</b>, "leyendo como", en la parte superior). Los artículos guardados se comparten, así que nadie paga dos veces por el mismo artículo.</p>
` }
};
