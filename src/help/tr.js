/* Help in Turkish. Translated from src/help.js (topics start, read, translate, plan). Keep in step with it. */
export default {
  start: { title: "Başlarken", html: `
<p>TAPER, İngilizce bir araştırma makalesini kendi dilinizde gösterir; ardından siz özgün metni okur hâle gelene kadar her hafta biraz daha İngilizce ekler. Teknik terimler en baştan İngilizce kalır, çünkü ihtiyacınız olan söz varlığı budur.</p>
<figure><img src="docs/help/read.png" alt="Read sayfası: tek sıra denetim, altında solda çevrilmiş makale ve sağda İngilizce özgün metin" loading="lazy"><figcaption>Read sayfası. Örnek makale ilk açılışta burada, çevrilmiş olarak açılır.</figcaption></figure>
<ol>
<li><b>Okuyun.</b> TAPER, bütün dillere önceden çevrilmiş bir örnek makaleyle <a href="#reader">Read</a> (okuma) sayfasında açılır. Ayarlamanız gereken hiçbir şey yoktur.</li>
<li><b>Dilinizi seçin.</b> Dilinizi <b>Language</b> (dil) menüsünden seçin ve <a href="#plan">My plan</a> (planım) bölümünde kendi diliniz olarak belirleyin.</li>
<li><b>Kendi makalenizi getirin.</b> <b>Upload a paper</b> (makale yükle) düğmesine basın ve makalenin PDF dosyasını seçin. TAPER makaleyi çevirmeyi önerir. Bu adım için bir model anahtarı gerekir; anahtar <a href="#settings">Settings</a> (ayarlar) bölümüne bir kez eklenir.</li>
</ol>
<p>Her makale her dil için <b>bir kez</b> çevrilir. Makaleyi yeniden açmak ve ne kadar İngilizce okuduğunuzu değiştirmek hiçbir zaman kredi harcamaz.</p>
` },
  read: { title: "Makale okuma", html: `
<p>Çeviri solda, İngilizce özgün metin sağdadır. İkisi birbirinden bağımsız kaydırılır.</p>
<ul>
<li><b>Paper</b> (makale) menüsü birden fazla makaleniz olduğunda görünür ve makaleler arasında geçiş yapar.</li>
<li><b>Language</b> (dil) menüsü çeviri dilini değiştirir. <em>not translated yet</em> (henüz çevrilmedi) olarak işaretlenmiş bir dil, makaleyi o dile çevirme önerisini açar.</li>
<li>Her makalenin üstündeki <b>Show only the translation / Show only the English original</b> (yalnızca çeviriyi göster / yalnızca İngilizce özgün metni göster) düğmesi bütün pencereyi o makaleye verir. Geri dönmek için <b>Show both papers</b> (iki makaleyi de göster) düğmesine basın.</li>
<li><b>− ve +</b> sayfaları küçültür veya büyütür. Sayfalar başlangıçta bulundukları panelin genişliğindedir.</li>
<li><b>Download</b> (indir) düğmesi makaleyi o andaki okuma düzeyinizle PDF olarak ya da LaTeX kaynağı (.zip, yazı tipleriyle birlikte) olarak kaydeder; kaynağı kendiniz ya da Overleaf üzerinde XeLaTeX derleyicisiyle derleyebilirsiniz.</li>
</ul>
<figure><img src="docs/help/term.png" alt="Çevrilmiş makalede tıklanmış bir teknik terim; küçük bir kutu İngilizce terimi, çevirisini ve okurun dilinde bir tanımı gösteriyor" loading="lazy"><figcaption>Renkli bir terime tıklayarak onu iki dilde ve kendi dilinizde bir tanımla görün.</figcaption></figure>
<p><b>Renkli terimler</b> teknik terimlerdir: İngilizce gösterilenler mavi, çevrilmiş olanlar kehribar rengindedir. Birine tıkladığınızda iki hâlini de, kendi dilinizde ve İngilizce kısa bir tanımla birlikte görürsünüz.</p>
<p>Makalenin ne kadarının İngilizce olduğu sizin <b>okuma düzeyinizdir</b> (Reading level). Sağ üstte gösterilir ve <a href="#plan">My plan</a> (planım) bölümünden değiştirilir.</p>
` },
  translate: { title: "Makale yükleme ve çevirme", html: `
<p><b>Upload a paper</b> (makale yükle) düğmesine basın ve makalenin <b>PDF</b> dosyasını seçin ya da dosyayı Read sayfasında herhangi bir yere sürükleyip bırakın. Bundan sonra ne olacağı makaleye bağlıdır:</p>
<ul>
<li><b>arXiv kaynaklı bir PDF.</b> TAPER ilk sayfada basılı olan arXiv numarasını okur ve makalenin LaTeX kaynağını kendisi indirir. En doğru sonucu bu yol verir ve ek bir maliyeti yoktur.</li>
<li><b>Başka herhangi bir PDF.</b> Çevirmen model PDF dosyasını sayfa sayfa okur ve metni, denklemleri ve tabloları yazıya geçirir. Şekiller sayfalardan kesilip alınır. Bunun maliyeti sayfa başına bir model çağrısıdır ve küçük hatalar olabilir; bu yüzden denetleyebilmeniz için özgün metin çevirinin yanında durur.</li>
<li><b>LaTeX kaynağı.</b> Elinizde varsa olduğu gibi yükleyin: .tar.gz (arXiv üzerindeki <em>Download source</em> bağlantısının verdiği dosya), .zip, .gz veya .tex. Hiçbir şeyi açmanız ya da yeniden sıkıştırmanız gerekmez.</li>
</ul>
<figure><img src="docs/help/translate.png" alt="Henüz çevrilmemiş bir makale yüklendikten sonra: makalenin başlığı, boyutu, kullanılacak modeller, bir maliyet tahmini ve tek bir Translate düğmesi" loading="lazy"><figcaption>Henüz sizin dilinizde olmayan bir makale. Tek düğmeyle çevrilir.</figcaption></figure>
<p>Makale seçilen dile zaten çevrilmişse doğrudan açılır. Çevrilmemişse TAPER ne bulduğunu ve tek bir düğme gösterir: <b>Translate into …</b> (… diline çevir). Çalışırken şu aşamaları görürsünüz:</p>
<ol>
<li><b>Reading the PDF</b> (PDF okunuyor; yalnızca LaTeX kaynağı olmayan PDF dosyalarında): model her sayfayı yazıya geçirir.</li>
<li><b>Glossary</b> (terim sözlüğü): çevirmen model, makaledeki teknik terimleri yerleşik çevirileri ve sizin dilinizde birer tanımla listeler.</li>
<li><b>Glossary check</b> (terim sözlüğü denetimi): doğrulayıcı model yanlış terimleri düzeltir ve teknik terim olmayan sözcükleri çıkarır.</li>
<li><b>Translating</b> (çevriliyor): cümleler gruplar hâlinde çevrilir.</li>
<li><b>Checking</b> (denetleniyor): her cümle önce otomatik olarak, sonra doğrulayıcı model tarafından denetlenir. Denetimden geçemeyen cümleler yeniden denenir; yine geçemezlerse İngilizce bırakılır.</li>
</ol>
<p>Denklemler, atıflar, kaynakça, tablolar, kod ve şekiller asla yeniden yazılmaz: bir kenara ayrılır ve aynen yerine konur. İstediğiniz zaman <b>Stop translating</b> (çeviriyi durdur) düğmesine basabilirsiniz. Tamamlanan kısım saklanır ve <b>Resume translating</b> (çeviriyi sürdür) düğmesi kaldığı yerden devam eder.</p>
<p>Bir model anahtarı girilene kadar düğme gri kalır. Altındaki ileti neyin eksik olduğunu söyler ve <a href="#settings">Settings</a> (ayarlar) bölümüne bir bağlantı içerir.</p>
` },
  plan: { title: "Planım ve okuma düzeyi", html: `
<figure><img src="docs/help/plan.png" alt="My plan: bir Reading level menüsü, ardından ad, ana dil, alan, hafta sayısı, İngilizce makalelerin ne kadar zor olduğunu gösteren bir kaydırıcı ve tek bir Save düğmesi içeren About you bölümü" loading="lazy"><figcaption>My plan. En üstteki okuma düzeyi, değiştirdiğiniz anda uygulanır.</figcaption></figure>
<p><b>Reading level</b> (okuma düzeyi), her makalenin ne kadarının İngilizce olduğunu belirtir. İki bölümden oluşur:</p>
<ul>
<li><b>Technical terms</b> (teknik terimler): çevrilmiş · çevrilmiş, İngilizce terim parantez içinde · İngilizce bırakılmış.</li>
<li><b>Sentences in English</b> (İngilizce cümleler): özgün İngilizce hâliyle gösterilen cümlelerin oranı. Önce en kısa cümleler İngilizceye geçer; bir düzeyde İngilizce olan cümle daha yüksek her düzeyde de İngilizce kalır.</li>
</ul>
<p>Menüyü <b>Follow my plan</b> (planımı izle) seçeneğinde bırakırsanız düzey her hafta kendiliğinden yükselir. İsterseniz her zaman kullanılacak tek bir düzey seçin ya da iki bölümü de kendiniz ayarlamak için <b>Custom level…</b> (özel düzey) seçeneğini kullanın. Değişiklik hemen uygulanır ve ücretsizdir. Görmek için Read sayfasına dönün.</p>
<p><b>About you</b> (hakkınızda) bölümü bir kez doldurulur: adınız veya katılımcı kimliğiniz, ana diliniz, alanınız, tamamen İngilizce okumaya kaç haftada ulaşmak istediğiniz ve İngilizce makalelerin şu anda sizin için ne kadar zor olduğu. Kendi sözlerinizle bir not eklemek için <b>Yes</b> (evet) yanıtını şu soruya verin: <em>Is there anything else the plan should consider?</em> (planın dikkate alması gereken başka bir şey var mı?)</p>
<p><b>Save my plan</b> (planımı kaydet) düğmesine basın. Plan, onu ilk kaydettiğiniz gün başlar. Settings bölümünde bir model ayarlanmışsa TAPER ondan haftaları yanıtlarınıza ve notunuza göre düzenlemesini ister ve neye karar verdiğini size bildirir. Model yoksa standart planı alırsınız: 1. haftada teknik terimler İngilizce olur, ardından son haftada tamamen İngilizceye ulaşan düzenli bir artış gelir.</p>
<p>En alttaki <b>Week-by-week plan (optional)</b> (hafta hafta plan, isteğe bağlı) bölümü bütün haftaları gösterir; bir haftayı elle düzenlemenize, standart plana dönmenize veya 1. haftadan yeniden başlamanıza olanak tanır.</p>
<p>Bir bilgisayarı birkaç kişi paylaşabilir: her okurun kendi planı vardır (en üstteki <b>Reading as</b> (okuyan kişi) menüsü). Kayıtlı makaleler ortaktır, bu yüzden hiç kimse aynı makale için iki kez ödeme yapmaz.</p>
` }
};
