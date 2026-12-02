/* Help in Vietnamese. Translated from src/help.js (topics start, read, translate, plan). Keep in step with it. */
export default {
  start: { title: "Bắt đầu", html: `
<p>TAPER hiển thị một bài báo nghiên cứu tiếng Anh bằng ngôn ngữ của bạn, rồi mỗi tuần thêm một chút tiếng Anh cho đến khi bạn đọc được bản gốc. Thuật ngữ chuyên môn được giữ bằng tiếng Anh ngay từ đầu, vì đó chính là vốn từ bạn cần.</p>
<figure><img src="docs/help/read.png" alt="Trang Read: một hàng nút điều khiển, bên dưới là bài báo đã dịch ở bên trái và bản gốc tiếng Anh ở bên phải" loading="lazy"><figcaption>Trang Read. Lần đầu tiên, bài báo mẫu mở ra ở đây và đã được dịch sẵn.</figcaption></figure>
<ol>
<li><b>Read.</b> (Đọc.) TAPER mở ở trang <a href="#reader">Read</a> với một bài báo mẫu đã được dịch sẵn sang mọi ngôn ngữ. Bạn không cần cài đặt gì cả.</li>
<li><b>Chọn ngôn ngữ của bạn.</b> Chọn trong trình đơn <b>Language</b> (ngôn ngữ), rồi đặt ngôn ngữ đó làm ngôn ngữ của bạn trong <a href="#plan">My plan</a>.</li>
<li><b>Dùng bài báo của riêng bạn.</b> Nhấn <b>Upload a paper</b> (tải bài báo lên) và chọn tệp PDF của bài báo. TAPER sẽ đề nghị dịch bài đó. Bước này cần một khóa mô hình, chỉ phải nhập một lần trong <a href="#settings">Settings</a>.</li>
</ol>
<p>Mỗi bài báo chỉ được dịch <b>một lần</b> cho mỗi ngôn ngữ. Mở lại bài báo hay thay đổi lượng tiếng Anh bạn đọc không bao giờ tốn thêm tín dụng.</p>
` },
  read: { title: "Đọc một bài báo", html: `
<p>Bản dịch nằm bên trái, bản gốc tiếng Anh nằm bên phải. Mỗi bên cuộn độc lập.</p>
<ul>
<li><b>Paper</b> (bài báo) xuất hiện khi bạn có từ hai bài báo trở lên, dùng để chuyển giữa các bài.</li>
<li><b>Language</b> (ngôn ngữ) đổi ngôn ngữ của bản dịch. Nếu chọn một ngôn ngữ có ghi <em>not translated yet</em> (chưa dịch), TAPER sẽ đề nghị dịch bài báo sang ngôn ngữ đó.</li>
<li><b>Show only the translation / Show only the English original</b> (chỉ hiện bản dịch / chỉ hiện bản gốc tiếng Anh), ở phía trên mỗi bài, cho bài đó chiếm toàn bộ cửa sổ. Nhấn <b>Show both papers</b> (hiện cả hai bài) để quay lại.</li>
<li><b>− và +</b> thu nhỏ hoặc phóng to các trang. Ban đầu, trang rộng bằng khung chứa nó.</li>
<li><b>Download</b> (tải xuống) lưu bài báo ở mức đọc hiện tại của bạn dưới dạng PDF, hoặc dưới dạng mã nguồn LaTeX (.zip, kèm phông chữ) để bạn tự biên dịch hoặc biên dịch trong Overleaf bằng trình biên dịch XeLaTeX.</li>
</ul>
<figure><img src="docs/help/term.png" alt="Một thuật ngữ chuyên môn được nhấp vào trong bài báo đã dịch, kèm một ô nhỏ hiển thị thuật ngữ tiếng Anh, bản dịch và định nghĩa bằng ngôn ngữ của người đọc" loading="lazy"><figcaption>Nhấp vào một thuật ngữ có màu để xem nó ở cả hai ngôn ngữ, kèm định nghĩa bằng ngôn ngữ của bạn.</figcaption></figure>
<p><b>Thuật ngữ có màu</b> là thuật ngữ chuyên môn: màu xanh dương khi hiển thị bằng tiếng Anh, màu hổ phách khi đã được dịch. Nhấp vào một thuật ngữ để xem cả hai dạng, kèm định nghĩa ngắn bằng ngôn ngữ của bạn và bằng tiếng Anh.</p>
<p>Lượng tiếng Anh trong bài báo chính là <b>mức đọc</b> (Reading level) của bạn. Mức này hiển thị ở góc trên bên phải và được thay đổi trong <a href="#plan">My plan</a>.</p>
` },
  translate: { title: "Tải lên và dịch một bài báo", html: `
<p>Nhấn <b>Upload a paper</b> (tải bài báo lên) và chọn tệp <b>PDF</b> của bài báo, hoặc thả tệp vào bất kỳ chỗ nào trên trang Read. Bước tiếp theo tùy thuộc vào bài báo:</p>
<ul>
<li><b>PDF từ arXiv.</b> TAPER đọc mã số arXiv in trên trang đầu và tự tải mã nguồn LaTeX của bài báo. Cách này cho kết quả chính xác nhất và không tốn thêm chi phí.</li>
<li><b>Bất kỳ PDF nào khác.</b> Mô hình dịch đọc PDF từng trang một và chép lại văn bản, phương trình và bảng. Hình được cắt ra từ các trang. Việc này tốn một lần gọi mô hình cho mỗi trang và có thể có sai sót nhỏ, vì vậy bản gốc luôn nằm cạnh bản dịch để bạn đối chiếu.</li>
<li><b>Mã nguồn LaTeX.</b> Nếu bạn có mã nguồn, hãy tải lên nguyên trạng: .tar.gz (tệp mà nút <em>Download source</em> của arXiv cung cấp), .zip, .gz hoặc .tex. Không cần giải nén hay nén lại gì cả.</li>
</ul>
<figure><img src="docs/help/translate.png" alt="Sau khi tải lên một bài báo chưa được dịch: tiêu đề, kích thước, các mô hình sẽ được dùng, ước tính chi phí và một nút Translate" loading="lazy"><figcaption>Một bài báo chưa có bản dịch sang ngôn ngữ của bạn. Chỉ cần một nút để dịch.</figcaption></figure>
<p>Nếu bài báo đã được dịch sang ngôn ngữ đã chọn thì nó sẽ mở ra ngay. Nếu chưa, TAPER cho biết những gì nó tìm thấy cùng một nút duy nhất: <b>Translate into …</b> (dịch sang …). Trong lúc TAPER làm việc, bạn sẽ thấy:</p>
<ol>
<li><b>Reading the PDF</b> (đọc PDF; chỉ với PDF không có mã nguồn LaTeX): mô hình chép lại từng trang.</li>
<li><b>Glossary</b> (bảng thuật ngữ): mô hình dịch liệt kê các thuật ngữ chuyên môn của bài báo, kèm bản dịch chuẩn và định nghĩa bằng ngôn ngữ của bạn.</li>
<li><b>Glossary check</b> (kiểm tra bảng thuật ngữ): mô hình kiểm chứng sửa các thuật ngữ sai và loại bỏ những từ không phải thuật ngữ chuyên môn.</li>
<li><b>Translating</b> (đang dịch): các câu được dịch theo từng lô.</li>
<li><b>Checking</b> (đang kiểm tra): mỗi câu được kiểm tra tự động, sau đó được mô hình kiểm chứng xem lại. Câu không đạt sẽ được dịch lại, và nếu vẫn không đạt thì được giữ nguyên bằng tiếng Anh.</li>
</ol>
<p>Phương trình, trích dẫn, tài liệu tham khảo, bảng, mã lệnh và hình không bao giờ bị viết lại: chúng được tách riêng ra rồi đặt lại y nguyên. Bạn có thể nhấn <b>Stop translating</b> (dừng dịch) bất cứ lúc nào. Phần đã hoàn thành được giữ lại, và <b>Resume translating</b> (tiếp tục dịch) sẽ dịch tiếp từ chỗ đã dừng.</p>
<p>Nút này có màu xám cho đến khi bạn nhập khóa mô hình. Dòng thông báo bên dưới nút cho biết còn thiếu gì, kèm liên kết đến <a href="#settings">Settings</a>.</p>
` },
  plan: { title: "My plan và mức đọc", html: `
<figure><img src="docs/help/plan.png" alt="My plan: trình đơn Reading level, tiếp theo là phần About you gồm tên, tiếng mẹ đẻ, lĩnh vực, số tuần, một thanh trượt cho biết bài báo tiếng Anh khó đến mức nào, và một nút Save" loading="lazy"><figcaption>My plan. Mức đọc ở trên cùng có hiệu lực ngay khi bạn thay đổi.</figcaption></figure>
<p><b>Reading level</b> (mức đọc) là lượng tiếng Anh trong mỗi bài báo. Mức này gồm hai phần:</p>
<ul>
<li><b>Technical terms</b> (thuật ngữ chuyên môn): được dịch · được dịch kèm thuật ngữ tiếng Anh trong ngoặc · giữ bằng tiếng Anh.</li>
<li><b>Sentences in English</b> (câu bằng tiếng Anh): tỷ lệ câu được hiển thị bằng tiếng Anh gốc. Những câu ngắn nhất chuyển sang tiếng Anh trước, và một câu đã là tiếng Anh ở một mức thì vẫn là tiếng Anh ở mọi mức cao hơn.</li>
</ul>
<p>Để trình đơn ở <b>Follow my plan</b> (theo kế hoạch của tôi) thì mức đọc sẽ tự tăng mỗi tuần. Bạn cũng có thể chọn một mức để luôn dùng, hoặc chọn <b>Custom level…</b> (mức tùy chỉnh) để tự đặt cả hai phần. Thay đổi có hiệu lực ngay và không mất phí. Quay lại trang Read để xem kết quả.</p>
<p><b>About you</b> (về bạn) chỉ cần điền một lần: tên hoặc mã người tham gia, tiếng mẹ đẻ, lĩnh vực, số tuần bạn muốn dành để đạt đến mức đọc hoàn toàn bằng tiếng Anh, và hiện tại bài báo tiếng Anh khó với bạn đến mức nào. Trả lời <b>Yes</b> (có) cho câu hỏi <em>Is there anything else the plan should consider?</em> (kế hoạch có cần cân nhắc điều gì khác không?) để thêm một ghi chú bằng lời của chính bạn.</p>
<p>Nhấn <b>Save my plan</b> (lưu kế hoạch của tôi). Kế hoạch bắt đầu vào ngày bạn lưu lần đầu. Nếu đã thiết lập một mô hình trong Settings, TAPER sẽ nhờ mô hình điều chỉnh các tuần cho phù hợp với câu trả lời và ghi chú của bạn, rồi cho bạn biết nó đã quyết định thế nào. Nếu không có mô hình, bạn nhận kế hoạch chuẩn: thuật ngữ chuyên môn bằng tiếng Anh ở tuần 1, sau đó tăng đều cho đến khi hoàn toàn bằng tiếng Anh ở tuần cuối.</p>
<p><b>Week-by-week plan (optional)</b> (kế hoạch theo từng tuần, không bắt buộc) ở cuối trang hiển thị mọi tuần và cho phép bạn sửa tay một tuần, quay về kế hoạch chuẩn, hoặc bắt đầu lại từ tuần 1.</p>
<p>Nhiều người có thể dùng chung một máy tính: mỗi người đọc có kế hoạch riêng (trình đơn <b>Reading as</b>, tức "đang đọc với tư cách", ở phía trên). Các bài báo đã lưu được dùng chung, nên không ai phải trả tiền hai lần cho cùng một bài báo.</p>
` }
};
