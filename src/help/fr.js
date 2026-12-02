/* Help in French. Translated from src/help.js (topics start, read, translate, plan). Keep in step with it. */
export default {
  start: { title: "Premiers pas", html: `
<p>TAPER affiche un article de recherche en anglais dans votre propre langue, puis ajoute un peu plus d'anglais chaque semaine, jusqu'à ce que vous lisiez l'original. Les termes techniques restent en anglais dès le début, car c'est le vocabulaire dont vous avez besoin.</p>
<figure><img src="docs/help/read.png" alt="La page Read : une rangée de commandes, puis l'article traduit à gauche et l'original en anglais à droite" loading="lazy"><figcaption>La page Read. La première fois, l'article d'exemple s'ouvre ici, déjà traduit.</figcaption></figure>
<ol>
<li><b>Read.</b> (Lire.) TAPER s'ouvre sur la page <a href="#reader">Read</a> avec un article d'exemple déjà traduit dans toutes les langues. Il n'y a rien à configurer.</li>
<li><b>Choisissez votre langue.</b> Sélectionnez-la dans le menu <b>Language</b> (langue), puis définissez-la comme la vôtre dans <a href="#plan">My plan</a>.</li>
<li><b>Apportez votre propre article.</b> Cliquez sur <b>Upload a paper</b> (importer un article) et choisissez le PDF de l'article. TAPER vous propose de le traduire. Cette étape nécessite une clé de modèle, à ajouter une seule fois dans <a href="#settings">Settings</a>.</li>
</ol>
<p>Chaque article est traduit <b>une seule fois</b> par langue. Le rouvrir ou modifier la part d'anglais que vous lisez ne consomme jamais de crédits.</p>
` },
  read: { title: "Lire un article", html: `
<p>La traduction se trouve à gauche et l'original en anglais à droite. Chacun défile indépendamment.</p>
<ul>
<li><b>Paper</b> (article) apparaît dès que vous avez plus d'un article et permet de passer de l'un à l'autre.</li>
<li><b>Language</b> (langue) change la langue de la traduction. Une langue marquée <em>not translated yet</em> (pas encore traduit) ouvre la proposition de traduire l'article dans cette langue.</li>
<li><b>Show only the translation / Show only the English original</b> (afficher uniquement la traduction / afficher uniquement l'original en anglais), en haut de chaque article, donne à cet article toute la fenêtre. Cliquez sur <b>Show both papers</b> (afficher les deux articles) pour revenir en arrière.</li>
<li><b>− et +</b> réduisent ou agrandissent les pages. Au départ, les pages ont la largeur de leur panneau.</li>
<li><b>Download</b> (télécharger) enregistre l'article à votre niveau de lecture actuel au format PDF, ou sous forme de source LaTeX (.zip, avec les polices) à compiler vous-même ou dans Overleaf avec le compilateur XeLaTeX.</li>
</ul>
<figure><img src="docs/help/term.png" alt="Un terme technique sur lequel on a cliqué dans l'article traduit, avec un petit encadré indiquant le terme anglais, sa traduction et une définition dans la langue du lecteur" loading="lazy"><figcaption>Cliquez sur un terme en couleur pour le voir dans les deux langues, avec une définition dans votre langue.</figcaption></figure>
<p><b>Les termes en couleur</b> sont des termes techniques : en bleu lorsqu'ils sont affichés en anglais, en ambre lorsqu'ils sont traduits. Cliquez sur l'un d'eux pour voir les deux formes, avec une courte définition dans votre langue et en anglais.</p>
<p>La part de l'article qui est en anglais correspond à votre <b>niveau de lecture</b> (Reading level). Il est indiqué en haut à droite et se modifie dans <a href="#plan">My plan</a>.</p>
` },
  translate: { title: "Importer et traduire un article", html: `
<p>Cliquez sur <b>Upload a paper</b> (importer un article) et choisissez le <b>PDF</b> de l'article, ou déposez le fichier n'importe où sur la page Read. La suite dépend de l'article :</p>
<ul>
<li><b>Un PDF provenant d'arXiv.</b> TAPER lit le numéro arXiv imprimé sur la première page et récupère lui-même la source LaTeX de l'article. C'est ce qui donne le résultat le plus exact, sans aucun coût supplémentaire.</li>
<li><b>Tout autre PDF.</b> Le modèle traducteur lit le PDF page par page et en recopie le texte, les équations et les tableaux. Les figures sont découpées dans les pages. Cela coûte un appel au modèle par page, et de petites erreurs sont possibles : l'original reste donc à côté de la traduction pour que vous puissiez vérifier.</li>
<li><b>Source LaTeX.</b> Si vous l'avez, importez-la telle quelle : .tar.gz (ce que fournit <em>Download source</em> sur arXiv), .zip, .gz ou .tex. Il est inutile de décompresser ou de recompresser quoi que ce soit.</li>
</ul>
<figure><img src="docs/help/translate.png" alt="Après l'importation d'un article qui n'est pas encore traduit : son titre, sa taille, les modèles qui seront utilisés, une estimation du coût et un seul bouton Translate" loading="lazy"><figcaption>Un article qui n'est pas encore dans votre langue. Un seul bouton suffit pour le traduire.</figcaption></figure>
<p>Si l'article est déjà traduit dans la langue choisie, il s'ouvre simplement. Sinon, TAPER indique ce qu'il a trouvé et affiche un seul bouton : <b>Translate into …</b> (traduire en …). Pendant le traitement, vous verrez :</p>
<ol>
<li><b>Reading the PDF</b> (lecture du PDF ; uniquement pour un PDF sans source LaTeX) : le modèle recopie chaque page.</li>
<li><b>Glossary</b> (glossaire) : le traducteur dresse la liste des termes techniques de l'article, avec leur traduction usuelle et une définition dans votre langue.</li>
<li><b>Glossary check</b> (vérification du glossaire) : le vérificateur corrige les termes erronés et retire les mots qui ne sont pas des termes techniques.</li>
<li><b>Translating</b> (traduction) : les phrases sont traduites par lots.</li>
<li><b>Checking</b> (vérification) : chaque phrase est vérifiée automatiquement, puis par le modèle vérificateur. Les phrases rejetées sont retraduites, puis laissées en anglais si elles sont de nouveau rejetées.</li>
</ol>
<p>Les équations, les citations, les références, les tableaux, le code et les figures ne sont jamais réécrits : ils sont mis de côté puis replacés à l'identique. Vous pouvez cliquer sur <b>Stop translating</b> (arrêter la traduction) à tout moment. Le travail terminé est conservé, et <b>Resume translating</b> (reprendre la traduction) reprend là où la traduction s'était arrêtée.</p>
<p>Le bouton reste grisé tant qu'aucune clé de modèle n'est définie. Le message situé en dessous indique ce qui manque, avec un lien vers <a href="#settings">Settings</a>.</p>
` },
  plan: { title: "My plan et le niveau de lecture", html: `
<figure><img src="docs/help/plan.png" alt="My plan : un menu Reading level, puis About you avec le nom, la langue maternelle, le domaine, le nombre de semaines, un curseur indiquant la difficulté des articles en anglais et un seul bouton Save" loading="lazy"><figcaption>My plan. Le niveau de lecture, en haut, s'applique dès que vous le modifiez.</figcaption></figure>
<p><b>Reading level</b> (niveau de lecture) désigne la part d'anglais dans chaque article. Il comporte deux parties :</p>
<ul>
<li><b>Technical terms</b> (termes techniques) : traduits · traduits avec le terme anglais entre parenthèses · conservés en anglais.</li>
<li><b>Sentences in English</b> (phrases en anglais) : la proportion de phrases affichées dans l'anglais d'origine. Les phrases les plus courtes basculent en premier, et une phrase en anglais à un niveau donné le reste à tous les niveaux supérieurs.</li>
</ul>
<p>Laissez le menu sur <b>Follow my plan</b> (suivre mon plan) et le niveau augmentera de lui-même chaque semaine. Vous pouvez aussi choisir un niveau à utiliser en permanence, ou <b>Custom level…</b> (niveau personnalisé) pour régler vous-même les deux parties. Le changement s'applique immédiatement et il est gratuit. Revenez à Read pour le voir.</p>
<p><b>About you</b> (à propos de vous) se remplit une seule fois : votre nom ou votre identifiant de participant, votre langue maternelle, votre domaine, le nombre de semaines que vous souhaitez prendre pour arriver au tout-anglais, et la difficulté que représentent aujourd'hui pour vous les articles en anglais. Répondez <b>Yes</b> (oui) à <em>Is there anything else the plan should consider?</em> (y a-t-il autre chose dont le plan devrait tenir compte ?) pour ajouter une note avec vos propres mots.</p>
<p>Cliquez sur <b>Save my plan</b> (enregistrer mon plan). Le plan commence le jour où vous l'enregistrez pour la première fois. Si un modèle est configuré dans Settings, TAPER lui demande d'adapter les semaines à vos réponses et à votre note, puis vous indique ce qu'il a décidé. Sans modèle, vous obtenez le plan standard : les termes techniques en anglais dès la semaine 1, puis une progression régulière jusqu'au tout-anglais la dernière semaine.</p>
<p><b>Week-by-week plan (optional)</b> (plan semaine par semaine, facultatif), en bas de la page, affiche toutes les semaines et vous permet d'en modifier une à la main, de revenir au plan standard ou de recommencer à la semaine 1.</p>
<p>Plusieurs personnes peuvent partager un même ordinateur : chaque lecteur a son propre plan (le menu <b>Reading as</b>, « lecture en tant que », en haut). Les articles enregistrés sont partagés, de sorte que personne ne paie deux fois pour le même article.</p>
` }
};
