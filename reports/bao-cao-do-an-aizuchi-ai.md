# TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG VIỆT - HÀN
# KHOA KHOA HỌC MÁY TÍNH

# BÁO CÁO ĐỒ ÁN
# XÂY DỰNG HỆ THỐNG LUYỆN PHỎNG VẤN XIN VIỆC BẰNG TIẾNG NHẬT ỨNG DỤNG TRÍ TUỆ NHÂN TẠO

Sinh viên thực hiện: [HỌ VÀ TÊN]
Mã sinh viên: [MÃ SINH VIÊN]
Lớp: [LỚP]
Giảng viên hướng dẫn: [HỌ VÀ TÊN GIẢNG VIÊN]
Đà Nẵng, tháng [THÁNG] năm [NĂM]

[[PAGE_BREAK]]
# TRƯỜNG ĐẠI HỌC CÔNG NGHỆ THÔNG TIN VÀ TRUYỀN THÔNG VIỆT - HÀN
# KHOA KHOA HỌC MÁY TÍNH
# BÁO CÁO ĐỒ ÁN
# XÂY DỰNG HỆ THỐNG LUYỆN PHỎNG VẤN XIN VIỆC BẰNG TIẾNG NHẬT ỨNG DỤNG TRÍ TUỆ NHÂN TẠO

Sinh viên thực hiện: [HỌ VÀ TÊN]
Mã sinh viên: [MÃ SINH VIÊN]
Lớp: [LỚP]
Giảng viên hướng dẫn: [HỌ VÀ TÊN GIẢNG VIÊN]
Đà Nẵng, tháng [THÁNG] năm [NĂM]

[[PAGE_BREAK]]
# NHẬN XÉT CỦA GIẢNG VIÊN HƯỚNG DẪN

[Để trống cho giảng viên hướng dẫn nhận xét.]

[[PAGE_BREAK]]
# LỜI CẢM ƠN

Em xin chân thành cảm ơn giảng viên hướng dẫn, quý thầy cô Khoa Khoa học Máy tính và những người đã hỗ trợ em trong quá trình thực hiện đồ án. Những góp ý về nghiệp vụ, kỹ thuật và cách trình bày đã giúp em hoàn thiện hệ thống cũng như báo cáo này.

Do thời gian và điều kiện thực nghiệm còn giới hạn, báo cáo khó tránh khỏi thiếu sót. Em mong nhận được góp ý để tiếp tục cải thiện sản phẩm.

Sinh viên thực hiện
[HỌ VÀ TÊN]

[[PAGE_BREAK]]
# MỤC LỤC

[Trong Microsoft Word, chọn toàn bộ tài liệu rồi nhấn F9 để cập nhật mục lục tự động.]
[[TOC]]

[[PAGE_BREAK]]
# DANH MỤC CÁC TỪ VIẾT TẮT

AI: Artificial Intelligence — trí tuệ nhân tạo.
API: Application Programming Interface — giao diện lập trình ứng dụng.
CV: Curriculum Vitae — hồ sơ ứng tuyển.
JD: Job Description — mô tả công việc.
JLPT: Japanese Language Proficiency Test — kỳ thi năng lực tiếng Nhật.
OCR: Optical Character Recognition — nhận dạng ký tự quang học.
RLS: Row Level Security — bảo mật theo từng dòng dữ liệu.
VRM: Định dạng mô hình nhân vật 3D dùng cho avatar.
PREP: Point, Reason, Example, Point — cách tổ chức câu trả lời theo quan điểm, lý do, ví dụ và kết luận.
STAR: Situation, Task, Action, Result — cách kể kinh nghiệm theo bối cảnh, nhiệm vụ, hành động và kết quả.

[[PAGE_BREAK]]
# DANH MỤC HÌNH VẼ

[Chèn ảnh chụp giao diện và sơ đồ do sinh viên tạo; cập nhật danh mục hình sau khi chèn hình. Các vị trí đề xuất được ghi trong nội dung.]

[[PAGE_BREAK]]
# MỞ ĐẦU

## 1. Giới thiệu

Phỏng vấn xin việc bằng tiếng Nhật đòi hỏi ứng viên đồng thời trình bày kinh nghiệm, giải thích sự phù hợp với vị trí và sử dụng ngôn ngữ phù hợp. Người tự luyện tập thường thiếu người đối thoại, khó nhận phản hồi ngay sau từng câu trả lời và dễ chuẩn bị những câu trả lời chung chung không gắn với hồ sơ của mình. Những hạn chế này tạo nhu cầu về một công cụ luyện tập có thể cá nhân hóa câu hỏi và cho phép luyện lại nhiều lần.

Đồ án xây dựng Aizuchi.AI, một ứng dụng web hỗ trợ luyện phỏng vấn bằng tiếng Nhật với AI interviewer. Hệ thống cho phép xử lý CV, thiết lập buổi phỏng vấn, sinh câu hỏi dựa trên thông tin ứng viên đã xác nhận, trả lời bằng văn bản hoặc tương tác giọng nói, nhận đánh giá theo năm tiêu chí và luyện tập lại các điểm còn yếu. Đề tài tập trung vào quy trình luyện tập có thể kiểm tra được: dữ kiện về kinh nghiệm phải có căn cứ từ CV, còn nhận xét chấm điểm phải dựa trên nội dung câu trả lời thực tế.

## 2. Mục tiêu của đề tài

Mục tiêu tổng quát là xây dựng một hệ thống luyện phỏng vấn cá nhân hóa, giúp ứng viên thực hành theo vị trí ứng tuyển và nhận phản hồi có cấu trúc. Các mục tiêu cụ thể gồm: quản lý tài khoản và hồ sơ; trích xuất, kiểm tra và xác nhận CV; tạo câu hỏi phù hợp với vị trí, mô tả công việc và trình độ tiếng Nhật; tổ chức phiên phỏng vấn có thể tiếp tục sau khi tải lại trang; đánh giá câu trả lời theo rubric C01–C05; hiển thị tổng kết, lịch sử và gợi ý luyện tập điểm yếu.

## 3. Nội dung và phương pháp thực hiện

Đề tài khảo sát quy trình luyện phỏng vấn, phân tích yêu cầu chức năng, thiết kế dữ liệu và xây dựng ứng dụng web. Phương pháp triển khai gồm phân tách giao diện và xử lý phía máy chủ, sử dụng cơ sở dữ liệu có kiểm soát truy cập theo người dùng, giới hạn đầu vào và xác thực dữ liệu do mô hình AI trả về. Các kịch bản kiểm thử tự động trong thư mục tests/ được dùng để kiểm tra những quy tắc quan trọng của hệ thống. Việc đánh giá chất lượng hội thoại trên người dùng thật cần được bổ sung bằng một nghiên cứu thực nghiệm riêng.

## 4. Đối tượng, phạm vi và bố cục

Đối tượng hướng tới là người cần luyện phỏng vấn việc làm bằng tiếng Nhật. Phạm vi đồ án là ứng dụng web phục vụ một người dùng trong mỗi phiên; hệ thống không thay thế nhà tuyển dụng hoặc đưa ra quyết định tuyển dụng. Báo cáo gồm ba chương: tổng quan cơ sở và công nghệ; phân tích yêu cầu, thiết kế hệ thống; xây dựng và kiểm thử các chức năng. Phần kết luận tổng hợp kết quả, giới hạn và hướng phát triển.

[[PAGE_BREAK]]
# Chương 1. TỔNG QUAN VỀ HỆ THỐNG LUYỆN PHỎNG VẤN BẰNG AI

## 1.1. Bài toán luyện phỏng vấn tiếng Nhật

Một buổi phỏng vấn luyện tập có giá trị khi câu hỏi phù hợp với công việc và phản hồi chỉ rõ điều ứng viên đã thể hiện. Các câu hỏi chung có thể giúp làm quen với tiếng Nhật, nhưng không đủ để kiểm tra cách ứng viên kể về dự án, kinh nghiệm hoặc động lực ứng tuyển của chính mình. Khi người học dùng AI tạo câu hỏi từ CV, một rủi ro khác xuất hiện: mô hình có thể suy đoán thành tích, công ty, số liệu hoặc kỹ năng chưa được khai trong hồ sơ. Vì vậy, cá nhân hóa cần đi kèm kiểm tra nguồn dữ liệu.

Aizuchi.AI giải quyết bài toán bằng cách dùng dữ liệu CV đã được người dùng xem lại làm ngữ cảnh sinh câu hỏi. Câu hỏi đề cập đến kinh nghiệm quá khứ cụ thể phải đi kèm đoạn dẫn chứng xuất hiện trong CV; nếu không có dữ kiện, hệ thống cần hỏi theo cách giả định hoặc khái quát. Mô tả công việc được dùng để xác định yêu cầu của vị trí, không được coi là kinh nghiệm của ứng viên.

## 1.2. Phương pháp tổ chức và đánh giá câu trả lời

PREP giúp trình bày ý kiến hoặc kiến thức theo trình tự kết luận, lý do, ví dụ và nhắc lại kết luận. STAR phù hợp với câu hỏi về tình huống đã trải qua, lần lượt nêu bối cảnh, nhiệm vụ, hành động và kết quả. Trong hệ thống, phương pháp đánh giá được chọn theo nội dung câu hỏi và câu trả lời, không ép mọi câu hỏi vào cùng một khuôn. Ví dụ, một câu hỏi về kinh nghiệm xử lý sự cố nên xem xét vai trò và hành động cụ thể theo STAR; câu hỏi về quan điểm có thể áp dụng PREP.

Rubric của đồ án gồm năm tiêu chí: C01 đúng trọng tâm (30%), C02 cụ thể và có căn cứ (25%), C03 cấu trúc PREP hoặc STAR (20%), C04 phù hợp công việc (15%), C05 tiếng Nhật truyền đạt được ý (10%). Mỗi tiêu chí được đánh giá theo mức 0–4 khi có đủ căn cứ. Trạng thái thiếu dữ liệu hoặc không áp dụng được ghi riêng và có mức điểm null; hệ thống không tự quy đổi thành 0. Điểm tổng hợp chỉ tính trên các tiêu chí được đánh giá, đồng thời gắn cờ tạm thời khi chưa đủ cả năm tiêu chí [1].

## 1.3. Công nghệ được sử dụng

Ứng dụng dùng Next.js với App Router, React và TypeScript để tổ chức trang, thành phần giao diện và API Route Handler. Supabase cung cấp xác thực, PostgreSQL và chính sách Row Level Security để giới hạn dữ liệu theo tài khoản. Các chức năng AI phía máy chủ hiện chọn Gemini qua cấu hình trong src/lib/ai-config.ts; mã nguồn còn chứa các nhánh hỗ trợ nhà cung cấp khác, nhưng không phải cấu hình đang hoạt động. Tương tác giọng nói sử dụng Gemini Live cùng các khả năng âm thanh của trình duyệt. Three.js và three-vrm hiển thị mô hình avatar VRM trên giao diện người dùng.

Với CV, hệ thống tiếp nhận PDF hoặc DOCX. PDF có lớp văn bản được trích xuất trực tiếp; tệp scan có thể dùng OCR khi đã cấu hình dịch vụ tương ứng. DOCX được trích xuất văn bản trước khi đưa sang bước phân tích. Mã nguồn giới hạn kích thước tệp ở 15 MB và kiểm tra phần mở rộng, MIME cũng như dấu hiệu định dạng tệp [2].

## 1.4. Kết chương 1

Chương này đã xác định yêu cầu cốt lõi của bài toán: luyện phỏng vấn có ngữ cảnh từ CV, có phản hồi theo tiêu chí rõ ràng và tránh biến suy đoán của mô hình thành sự thật. Đây là cơ sở để thiết kế luồng chức năng, dữ liệu và cơ chế kiểm tra trong chương tiếp theo.

[[PAGE_BREAK]]
# Chương 2. PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG

## 2.1. Khảo sát yêu cầu

Người dùng chính là ứng viên. Sau khi đăng nhập, ứng viên có thể cập nhật hồ sơ, tải CV, xem kết quả trích xuất và xác nhận thông tin. Trước buổi phỏng vấn, ứng viên chọn vị trí, công ty hoặc JD nếu có, mức JLPT, ngôn ngữ, loại phỏng vấn và số câu hỏi. Hệ thống tạo phiên, dẫn người dùng vào phòng phỏng vấn, lưu câu trả lời và hiển thị báo cáo tổng kết. Các trang dashboard, lịch sử, cài đặt và luyện tập điểm yếu hỗ trợ theo dõi quá trình sử dụng.

Yêu cầu chức năng được nhóm thành: F1 xác thực và quản lý tài khoản; F2 xử lý, xác nhận và kiểm tra CV; F3 tạo phiên và câu hỏi; F4 hội thoại bằng văn bản hoặc giọng nói; F5 chấm điểm và tổng kết; F6 xem lịch sử và luyện tập theo tiêu chí yếu. Các yêu cầu phi chức năng gồm bảo vệ khóa API ở phía máy chủ, phân quyền dữ liệu theo người dùng, kiểm tra đầu vào, khôi phục phiên sau khi tải lại trang và thông báo lỗi dễ hiểu khi AI hoặc dịch vụ bên ngoài không phản hồi.

## 2.2. Luồng nghiệp vụ chính

Luồng chuẩn bắt đầu bằng xác thực. Người dùng tải CV và rà soát dữ liệu trích xuất, sau đó xác nhận trước khi dùng làm nguồn cho câu hỏi. Tại màn hình thiết lập, người dùng nhập vị trí ứng tuyển và các tùy chọn. Route tạo phiên kiểm tra cấu hình, lấy CV phù hợp, tạo danh sách câu hỏi rồi lưu phiên cùng bản chụp CV và câu hỏi. Phòng phỏng vấn chỉ đưa ra câu hỏi hiện tại; sau khi câu trả lời được lưu mới chuyển sang câu tiếp theo. Cuối phiên, hệ thống tính phản hồi, lưu kết quả và hiển thị summary [3].

Một đường đi bổ sung cho phép người dùng chuyển dữ liệu từ chức năng kiểm tra CV sang phỏng vấn hoặc tạo phiên thủ công khi chưa có CV, theo các điều kiện API hiện tại. Vì vậy, thiết kế cần phân biệt “câu hỏi cá nhân hóa theo CV” với “câu hỏi không dựa trên kinh nghiệm đã xác nhận”. Trường hợp không có căn cứ CV không được diễn đạt câu hỏi như thể người dùng đã thực hiện một dự án cụ thể.

[Hình 2.1: Sơ đồ use case gồm ứng viên, xác thực, xử lý CV, thiết lập phiên, trả lời, xem tổng kết và luyện tập điểm yếu.]

## 2.3. Kiến trúc hệ thống

Tầng giao diện là các trang App Router và React component. Thành phần cần microphone, Web Audio hoặc Three.js chạy ở trình duyệt; các trang và API cần dữ liệu bảo mật xử lý ở máy chủ. API Route Handler thực hiện kiểm tra yêu cầu, xác thực người dùng, gọi module nghiệp vụ và truy vấn Supabase. Các module src/lib/ chứa xử lý CV, sinh câu hỏi, chấm rubric, tổng hợp kết quả và tính tiến bộ. Tầng lưu trữ gồm các bảng tài khoản liên quan đến Supabase Auth, CV, phiên phỏng vấn, câu trả lời và cài đặt người dùng.

Các dịch vụ AI được gọi từ phía máy chủ hoặc qua luồng cấp quyền phù hợp; khóa bí mật không đưa vào biến NEXT_PUBLIC. Dữ liệu bên ngoài như CV, JD và câu trả lời được coi là dữ liệu không đáng tin, không phải chỉ dẫn hệ thống. Kết quả AI phải được phân tích, đối chiếu với schema và kiểm tra nghiệp vụ trước khi ghi vào cơ sở dữ liệu.

[Hình 2.2: Sơ đồ kiến trúc: trình duyệt → Next.js/API → Supabase; Next.js/API → Gemini; trình duyệt → giao diện avatar và âm thanh.]

## 2.4. Thiết kế dữ liệu

candidate_cvs lưu tệp hoặc thông tin CV, trạng thái xử lý và confirmed_data đã được ứng viên rà soát. interview_sessions lưu người sở hữu, vị trí, cấu hình, bản chụp CV, danh sách câu hỏi, trạng thái và điểm tổng hợp. interview_answers lưu từng câu trả lời và dữ liệu chấm điểm rubric_json. Các migration trong supabase/migrations/ thể hiện quá trình bổ sung bảng và cột. RLS được dùng để ngăn tài khoản này đọc hoặc sửa dữ liệu của tài khoản khác [4].

Việc lưu cv_snapshot cùng phiên có ý nghĩa quan trọng: nếu ứng viên chỉnh CV về sau, câu hỏi cũ vẫn được giải thích theo dữ liệu tại thời điểm tạo phiên. Danh sách câu hỏi được cố định cho phiên; việc phục hồi sau tải lại trang dựa trên số câu đã trả lời. Từ rubric_json, hệ thống có thể tính các tiêu chí yếu và so sánh mức điểm giữa phiên gốc với phiên luyện tập tiếp theo.

[Hình 2.3: Sơ đồ thực thể và quan hệ giữa người dùng, candidate_cvs, interview_sessions, interview_answers và user_settings.]

## 2.5. Thiết kế sinh câu hỏi có căn cứ

Đầu vào gồm CV, vị trí, công ty, JD, mức JLPT, số lượng, loại và ngôn ngữ phỏng vấn. Bộ sinh câu hỏi yêu cầu mỗi phần tử có nội dung, bản dịch, trọng tâm kỹ thuật hoặc hành vi, và cvEvidence có thể null. Bộ kiểm tra xác nhận đúng số lượng, trường bắt buộc, loại câu hỏi hợp lệ, không trùng lặp và nội dung thật sự là câu hỏi. Khi cvEvidence khác null, đoạn dẫn chứng phải xuất hiện trong CV sau chuẩn hóa văn bản. Một số mẫu câu có tiền đề về kinh nghiệm nhưng thiếu dẫn chứng sẽ bị từ chối [5].

Biện pháp này tạo rào chắn kỹ thuật cho các lỗi thường gặp của mô hình, song không chứng minh mọi câu hỏi được tạo ra đều đúng hoàn toàn về mặt ngữ nghĩa. Đánh giá thủ công trên bộ CV và JD đa dạng vẫn cần thiết trước khi kết luận về chất lượng cá nhân hóa.

## 2.6. Thiết kế đánh giá và phản hồi

Dữ liệu chấm gồm câu hỏi, câu trả lời, ngữ cảnh vị trí và ngôn ngữ. Kết quả mỗi tiêu chí chứa mã, trạng thái, mức điểm, đoạn trích từ câu trả lời và lý do. Bộ xử lý yêu cầu đúng năm mã C01–C05, kiểm tra mức điểm hợp lệ và các trường dẫn chứng; với tiêu chí không đủ dữ liệu, mức điểm là null. C03 được liên kết với bốn bước PREP hoặc STAR; C04 cần có vị trí ứng tuyển; C05 không áp dụng cho phiên tiếng Việt và không đánh giá phát âm chỉ từ bản chép lời [1].

Điểm phần trăm được tính từ tổng điểm quy đổi theo trọng số của các tiêu chí đã chấm, chia cho tổng trọng số tương ứng. Nếu chưa đủ năm tiêu chí, báo cáo đánh dấu kết quả là tạm thời. Cách tính này tránh tạo ấn tượng sai rằng dữ liệu thiếu đồng nghĩa với năng lực thấp.

## 2.7. Kết chương 2

Chương 2 đã xác định yêu cầu, luồng dữ liệu, kiến trúc và các kiểm tra nghiệp vụ cốt lõi. Thiết kế ưu tiên khả năng truy vết từ CV đến câu hỏi và từ câu trả lời đến nhận xét. Chương tiếp theo trình bày phần triển khai và cách kiểm thử các quy tắc này.

[[PAGE_BREAK]]
# Chương 3. XÂY DỰNG VÀ KIỂM THỬ HỆ THỐNG

## 3.1. Môi trường và tổ chức mã nguồn

Dự án dùng Next.js 16, React 19, TypeScript, Tailwind CSS 4, Supabase SSR, Three.js và three-vrm theo khai báo trong package.json [6]. src/app/ chứa trang và API; src/components/ chứa các khối giao diện; src/hooks/ chứa hook âm thanh; src/lib/ chứa nghiệp vụ; supabase/migrations/ quản lý thay đổi dữ liệu; tests/ lưu các kịch bản kiểm thử. Cấu trúc này hỗ trợ tách xử lý có khóa bí mật khỏi giao diện trình duyệt.

Để chạy tại môi trường phát triển, cần cài dependencies, cấu hình Supabase và dịch vụ AI, áp dụng migration rồi chạy npm run dev. Các biến chứa khóa bí mật chỉ thiết lập ở môi trường máy chủ. Những phần như avatar và microphone cần trình duyệt có khả năng tương ứng; tác vụ sinh câu hỏi, xử lý CV và chấm điểm phụ thuộc vào dịch vụ AI được cấu hình.

## 3.2. Xây dựng chức năng CV

API xử lý CV nhận PDF hoặc DOCX, giới hạn dung lượng 15 MB, kiểm tra định dạng và trích xuất nội dung. Với PDF scan, hệ thống chỉ dùng OCR khi khóa dịch vụ đã được cấu hình; nếu không, người dùng được hướng dẫn nhập thông tin thủ công hoặc cung cấp tệp có lớp văn bản. Văn bản trích xuất được gửi đến AI với yêu cầu chỉ lấy dữ kiện có trong CV và trả về schema có trường null hoặc danh sách rỗng cho thông tin thiếu. Người dùng xem, sửa và xác nhận dữ liệu trước khi nó trở thành nguồn dùng cho phỏng vấn [2].

Chức năng kiểm tra CV riêng kết hợp bộ quy tắc xác định và phân tích nội dung bằng AI. Nó tách các phần trong CV, phát hiện vấn đề về hình thức và nội dung, rồi tạo báo cáo. Dữ liệu đã chỉnh sửa có thể được chuyển sang bước thiết lập phỏng vấn. Phần này hỗ trợ người dùng cải thiện hồ sơ trước khi luyện nói, nhưng không phải một hệ thống thẩm định tính xác thực ngoài đời của mọi thông tin trên CV [7].

[Hình 3.1: Ảnh màn hình tải CV và xác nhận dữ liệu.]

## 3.3. Xây dựng phiên và phòng phỏng vấn

Route POST /api/interviews xác thực người dùng, kiểm tra vị trí, JD, JLPT, loại phỏng vấn, ngôn ngữ và số câu hỏi. Các mức câu hỏi được chấp nhận hiện gồm 4, 5, 6, 8, 10 hoặc 15. Route chọn CV đã xác nhận, dữ liệu chuyển từ CV Checker hoặc dữ liệu thủ công hợp lệ theo từng nhánh xử lý. Sau khi sinh câu hỏi, hệ thống lưu cấu hình, cv_snapshot và questions vào interview_sessions. Phản hồi tạo phiên chỉ trả metadata của phiên, không gửi trước toàn bộ danh sách câu hỏi [8].

Phòng phỏng vấn tải phiên theo ID và quyền sở hữu, hiển thị câu hỏi hiện tại cùng tiến độ. Câu trả lời được lưu vào interview_answers; khi tải lại trang, phiên được khôi phục từ dữ liệu đã lưu. Giao diện hỗ trợ trả lời văn bản, âm thanh và avatar VRM. Các trạng thái nghe, nói và xử lý của avatar gắn với tương tác thực tế trong phòng phỏng vấn. Tùy thiết bị, quyền microphone và trạng thái dịch vụ Live, người dùng có thể gặp giới hạn về âm thanh; văn bản vẫn là đường đi cần kiểm tra trong quá trình sử dụng.

[Hình 3.2: Ảnh màn hình thiết lập phỏng vấn.]
[Hình 3.3: Ảnh màn hình phòng phỏng vấn với avatar.]

## 3.4. Chấm điểm, tổng kết và luyện tập điểm yếu

Sau từng câu trả lời, hệ thống tạo đánh giá có cấu trúc theo rubric. Kết quả gồm dẫn chứng ngắn trích từ lời đáp, mức điểm từng tiêu chí, điểm tổng hợp khi có đủ căn cứ, điểm mạnh, điểm cần cải thiện và gợi ý luyện tập. Màn hình summary trình bày kết quả phiên; dashboard và lịch sử giúp xem lại các phiên đã thực hiện. Khi tìm tiêu chí yếu, module luyện tập chọn các mức 0–2/4 có dẫn chứng từ phiên hoàn thành gần nhất, cho phép chọn mục tiêu rồi sinh một phiên luyện bốn câu hỏi. Sau phiên này, hệ thống đối chiếu điểm trước và sau trên những tiêu chí mục tiêu [1], [9].

Điểm rubric là phản hồi phục vụ luyện tập, không phải chứng chỉ năng lực tiếng Nhật hay kết quả tuyển dụng. Do hệ thống chấm dựa trên bản chép lời, tiêu chí C05 chỉ nhận xét khả năng truyền đạt ý bằng văn bản tiếng Nhật, không suy ra phát âm hoặc ngữ điệu.

[Hình 3.4: Ảnh màn hình báo cáo tổng kết và tiêu chí chấm điểm.]
[Hình 3.5: Ảnh màn hình luyện tập điểm yếu.]

## 3.5. Kiểm thử chức năng

Mã nguồn có các tệp kiểm thử tự động cho rubric, bảo mật xử lý CV, lịch sử, dashboard, cài đặt, khôi phục phiên, phòng phỏng vấn và luyện tập điểm yếu. Báo cáo này không ghi tỷ lệ vượt qua kiểm thử hoặc thời gian đáp ứng vì chưa thực hiện một đợt đo có lưu kết quả trong phiên biên soạn. Trước khi nộp, cần chạy bộ test hiện tại, npm run typecheck và npm run lint trong môi trường đã cài dependencies; lưu ngày chạy, cấu hình và đầu ra để đưa vào bảng kết quả chính thức.

Các kịch bản kiểm thử cần được chú trọng gồm: từ chối tệp CV sai định dạng hoặc quá dung lượng; không dùng dữ liệu CV chưa xác nhận như kinh nghiệm chắc chắn; từ chối câu hỏi có dẫn chứng không trùng CV; không lộ khóa API ở trình duyệt; tài khoản khác không xem được phiên; khôi phục đúng câu hỏi sau tải lại; không biến tiêu chí thiếu dữ liệu thành điểm 0; phiên tiếng Việt không bị chấm năng lực tiếng Nhật. Cần kiểm thử thủ công microphone, Gemini Live và avatar trên các trình duyệt mục tiêu vì các phần này phụ thuộc thiết bị và quyền truy cập.

## 3.6. Đánh giá và giới hạn

Về mặt chức năng, mã nguồn thể hiện một quy trình xuyên suốt từ CV đến câu hỏi, phỏng vấn, chấm điểm và luyện tập tiếp. Hai điểm đáng chú ý là kiểm tra dẫn chứng CV trước khi lưu câu hỏi và biểu diễn minh bạch trạng thái chưa đủ dữ liệu trong rubric. Hệ thống vẫn phụ thuộc chất lượng phản hồi AI, tốc độ mạng, quyền microphone và cấu hình dịch vụ ngoài. Chưa có bộ dữ liệu đánh giá chất lượng câu hỏi và điểm số do chuyên gia chấm độc lập; vì vậy báo cáo không đưa ra kết luận định lượng về độ chính xác của mô hình hay hiệu quả cải thiện kỹ năng ở người học.

Để có đánh giá thực nghiệm, có thể chuẩn bị tập CV và JD đã ẩn danh, gắn nhãn câu hỏi phù hợp hoặc không phù hợp, nhờ người đánh giá độc lập chấm mẫu câu trả lời rồi so sánh với hệ thống. Với trải nghiệm người dùng, cần đo tỷ lệ hoàn thành buổi luyện, thời gian tạo phiên và phản hồi của ứng viên. Các phép đo này là hướng bổ sung, không phải kết quả đã đạt trong phạm vi báo cáo hiện tại.

## 3.7. Kết chương 3

Chương 3 đã trình bày tổ chức mã nguồn và các chức năng chính của Aizuchi.AI. Phần kiểm thử nêu rõ những quy tắc đã có kịch bản trong dự án cùng các trường hợp cần ghi nhận kết quả chạy thực tế trước khi nộp. Các giới hạn của AI và âm thanh là cơ sở cho hướng phát triển tiếp theo.

[[PAGE_BREAK]]
# KẾT LUẬN

## 1. Kết quả đạt được

Đồ án đã xây dựng ứng dụng web luyện phỏng vấn tiếng Nhật có quy trình từ xử lý CV, thiết lập phiên, tạo câu hỏi, trả lời, chấm điểm đến xem tổng kết và luyện tập điểm yếu. Hệ thống sử dụng CV đã được xác nhận làm nguồn cá nhân hóa; yêu cầu dẫn chứng khi câu hỏi giả định kinh nghiệm cụ thể; áp dụng rubric năm tiêu chí có trọng số và xử lý riêng trường hợp thiếu dữ liệu. Bên cạnh phần nghiệp vụ, đồ án kết hợp xác thực, kiểm soát truy cập dữ liệu, giao diện âm thanh và avatar 3D.

Qua quá trình thực hiện, người làm đồ án có cơ hội vận dụng kiến thức về phát triển web, thiết kế cơ sở dữ liệu, tích hợp dịch vụ AI, xử lý dữ liệu không đáng tin và kiểm thử quy tắc nghiệp vụ. Các kết quả định lượng về chất lượng phỏng vấn chỉ nên bổ sung sau khi có thí nghiệm và dữ liệu kiểm chứng.

## 2. Hạn chế và hướng phát triển

Chất lượng câu hỏi và phản hồi còn chịu ảnh hưởng bởi mô hình AI và chất lượng CV đầu vào. Hệ thống chưa có đánh giá độc lập quy mô đủ lớn để xác định độ ổn định của điểm số theo từng nhóm ứng viên. Tương tác giọng nói còn phụ thuộc trình duyệt, microphone, mạng và dịch vụ Live. Hướng phát triển gồm xây dựng bộ dữ liệu đánh giá có nhãn, so sánh điểm AI với người đánh giá, đo độ trễ từng bước, cải thiện nhận dạng tiếng Nhật trong môi trường ồn và khảo sát hiệu quả luyện tập qua nhiều phiên. Các tính năng này cần được thiết kế cùng nguyên tắc bảo vệ dữ liệu cá nhân của ứng viên.

[[PAGE_BREAK]]
# TÀI LIỆU THAM KHẢO

[1] Mã nguồn dự án Aizuchi.AI, src/lib/interview-rubric.ts và tests/interview-rubric.test.mjs, truy cập trong kho mã nguồn ngày 15/12/2026.
[2] Mã nguồn dự án Aizuchi.AI, src/lib/cv-processing.ts, truy cập trong kho mã nguồn ngày 15/12/2026.
[3] Tài liệu dự án Aizuchi.AI, docs/interview-flow-plan.md, truy cập ngày 15/12/2026.
[4] Mã nguồn dự án Aizuchi.AI, supabase/migrations/, truy cập ngày 15/12/2026.
[5] Mã nguồn dự án Aizuchi.AI, src/lib/interview-generation.ts, truy cập ngày 15/12/2026.
[6] Mã nguồn dự án Aizuchi.AI, package.json và src/lib/ai-config.ts, truy cập ngày 15/12/2026.
[7] Mã nguồn dự án Aizuchi.AI, src/lib/cv-checker/, truy cập ngày 15/12/2026.
[8] Mã nguồn dự án Aizuchi.AI, src/app/api/interviews/route.ts, truy cập ngày 15/12/2026.
[9] Tài liệu dự án Aizuchi.AI, docs/weakness-practice.md, truy cập ngày 15/12/2026.

[[PAGE_BREAK]]
# PHỤ LỤC

## Phụ lục A. Danh sách màn hình đề xuất chụp ảnh

1. Trang đăng nhập và dashboard.
2. Trang tải CV, kiểm tra CV và xác nhận thông tin.
3. Màn hình thiết lập vị trí, JD, JLPT và số câu hỏi.
4. Phòng phỏng vấn với avatar, transcript và tiến độ.
5. Báo cáo tổng kết và biểu diễn năm tiêu chí.
6. Trang lịch sử và luyện tập điểm yếu.

## Phụ lục B. Mẫu bảng ghi kết quả kiểm thử trước khi nộp

Mỗi dòng của bảng cần có: mã ca kiểm thử, mục tiêu, dữ liệu đầu vào, kết quả mong đợi, kết quả thực tế, trạng thái đạt/không đạt, ngày chạy và môi trường. Chỉ điền sau khi chạy kiểm thử. Lưu ảnh hoặc nhật ký đầu ra cho các ca liên quan tới Gemini Live và microphone.
