const KnowledgeNotes = {
  'socket-topic-4': {
    summary: 'Unix domain socket (UDS) cho phép các tiến trình trên cùng máy liên lạc. Trên Linux, hãy phân biệt tên đường dẫn với abstract namespace.',
    points: [
      'Pathname socket có mục trong hệ thống tệp. Đặt nó trong thư mục giới hạn quyền truy cập và kiểm soát cả quyền trên socket.',
      'Abstract socket không có tệp để chmod. Với kết nối UDS dạng stream, SO_PEERCRED cho biết PID, UID và GID của phía kết nối để đối chiếu quyền.',
      'Đường dẫn còn sót sau sự cố có thể làm bind thất bại. ECONNREFUSED là một dấu hiệu. Kiểm tra chủ sở hữu, loại tệp và loại trừ khởi động đồng thời trước khi dọn socket cũ.',
    ],
    exam: 'Nếu đề yêu cầu phân quyền theo thư mục, chọn pathname. Nếu hỏi ai thực sự kết nối, xét thông tin peer do kernel cung cấp.',
    refs: ['uds'],
  },
  'concurrency-topic-4': {
    summary: 'Tách hai bài toán của server nhiều luồng. Pool quyết định số request có thể phục vụ đồng thời. Cấu trúc dữ liệu quyết định cách duyệt an toàn khi có cập nhật.',
    points: [
      'Little’s Law ở trạng thái ổn định là L = λ × W. Với pool luôn bận, lấy số worker chia thời gian giữ mỗi worker tính bằng giây, kể cả lúc chờ DB. Dùng cùng phạm vi khi tính L và W.',
      'CopyOnWriteArrayList cho iterator ảnh chụp lúc bắt đầu duyệt. Mỗi lần sửa phải sao chép mảng, thích hợp khi đọc nhiều và sửa ít.',
      'Với Collections.synchronizedList, khóa trên chính list khi duyệt. Nên sao chép danh sách trong khóa rồi gửi ra mạng ngoài khóa để tránh chặn join/leave.',
      'ConcurrentHashMap.newKeySet() cho iterator weakly consistent. Nó có thể thấy một số cập nhật trong lúc duyệt mà không ném ConcurrentModificationException.',
    ],
    exam: '50 worker × 5 lượt/giây = 250 req/s. Nếu thời gian giữ tăng từ 200 lên 400 ms, trần còn 125 req/s. Với chat server, phân biệt an toàn khi duyệt và chi phí cập nhật.',
    slides: ['4. Thread · tr. 10–12, 16–17 (đồng bộ)'], refs: ['collections'],
  },
  'socket-topic-1': {
    summary: 'Nhìn tầng giao thức và ranh giới dữ liệu để xác định chính xác TCP, UDP, địa chỉ IP và cổng chịu trách nhiệm gì.',
    points: [
      'Nếu DATA đã tới nhưng mất ACK hoặc RTO ngắn hơn RTT, sender có thể gửi lại. Receiver dùng số thứ tự để bỏ bản trùng và vẫn xác nhận lại. UDP checksum không tự truyền lại.',
      'IP chỉ đích đến ở tầng mạng. Cổng TCP/UDP giúp hệ điều hành chuyển dữ liệu tới đúng ứng dụng. DNS phân giải tên và một tên có thể có nhiều địa chỉ IP.',
      'TCP là luồng byte có thứ tự. UDP gửi từng datagram, giữ ranh giới datagram nhưng có thể mất, trùng hoặc đến sai thứ tự.',
      'ServerSocket lắng nghe. accept() trả Socket riêng cho phiên TCP. Khi ứng dụng dùng UDP để gửi lệnh có tác dụng phụ, ACK, timeout và mã chống trùng phải do ứng dụng thiết kế.',
    ],
    exam: 'Đề có thể cho một datagram lớn hơn buffer nhận. Java có thể cắt datagram ở lần nhận đó. Phần vượt không được trả ở lần receive() tiếp theo.',
    slides: ['1.1 Basic network concept · tr. 3–5', '5. TCP Socket · tr. 3, 6–9', '6. UDP Socket · tr. 2–5'],
  },
  'socket-topic-2': {
    summary: 'Với TCP, ứng dụng phải quy định dấu kết thúc hoặc tiền tố độ dài để ghép dữ liệu thành thông điệp.',
    points: [
      'Hai lần write() có thể được gộp hoặc chia thành số lần read() khác. Với length prefix, đọc đủ số byte khai báo trước khi giải mã payload.',
      'UTF-8 có ký tự nhiều byte. Nếu độ dài tính bằng byte thì lấy từ dữ liệu đã mã hóa. readLine() cần dấu xuống dòng theo quy ước và dữ liệu phải được flush nếu đang đệm.',
      'InputStream.read() trả -1 khi EOF. SO_TIMEOUT giới hạn thời gian chờ đọc; hết hạn có thể phát sinh SocketTimeoutException.',
    ],
    exam: 'Thấy “write() hai lần”, “readLine() treo” hay “read() trả -1” thì lần lượt kiểm tra framing, dấu xuống dòng và flush, hoặc đầu gửi đã kết thúc luồng.',
    slides: ['1.2 Stream · tr. 4, 7–11, 15–19', '5. TCP Socket · tr. 7–9'],
  },
  'socket-topic-3': {
    summary: 'Đọc bộ Type/Code của ICMP IPv4. Cùng một Type có thể có nhiều nguyên nhân.',
    points: [
      '11/0 là TTL hết khi chuyển tiếp. 11/1 là hết thời gian ghép mảnh ở đích.',
      '3/3 là cổng không tới được, thường gặp khi datagram UDP đến một cổng không có tiến trình lắng nghe. 3/4 là cần phân mảnh nhưng DF đang bật.',
      'Linux kiểm tra CAP_NET_RAW khi tạo raw socket. CAP_NET_BIND_SERVICE liên quan tới việc gắn cổng đặc quyền.',
    ],
    exam: 'Nếu đề hỏi 11/0, tìm tình huống router giảm TTL về 0. Nếu nhắc “hết thời gian ghép fragment”, code là 1.',
    slides: ['6. UDP Socket · tr. 2 (nền tảng TTL và MTU)'], refs: ['icmp', 'raw'],
  },
  'concurrency-topic-1': {
    summary: 'Ôn hai lớp riêng là cách luồng Java chạy và chi phí tài nguyên khi hệ thống tăng số kết nối.',
    points: [
      'start() tạo luồng thực thi mới. Gọi run() trực tiếp chạy trên luồng gọi. join() đợi luồng kết thúc.',
      'Thread-per-connection dùng platform thread cho từng kết nối nên tốn stack và tài nguyên lập lịch. Số luồng runnable lớn làm tăng khả năng tranh CPU và context switching.',
      'Consumer busy-spin đọc trạng thái liên tục nên có thể giảm độ trễ đánh thức khi có CPU dành riêng. Chờ tín hiệu tiết kiệm CPU lúc rỗi. Tính đúng của hàng đợi vẫn cần đồng bộ và thứ tự bộ nhớ phù hợp.',
    ],
    exam: 'Nếu đề tăng nghìn kết nối, xét stack và scheduling. Nếu đổi wait sang spin, xét chi phí CPU khi rỗi cùng độ trễ khi có việc.',
    slides: ['1.2 Stream · tr. 2–4, 9, 15–20', '4. Thread · tr. 2–4, 8–9, 13–17', '5. TCP Socket · tr. 11–13'], refs: ['platformThreads'],
  },
  'concurrency-topic-2': {
    summary: 'Chọn cách giảm tải dựa vào dữ liệu phải giữ, độ trễ cho phép và thành phần đang bị chặn.',
    points: [
      'Một lời gọi I/O đồng bộ trên event loop có thể chặn các coroutine khác. Dùng HTTP client bất đồng bộ hoặc chuyển lời gọi I/O đồng bộ sang thread với asyncio.to_thread().',
      'Dashboard chỉ cần giá mới nhất có thể giữ một giá trên mỗi mã, gộp theo lô và đẩy ở nhịp phù hợp. Mức 10–20 lần/s là lựa chọn trong đề mẫu, tùy yêu cầu hiển thị và tải thực tế.',
      'Với cảnh báo quan trọng và log debug, tách hàng đợi, ưu tiên cảnh báo và loại log ít quan trọng khi quá tải. Backpressure yêu cầu nguồn gửi giảm tốc; load shedding chủ động bỏ bớt tải.',
    ],
    exam: 'Chọn coalescing cho snapshot mới nhất. Khi cần giữ đủ giao dịch hoặc sự kiện, dành luồng lưu trữ hay xử lý riêng thay vì ghi đè dữ liệu cũ.',
    slides: ['4. Thread · tr. 13–18 (nền tảng đồng bộ và bộ đệm)'], refs: ['asyncio'],
  },
  'concurrency-topic-3': {
    summary: 'io_uring dùng hàng đợi gửi và hàng đợi hoàn tất để theo dõi I/O bất đồng bộ.',
    points: [
      'SQE mô tả thao tác gửi đi. CQE mang kết quả khi thao tác hoàn tất. Gán user_data khi submit để liên kết kết quả với yêu cầu ban đầu.',
      'user_data là giá trị 64 bit ứng dụng chọn. Completion có thể khác thứ tự submit nên nhận diện qua user_data thay vì dùng thứ tự.',
      'Trong câu mẫu, cách Java sử dụng io_uring cho networking là transport native của Netty, được hỗ trợ chính thức từ Netty 4.2.',
    ],
    exam: 'user_data phục vụ đối soát request với completion. Dữ liệu cần đọc/ghi và mã hoàn tất thuộc các trường khác.',
    refs: ['uring', 'netty'],
  },
  'transport-topic-1': {
    summary: 'QUIC triển khai trên UDP và tự cung cấp các stream, truyền tin cậy, kiểm soát tắc nghẽn và bảo mật.',
    points: [
      'HTTP/3 chạy trên QUIC. Khi UDP 443 bị chặn, trình duyệt có thể chuyển sang HTTP/2 hoặc HTTP/1.1 qua TCP nếu server hỗ trợ.',
      'UDP tận dụng hạ tầng NAT/middlebox đã có và cho phép triển khai QUIC ở user space. UDP không bảo đảm gói tin đến đích và không mã hóa mặc định.',
      'QUIC hỗ trợ stream một chiều và hai chiều. Thứ tự byte thuộc từng stream. Mất dữ liệu ở một stream không bắt stream khác đã nhận đủ dữ liệu phải chờ dữ liệu đó.',
      'Trước xác minh địa chỉ, giới hạn gửi đến địa chỉ chưa xác minh là ba lần lượng byte đã nhận từ đó. UDP datagram chứa Initial phía client phải có payload ít nhất 1.200 byte.',
    ],
    exam: 'Đã nhận 1.200 và gửi 2.800 byte thì còn 800 byte trước khi xác minh địa chỉ. Phân biệt ngân sách gửi với kích thước datagram Initial và phân biệt stream với broadcast/multicast.',
    slides: ['6. UDP Socket · tr. 2–3 (nền tảng UDP)'], refs: ['quicCore', 'h3'],
  },
  'transport-topic-2': {
    summary: 'Đọc hình dạng chuỗi cwnd để nhận ra slow start, congestion avoidance và cách Reno phản ứng khi mất gói.',
    points: [
      'cwnd giới hạn dữ liệu đang bay theo tình trạng mạng, rwnd theo khả năng nhận. Với cwnd = 20 MSS và rwnd = 12 MSS, nếu còn 8 MSS chưa ACK thì có thể gửi thêm tối đa 4 MSS theo hai giới hạn này.',
      'Trong mô hình đề, slow start xấp xỉ nhân đôi mỗi RTT và congestion avoidance tăng khoảng 1 MSS mỗi RTT. Điểm đổi từ tăng nhanh sang tăng tuyến tính gợi ý ssthresh.',
      'Với Reno, chuỗi 20 → 10 → 11 phù hợp với 3 duplicate ACK rồi kết thúc fast recovery. cwnd có thể tăng tạm trong fast recovery. Timeout đưa cwnd về 1 MSS. RFC xác định ssthresh dựa trên FlightSize.',
      'CUBIC dùng hàm bậc ba theo thời gian và có vùng TCP-friendly. HyStart giúp ra khỏi slow start sớm. HyStart++ dùng tín hiệu tăng độ trễ và có giai đoạn tăng trưởng thận trọng.',
    ],
    exam: 'Với 1, 2, 4, 8, 16, 17, 18, 19, 20, 10, 11, 12, tách đoạn tăng nhanh, đoạn tăng đều và điểm mất gói. Receive window thuộc điều khiển luồng phía nhận; cwnd thuộc điều khiển tắc nghẽn.',
    refs: ['reno', 'cubic', 'hystart'],
  },
  'transport-topic-3': {
    summary: 'Forward secrecy bảo vệ các phiên trước đó khi khóa xác thực dài hạn bị lộ về sau.',
    points: [
      'TLS cung cấp tính bí mật, toàn vẹn và xác thực đầu cuối. HTTPS thường xác thực server. Xác thực client bằng chứng chỉ là tùy chọn. TLS không che địa chỉ IP.',
      'Trao đổi khóa tạm thời (EC)DHE tạo bí mật phiên từ khóa tạm của hai đầu. Khóa dài hạn của certificate dùng để xác thực, không tự suy ra các khóa phiên đã qua.',
      'Thuộc tính này không bảo vệ một phiên nếu chính bí mật phiên của nó đã bị lộ. TLS 1.3 có ngoại lệ đối với 0-RTT và chế độ PSK không dùng trao đổi khóa tạm.',
    ],
    exam: 'Hãy tìm đáp án nói về dữ liệu phiên quá khứ bị ghi lại và khóa dài hạn lộ trong tương lai. Gia hạn certificate là cơ chế khác.',
    refs: ['tls'],
  },
  'multicast-topic-1': {
    summary: 'Nhớ dải multicast chung và các khối đặc biệt để trả lời câu hỏi về phạm vi chuyển tiếp.',
    points: [
      'Sender gửi tới địa chỉ nhóm mà không cần join. Receiver join trên NIC thích hợp. Switch dùng IGMP snooping để học cổng có thành viên và giảm flood trong VLAN.',
      'IPv4 multicast dùng 224.0.0.0/4. Khối 224.0.0.0/24 là điều khiển trên link cục bộ. Router không chuyển tiếp ra link khác, kể cả khi TTL lớn.',
      '232.0.0.0/8 dành cho SSM. 239.0.0.0/8 dùng cho multicast phạm vi quản trị.',
      'Khi máy có nhiều NIC, chọn giao diện nhận khi join. Tăng TTL chỉ có tác dụng với địa chỉ được phép định tuyến và đường đi thực sự hỗ trợ multicast routing.',
    ],
    exam: 'Nếu đề đưa chính xác /24, đừng chọn đáp án của toàn khối /4. Một gói gửi tới 224.0.0.5 vẫn nằm trong phạm vi link dù TTL được đặt cao.',
    slides: ['7. NIC & Multicast · tr. 6–10'], refs: ['multicastScope', 'igmp'],
  },
  'multicast-topic-2': {
    summary: 'ASM đăng ký theo group G. SSM đăng ký một kênh có địa chỉ nguồn và group, ký hiệu (S, G).',
    points: [
      'SSM cho receiver chỉ định nguồn từ khi tham gia. Hai nguồn S1 và S2 phát cùng G vẫn là hai kênh độc lập.',
      'Vì nguồn đã được biết, SSM không cần cơ chế khám phá nguồn như MSDP hay Rendezvous Point cho kênh đó.',
      'SSM vẫn cần hạ tầng multicast thích hợp. Cùng số port UDP hoặc cùng địa chỉ nhóm không làm mất sự phân biệt theo nguồn.',
    ],
    exam: 'Đề có thể cho hai encoder cùng dùng 232.1.1.1. Để nhận encoder thứ hai, đăng ký (S2, 232.1.1.1).',
    slides: ['7. NIC & Multicast · tr. 7–9 (nền tảng multicast theo nhóm)'], refs: ['ssm'],
  },
  'load-topic-1': {
    summary: 'Active health check định kỳ thăm dò backend rồi đổi trạng thái theo các ngưỡng đã cấu hình.',
    points: [
      'Envoy có thể chuyển sang panic mode khi tỷ lệ host khỏe xuống dưới ngưỡng. Chia lại tải cho mọi host giúp tránh quá tải dây chuyền và giảm tác động khi phép kiểm tra báo sai hàng loạt. Hành vi phụ thuộc cấu hình.',
      'interval là khoảng giữa các probe. fall quyết định ngưỡng lỗi để đưa backend xuống. rise quyết định ngưỡng thành công để đưa backend trở lại.',
      'Probe thành công có thể chỉ xác nhận một endpoint còn phản hồi. Backend vẫn có thể xử lý request người dùng chậm hoặc trả lỗi ở đường xử lý khác.',
    ],
    exam: 'Với mô hình ngưỡng liên tiếp của đề, fall = 3 và chuỗi lỗi, lỗi, OK, lỗi, lỗi chưa đủ để đánh dấu DOWN.',
    refs: ['haproxy', 'panic'],
  },
  'load-topic-2': {
    summary: 'Đánh giá thuật toán chọn backend bằng độ trễ đuôi và phân bố tải trong cùng điều kiện thử nghiệm.',
    points: [
      'Round-robin quay vòng theo backend. Least connections ưu tiên backend có ít kết nối đang mở. P2C lấy hai ứng viên, so tải rồi chọn ứng viên nhẹ hơn.',
      'Khi thời gian xử lý biến thiên, chỉ số tải đang xử lý có thể hữu ích hơn thứ tự quay vòng. Lợi ích thực tế còn phụ thuộc số việc mỗi kết nối mang và cấu hình backend.',
      'So throughput, tỷ lệ lỗi, p99 và phân bố tải. Giữ cùng workload, chạy warm-up, lặp thử nghiệm và thử tình huống một backend đột ngột chậm.',
    ],
    exam: 'Nếu 2% request mất 1 giây trong khi phần còn lại chỉ 20 ms, p99 nhận ra nhóm chậm. p50 vẫn nằm ở nhóm nhanh.',
  },
  'distributed-topic-1': {
    summary: 'RMI tìm tham chiếu qua registry và gọi phương thức từ xa qua stub. Giao tiếp dựa vào kiểu và hợp đồng Java.',
    points: [
      'Registry không tuần tự hóa lời gọi. Nhiều client có thể cùng sửa một remote object. Bảo vệ toàn bộ thao tác đọc–sửa–ghi để tránh race condition.',
      'CORBA dùng IDL độc lập ngôn ngữ. RMI dùng Remote interface của Java để tách hợp đồng khỏi lớp triển khai. Đề hỏi ngoại lệ đặc trưng thì chọn RemoteException. Java cho phép khai báo cả lớp cha như IOException hoặc Exception.',
      'Server đăng ký remote object. Client dùng lookup() lấy tham chiếu rồi gọi phương thức theo remote interface.',
      'Đối tượng Serializable thông thường truyền theo giá trị nên phía nhận xử lý bản sao. Remote object đã export có thể được truyền dưới dạng tham chiếu từ xa.',
      'Lỗi gọi từ xa có thể xuất hiện sau khi phía server đã xử lý. Khi retry thao tác ghi, cần cơ chế đối soát hoặc khóa idempotency.',
    ],
    exam: 'Dạng so sánh với SOAP hỏi khả năng nhiều ngôn ngữ. RMI thuần Java; web service có thể tương tác qua hợp đồng và định dạng chung.',
    refs: ['rmiSpec'], slides: ['8. RMI · tr. 2–10, 12, 18', '10. Web service · tr. 3–4'],
  },
  'distributed-topic-2': {
    summary: 'Trong Chord, key thuộc successor đầu tiên theo chiều tăng ID trên vòng, tính cả việc quay về đầu.',
    points: [
      'Finger table giúp định tuyến bằng bước nhảy xa. Successor list giúp nối lại vòng khi successor trực tiếp bị lỗi, bằng cách chọn successor còn sống tiếp theo.',
      'Danh sách successor không chứa toàn bộ key và không làm lookup thành O(1).',
    ],
    exam: 'Với vòng 0–15 có các nút 3, 9 và 14, key 15 thuộc nút 3. Nếu đề nói “nút kế tiếp lỗi”, đó là nhiệm vụ của successor list.',
    refs: ['chord'],
  },
  'distributed-topic-3': {
    summary: 'Consistent hashing ánh xạ key tới vị trí vnode trên một vòng, chú trọng phân bố đều và nhất quán giữa các client.',
    points: [
      'Băm cả key và vnode trong cùng không gian. Một node thật có thể có nhiều vnode để phân chia tải tốt hơn.',
      'Tìm vị trí vnode đầu tiên lớn hơn hoặc bằng hash(key). Dùng TreeMap.ceilingEntry() hoặc tìm kiếm nhị phân trên mảng đã sắp xếp. Quá điểm cuối thì quay về vị trí đầu.',
      'Các client phải thống nhất hàm băm, membership và cách tạo vnode. Khi thay đổi node, chỉ một phần khóa đổi nơi ánh xạ.',
    ],
    exam: 'Bài thiết kế thường hỏi cả ba yếu tố là hàm băm phân bố đều, cấu trúc tìm successor và trạng thái vòng thống nhất giữa client. Finger table thuộc định tuyến Chord, không bắt buộc cho client cache biết sẵn toàn vòng.',
    refs: ['dynamo'],
  },
  'protocols-topic-1': {
    summary: 'Nắm cấu trúc request/response, ngữ nghĩa HTTP method và điều kiện retry an toàn.',
    points: [
      'Request gồm method, đích, header và body khi có. Response có mã trạng thái, header và body khi ngữ nghĩa cho phép.',
      'GET lấy tài nguyên. HEAD trả thông tin tương ứng với GET mà không gửi body. HTTP/1.1 có thể tái sử dụng kết nối TCP.',
      'Timeout không cho biết chắc backend đã xử lý hay chưa. Chọn retry theo ngữ nghĩa idempotent hoặc dùng idempotency key được backend hỗ trợ.',
    ],
    exam: 'Content-Length báo 1.200 byte mà kết nối đóng sau 1.000 byte thì body bị thiếu. Kết nối TCP tái sử dụng cũng không thay thế session đăng nhập.',
    slides: ['9. HTTP SMTP FTP · tr. 2–5'], refs: ['http'],
  },
  'protocols-topic-2': {
    summary: 'Phân biệt người nhận trong SMTP envelope và hai kênh điều khiển/dữ liệu của FTP.',
    points: [
      'SMTP xác định người nhận bằng RCPT TO trong envelope. Header To hoặc Bcc của thư là lớp khác.',
      'SMTP 4xx là lỗi tạm thời, có thể retry. SMTP 5xx là lỗi vĩnh viễn đối với yêu cầu hiện tại.',
      'FTP dùng kênh điều khiển riêng với kênh dữ liệu. Ở chế độ passive, client kết nối tới cổng dữ liệu do server mở.',
    ],
    exam: 'Đề cho client sau NAT dùng passive FTP. Hỏi phía nào chủ động mở kênh dữ liệu thì chọn client.',
    slides: ['9. HTTP SMTP FTP · tr. 6–8, 13–16'],
  },
  'service-topic-1': {
    summary: 'SOA cổ điển thường hỏi Publish → Find → Bind và cách hợp đồng WSDL chi phối client SOAP.',
    points: [
      'WS-ReliableMessaging dùng SequenceAcknowledgement để xác nhận các số thứ tự đã nhận. Phân biệt với WSDL mô tả hợp đồng, UDDI tra cứu dịch vụ và WS-Security bảo vệ thông điệp.',
      'Provider publish mô tả dịch vụ. Consumer find mô tả qua cơ chế khám phá, rồi bind theo giao thức và địa chỉ được mô tả. UDDI là một cách đăng ký và khám phá.',
      'WSDL mô tả operation, message, kiểu và binding/endpoint. SOAP trao đổi XML, thường có Header chứa thông tin bảo mật và Body chứa dữ liệu nghiệp vụ hoặc Fault.',
      'WS-Security UsernameToken có thể mang username và PasswordText hoặc PasswordDigest. Client sinh mã từ WSDL cũ không tự đổi kiểu tham số khi server đổi hợp đồng.',
    ],
    exam: 'Nếu server đổi getOrder từ string sang int, kiểm tra kiểu của stub, dữ liệu thực tế và schema. Lỗi thường là lỗi parse, validation hoặc SOAP Fault. Cập nhật hoặc version hóa hợp đồng để giữ tương thích.',
    slides: ['10. Web service · tr. 4–10, 12, 14–17, 22–23'], refs: ['soa', 'wsdl', 'ws', 'wsrm'],
  },
  'service-topic-2': {
    summary: 'MVC tách Model quản lý dữ liệu và nghiệp vụ, View trình bày, Controller điều phối thao tác.',
    points: [
      'Nút, bảng và biểu đồ thuộc View. Controller chuyển tương tác thành hành động thích hợp. Model giữ trạng thái và quy tắc nghiệp vụ.',
      'Nhiều View có thể dùng chung Model. Quy tắc nghiệp vụ đặt ở nơi dùng chung thay vì sao chép sang từng View.',
    ],
    exam: 'Nếu thêm biểu đồ bên cạnh bảng cho cùng dữ liệu, tái sử dụng Model để hai màn hình thống nhất nghiệp vụ.',
    slides: ['2. MVC · tr. 3–6, 10–11'],
  },
  'jdbc-topic-1': {
    summary: 'Tách tham số SQL, xác định ranh giới giao dịch và luôn xử lý kết quả commit/rollback rõ ràng.',
    points: [
      'Dùng PreparedStatement với placeholder và setter đúng kiểu. ResultSet.next() chuyển đến dòng tiếp theo, chỉ số cột bắt đầu từ 1.',
      'Các thay đổi cần nguyên tử phải chạy trong cùng giao dịch trên cùng Connection. Khi tắt autoCommit, commit hoặc rollback rõ ràng.',
      'Nếu kết nối mất đúng lúc commit, trạng thái có thể chưa rõ với client. Đối soát qua mã giao dịch hoặc khóa idempotency trước khi thử lại.',
    ],
    exam: 'Tách ba mốc lấy kết nối, thực thi câu SQL và commit. Một timeout ở mốc này không tự xác định kết quả của mốc khác.',
    slides: ['3. JDBC · tr. 7–11'],
  },
  'jdbc-topic-2': {
    summary: 'Ôn vòng đời kết nối qua bốn tình huống là mượn, trả, warm-up và failover.',
    points: [
      'connectionTimeout là thời gian đợi mượn trong pool. Query timeout liên quan đến câu SQL. maxLifetime là tuổi kết nối vật lý; kết nối đang dùng thường được thu hồi khi trả.',
      'HikariCP theo dõi autoCommit và isolation thay đổi qua JDBC proxy. Khi close, pool có thể rollback giao dịch dở dang và đặt lại trạng thái đã thay đổi. Ứng dụng vẫn nên commit/rollback rõ ràng.',
      'Warm-up mở kết nối trước khi đón request để giảm cold start latency. Khi failover, loại kết nối lỗi bằng validation rồi mở kết nối mới, kết hợp theo dõi cache DNS nếu endpoint đổi IP.',
    ],
    exam: 'Nếu request A đổi isolation rồi trả, hỏi pool có dọn phiên cho request B không. Nếu request đầu chậm, nghĩ đến warm-up. Nếu failover bị lỗi liên tục, xét validation, tuổi phiên và DNS.',
    slides: ['3. JDBC · tr. 7–11 (nền tảng kết nối và transaction)'], refs: ['hikari', 'hikariProxy'],
  },
};
