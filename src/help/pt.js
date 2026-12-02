/* Help in Portuguese. Translated from src/help.js (topics start, read, translate, plan). Keep in step with it. */
export default {
  start: { title: "Primeiros passos", html: `
<p>O TAPER mostra um artigo científico em inglês no seu próprio idioma e, a cada semana, acrescenta um pouco mais de inglês, até você ler o original. Os termos técnicos ficam em inglês desde o início, porque esse é o vocabulário de que você precisa.</p>
<figure><img src="docs/help/read.png" alt="A página Read: uma linha de controles e, abaixo, o artigo traduzido à esquerda e o original em inglês à direita" loading="lazy"><figcaption>A página Read. Na primeira vez, o artigo de exemplo abre aqui, já traduzido.</figcaption></figure>
<ol>
<li><b>Read.</b> (Ler.) O TAPER abre na página <a href="#reader">Read</a> com um artigo de exemplo que já está traduzido para todos os idiomas. Não é preciso configurar nada.</li>
<li><b>Escolha o seu idioma.</b> Selecione-o no menu <b>Language</b> (idioma) e defina-o como o seu idioma em <a href="#plan">My plan</a>.</li>
<li><b>Traga o seu próprio artigo.</b> Pressione <b>Upload a paper</b> (enviar um artigo) e escolha o PDF do artigo. O TAPER se oferece para traduzi-lo. Esta etapa precisa de uma chave de modelo, adicionada uma única vez em <a href="#settings">Settings</a>.</li>
</ol>
<p>Cada artigo é traduzido <b>uma única vez</b> por idioma. Abri-lo de novo e mudar a quantidade de inglês que você lê nunca consome créditos.</p>
` },
  read: { title: "Ler um artigo", html: `
<p>A tradução fica à esquerda e o original em inglês à direita. Cada um tem a sua própria rolagem.</p>
<ul>
<li><b>Paper</b> (artigo) aparece quando você tem mais de um artigo e serve para alternar entre eles.</li>
<li><b>Language</b> (idioma) muda o idioma da tradução. Um idioma marcado como <em>not translated yet</em> (ainda não traduzido) abre a proposta de traduzir o artigo para esse idioma.</li>
<li><b>Show only the translation / Show only the English original</b> (mostrar só a tradução / mostrar só o original em inglês), no topo de cada artigo, dá a esse artigo a janela inteira. Pressione <b>Show both papers</b> (mostrar os dois artigos) para voltar.</li>
<li><b>− e +</b> diminuem ou aumentam as páginas. No início, as páginas têm a largura do seu painel.</li>
<li><b>Download</b> (baixar) salva o artigo no seu nível de leitura atual como PDF, ou como código-fonte LaTeX (.zip, com as fontes tipográficas) para você compilar por conta própria ou no Overleaf com o compilador XeLaTeX.</li>
</ul>
<figure><img src="docs/help/term.png" alt="Um termo técnico clicado no artigo traduzido, com uma pequena caixa que mostra o termo em inglês, a sua tradução e uma definição no idioma do leitor" loading="lazy"><figcaption>Clique em um termo colorido para vê-lo nos dois idiomas, com uma definição no seu idioma.</figcaption></figure>
<p><b>Os termos coloridos</b> são termos técnicos: azuis quando aparecem em inglês, âmbar quando estão traduzidos. Clique em um deles para ver as duas formas, com uma definição curta no seu idioma e em inglês.</p>
<p>A quantidade de inglês no artigo é o seu <b>nível de leitura</b> (Reading level). Ele aparece no canto superior direito e pode ser alterado em <a href="#plan">My plan</a>.</p>
` },
  translate: { title: "Enviar e traduzir um artigo", html: `
<p>Pressione <b>Upload a paper</b> (enviar um artigo) e escolha o <b>PDF</b> do artigo, ou solte o arquivo em qualquer lugar da página Read. O que acontece em seguida depende do artigo:</p>
<ul>
<li><b>Um PDF do arXiv.</b> O TAPER lê o número do arXiv impresso na primeira página e busca sozinho o código-fonte LaTeX do artigo. Isso dá o resultado mais exato e não tem nenhum custo adicional.</li>
<li><b>Qualquer outro PDF.</b> O modelo tradutor lê o PDF página por página e transcreve o texto, as equações e as tabelas. As figuras são recortadas das páginas. Isso custa uma chamada ao modelo por página, e pequenos erros são possíveis; por isso, o original fica ao lado da tradução para você conferir.</li>
<li><b>Código-fonte LaTeX.</b> Se você o tiver, envie-o exatamente como está: .tar.gz (o que o <em>Download source</em> do arXiv fornece), .zip, .gz ou .tex. Não é preciso descompactar nem compactar nada de novo.</li>
</ul>
<figure><img src="docs/help/translate.png" alt="Depois de enviar um artigo que ainda não está traduzido: o título, o tamanho, os modelos que serão usados, uma estimativa de custo e um único botão Translate" loading="lazy"><figcaption>Um artigo que ainda não está no seu idioma. Um único botão o traduz.</figcaption></figure>
<p>Se o artigo já estiver traduzido para o idioma escolhido, ele simplesmente abre. Caso contrário, o TAPER mostra o que encontrou e um único botão: <b>Translate into …</b> (traduzir para …). Enquanto ele trabalha, você verá:</p>
<ol>
<li><b>Reading the PDF</b> (lendo o PDF; apenas para um PDF sem código-fonte LaTeX): o modelo transcreve cada página.</li>
<li><b>Glossary</b> (glossário): o tradutor lista os termos técnicos do artigo com a tradução consagrada e uma definição no seu idioma.</li>
<li><b>Glossary check</b> (verificação do glossário): o verificador corrige os termos errados e remove as palavras que não são termos técnicos.</li>
<li><b>Translating</b> (traduzindo): as frases são traduzidas em lotes.</li>
<li><b>Checking</b> (verificando): cada frase é verificada automaticamente e, depois, pelo modelo verificador. As frases reprovadas são tentadas de novo e, se continuarem reprovadas, ficam em inglês.</li>
</ol>
<p>Equações, citações, referências, tabelas, código e figuras nunca são reescritos: são separados e recolocados exatamente como estavam. Você pode pressionar <b>Stop translating</b> (parar a tradução) a qualquer momento. O trabalho concluído é mantido, e <b>Resume translating</b> (retomar a tradução) continua de onde parou.</p>
<p>O botão fica cinza até que uma chave de modelo seja definida. A mensagem abaixo dele diz o que está faltando, com um link para <a href="#settings">Settings</a>.</p>
` },
  plan: { title: "My plan e o nível de leitura", html: `
<figure><img src="docs/help/plan.png" alt="My plan: um menu Reading level e, em seguida, About you com nome, língua materna, área, número de semanas, um controle deslizante que indica o quanto os artigos em inglês são difíceis e um único botão Save" loading="lazy"><figcaption>My plan. O nível de leitura no topo passa a valer assim que você o altera.</figcaption></figure>
<p><b>Reading level</b> (nível de leitura) é a quantidade de inglês em cada artigo. Ele tem duas partes:</p>
<ul>
<li><b>Technical terms</b> (termos técnicos): traduzidos · traduzidos com o termo em inglês entre parênteses · mantidos em inglês.</li>
<li><b>Sentences in English</b> (frases em inglês): a proporção de frases mostradas no inglês original. As frases mais curtas mudam primeiro, e uma frase que está em inglês em um nível continua em inglês em todos os níveis superiores.</li>
</ul>
<p>Deixe o menu em <b>Follow my plan</b> (seguir o meu plano) e o nível sobe sozinho a cada semana. Ou escolha um nível para usar sempre, ou <b>Custom level…</b> (nível personalizado) para definir as duas partes você mesmo. A mudança vale na hora e é gratuita. Volte para Read para vê-la.</p>
<p><b>About you</b> (sobre você) é preenchido uma única vez: o seu nome ou identificador de participante, a língua materna, a área, em quantas semanas você quer chegar ao inglês completo e o quanto os artigos em inglês são difíceis para você hoje. Responda <b>Yes</b> (sim) a <em>Is there anything else the plan should consider?</em> (há mais alguma coisa que o plano deva considerar?) para acrescentar uma observação com as suas próprias palavras.</p>
<p>Pressione <b>Save my plan</b> (salvar o meu plano). O plano começa no dia em que você o salva pela primeira vez. Se houver um modelo configurado em Settings, o TAPER pede a ele que ajuste as semanas às suas respostas e à sua observação, e informa o que foi decidido. Sem um modelo, você recebe o plano padrão: termos técnicos em inglês na semana 1 e, depois, um aumento uniforme até o inglês completo na última semana.</p>
<p><b>Week-by-week plan (optional)</b> (plano semana a semana, opcional), no fim da página, mostra todas as semanas e permite editar uma delas manualmente, voltar ao plano padrão ou recomeçar da semana 1.</p>
<p>Várias pessoas podem compartilhar um mesmo computador: cada leitor tem o seu próprio plano (o menu <b>Reading as</b>, "lendo como", no topo). Os artigos armazenados são compartilhados, então ninguém paga duas vezes pelo mesmo artigo.</p>
` }
};
