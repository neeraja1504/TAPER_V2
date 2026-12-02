/* Help in Chinese Simplified. Translated from src/help.js (topics start, read, translate, plan). Keep in step with it. */
export default {
  start: { title: "快速入门", html: `<p>TAPER 先用你的语言显示英文研究论文，然后每周多加入一点英文，直到你能直接阅读原文。专业术语从一开始就保留英文，因为这正是你需要掌握的词汇。</p>
<figure><img src="docs/help/read.png" alt="Read 页面：一行控件，下方左侧是翻译后的论文，右侧是英文原文" loading="lazy"><figcaption>Read 页面。第一次打开时，这里会显示已经翻译好的示例论文。</figcaption></figure>
<ol>
<li><b>阅读。</b>TAPER 打开后会进入 <a href="#reader">Read</a>（阅读）页面，其中有一篇已经翻译成所有语言的示例论文。无需任何设置。</li>
<li><b>选择你的语言。</b>在 <b>Language</b>（语言）菜单中选择语言，并在 <a href="#plan">My plan</a>（我的计划）中把它设为你自己的语言。</li>
<li><b>使用你自己的论文。</b>点击 <b>Upload a paper</b>（上传论文），然后选择论文的 PDF。TAPER 会提示你是否翻译它。这一步需要模型密钥，只需在 <a href="#settings">Settings</a>（设置）中添加一次。</li>
</ol>
<p>每篇论文在每种语言下只翻译<b>一次</b>。再次打开论文，或者调整你阅读的英文比例，都不会消耗额度。</p>` },
  read: { title: "阅读论文", html: `<p>译文在左侧，英文原文在右侧。两侧可以各自独立滚动。</p>
<ul>
<li><b>Paper</b>（论文）菜单在你有多篇论文时才会出现，用来在论文之间切换。</li>
<li><b>Language</b>（语言）用来切换译文的语言。如果某种语言标有 <em>not translated yet</em>（尚未翻译），选择它会提示你是否把论文翻译成该语言。</li>
<li><b>Show only the translation / Show only the English original</b>（只显示译文 / 只显示英文原文）位于每篇论文的顶部，可让该论文占满整个窗口。点击 <b>Show both papers</b>（同时显示两篇）即可恢复。</li>
<li><b>− 和 +</b> 用来缩小或放大页面。页面的初始宽度与所在面板的宽度一致。</li>
<li><b>Download</b>（下载）会把论文按你当前的阅读级别保存为 PDF，或保存为 LaTeX 源文件（.zip，含字体），你可以自己编译，也可以在 Overleaf 中用 XeLaTeX 编译器编译。</li>
</ul>
<figure><img src="docs/help/term.png" alt="在翻译后的论文中点击一个专业术语，出现一个小框，显示英文术语、它的译名以及用读者语言写的定义" loading="lazy"><figcaption>点击带颜色的术语，可以同时看到两种语言的写法，以及用你的语言写的定义。</figcaption></figure>
<p><b>带颜色的术语</b>是专业术语：以英文显示时为蓝色，已翻译时为琥珀色。点击术语可以同时看到两种写法，以及用你的语言和英文写的简短定义。</p>
<p>论文中有多少内容以英文显示，取决于你的<b>阅读级别</b>。它显示在右上角，可以在 <a href="#plan">My plan</a>（我的计划）中更改。</p>` },
  translate: { title: "上传并翻译论文", html: `<p>点击 <b>Upload a paper</b>（上传论文），然后选择论文的 <b>PDF</b>，也可以把文件拖放到 Read 页面的任意位置。接下来的处理方式取决于论文的类型：</p>
<ul>
<li><b>来自 arXiv 的 PDF。</b>TAPER 会读取印在第一页上的 arXiv 编号，并自动获取论文的 LaTeX 源文件。这种方式的结果最准确，也不会产生额外费用。</li>
<li><b>其他任何 PDF。</b>翻译模型会逐页读取 PDF，并抄录其中的文字、公式和表格。图片则直接从页面中截取。每一页需要调用一次模型，并且可能出现小错误，因此原文会一直显示在译文旁边，方便你核对。</li>
<li><b>LaTeX 源文件。</b>如果你有源文件，请原样上传：.tar.gz（即 arXiv 的 <em>Download source</em> 提供的文件）、.zip、.gz 或 .tex 均可。不需要解压，也不需要重新打包。</li>
</ul>
<figure><img src="docs/help/translate.png" alt="上传一篇尚未翻译的论文之后：显示论文标题、大小、将要使用的模型、费用估算，以及一个 Translate 按钮" loading="lazy"><figcaption>一篇还没有翻译成你的语言的论文。只需点击一个按钮即可翻译。</figcaption></figure>
<p>如果论文已经翻译成所选语言，它会直接打开。否则，TAPER 会显示它找到的信息和一个按钮：<b>Translate into …</b>（翻译成……）。翻译过程中你会看到以下步骤：</p>
<ol>
<li><b>Reading the PDF</b>（读取 PDF，仅适用于没有 LaTeX 源文件的 PDF）：模型抄录每一页的内容。</li>
<li><b>Glossary</b>（术语表）：翻译模型列出论文中的专业术语，并给出标准译名和用你的语言写的定义。</li>
<li><b>Glossary check</b>（术语表检查）：验证模型纠正错误的术语，并删除不属于专业术语的词。</li>
<li><b>Translating</b>（翻译）：句子分批进行翻译。</li>
<li><b>Checking</b>（检查）：每个句子先经过自动检查，再由验证模型检查。未通过的句子会重新翻译；如果仍未通过，则保留英文。</li>
</ol>
<p>公式、引用、参考文献、表格、代码和图片绝不会被改写：它们会先被取出，之后再原样放回。你可以随时点击 <b>Stop translating</b>（停止翻译）。已完成的部分会保留下来，点击 <b>Resume translating</b>（继续翻译）即可从停下的地方继续。</p>
<p>在设置模型密钥之前，按钮显示为灰色。按钮下方的提示会说明还缺少什么，并附有前往 <a href="#settings">Settings</a>（设置）的链接。</p>` },
  plan: { title: "我的计划与阅读级别", html: `<figure><img src="docs/help/plan.png" alt="My plan 页面：一个 Reading level 菜单，下方是 About you，包括姓名、母语、研究领域、周数、一个表示英文论文难度的滑块，以及一个保存按钮" loading="lazy"><figcaption>My plan 页面。顶部的阅读级别一经更改就会立即生效。</figcaption></figure>
<p><b>Reading level</b>（阅读级别）表示每篇论文中有多少内容以英文显示。它由两部分组成：</p>
<ul>
<li><b>Technical terms</b>（专业术语）：翻译 · 翻译并在括号中附上英文术语 · 保留英文。</li>
<li><b>Sentences in English</b>（英文句子）：以英文原文显示的句子所占的比例。最短的句子最先切换为英文；某个级别下为英文的句子，在所有更高的级别下也都保持英文。</li>
</ul>
<p>把菜单保持在 <b>Follow my plan</b>（按我的计划），级别就会每周自动提高。你也可以选择一个固定使用的级别，或者选择 <b>Custom level…</b>（自定义级别）来分别设置这两部分。更改会立即生效，而且不收费。回到 Read 页面即可看到效果。</p>
<p><b>About you</b>（关于你）只需填写一次：你的姓名或参与者编号、母语、研究领域、希望用多少周过渡到全英文，以及目前英文论文对你来说有多难。选择 <b>Yes</b>（是）来回答 <em>Is there anything else the plan should consider?</em>（计划还需要考虑其他情况吗？）这个问题，就可以用自己的话补充一条说明。</p>
<p>点击 <b>Save my plan</b>（保存我的计划）。计划从你第一次保存的那一天开始。如果在 Settings 中设置了模型，TAPER 会请模型根据你的回答和说明来安排各周的内容，并告诉你它的决定。如果没有模型，你会得到标准计划：第 1 周专业术语使用英文，之后均匀提高，在最后一周达到全英文。</p>
<p>页面底部的 <b>Week-by-week plan (optional)</b>（逐周计划，可选）会显示每一周的安排，你可以手动修改某一周、恢复标准计划，或者从第 1 周重新开始。</p>
<p>多个人可以共用一台电脑：每位读者都有自己的计划（通过顶部的 <b>Reading as</b>（当前读者）菜单切换）。已保存的论文是共享的，因此同一篇论文不会有人重复付费。</p>` }
};
