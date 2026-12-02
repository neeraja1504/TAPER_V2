/* Help in Korean. Translated from src/help.js (topics start, read, translate, plan). Keep in step with it. */
export default {
  start: { title: "시작하기", html: `<p>TAPER는 영어 연구 논문을 먼저 사용자의 언어로 보여 준 다음, 원문을 읽게 될 때까지 매주 영어를 조금씩 늘려 갑니다. 전문 용어는 처음부터 영어로 유지됩니다. 바로 그 어휘가 꼭 익혀야 할 어휘이기 때문입니다.</p>
<figure><img src="docs/help/read.png" alt="Read 페이지: 컨트롤이 한 줄로 놓여 있고, 그 아래 왼쪽에는 번역된 논문, 오른쪽에는 영어 원문이 있음" loading="lazy"><figcaption>Read 페이지. 처음에는 이미 번역된 샘플 논문이 여기에 열립니다.</figcaption></figure>
<ol>
<li><b>읽기.</b> TAPER를 열면 <a href="#reader">Read</a>(읽기) 페이지가 나타나며, 모든 언어로 이미 번역된 샘플 논문이 열립니다. 따로 설정할 것은 없습니다.</li>
<li><b>언어 선택.</b> <b>Language</b>(언어) 메뉴에서 언어를 고르고, <a href="#plan">My plan</a>(내 계획)에서 자신의 언어로 설정합니다.</li>
<li><b>내 논문 가져오기.</b> <b>Upload a paper</b>(논문 업로드)를 누르고 논문의 PDF를 선택합니다. TAPER가 번역할지 묻습니다. 이 단계에는 모델 키가 필요하며, <a href="#settings">Settings</a>(설정)에서 한 번만 추가하면 됩니다.</li>
</ol>
<p>모든 논문은 언어별로 <b>한 번만</b> 번역됩니다. 논문을 다시 열거나 영어로 읽는 분량을 바꾸어도 크레딧이 들지 않습니다.</p>` },
  read: { title: "논문 읽기", html: `<p>왼쪽에는 번역본이, 오른쪽에는 영어 원문이 표시됩니다. 양쪽은 각각 따로 스크롤됩니다.</p>
<ul>
<li><b>Paper</b>(논문)는 논문이 두 편 이상일 때 나타나며, 논문 사이를 전환합니다.</li>
<li><b>Language</b>(언어)는 번역 언어를 전환합니다. <em>not translated yet</em>(아직 번역되지 않음)이라고 표시된 언어를 선택하면 논문을 그 언어로 번역할지 묻는 화면이 열립니다.</li>
<li><b>Show only the translation / Show only the English original</b>(번역본만 보기 / 영어 원문만 보기)은 각 논문의 위쪽에 있으며, 해당 논문을 창 전체에 표시합니다. 되돌아가려면 <b>Show both papers</b>(두 논문 모두 보기)를 누릅니다.</li>
<li><b>− 및 +</b>는 페이지를 축소하거나 확대합니다. 페이지는 처음에 패널 너비에 맞춰 표시됩니다.</li>
<li><b>Download</b>(다운로드)는 현재 읽기 수준의 논문을 PDF로 저장합니다. LaTeX 소스(.zip, 글꼴 포함)로도 저장할 수 있으며, 직접 컴파일하거나 Overleaf에서 XeLaTeX 컴파일러로 컴파일할 수 있습니다.</li>
</ul>
<figure><img src="docs/help/term.png" alt="번역된 논문에서 전문 용어를 클릭한 모습. 작은 상자에 영어 용어, 그 번역어, 독자의 언어로 된 정의가 표시됨" loading="lazy"><figcaption>색이 있는 용어를 클릭하면 두 언어로 된 표기와 사용자의 언어로 된 정의를 볼 수 있습니다.</figcaption></figure>
<p><b>색이 있는 용어</b>는 전문 용어입니다. 영어로 표시될 때는 파란색, 번역되었을 때는 호박색입니다. 클릭하면 두 표기와 함께 사용자의 언어와 영어로 된 짧은 정의가 나타납니다.</p>
<p>논문의 얼마만큼이 영어로 표시되는지가 사용자의 <b>읽기 수준</b>입니다. 오른쪽 위에 표시되며 <a href="#plan">My plan</a>(내 계획)에서 변경합니다.</p>` },
  translate: { title: "논문 업로드 및 번역", html: `<p><b>Upload a paper</b>(논문 업로드)를 누르고 논문의 <b>PDF</b>를 선택하거나, Read 페이지의 아무 곳에나 파일을 끌어다 놓습니다. 그다음 과정은 논문에 따라 달라집니다.</p>
<ul>
<li><b>arXiv의 PDF.</b> TAPER가 첫 페이지에 인쇄된 arXiv 번호를 읽고 논문의 LaTeX 소스를 자동으로 가져옵니다. 가장 정확한 결과를 얻을 수 있고 추가 비용도 들지 않습니다.</li>
<li><b>그 밖의 PDF.</b> 번역 모델이 PDF를 한 페이지씩 읽고 본문, 수식, 표를 옮겨 적습니다. 그림은 페이지에서 잘라 냅니다. 페이지마다 모델 호출 한 번의 비용이 들고 작은 오류가 생길 수 있으므로, 확인할 수 있도록 원문이 번역본 옆에 그대로 표시됩니다.</li>
<li><b>LaTeX 소스.</b> 소스가 있다면 그대로 업로드하십시오. .tar.gz(arXiv의 <em>Download source</em>에서 받는 파일), .zip, .gz, .tex를 지원합니다. 압축을 풀거나 다시 압축할 필요가 없습니다.</li>
</ul>
<figure><img src="docs/help/translate.png" alt="아직 번역되지 않은 논문을 업로드한 뒤의 화면: 논문 제목, 크기, 사용될 모델, 예상 비용, Translate 버튼 하나가 표시됨" loading="lazy"><figcaption>아직 사용자의 언어로 번역되지 않은 논문. 버튼 하나로 번역합니다.</figcaption></figure>
<p>논문이 선택한 언어로 이미 번역되어 있으면 바로 열립니다. 그렇지 않으면 TAPER가 찾아낸 정보와 버튼 하나를 보여 줍니다: <b>Translate into …</b>(…(으)로 번역). 작업이 진행되는 동안 다음 단계가 표시됩니다.</p>
<ol>
<li><b>Reading the PDF</b>(PDF 읽기, LaTeX 소스가 없는 PDF에만 해당): 모델이 각 페이지를 옮겨 적습니다.</li>
<li><b>Glossary</b>(용어집): 번역 모델이 논문의 전문 용어를 표준 번역어 및 사용자의 언어로 된 정의와 함께 목록으로 만듭니다.</li>
<li><b>Glossary check</b>(용어집 검사): 검증 모델이 잘못된 용어를 바로잡고 전문 용어가 아닌 단어를 제거합니다.</li>
<li><b>Translating</b>(번역): 문장을 묶음 단위로 번역합니다.</li>
<li><b>Checking</b>(검사): 각 문장을 자동으로 검사한 다음 검증 모델이 다시 검사합니다. 통과하지 못한 문장은 다시 번역하며, 그래도 통과하지 못하면 영어로 남겨 둡니다.</li>
</ol>
<p>수식, 인용, 참고 문헌, 표, 코드, 그림은 절대 다시 쓰지 않습니다. 따로 빼 두었다가 그대로 제자리에 넣습니다. <b>Stop translating</b>(번역 중지)은 언제든지 누를 수 있습니다. 완료된 작업은 보존되며, <b>Resume translating</b>(번역 계속)을 누르면 멈춘 곳부터 이어서 진행합니다.</p>
<p>모델 키가 설정되기 전에는 버튼이 회색으로 표시됩니다. 버튼 아래의 메시지가 무엇이 빠져 있는지 알려 주며, <a href="#settings">Settings</a>(설정)로 가는 링크가 함께 표시됩니다.</p>` },
  plan: { title: "내 계획과 읽기 수준", html: `<figure><img src="docs/help/plan.png" alt="My plan 페이지: Reading level 메뉴, 그 아래 About you에 이름, 모국어, 분야, 주 수, 영어 논문이 얼마나 어려운지를 나타내는 슬라이더, 저장 버튼 하나가 있음" loading="lazy"><figcaption>My plan 페이지. 위쪽의 읽기 수준은 변경하는 즉시 적용됩니다.</figcaption></figure>
<p><b>Reading level</b>(읽기 수준)은 각 논문의 얼마만큼이 영어로 표시되는지를 나타냅니다. 두 부분으로 이루어져 있습니다.</p>
<ul>
<li><b>Technical terms</b>(전문 용어): 번역 · 번역하고 괄호 안에 영어 용어 표시 · 영어로 유지.</li>
<li><b>Sentences in English</b>(영어 문장): 영어 원문 그대로 표시되는 문장의 비율입니다. 가장 짧은 문장부터 영어로 바뀌며, 어떤 수준에서 영어인 문장은 그보다 높은 모든 수준에서도 영어로 유지됩니다.</li>
</ul>
<p>메뉴를 <b>Follow my plan</b>(내 계획 따르기)으로 두면 수준이 매주 자동으로 올라갑니다. 항상 사용할 수준 하나를 선택하거나, <b>Custom level…</b>(사용자 지정 수준)을 선택해 두 부분을 직접 설정할 수도 있습니다. 변경 사항은 즉시 적용되며 비용이 들지 않습니다. Read로 돌아가서 확인하십시오.</p>
<p><b>About you</b>(사용자 정보)는 한 번만 작성합니다. 이름 또는 참가자 ID, 모국어, 분야, 전부 영어로 읽기까지 걸리기를 원하는 주 수, 그리고 지금 영어 논문이 얼마나 어려운지를 입력합니다. <b>Yes</b>(예)를 <em>Is there anything else the plan should consider?</em>(계획에서 더 고려해야 할 사항이 있습니까?)라는 질문의 답으로 선택하면 자신의 말로 메모를 추가할 수 있습니다.</p>
<p><b>Save my plan</b>(내 계획 저장)을 누릅니다. 계획은 처음 저장한 날부터 시작됩니다. Settings에 모델이 설정되어 있으면 TAPER가 모델에 사용자의 답변과 메모에 맞게 주별 계획을 조정하도록 요청하고, 결정된 내용을 알려 줍니다. 모델이 없으면 표준 계획이 적용됩니다. 1주 차에 전문 용어가 영어로 바뀌고, 그 뒤로 고르게 올라가 마지막 주에 전부 영어가 됩니다.</p>
<p>아래쪽의 <b>Week-by-week plan (optional)</b>(주별 계획, 선택 사항)에는 모든 주가 표시되며, 특정 주를 직접 수정하거나 표준 계획으로 되돌리거나 1주 차부터 다시 시작할 수 있습니다.</p>
<p>여러 사람이 컴퓨터 한 대를 함께 쓸 수 있습니다. 독자마다 자신의 계획이 있습니다(위쪽의 <b>Reading as</b>(현재 독자) 메뉴). 저장된 논문은 공유되므로 같은 논문에 비용을 두 번 내는 사람은 없습니다.</p>` }
};
