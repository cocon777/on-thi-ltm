const StudyBank = (() => {
  const chapters = [
    { id: 'socket', name: 'Mạng cơ sở & Socket', topics: 'DNS, địa chỉ, TCP/UDP, framing' },
    { id: 'concurrency', name: 'I/O & Đồng thời', topics: 'Stream, thread, asyncio, io_uring' },
    { id: 'transport', name: 'Giao thức vận chuyển', topics: 'QUIC, CUBIC, kiểm soát tắc nghẽn' },
    { id: 'multicast', name: 'NIC & Multicast', topics: 'IPv4 multicast, TTL, ASM, SSM' },
    { id: 'load', name: 'Cân bằng tải', topics: 'Health check, chọn backend, benchmark' },
    { id: 'distributed', name: 'Hệ phân tán', topics: 'RMI, Registry, Chord' },
    { id: 'protocols', name: 'HTTP, SMTP & FTP', topics: 'Request, mã trạng thái, kênh dữ liệu' },
    { id: 'service', name: 'Web Service & MVC', topics: 'SOAP, WSDL, WS-Security, Java MVC' },
    { id: 'jdbc', name: 'JDBC & Failover', topics: 'Transaction, connection pool, DNS' },
  ];

  const sources = {
    rmiSpec: ['Oracle · Remote interface', 'https://docs.oracle.com/javase/8/docs/platform/rmi/spec/rmi-objmodel5.html'],
    uds: ['Linux · unix(7)', 'https://man7.org/linux/man-pages/man7/unix.7.html'],
    panic: ['Envoy · Panic threshold', 'https://www.envoyproxy.io/docs/envoy/latest/intro/arch_overview/upstream/load_balancing/panic_threshold'],
    igmp: ['RFC 4541 · IGMP snooping', 'https://www.rfc-editor.org/rfc/rfc4541.html'],
    h3: ['RFC 9114 · HTTP/3', 'https://www.rfc-editor.org/rfc/rfc9114.html#section-3.1'],
    collections: ['Oracle · Concurrent collections', 'https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/concurrent/package-summary.html'],
    wsrm: ['OASIS · WS-ReliableMessaging', 'https://docs.oasis-open.org/ws-rx/wsrm/200702/wsrm-1.1-spec-os-01.html'],
    uring: ['Linux man-pages · liburing', 'https://man7.org/linux/man-pages/man3/io_uring_sqe_set_data.3.html'],
    quic: ['RFC 9000 · QUIC', 'https://www.rfc-editor.org/rfc/rfc9000.html#section-8.1'],
    cubic: ['RFC 9438 · CUBIC', 'https://www.rfc-editor.org/rfc/rfc9438.html'],
    hystart: ['RFC 9406 · HyStart++', 'https://www.rfc-editor.org/rfc/rfc9406.html'],
    ssm: ['RFC 4607 · SSM', 'https://www.rfc-editor.org/rfc/rfc4607.html'],
    netty: ['Netty 4.2 Migration Guide', 'https://netty.io/wiki/netty-4.2-migration-guide.html'],
    asyncio: ['Python · asyncio.to_thread', 'https://docs.python.org/3/library/asyncio-task.html#asyncio.to_thread'],
    haproxy: ['Tài liệu HAProxy · Health checks', 'https://docs.haproxy.org/3.2/configuration.html#5.2-check'],
    ws: ['OASIS · UsernameToken Profile', 'https://docs.oasis-open.org/wss/v1.1/wss-v1.1-spec-pr-UsernameTokenProfile-01.htm'],
    hikari: ['Tài liệu HikariCP', 'https://github.com/brettwooldridge/HikariCP#configuration-knobs-baby'],
    chord: ['MIT · Bài báo Chord', 'https://pdos.csail.mit.edu/archive/6.824-2012/papers/stoica-chord.pdf'],
    http: ['RFC 9110 · HTTP Semantics', 'https://www.rfc-editor.org/rfc/rfc9110.html'],
    raw: ['Linux man-pages · raw(7)', 'https://man7.org/linux/man-pages/man7/raw.7.html'],
    icmp: ['RFC 792 · ICMP', 'https://www.rfc-editor.org/rfc/rfc792.html'],
    tls: ['RFC 8446 · TLS 1.3', 'https://www.rfc-editor.org/rfc/rfc8446.html'],
    quicCore: ['RFC 9000 · QUIC và các loại stream', 'https://www.rfc-editor.org/rfc/rfc9000.html'],
    reno: ['RFC 5681 · TCP Congestion Control', 'https://www.rfc-editor.org/rfc/rfc5681.html'],
    multicastScope: ['RFC 5771 · Phân bổ địa chỉ IPv4 multicast', 'https://www.rfc-editor.org/rfc/rfc5771.html#section-4'],
    hikariProxy: ['HikariCP · ProxyConnection', 'https://github.com/brettwooldridge/HikariCP/blob/dev/src/main/java/com/zaxxer/hikari/pool/ProxyConnection.java'],
    platformThreads: ['OpenJDK · JEP 444', 'https://openjdk.org/jeps/444'],
    dynamo: ['Dynamo · Consistent hashing và virtual nodes', 'https://web.stanford.edu/class/cs244/papers/amazon-dynamo-sosp2007.pdf'],
    soa: ['W3C · Web Services Architecture', 'https://www.w3.org/TR/ws-arch/'],
    wsdl: ['W3C · WSDL 1.1', 'https://www.w3.org/TR/wsdl'],
  };

  const letters = 'ABCD';
  function question(id, chapter, prompt, options, answers, explanation, source) {
    return { id, chapter, prompt, options, correct: [...answers].map(letter => letters.indexOf(letter)), explanation, source };
  }

  const dbLab = [
    question('db-01', 'concurrency', 'Trường user_data trong SQE dùng để làm gì?', [
      'Giá trị 64 bit do ứng dụng đặt, kernel sao chép nguyên vào CQE để ghép completion với request',
      'Lưu dữ liệu cần ghi xuống file', 'Chứa UID của người dùng thực hiện I/O', 'Chỉ định độ ưu tiên của request',
    ], 'A', 'Ứng dụng đặt một mã nhận diện hoặc giá trị ngữ cảnh trong SQE rồi đọc lại từ CQE để biết yêu cầu nào đã hoàn tất.', 'uring'),
    question('db-02', 'transport', 'Chọn các phát biểu đúng về cơ chế chống khuếch đại (anti-amplification) của QUIC.', [
      'Server được gửi không giới hạn dữ liệu trước khi xác thực địa chỉ client',
      'Trước khi xác thực địa chỉ client, server chỉ gửi tối đa 3 lần số byte đã nhận',
      'Cơ chế này chỉ áp dụng cho IPv6', 'Gói Initial của client phải được padding tới ít nhất 1200 byte',
    ], 'BD', 'Trước khi xác thực, lượng byte gửi đến địa chỉ đó bị giới hạn ở ba lần lượng đã nhận. Mốc 1.200 byte áp dụng cho UDP payload chứa Initial của client. Có thể đạt mốc bằng PADDING hoặc ghép thêm gói QUIC.', 'quic'),
    question('db-03', 'distributed', 'Giới hạn cố hữu nào của RMI khiến nó khó phù hợp cho các hệ thống cần giao tiếp giữa nhiều ngôn ngữ lập trình khác nhau?', [
      'RMI không hỗ trợ truyền bất kỳ kiểu dữ liệu phức tạp nào', 'RMI không thể chạy trên hệ điều hành Linux',
      'RMI phụ thuộc chặt vào cơ chế serialization của Java, chỉ hoạt động tốt giữa các thành phần viết bằng Java',
      'RMI yêu cầu tất cả client và server phải cùng nằm trên một máy vật lý',
    ], 'C', 'Java RMI dùng mô hình đối tượng và biểu diễn dữ liệu của Java. Slide RMI trang 4 nêu tính thuần Java và trang 18 phân biệt Serializable với Remote.'),
    question('db-04', 'load', 'Chọn các tham số cấu hình quan trọng của active health check.', [
      'Khoảng thời gian giữa các lần kiểm tra (interval)', 'Thuật toán nén nội dung response',
      'Kích thước MTU của backend', 'Ngưỡng số lần thất bại/thành công liên tiếp (fall/rise)',
    ], 'AD', 'Interval điều khiển nhịp kiểm tra. Fall là ngưỡng thất bại liên tiếp để đánh dấu down. Rise là ngưỡng thành công liên tiếp để đánh dấu up.', 'haproxy'),
    question('db-05', 'multicast', 'Chọn các lợi ích của SSM so với Any-Source Multicast (ASM).', [
      'Không cần Rendezvous Point và cơ chế khám phá nguồn như MSDP', 'Receiver không cần biết địa chỉ nguồn trước khi join',
      'Không cần router hỗ trợ multicast', 'Receiver chỉ nhận dữ liệu từ nguồn đã chọn, hạn chế nguồn lạ',
    ], 'AD', 'Receiver đăng ký kênh (S, G) với nguồn S đã biết. Việc chọn nguồn ngay khi đăng ký giúp đơn giản hóa phân phối multicast của mạng.', 'ssm'),
    question('db-06', 'transport', 'Chọn các phát biểu đúng về CUBIC.', [
      'Có TCP-friendly region để không kém Reno trên mạng RTT nhỏ hoặc băng thông thấp',
      'Dùng RTT tăng làm tín hiệu chính để giảm cwnd', 'Tăng cwnd theo số ACK nhận được giống hệt Reno',
      'HyStart giúp thoát slow start sớm dựa trên delay/ACK train để tránh overshoot',
    ], 'AD', 'CUBIC có vùng thân thiện với Reno. HyStart gốc dùng tín hiệu delay hoặc ACK train để phát hiện điểm thoát sớm. HyStart++ là biến thể chuẩn hóa dùng tín hiệu tăng độ trễ.', 'cubic'),
    question('db-07', 'load', 'Benchmark so sánh thuật toán trong demo với backend không đồng nhất và thời gian xử lý biến thiên. Chọn các nhận định/phương pháp đúng.', [
      'Least connections hoặc P2C thường cho tail latency thấp hơn round-robin khi thời gian xử lý biến thiên lớn',
      'Round-robin luôn cho kết quả tốt nhất vì đơn giản', 'Đo p99 latency và phân bố tải giữa các backend, không chỉ throughput tổng',
      'Mô phỏng một backend đột ngột chậm để kiểm tra khả năng thích ứng của thuật toán và health check',
    ], 'ACD', 'Tải đang xử lý là tín hiệu hữu ích khi thời gian phục vụ chênh lệch. Đo p99, phân bố tải và phản ứng khi backend chậm giúp kiểm tra lợi ích trong từng cấu hình thực tế.'),
    question('db-08', 'concurrency', 'Hệ thống giám sát y tế nhận dữ liệu nhịp tim (quan trọng) và log debug (ít quan trọng) trên cùng một kênh; khi quá tải, mọi dữ liệu đều trễ 30 giây. Hướng xử lý đúng là gì?', [
      'Tăng kích thước buffer chung lên gấp 10 lần', 'Drop ngẫu nhiên 50% dữ liệu khi quá tải',
      'Chuyển toàn bộ sang xử lý batch mỗi phút', 'Phân loại ưu tiên với hàng đợi/kênh riêng và load shedding dữ liệu ít quan trọng trước',
    ], 'D', 'Tách hàng đợi cho phép dành năng lực cho dữ liệu cấp thiết. Hệ thống có thể loại bớt log debug khi quá tải để giữ độ trễ thấp cho dữ liệu ưu tiên.'),
    question('db-09', 'concurrency', 'Trong hệ sinh thái Java, cách tận dụng io_uring cho networking hiện nay là gì?', [
      'java.nio mặc định đã dùng io_uring trên mọi phiên bản JDK', 'Dùng JNI gọi epoll',
      'Dùng transport io_uring của Netty (chính thức từ Netty 4.2)', 'Dùng java.io.File với chế độ async',
    ], 'C', 'Netty 4.2 đưa transport native io_uring thành mô-đun được hỗ trợ chính thức.', 'netty'),
    question('db-10', 'distributed', 'Successor list (danh sách r successor) trong Chord giúp gì?', [
      'Tăng tốc lookup lên O(1)', 'Duy trì tính đúng của vòng khi successor trực tiếp bị lỗi bằng cách chuyển sang successor kế tiếp',
      'Lưu toàn bộ key của mạng', 'Thay thế hoàn toàn finger table',
    ], 'B', 'Khi successor gần nhất ngừng phản hồi, nút có thể thử successor sống tiếp theo trong danh sách. Finger table phục vụ việc nhảy qua nhiều nút để định tuyến hiệu quả.', 'chord'),
    question('db-11', 'multicast', 'Dải địa chỉ IPv4 dành cho multicast là gì?', [
      '224.0.0.0/4 (224.0.0.0 – 239.255.255.255)', '240.0.0.0/4 (240.0.0.0 – 255.255.255.255)',
      '192.168.0.0/16', '169.254.0.0/16',
    ], 'A', 'Bốn bit đầu 1110 tương ứng với 224.0.0.0/4. Slide NIC & Multicast trang 7 nêu đúng hai đầu của dải.'),
    question('db-12', 'concurrency', 'Handler asyncio gọi requests.get() để truy cập API ngoài; khi API chậm, mọi client đều bị treo. Nguyên nhân và cách sửa là gì?', [
      'requests không hỗ trợ HTTPS; cần đổi sang HTTP',
      'Lời gọi blocking chặn toàn bộ event loop; dùng client async (aiohttp/httpx) hoặc asyncio.to_thread',
      'Event loop thiếu bộ nhớ, cần tăng heap', 'Thiếu từ khóa global trong handler',
    ], 'B', 'Coroutine cùng event loop chỉ có cơ hội chạy khi handler nhường quyền. Dùng I/O bất đồng bộ hoặc chuyển lời gọi I/O đồng bộ sang worker thread để event loop tiếp tục xử lý.', 'asyncio'),
    question('db-13', 'multicast', 'Hai ứng dụng khác nhau cùng dùng nhóm 232.1.1.1 nhưng phát từ hai nguồn S1, S2 trong mạng SSM. Chọn các phát biểu đúng.', [
      'Gây xung đột, receiver của S1 nhận lẫn dữ liệu của S2', '(S1, G) và (S2, G) là hai channel độc lập',
      'Router buộc phải gộp hai luồng vào một cây phân phối chung', 'Không cần cơ chế cấp phát địa chỉ nhóm toàn cục như ASM vì định danh gồm cả nguồn',
    ], 'BD', 'Kênh SSM được phân biệt theo cả địa chỉ nguồn và địa chỉ nhóm. Hai nguồn có thể chọn cùng G mà vẫn có hai kênh riêng.', 'ssm'),
    question('db-14', 'service', 'Loại security token nào trong WS-Security dùng để mang thông tin tên đăng nhập và mật khẩu (hoặc mã băm mật khẩu) của người dùng?', [
      'UsernameToken', 'X.509 Certificate', 'SAML Assertion', 'Kerberos Ticket',
    ], 'A', 'UsernameToken mang định danh người dùng và có thể chứa PasswordText hoặc PasswordDigest theo hồ sơ UsernameToken.', 'ws'),
    question('db-15', 'jdbc', 'Sau khi database failover sang node mới, ứng dụng liên tục lỗi trong vài phút. Chọn các biện pháp đúng.', [
      'Để pool loại kết nối khi validation thất bại và tạo kết nối mới',
      'Tăng connectionTimeout lên 10 phút để chờ kết nối cũ phục hồi', 'Đặt maxLifetime hợp lý để kết nối cũ được thay mới định kỳ',
      'Giảm DNS cache của JVM (networkaddress.cache.ttl) để phân giải được địa chỉ mới',
    ], 'ACD', 'Validation loại phiên đã hỏng. maxLifetime giới hạn tuổi của phiên vật lý. Nếu failover dùng hostname trỏ sang IP mới, TTL cache DNS cũng ảnh hưởng lúc kết nối mới tìm thấy node đích.', 'hikari'),
  ];

  const dayTwo = [
    question('db2-01', 'socket', 'Trên Linux, tạo socket(AF_INET, SOCK_RAW, IPPROTO_ICMP) yêu cầu điều kiện gì?', [
      'Capability CAP_NET_BIND_SERVICE', 'Mở port 7 trên firewall cục bộ',
      'Quyền root hoặc capability CAP_NET_RAW', 'Cài đặt thư viện libpcap',
    ], 'C', 'Điều kernel kiểm tra là CAP_NET_RAW trong user namespace quản lý network namespace. Root với capability mặc định thường có quyền này. CAP_NET_BIND_SERVICE là quyền gắn cổng đặc quyền.', 'raw'),
    question('db2-02', 'socket', 'Router gửi ICMP Time Exceeded (Type 11, Code 0) trong trường hợp nào?', [
      'Gói có DF = 1 nhưng lớn hơn MTU của link kế tiếp', 'Host đích không có tiến trình lắng nghe trên port UDP',
      'Host đích hết thời gian chờ ghép các fragment', 'TTL giảm về 0 khi router chuyển tiếp gói',
    ], 'D', 'Type 11 Code 0 là TTL hết trên đường đi. Hết thời gian ghép mảnh là Type 11 Code 1. Hai tình huống còn lại thuộc nhóm Destination Unreachable, lần lượt là Type 3 Code 4 và Type 3 Code 3.', 'icmp'),
    question('db2-03', 'jdbc', 'Request A gọi setAutoCommit(false), setTransactionIsolation(SERIALIZABLE) rồi trả kết nối mà không khôi phục. Chọn các phát biểu đúng.', [
      'Mọi pool đều giao nguyên trạng thái đã đổi cho request sau, không có ngoại lệ',
      'HikariCP theo dõi và reset các thuộc tính như autoCommit, isolation khi kết nối được trả nếu chúng bị thay đổi',
      'Giao dịch chưa commit của A sẽ được tự động commit khi trả',
      'Pool nên rollback giao dịch dở dang khi kết nối được trả để tránh rò trạng thái',
    ], 'BD', 'HikariCP theo dõi thay đổi qua các setter của JDBC proxy và đặt lại thuộc tính đã đổi khi trả kết nối. Giao dịch chưa hoàn tất phải được rollback để tránh mang công việc dở dang sang request khác. Ứng dụng vẫn nên kết thúc giao dịch rõ ràng.', 'hikariProxy'),
    question('db2-04', 'transport', 'Forward secrecy trong TLS có nghĩa là gì?', [
      'Client luôn gửi dữ liệu trước server', 'Khóa phiên được dùng lại cho các phiên sau',
      'Certificate được gia hạn tự động trước khi hết hạn',
      'Lộ private key dài hạn của server không giúp giải mã các phiên đã ghi lại trước đó',
    ], 'D', 'Với trao đổi khóa có forward secrecy như (EC)DHE, khóa phiên dựa vào khóa tạm thời. Chỉ lộ khóa xác thực dài hạn về sau không đủ để khôi phục các khóa phiên đã qua.', 'tls'),
    question('db2-05', 'concurrency', 'Consumer liên tục spin kiểm tra tail trong shared memory thay vì chờ thông báo. Trade-off của cách này là gì?', [
      'Tiết kiệm CPU nhưng latency cao hơn', 'Latency thấp nhất nhưng chiếm trọn một CPU core kể cả khi không có dữ liệu',
      'Latency và CPU đều không đổi so với chờ futex', 'Đảm bảo không bao giờ mất message',
    ], 'B', 'Busy-spin có thể giảm chi phí đánh thức nếu có CPU dành riêng, nhưng tiêu thụ thời gian CPU cả khi hàng đợi rỗng. Khi tranh CPU, nó không bảo đảm độ trễ thấp nhất trong thực tế.'),
    question('db2-06', 'jdbc', 'Vì sao nên khởi tạo sẵn kết nối (warm-up) trước khi instance nhận traffic?', [
      'Để DB tạo index trước', 'Tránh request đầu tiên phải chịu chi phí thiết lập kết nối (cold start latency)',
      'Để giảm max_connections của DB', 'Để vô hiệu hóa connection validation',
    ], 'B', 'Warm-up dời chi phí mở kết nối, xác thực và khởi tạo phiên về trước lúc phục vụ. Số kết nối khởi tạo vẫn phải phù hợp với dung lượng DB.'),
    question('db2-07', 'transport', 'Vì sao QUIC chọn chạy trên UDP thay vì định nghĩa một giao thức IP mới?', [
      'Middlebox, NAT, firewall phần lớn chỉ cho TCP/UDP đi qua; UDP cho phép triển khai ở user space không cần sửa kernel',
      'UDP có sẵn cơ chế tin cậy và kiểm soát nghẽn', 'UDP mã hóa dữ liệu mặc định', 'UDP có header lớn hơn nên chứa được nhiều thông tin',
    ], 'A', 'UDP giúp QUIC có đường triển khai trên nền hạ tầng hiện có. QUIC tự thực hiện truyền tin theo stream, kiểm soát tắc nghẽn và tích hợp bảo mật. Mạng vẫn có thể chặn UDP.', 'quicCore'),
    question('db2-08', 'concurrency', 'Khi server thread-per-connection (platform thread) phải giữ 10.000 kết nối đồng thời, chi phí nào đáng kể nhất?', [
      'Bộ nhớ stack cho mỗi thread và chi phí context switching của hệ điều hành', 'Chi phí tính checksum TCP cho mỗi kết nối',
      'Chi phí phân giải DNS cho từng client', 'Chi phí cấp phát port nguồn cho mỗi kết nối đến',
    ], 'A', 'Mô hình này gắn mỗi kết nối với một platform thread, kèm stack và tài nguyên lập lịch của hệ điều hành. Context switching đáng kể khi nhiều thread được đánh thức hoặc cùng chạy.', 'platformThreads'),
    question('db2-09', 'distributed', 'Thiết kế thư viện client cache dùng consistent hashing. Chọn các quyết định đúng.', [
      'Dùng hàm băm phân bố đều (vd MurmurHash, xxHash) cho cả key và vnode',
      'Dùng String.hashCode() mặc định của Java vì đủ ngẫu nhiên',
      'Lưu vị trí vnode trong cấu trúc có thứ tự (TreeMap/mảng sắp xếp) để tìm successor bằng tìm kiếm nhị phân',
      'Mọi client dùng cùng danh sách node và cùng hàm băm để ánh xạ nhất quán',
    ], 'ACD', 'Các client phải thống nhất membership, vị trí vnode và hàm băm. Tìm vị trí lớn hơn hoặc bằng hash của key bằng ceilingEntry trên TreeMap hoặc tìm kiếm nhị phân trên mảng. Nếu đã quá điểm cuối thì quay về đầu vòng.', 'dynamo'),
    question('db2-10', 'transport', 'Chọn các loại stream được QUIC hỗ trợ.', [
      'Bidirectional', 'Broadcast', 'Multicast', 'Unidirectional',
    ], 'AD', 'Stream một chiều cho phép một đầu gửi. Stream hai chiều cho phép cả hai đầu gửi trên cùng stream. Broadcast và multicast không phải hai loại stream của QUIC.', 'quicCore'),
    question('db2-11', 'transport', 'Log cwnd (MSS) theo từng RTT của TCP Reno: 1, 2, 4, 8, 16, 17, 18, 19, 20, 10, 11, 12. Nhận định nào đúng?', [
      'Tại cwnd = 20 xảy ra timeout nên cwnd giảm còn 10', 'ssthresh ban đầu bằng 8',
      'Slow start kết thúc do mất gói tại cwnd = 16', 'ssthresh ban đầu là 16; tại cwnd = 20 có 3 duplicate ACK và cwnd giảm về 10',
    ], 'D', 'Từ 16 trở đi cửa sổ tăng tuyến tính, phù hợp với ngưỡng 16 MSS. Bước 20 → 10 rồi tăng lại phù hợp với Reno sau fast recovery trong mô hình đề. Khi nhận 3 duplicate ACK, cwnd có thể tạm tăng thêm 3 MSS rồi mới hạ về ssthresh. Timeout sẽ đưa cwnd về 1 MSS.', 'reno'),
    question('db2-12', 'concurrency', 'Dashboard nhận 5.000 cập nhật/s cho 200 mã cổ phiếu và trình duyệt bị giật. Cách throttling phù hợp là gì?', [
      'Tăng tần số render lên 5.000 lần/s', 'Gửi toàn bộ lịch sử cho mỗi mã mỗi giây',
      'Gộp theo mã, giữ giá mới nhất và đẩy theo lô khoảng 10–20 lần/s', 'Tắt WebSocket và chuyển sang polling mỗi 10 phút',
    ], 'C', 'Gộp bản cập nhật theo mã giữ được trạng thái mới nhất với nhịp render thấp hơn. Cách này phù hợp cho hiển thị snapshot. Dòng dữ liệu cần giữ mọi sự kiện phải đi qua luồng lưu trữ hoặc xử lý riêng.'),
    question('db2-13', 'multicast', 'Dải 224.0.0.0/24 có đặc điểm gì?', [
      'Dành cho giao thức điều khiển trên link cục bộ, router không chuyển tiếp bất kể TTL',
      'Dành cho Source-Specific Multicast', 'Dành cho multicast toàn cầu qua Internet', 'Dành cho phạm vi quản trị trong tổ chức',
    ], 'A', '224.0.0.0/24 là khối điều khiển mạng cục bộ. Router không chuyển tiếp khối này ra link khác dù TTL lớn. SSM IPv4 dùng 232.0.0.0/8, phạm vi quản trị dùng 239.0.0.0/8.', 'multicastScope'),
    question('db2-14', 'service', 'Trong mô hình kiến trúc SOA cổ điển, quy trình 3 bước cơ bản để một dịch vụ được sử dụng bởi client thường được gọi là gì?', [
      'Create - Read - Update', 'Request - Process - Response', 'Compile - Link - Execute', 'Publish - Find - Bind',
    ], 'D', 'Provider công bố mô tả dịch vụ. Consumer tìm mô tả rồi dùng thông tin binding và endpoint để truy cập dịch vụ.', 'soa'),
    question('db2-15', 'service', 'Một nhóm phát triển thay đổi kiểu dữ liệu của một tham số trong operation `getOrder` từ `string` thành `int` nhưng không cập nhật file WSDL tương ứng. Hệ quả nhiều khả năng nào sẽ xảy ra với các client đang sử dụng dịch vụ?', [
      'Client sinh mã từ WSDL cũ sẽ gửi hoặc nhận dữ liệu không đúng kiểu, dẫn tới lỗi parse hoặc SOAP Fault khi gọi dịch vụ thực tế',
      'Không có vấn đề gì vì WSDL chỉ mang tính tham khảo, không ảnh hưởng đến runtime',
      'SOAP sẽ tự động phát hiện và đồng bộ kiểu dữ liệu mới cho tất cả client hiện có',
      'Hệ thống UDDI sẽ tự động cập nhật lại toàn bộ mã nguồn client bị ảnh hưởng',
    ], 'A', 'Client sinh từ WSDL cũ vẫn dùng hợp đồng cũ. Nếu dữ liệu hoặc khai báo kiểu không còn phù hợp với hợp đồng mà server thực thi, có thể xảy ra lỗi chuyển kiểu, xác thực dữ liệu hoặc SOAP Fault.', 'wsdl'),
  ];

  const extra = [
    question('socket-01', 'socket', 'TCP client gọi write() hai lần liên tiếp, mỗi lần 20 byte. Một lần read() phía server có thể trả kết quả nào?', [
      'Luôn nhận đúng 20 byte', 'Luôn nhận đủ 40 byte', 'Có thể nhận 12 byte và lần đọc sau nhận thêm', 'Luôn nhận một thông báo hoàn chỉnh vì TCP có ACK',
    ], 'C', 'TCP cung cấp luồng byte có thứ tự. Số lần write và read độc lập với ranh giới thông điệp của ứng dụng.'),
    question('socket-02', 'socket', 'Server TCP nhận JSON liên tiếp trên cùng socket. Chọn các cách để xác định ranh giới từng thông điệp.', [
      'Gửi số byte của payload trước từng JSON', 'Đọc một lần với buffer 8 KB rồi coi dữ liệu đó là một JSON',
      'Quy định mỗi JSON gọn nằm trên một dòng và đọc theo ký tự phân cách dòng', 'Bật TCP_NODELAY để TCP giữ ranh giới của từng write()',
    ], 'AC', 'Length prefix và quy ước JSON theo dòng là hai kiểu framing ở tầng ứng dụng. Kích thước buffer và TCP_NODELAY điều khiển các khía cạnh khác.'),
    question('socket-03', 'socket', 'Socket TCP đang kết nối. read() trả -1 sau khi đã đọc hết dữ liệu còn lại. Diễn giải nào đúng nhất?', [
      'Đã hết luồng vào, thường do phía bên kia đóng chiều gửi', 'Đã hết thời gian chờ SO_TIMEOUT',
      'Kernel báo còn một byte cần đọc lại', 'Cần gọi accept() trên socket hiện tại để đọc tiếp',
    ], 'A', 'Java InputStream dùng -1 cho EOF. Timeout của socket đọc thông thường phát sinh SocketTimeoutException.'),
    question('socket-04', 'socket', 'Client UDP gửi lệnh thay đổi trạng thái qua mạng có mất gói. Chọn các cơ chế ứng dụng hữu ích khi cần retry an toàn.', [
      'Đặt cùng cổng đích cho mọi lần gửi để tự động khử trùng', 'Gán mã yêu cầu và để server nhận ra yêu cầu lặp',
      'Có phản hồi xác nhận cùng timeout và retry hữu hạn phía client', 'Dựa vào UDP checksum để bảo đảm lệnh chỉ thực thi một lần',
    ], 'BC', 'ACK và retry xử lý việc thất lạc. Mã yêu cầu giúp server nhận ra trường hợp đã thực thi nhưng ACK cũ bị mất.'),
    question('socket-05', 'socket', 'Một tên miền trả về nhiều địa chỉ IP và server đang mở port 9000. Chọn các phát biểu đúng.', [
      'DNS luôn gắn port 9000 vào địa chỉ IPv4 trả về', 'Một địa chỉ IP chỉ có thể chạy một ứng dụng lắng nghe',
      'InetAddress.getAllByName() có thể trả nhiều địa chỉ cho cùng một tên', 'Client dùng địa chỉ IP đích và cổng để xác định endpoint TCP',
    ], 'CD', 'Phân giải tên có thể cho nhiều địa chỉ. TCP dùng địa chỉ và cổng của các endpoint cho kết nối.'),
    question('socket-06', 'socket', 'Server Java cần duy trì lắng nghe trong lúc trao đổi dữ liệu với các client đã kết nối. Chọn các nhận định đúng.', [
      'accept() trả một Socket riêng cho kết nối vừa được chấp nhận', 'Socket trả về từ accept() được dùng để lắng nghe mọi kết nối còn lại',
      'Đóng socket của một client để kết thúc phiên của client đó', 'ServerSocket có thể tiếp tục accept() các kết nối mới',
    ], 'ACD', 'ServerSocket giữ vai trò lắng nghe, còn mỗi Socket đã accept đại diện cho một kết nối đang phục vụ.'),
    question('socket-07', 'socket', 'Server UDP đọc vào DatagramPacket có vùng nhận 512 byte, trong khi bên gửi gửi một datagram 900 byte. Điều gì có thể xảy ra ở Java?', [
      'Phần còn lại tự xuất hiện ở lần receive() sau với cùng địa chỉ nguồn', 'Dữ liệu của datagram bị cắt theo dung lượng vùng nhận',
      'Kernel tự tăng kích thước mảng đã truyền vào thành 900 byte', 'Gói chuyển thành TCP để bảo toàn payload',
    ], 'B', 'Một receive() nhận một datagram. Nếu vùng nhận quá ngắn, phần vượt quá bị cắt.'),
    question('socket-08', 'socket', 'TCP server cần giới hạn thời gian mỗi client có thể chờ trong một lời gọi đọc blocking. Thiết lập nào phù hợp trên Socket?', [
      'setTcpNoDelay(true)', 'setKeepAlive(true)', 'setSoLinger(true, 2)', 'setSoTimeout(milliseconds)',
    ], 'D', 'SO_TIMEOUT giới hạn thời gian chờ cho lời gọi đọc blocking. Keepalive, Nagle và linger áp dụng cho các cơ chế khác.'),

    question('io-01', 'concurrency', 'Ứng dụng gửi tên có dấu bằng UTF-8 nhưng server giải mã bằng charset mặc định khác. Chọn các biện pháp đúng.', [
      'Chuyển sang DataInputStream.readInt() để tự nhận diện Unicode', 'Quy định UTF-8 rõ ràng ở cả phía mã hóa và giải mã',
      'Tăng kích thước buffer để tự đồng bộ charset', 'Nếu dùng length prefix theo byte, tính độ dài sau khi mã hóa UTF-8',
    ], 'BD', 'Charset phải thống nhất. Một ký tự có thể chiếm nhiều byte nên độ dài payload cần tính theo mảng byte đã mã hóa.'),
    question('io-02', 'concurrency', 'Client và server đều đọc bằng readLine(). Client viết một thông báo chưa kết thúc dòng vào BufferedWriter rồi giữ socket mở. Chọn những việc cần làm để server nhận ngay một dòng.', [
      'Ghi ký tự kết thúc dòng theo quy ước', 'Chỉ tăng SO_RCVBUF ở server', 'Flush writer sau khi ghi', 'Gọi readLine() hai lần liên tiếp để đẩy dữ liệu đi',
    ], 'AC', 'Dấu kết thúc giúp readLine() xác định ranh giới. Flush đẩy dữ liệu đã đệm xuống luồng bên dưới.'),
    question('io-03', 'concurrency', 'Trong Java, hai biến cùng tham chiếu một đối tượng Thread chưa chạy. Gọi t.run() trực tiếp cho kết quả gì?', [
      'Khởi tạo một luồng hệ điều hành mới', 'Chạy thân run() trên luồng đang gọi', 'Bắt buộc ném IllegalThreadStateException', 'Tương đương gọi t.start() rồi t.join()',
    ], 'B', 'run() gọi trực tiếp là lời gọi phương thức bình thường. start() mới yêu cầu JVM khởi chạy thread.'),
    question('io-04', 'concurrency', 'Nhiều consumer chờ một buffer rỗng trong Java. Khi có dữ liệu mới, cách dùng wait()/notifyAll() nào đúng?', [
      'Gọi wait() ngoài synchronized để giải phóng monitor sớm hơn', 'Dùng if vì đã được đánh thức thì chắc chắn còn dữ liệu',
      'Chờ trong vòng while kiểm tra điều kiện và giữ monitor tương ứng', 'Khi thay đổi điều kiện, đánh thức các luồng chờ trên cùng monitor',
    ], 'CD', 'Các luồng được đánh thức phải kiểm tra lại điều kiện vì có thể thức giả hoặc một consumer khác đã lấy dữ liệu.'),
    question('io-05', 'concurrency', 'Hàng đợi công việc tăng liên tục trong khi worker đã bão hòa. Chọn các cách giảm độ trễ do chờ đợi.', [
      'Đặt hàng đợi có giới hạn và phản hồi quá tải sớm', 'Giảm tốc độ nhận việc hoặc áp dụng backpressure ở upstream',
      'Đặt deadline để bỏ việc đã hết hạn nếu chính sách cho phép', 'Tăng hàng đợi lên vô hạn để độ trễ luôn thấp',
    ], 'ABC', 'Giới hạn hàng đợi và tốc độ nhận giúp tránh tích lũy việc. Deadline ngăn worker dành thời gian cho yêu cầu đã mất giá trị.'),
    question('io-06', 'concurrency', 'Handler asyncio dùng time.sleep(2) để chờ. Thay đổi nào cho phép các coroutine khác trên cùng event loop chạy trong lúc đợi?', [
      'Đặt time.sleep(2) trong một hàm async rồi gọi trực tiếp', 'Tăng số task chạy đồng thời trên cùng loop',
      'Sử dụng await asyncio.sleep(2)', 'Thêm await trước time.sleep(2)',
    ], 'C', 'asyncio.sleep() nhường event loop trong khi chờ. time.sleep() dừng luồng đang gọi.', 'asyncio'),
    question('io-07', 'concurrency', 'Ba yêu cầu I/O submit gần nhau và completion đến theo thứ tự khác. Chọn các phát biểu đúng khi dùng io_uring.', [
      'Dùng thứ tự xuất hiện của CQE để nhận ra yêu cầu tương ứng trong mọi trường hợp', 'Đặt mã riêng trong user_data cho từng yêu cầu cần theo dõi',
      'Có thể tra trạng thái ứng dụng bằng user_data đọc từ CQE', 'Gán cùng user_data cho cả ba yêu cầu là đủ để phân biệt chúng',
    ], 'BC', 'Mã nhận diện ổn định giúp liên kết completion với yêu cầu kể cả khi hoàn tất khác thứ tự submit.', 'uring'),
    question('io-08', 'concurrency', 'Hai worker cùng tăng biến đếm dùng chung bằng count++ và tổng thu được bị thiếu. Cách xử lý nào phù hợp?', [
      'Dùng AtomicInteger.incrementAndGet() cho bộ đếm chung', 'Dùng volatile cho count rồi giữ nguyên count++',
      'Chỉ thực hiện count++ khi giữ cùng một lock ở cả hai worker', 'Thêm Thread.yield() trước mọi lần cập nhật',
    ], 'AC', 'count++ gồm đọc, tính và ghi. AtomicInteger hoặc một lock chung bảo vệ toàn bộ thao tác cập nhật.'),

    question('transport-01', 'transport', 'Một QUIC server nhận 1.200 byte từ địa chỉ chưa xác thực và đã gửi 2.800 byte tới địa chỉ đó. Nếu chưa nhận thêm dữ liệu, server còn được gửi tối đa bao nhiêu byte?', [
      '400 byte', '800 byte', '1.200 byte', '3.600 byte',
    ], 'B', 'Ngân sách gửi tổng cộng là 3 × 1.200 = 3.600 byte. Phần còn lại sau 2.800 byte là 800 byte.', 'quic'),
    question('transport-02', 'transport', 'Client QUIC chuẩn bị một UDP datagram có Initial với payload 1.070 byte. Chọn các nhận định đúng.', [
      'Đã đủ vì tiêu đề IP cũng được tính vào 1.200 byte', 'Mốc áp dụng cho UDP payload của datagram chứa Initial',
      'Có thể thêm PADDING để đạt tối thiểu 1.200 byte', 'Yêu cầu chỉ tồn tại khi sử dụng IPv6',
    ], 'BC', 'RFC 9000 tính UDP payload. Header IP và header UDP nằm ngoài payload này.', 'quic'),
    question('transport-03', 'transport', 'Bên nhận TCP đọc chậm nên quảng bá cửa sổ nhận nhỏ, trong khi mạng không ghi nhận dấu hiệu tắc nghẽn. Cơ chế nào đang trực tiếp giới hạn lượng dữ liệu gửi?', [
      'Kiểm soát lưu lượng theo receive window', 'Kiểm soát tắc nghẽn chỉ dựa vào cwnd', 'Tái truyền toàn bộ dữ liệu từ đầu', 'Tăng MTU khi ACK về chậm',
    ], 'A', 'Receive window phản ánh dung lượng phía nhận. Congestion window do bên gửi điều chỉnh theo điều kiện mạng.'),
    question('transport-04', 'transport', 'Chọn các nhận định đúng khi so sánh CUBIC và Reno ở pha congestion avoidance.', [
      'CUBIC cố định cwnd cho tới khi đóng kết nối', 'CUBIC dùng hàm bậc ba theo thời gian kể từ lần giảm cửa sổ',
      'Mọi lần tăng RTT đều bắt buộc khiến CUBIC giảm cwnd', 'CUBIC có vùng thân thiện với Reno',
    ], 'BD', 'Cấu trúc hàm bậc ba định hình tốc độ tăng cửa sổ của CUBIC. Vùng TCP-friendly giúp bảo đảm tăng trưởng thân thiện với Reno.', 'cubic'),
    question('transport-05', 'transport', 'Với cùng sự kiện tăng delay trong slow start, mục tiêu chính của HyStart++ là gì?', [
      'Đổi từ TCP sang UDP ngay khi thấy delay tăng', 'Tăng cwnd nhanh hơn đến khi có mất gói',
      'Phát hiện nguy cơ vượt khả năng đường truyền và chuyển sang tăng trưởng thận trọng hơn', 'Tăng receive window bằng cách sửa ACK của bên nhận',
    ], 'C', 'HyStart++ dùng dấu hiệu tăng RTT để chuyển sang Conservative Slow Start trước khi quyết định chuyển sang congestion avoidance.', 'hystart'),
    question('transport-06', 'transport', 'Ứng dụng dùng hai stream QUIC trong một kết nối. Dữ liệu bị mất chỉ thuộc stream A. Chọn các nhận định đúng.', [
      'QUIC vẫn giữ thứ tự byte trong stream A', 'Stream B luôn phải chờ dữ liệu thiếu của A dù B đã nhận đủ các byte trước đó',
      'Stream B có thể tiếp tục bàn giao dữ liệu đã nhận theo thứ tự của chính B', 'Mỗi stream bắt buộc tạo thêm một socket UDP',
    ], 'AC', 'QUIC có thứ tự riêng cho từng stream. Các stream vẫn chia sẻ giới hạn tắc nghẽn của kết nối.', 'quic'),

    question('multicast-01', 'multicast', 'Máy có Ethernet và Wi-Fi. Ứng dụng muốn tham gia nhóm multicast qua Ethernet. Chọn các thông tin cần chỉ định cho joinGroup(SocketAddress, NetworkInterface).', [
      'Địa chỉ nhóm multicast', 'Địa chỉ IP loopback làm nhóm mặc định', 'Đối tượng NetworkInterface của Ethernet', 'Địa chỉ broadcast của Wi-Fi',
    ], 'AC', 'Thao tác join xác định cả nhóm và giao diện nhận. Slide NIC & Multicast trang 9 minh họa overload nhận địa chỉ và NetworkInterface.'),
    question('multicast-02', 'multicast', 'Sender Java phát UDP multicast với TTL = 1. Receiver ở subnet kế tiếp không thấy dữ liệu. Chọn các nhận định phù hợp.', [
      'TTL = 1 thường giới hạn gói trong subnet đầu tiên', 'Chỉ cần tăng số port UDP để gói vượt router',
      'Muốn qua subnet phải có cấu hình multicast routing phù hợp và TTL đủ lớn', 'Receiver có thể tăng TTL của gói đã bị router loại bằng joinGroup()',
    ], 'AC', 'TTL suy giảm qua router. Việc nhận được gói trên subnet khác còn phụ thuộc vào hỗ trợ phân phối multicast trên đường đi.'),
    question('multicast-03', 'multicast', 'Hai encoder gửi cùng group 232.5.5.5 và cùng port UDP từ hai địa chỉ IP khác nhau. Player SSM muốn chỉ xem encoder thứ hai. Cấu hình đúng là gì?', [
      'Chỉ đăng ký G rồi chọn encoder theo thời điểm gói đến', 'Đăng ký (G, port) mà bỏ qua IP nguồn là đủ để lọc',
      'Đổi địa chỉ IP đích thành IP unicast của encoder thứ hai', 'Đăng ký kênh (IP của encoder thứ hai, G) và lắng nghe đúng cổng UDP',
    ], 'D', 'Đăng ký SSM xác định nguồn S và nhóm G. Port UDP xác định ứng dụng nhận trong lưu lượng đã được chuyển đến.', 'ssm'),
    question('multicast-04', 'multicast', 'Một sender phát 1 Mbps tới 100 receiver. Giả sử multicast được hỗ trợ đầy đủ, lợi ích băng thông chủ yếu đến từ đâu?', [
      'Sender gửi 100 bản sao nhưng router tự nén chúng ở mỗi hop', 'Sender phát một luồng và mạng chỉ nhân bản tại các nhánh phân phối cần thiết',
      'Multicast gửi broadcast toàn Internet rồi mọi mạng tự lọc tại NIC', 'Receiver đợi đủ 100 bản sao rồi chọn một bản để xử lý',
    ], 'B', 'Các receiver chia sẻ những đoạn đường chung của cây phân phối. Router nhân bản khi đường đi thực sự rẽ nhánh.'),
    question('multicast-05', 'multicast', 'Sau khi receiver gọi leaveGroup(), sender vẫn gửi đến nhóm và một receiver khác vẫn đang tham gia. Chọn các phát biểu đúng.', [
      'Sender phải dừng vì mọi leaveGroup đều xóa luôn địa chỉ nhóm', 'Các receiver còn tham gia vẫn có thể nhận gói',
      'Receiver đã rời luôn bị mất khả năng nhận UDP unicast trên NIC đó', 'Việc một receiver rời nhóm không tự đóng socket của sender',
    ], 'BD', 'Rời nhóm thay đổi trạng thái tham gia của phía nhận. Sender và các receiver khác có phiên hoạt động riêng.'),

    question('load-01', 'load', 'Health check đang đánh dấu backend UP và có fall = 3. Chuỗi kiểm tra tiếp theo là lỗi, lỗi, thành công, lỗi, lỗi. Trạng thái cuối là gì?', [
      'DOWN vì đã có tổng cộng bốn lỗi', 'DOWN ngay từ lần lỗi đầu', 'Vẫn UP vì chưa có ba lỗi liên tiếp', 'UP chỉ nếu rise = 1, không liên quan đến fall',
    ], 'C', 'Lần thành công ngắt chuỗi thất bại. Chuỗi dài nhất trong tình huống này chỉ có hai lỗi liền nhau.', 'haproxy'),
    question('load-02', 'load', 'Backend đã DOWN, rise = 2, và lần lượt có OK, lỗi, OK, OK. Khi nào backend được đưa lại vào tập phục vụ?', [
      'Ngay lần kiểm tra thứ nhất', 'Ở lần thứ ba vì tổng cộng đã có hai lần OK', 'Phải đợi thêm hai lần OK sau chuỗi trên', 'Ở lần thứ tư vì vừa đạt hai lần OK liên tiếp',
    ], 'D', 'Rise tính chuỗi thành công liên tiếp. Lần kiểm tra thứ hai bị lỗi nên ngắt chuỗi OK trước đó.', 'haproxy'),
    question('load-03', 'load', 'Ba backend có cùng sức chứa, mỗi request giữ riêng một kết nối cho tới khi hoàn tất. Backend X bất ngờ chậm nhưng vẫn qua health check. Chọn các nhận định hợp lý.', [
      'Số kết nối đang mở tại X có thể tăng', 'Round-robin chắc chắn giảm tỷ lệ gửi tới X vì tự đo độ trễ',
      'Least connections có thể gửi ít yêu cầu mới hơn tới X khi kết nối tích tụ', 'Chỉ cần kiểm tra tổng request/giây để kết luận độ trễ của X giảm',
    ], 'AC', 'Backend chậm giữ kết nối lâu hơn. Chính sách nhìn số kết nối hiện tại có thể tránh backend đang tích tụ việc.'),
    question('load-04', 'load', 'Trong 1.000 request, 20 request mất 1 giây còn 980 request mất 20 ms. Chỉ số nào phản ánh rõ nhóm request chậm này?', [
      'p50', 'p99', 'Số lần health check thành công', 'Danh sách cổng lắng nghe của backend',
    ], 'B', 'Vì 2% request mất 1 giây, phân vị 99 nằm trong nhóm chậm. Trung vị vẫn khoảng 20 ms.'),
    question('load-05', 'load', 'Benchmark round-robin và P2C cho kết quả trái chiều ở hai lần chạy. Chọn các thay đổi giúp so sánh có kiểm soát.', [
      'Dùng cùng mẫu tải và cùng cấu hình backend cho hai thuật toán', 'Cho một thuật toán dùng traffic nhẹ hơn để hoàn tất sớm',
      'Báo cáo p99, tỷ lệ lỗi và tải theo backend bên cạnh throughput', 'Có giai đoạn warm-up và lặp thử nghiệm để quan sát biến thiên',
    ], 'ACD', 'Giữ các biến khác ổn định làm kết quả dễ so sánh. Lặp thử và ghi nhiều chỉ số giúp phát hiện chênh lệch ngoài throughput.'),
    question('load-06', 'load', 'P2C lấy ngẫu nhiên hai backend A và B có số request đang xử lý lần lượt là 8 và 3. Dùng số request đang xử lý làm tiêu chí, chọn hành động đúng.', [
      'Chọn A vì có nhiều request đang chạy hơn', 'Bắt buộc quét toàn bộ backend để bảo đảm A hoặc B là ít tải nhất toàn cụm',
      'Chọn B vì là backend ít tải hơn trong hai ứng viên', 'Gửi đồng thời request đến cả A và B trong mọi trường hợp',
    ], 'C', 'Power of Two Choices so sánh hai ứng viên đã lấy mẫu và chọn ứng viên nhẹ tải hơn theo thước đo được cấu hình.'),

    question('rmi-01', 'distributed', 'Client RMI biết tên dịch vụ trong Registry. Chọn các nhận định đúng về lookup().', [
      'Lookup tìm tham chiếu từ xa gắn với tên đã đăng ký', 'Lookup tự khởi động lại mọi dịch vụ đã dừng',
      'Sau lookup, client dùng tham chiếu nhận được để gọi phương thức từ xa', 'Lookup thay thế toàn bộ các lời gọi phương thức nghiệp vụ sau đó',
    ], 'AC', 'Registry giúp tìm tham chiếu tới remote object. Client dùng tham chiếu đó để gọi các phương thức đã khai báo trong remote interface.'),
    question('rmi-02', 'distributed', 'Client gửi một DTO Serializable thông thường qua RMI và server sửa thuộc tính trên đối tượng nhận được. Chọn kết quả phù hợp.', [
      'Client tự thấy thuộc tính đổi vì hai JVM chia sẻ heap', 'Đối tượng được truyền theo giá trị, phía server sửa bản riêng',
      'RMI chỉ nhận kiểu nguyên thủy nên lời gọi chắc chắn thất bại', 'Registry tự đồng bộ mọi thay đổi của DTO',
    ], 'B', 'Serializable thông thường được truyền theo giá trị. Đối tượng Remote đã export có cơ chế truyền qua tham chiếu từ xa.'),
    question('rmi-03', 'distributed', 'Thiết kế remote interface trong Java RMI. Chọn các yêu cầu phù hợp với phương thức gọi từ xa.', [
      'Interface kế thừa java.rmi.Remote', 'Tất cả phương thức bắt buộc trả về void',
      'Client bắt buộc gọi từ cùng tiến trình với server', 'Phương thức khai báo RemoteException hoặc lớp cha phù hợp của nó',
    ], 'AD', 'Remote đánh dấu giao diện từ xa. RemoteException giúp phía gọi xử lý lỗi trong truyền thông hoặc thực thi lời gọi từ xa.'),
    question('rmi-04', 'distributed', 'Client nhận lỗi truyền thông trong khi thực hiện một lời gọi RMI thay đổi dữ liệu. Chọn cách xử lý an toàn khi cân nhắc gửi lại.', [
      'Coi chắc chắn server chưa thực hiện thay đổi', 'Xác định thiết kế idempotent hoặc gửi kèm mã yêu cầu chống thực thi lặp',
      'Kiểm tra trạng thái bằng mã nghiệp vụ trước khi gửi lại thao tác có tác dụng phụ', 'Gọi lại vô hạn vì RMI tự bảo đảm chỉ thực thi một lần qua mọi lớp retry',
    ], 'BC', 'Lỗi truyền thông có thể xảy ra sau khi server đã xử lý. Đối chiếu trạng thái hoặc khử trùng giúp tránh lặp thao tác.'),
    question('chord-01', 'distributed', 'Vòng Chord có các nút 3, 9 và 14 trong không gian ID 0–15. Theo quy tắc tìm successor theo chiều tăng ID, key 15 thuộc nút nào?', [
      'Nút 14', 'Nút 9', 'Nút 3', 'Không nút nào vì không có ID 15',
    ], 'C', 'Từ 15 đi tiếp theo chiều tăng trên vòng sẽ quay về 0. Nút đang tồn tại đầu tiên gặp được là 3.', 'chord'),
    question('chord-02', 'distributed', 'Chọn các nhận định đúng về finger table và successor list trong Chord.', [
      'Finger table cung cấp các bước nhảy xa để tra cứu hiệu quả hơn', 'Có finger table thì mọi lookup đều chỉ cần một hop',
      'Successor list chứa vài successor liên tiếp để có phương án khi nút lân cận lỗi', 'Successor list bắt buộc chứa tất cả ID và giá trị trong hệ thống',
    ], 'AC', 'Finger table giúp định tuyến. Successor list phục vụ khả năng duy trì vòng khi một số nút gần bị lỗi.', 'chord'),

    question('http-01', 'protocols', 'HTTP/1.1 client cần tải nhiều tài nguyên liên tiếp từ cùng server. Chọn các phát biểu đúng về persistent connection.', [
      'Có thể tái sử dụng một kết nối TCP cho nhiều request', 'Mỗi request bắt buộc mở thêm một TCP connection',
      'Server hoặc client có thể báo đóng kết nối bằng Connection: close', 'Tái sử dụng TCP tự động biến HTTP thành giao thức lưu phiên người dùng',
    ], 'AC', 'Kết nối duy trì làm giảm chi phí mở TCP lặp lại. Trạng thái ứng dụng như đăng nhập được quản lý riêng.'),
    question('http-02', 'protocols', 'HTTP response có Content-Length: 1200 nhưng kết nối đóng sau khi client nhận 1.000 byte body. Client nên diễn giải thế nào?', [
      'Body đã hoàn chỉnh vì TCP đã đóng đúng cách', 'Độ dài công bố chỉ tính cho header',
      'Tự chèn thêm 200 byte rỗng và sử dụng như dữ liệu hợp lệ', 'Response bị thiếu dữ liệu so với độ dài được công bố',
    ], 'D', 'Content-Length cho biết số byte nội dung của response trong trường hợp này. Đóng kết nối sớm khiến thông điệp chưa hoàn chỉnh.'),
    question('http-03', 'protocols', 'Client timeout khi gửi yêu cầu HTTP. Chọn các nhận định đúng khi thiết kế cơ chế tự động retry.', [
      'Có thể chọn GET hoặc PUT đúng ngữ nghĩa để yêu cầu có tính idempotent',
      'POST tạo đơn hàng mặc định idempotent vì chạy trên TCP', 'Có thể thêm idempotency key cho POST nếu server hỗ trợ',
      'Timeout bảo đảm backend chưa nhận yêu cầu',
    ], 'AC', 'Idempotency nói về hiệu ứng mong muốn khi một yêu cầu được lặp. Với POST tạo đơn, ứng dụng có thể quản lý mã chống trùng.', 'http'),
    question('http-04', 'protocols', 'Server HTTP đã xử lý HEAD /report thành công. Chọn cách trả về phù hợp.', [
      'Gửi toàn bộ report nhưng bỏ status line', 'Trả status và header tương ứng, bỏ phần body',
      'Luôn trả 404 vì HEAD chỉ dùng được với thư mục gốc', 'Đổi request thành SMTP DATA',
    ], 'B', 'HEAD cung cấp metadata của tài nguyên theo ngữ nghĩa tương tự GET nhưng response không chứa body.', 'http'),
    question('smtp-01', 'protocols', 'Client SMTP gửi thư có Bcc. Phát biểu nào đúng về danh sách người nhận dùng để định tuyến thư?', [
      'Máy chủ chỉ đọc header Subject để xác định đích', 'Các địa chỉ chỉ nằm trong To của phần DATA',
      'Người nhận thực tế được đưa vào các lệnh RCPT TO của SMTP envelope', 'Địa chỉ nguồn kết nối tự động được dùng làm người nhận Bcc',
    ], 'C', 'SMTP dùng envelope để chọn người nhận. Header To, Cc và Bcc thuộc nội dung thư và có vai trò riêng.'),
    question('smtp-02', 'protocols', 'SMTP server phản hồi 450 cho một người nhận, và 550 cho người nhận khác do hộp thư không tồn tại. Chọn cách xử lý phù hợp.', [
      'Với 450, client có thể thử lại sau theo chính sách gửi', 'Với 550 trong tình huống này, báo lỗi vĩnh viễn cho người gửi',
      'Với 450, luôn coi thư đã đến hộp thư đích', 'Với 550, chắc chắn phải retry liên tục đến khi thành công',
    ], 'AB', 'Các mã 4xx biểu thị lỗi tạm thời trong SMTP. Mã 5xx cho biết lỗi vĩnh viễn đối với yêu cầu hiện tại.'),
    question('ftp-01', 'protocols', 'Client FTP nằm sau NAT và dùng passive mode để tải file. Chọn các phát biểu đúng.', [
      'Server nghe trên cổng dữ liệu và client chủ động mở kết nối đến cổng đó', 'Server kết nối ngược tới một cổng NAT chọn ở client',
      'Lệnh FTP và dữ liệu file dùng các kết nối có vai trò khác nhau', 'Kênh điều khiển bị thay bằng UDP khi tải file',
    ], 'AC', 'Passive FTP cho client chủ động mở cả kết nối điều khiển và kết nối dữ liệu; hai kết nối đảm nhận nhiệm vụ khác nhau.'),

    question('soap-01', 'service', 'Dịch vụ SOAP cần gửi thông tin xác thực kèm dữ liệu nghiệp vụ. Chọn các cách đặt thành phần phù hợp.', [
      'Đặt thông tin bảo mật giao thức trong SOAP Header', 'Đặt các tham số nghiệp vụ trong SOAP Body',
      'Dùng SOAP Envelope như phần tử bao ngoài của thông điệp', 'Đặt WSDL thay cho SOAP Body trong tất cả request nghiệp vụ',
    ], 'ABC', 'Envelope bao quanh thông điệp SOAP. Header chứa metadata và Body mang payload nghiệp vụ. Xem slide Web service trang 9.'),
    question('soap-02', 'service', 'Nhóm viết client muốn biết operation, kiểu dữ liệu và endpoint của một SOAP service trước khi tích hợp. Tài liệu nào phù hợp nhất?', [
      'WSDL', 'SMTP envelope', 'SAML Assertion', 'HTTP status 200',
    ], 'A', 'WSDL mô tả giao diện dịch vụ và cách truy cập. Các phần mô tả dữ liệu có thể dùng XML Schema.'),
    question('soap-03', 'service', 'Client SOAP bằng Python gọi service viết bằng Java. Chọn các điều kiện giúp hai phía tương tác đúng.', [
      'Hai phía bắt buộc có cùng classpath', 'Hai phía dùng cùng hợp đồng về operation và cấu trúc thông điệp',
      'Client gửi trực tiếp Java object serialization thay cho XML để bảo đảm tương thích', 'Binding và endpoint phía client phù hợp với mô tả dịch vụ',
    ], 'BD', 'Khả năng liên thông dựa trên hợp đồng và định dạng thông điệp chung. Slide Web service trang 4 nêu tính độc lập ngôn ngữ.'),
    question('soap-04', 'service', 'SOAP service cần nhận UsernameToken nhưng dữ liệu nghiệp vụ phải giữ nguyên schema. Vị trí phù hợp nhất cho token là gì?', [
      'Trong tên phương thức SOAP ở Body', 'Trong tài liệu XML Schema của request trên máy chủ',
      'Trong phần tử bảo mật của SOAP Header', 'Trong địa chỉ IP nguồn do router chèn',
    ], 'C', 'WS-Security đặt token bảo mật ở phần header, nơi cơ chế xác thực có thể xử lý riêng với nội dung nghiệp vụ.', 'ws'),
    question('soap-05', 'service', 'SOAP client nhận được một thông điệp Fault. Chọn nhận định đúng.', [
      'Fault cung cấp thông tin lỗi theo cấu trúc SOAP', 'Ứng dụng nên kiểm tra Fault khi xử lý response để phân biệt với payload thành công',
      'Fault là phần định nghĩa operation của WSDL', 'Fault chỉ xuất hiện trong gói tin DNS',
    ], 'AB', 'Fault mô tả lỗi trong một thông điệp SOAP. Client có thể dùng mã và chi tiết để xử lý hoặc báo lỗi.'),
    question('mvc-01', 'service', 'Trong ứng dụng MVC, người dùng bấm nút đổi bộ lọc danh sách mà không sửa dữ liệu gốc. Vai trò nào tiếp nhận thao tác và điều phối cập nhật?', [
      'JDBC Driver', 'Controller', 'View phải quản lý trực tiếp toàn bộ quy tắc nghiệp vụ', 'Model bắt buộc đọc sự kiện chuột của hệ điều hành',
    ], 'B', 'Controller tiếp nhận thao tác và điều phối xử lý. View trình bày danh sách và Model cung cấp dữ liệu hoặc nghiệp vụ.'),
    question('mvc-02', 'service', 'Một ứng dụng MVC cần thêm View dạng bảng bên cạnh View dạng biểu đồ cho cùng dữ liệu. Chọn các thay đổi phù hợp.', [
      'Sao chép dữ liệu và mọi quy tắc nghiệp vụ vào từng View', 'Cho hai View dùng cùng Model hoặc cùng dữ liệu đã được chuẩn hóa',
      'Giữ các quy tắc nghiệp vụ dùng chung ở Model', 'Để mỗi View tự cập nhật JDBC và quyết định quy tắc giá riêng',
    ], 'BC', 'Việc tách Model khỏi trình bày cho phép nhiều View biểu diễn cùng trạng thái và tái sử dụng nghiệp vụ.'),

    question('jdbc-01', 'jdbc', 'Ứng dụng JDBC tra cứu theo mã sinh viên do người dùng nhập. Chọn các thao tác đúng để tách dữ liệu đầu vào khỏi cấu trúc truy vấn.', [
      'Khai báo placeholder ? ở điều kiện truy vấn', 'Nối nguyên đầu vào vào chuỗi câu SQL sau khi chuẩn hóa khoảng trắng',
      'Dùng PreparedStatement.setString() để gắn mã vào placeholder', 'Mở hai Connection trước khi thực thi Statement',
    ], 'AC', 'PreparedStatement cho phép gắn giá trị vào placeholder bằng API. Cấu trúc SQL được khai báo tách biệt với mã đầu vào.'),
    question('jdbc-02', 'jdbc', 'ResultSet vừa được trả về từ executeQuery(). Chọn các phát biểu đúng khi đọc cột thứ nhất của hàng đầu tiên.', [
      'Dùng getString(0) để đọc cột đầu tiên', 'Gọi next() để đặt con trỏ vào hàng đầu tiên nếu có',
      'Chỉ số cột đầu tiên là 1', 'Gọi close() trước khi truy cập dữ liệu của hàng',
    ], 'BC', 'Con trỏ ban đầu nằm trước hàng đầu tiên. Chỉ số cột của ResultSet bắt đầu từ 1. Xem slide JDBC trang 9.'),
    question('jdbc-03', 'jdbc', 'Chuyển tiền cần trừ một tài khoản rồi cộng tài khoản khác bằng hai câu UPDATE. Khi câu thứ hai thất bại, chọn các xử lý bảo toàn tính nguyên tử.', [
      'Tắt auto-commit cho giao dịch này', 'Thực hiện cả hai UPDATE trên cùng Connection',
      'Gọi rollback nếu một UPDATE thất bại', 'Gọi commit ngay sau câu trừ tiền rồi chạy câu cộng tiền',
    ], 'ABC', 'Cả hai thay đổi cần chung phạm vi giao dịch. Commit sau khi cả hai thành công hoặc rollback khi giao dịch thất bại.'),
    question('jdbc-04', 'jdbc', 'Pool JDBC đã hết kết nối rảnh và đang đạt kích thước tối đa. connectionTimeout của HikariCP chủ yếu giới hạn thời gian nào?', [
      'Thời gian máy chủ cho phép thực thi một câu SELECT', 'Tuổi tối đa của mọi kết nối vật lý',
      'Thời gian giữ DNS cache của JVM', 'Thời gian luồng gọi chờ lấy được kết nối từ pool',
    ], 'D', 'connectionTimeout là hạn chờ mượn kết nối. Query timeout và maxLifetime áp dụng cho phần khác của vòng đời.', 'hikari'),
    question('jdbc-05', 'jdbc', 'DB failover đổi IP của hostname, nhưng ứng dụng đang giữ các TCP connection từ trước. Chọn các nhận định đúng.', [
      'Các kết nối TCP đang mở tự chuyển endpoint khi TTL DNS hết hạn', 'Pool cần bỏ các phiên hỏng để thiết lập phiên vật lý mới',
      'Kết nối mới có thể cần phân giải hostname sang IP của node mới', 'Tăng connectionTimeout luôn khiến hostname đổi IP nhanh hơn',
    ], 'BC', 'TCP đang mở gắn với endpoint cũ. Tạo lại kết nối vật lý cho phép sử dụng kết quả DNS mới khi cache đã được làm mới.'),
    question('jdbc-06', 'jdbc', 'Ứng dụng quên đóng Connection lấy từ pool sau truy vấn. Sau một lúc các request mới chờ vô hạn hoặc timeout. Cách sửa phù hợp nhất?', [
      'Dùng try-with-resources để trả kết nối về pool ngay sau khi dùng', 'Tăng maxLifetime để các luồng đang chờ lấy được kết nối ngay',
      'Lưu một Connection duy nhất trong biến toàn cục cho mọi request đồng thời', 'Chỉ đóng ResultSet và giữ Connection đã mượn cho tới khi JVM dừng',
    ], 'A', 'Đóng Connection đi qua proxy của pool thường trả phiên về pool. try-with-resources hoạt động cả khi truy vấn phát sinh ngoại lệ.'),
    question('jdbc-07', 'jdbc', 'Jdbc client nhận mất kết nối ngay khi gọi commit(). Chọn cách xử lý hạn chế lặp thao tác khi trạng thái giao dịch chưa rõ.', [
      'Coi chắc chắn giao dịch chưa commit và thực thi lại vô điều kiện', 'Ghi một mã giao dịch duy nhất để hỗ trợ đối chiếu hoặc chống trùng',
      'Đối chiếu kết quả trên một kết nối mới tới node có thẩm quyền trước khi thử lại', 'Chỉ đổi timeout truy vấn để xác định trạng thái commit cũ',
    ], 'BC', 'Lỗi mạng ở thời điểm commit có thể khiến client không biết kết quả. Định danh giao dịch giúp xác minh trước khi thực thi lại.'),
  ];

  const dayThree = [
    question('db3-01', 'transport', 'TLS cung cấp những đảm bảo bảo mật chính nào cho kết nối?', [
      'Bảo mật dữ liệu, toàn vẹn dữ liệu và xác thực đầu cuối', 'Nén dữ liệu, cân bằng tải và cache',
      'Chống mất gói, sắp xếp thứ tự và kiểm soát nghẽn', 'Ẩn địa chỉ IP nguồn và đích của hai bên',
    ], 'A', 'TLS bảo vệ nội dung và phát hiện sửa đổi. HTTPS thường xác thực máy chủ, còn xác thực client bằng chứng chỉ là tùy chọn. IP vẫn cần cho định tuyến.', 'tls'),
    question('db3-02', 'multicast', 'IGMP snooping trên switch có tác dụng gì?', [
      'Chuyển IGMP thành PIM để định tuyến giữa các VLAN', 'Chặn mọi gói multicast đi vào switch',
      'Gán địa chỉ multicast cho host qua DHCP', 'Nghe thông điệp IGMP để chỉ chuyển multicast tới port có thành viên thay vì flood như broadcast',
    ], 'D', 'Switch học cổng có thành viên từng nhóm qua IGMP để giảm phát tràn. Cổng nối tới router multicast cũng có thể nhận lưu lượng.', 'igmp'),
    question('db3-03', 'socket', 'Những nguyên nhân nào có thể khiến receiver nhận gói DATA trùng lặp?', [
      'ACK bị mất nên sender timeout và gửi lại', 'UDP checksum phát hiện lỗi và kernel tự gửi lại gói',
      'RTO đặt nhỏ hơn RTT thực tế khiến sender retransmit sớm', 'Mạng hoặc thiết bị trung gian nhân bản datagram',
    ], 'ACD', 'Bản đầu đã tới nhưng ACK mất hoặc tới muộn đều có thể khiến bên gửi truyền lại. Mạng cũng có thể nhân bản gói. Checksum UDP chỉ kiểm tra lỗi.'),
    question('db3-04', 'distributed', 'Khi thiết kế một hệ thống chấm điểm tự động phân tán bằng RMI, tại sao nên định nghĩa các phương thức nghiệp vụ trong một Remote interface riêng thay vì chỉ viết trực tiếp trong lớp Server?', [
      'Vì Java RMI bắt buộc mọi lớp phải có interface mới biên dịch được, kể cả các lớp không remote',
      'Vì interface tự động tối ưu tốc độ mạng nhanh hơn lớp thường',
      'Interface cho phép client chỉ phụ thuộc vào hợp đồng phương thức, tách biệt với chi tiết triển khai cụ thể trên server, thuận tiện thay đổi/nâng cấp sau này',
      'Vì chỉ có interface mới được phép ném RemoteException, còn lớp thường thì không',
    ], 'C', 'Client cần biết chữ ký phương thức từ xa. Server có thể thay thuật toán chấm điểm mà vẫn giữ hợp đồng tương thích.', 'rmiSpec'),
    question('db3-05', 'distributed', 'CORBA là một công nghệ middleware phân tán có điểm khác biệt cơ bản nào so với RMI?', [
      'CORBA chỉ hoạt động trên một máy tính duy nhất, không hỗ trợ mạng', 'CORBA được thiết kế độc lập ngôn ngữ lập trình, trong khi RMI gắn liền với Java',
      'CORBA không có khái niệm interface trong khi RMI luôn cần interface', 'CORBA không thể giao tiếp qua giao thức TCP/IP',
    ], 'B', 'CORBA mô tả giao diện bằng IDL và ánh xạ sang nhiều ngôn ngữ. RMI thuần dùng giao diện Java. Xem slide 8. RMI trang 2.'),
    question('db3-06', 'load', 'Envoy có panic threshold: khi quá nhiều backend unhealthy (vd > 50%), LB gửi traffic tới mọi host bất kể trạng thái. Chọn các lý do đúng.', [
      'Tránh dồn toàn bộ tải vào số ít backend còn healthy khiến chúng sập dây chuyền', 'Để tăng tốc phát hiện backend lỗi',
      'Để buộc mọi backend khởi động lại', 'Health check có thể sai do lỗi chung (dependency hoặc chính hệ thống kiểm tra), fail-open giữ được một phần dịch vụ',
    ], 'AD', 'Trong cấu hình đề cho, chia tải rộng hơn có thể cứu các máy còn khỏe và tận dụng máy bị đánh dấu lỗi nhầm. Một số request vẫn có thể thất bại.', 'panic'),
    question('db3-07', 'concurrency', "Pool có 50 worker thread, mỗi request giữ thread trung bình 200 ms (chủ yếu chờ database). Theo Little's Law, throughput tối đa xấp xỉ bao nhiêu?", [
      '50 req/s', '250 req/s', '1.000 req/s', '10.000 req/s',
    ], 'B', '200 ms = 0,2 giây. Mỗi worker xử lý trung bình 5 request/s, nên 50 worker bận liên tục cho khoảng 250 request/s nếu không gặp giới hạn khác.'),
    question('db3-08', 'socket', 'Thiết kế daemon hệ thống nhận lệnh quản trị qua UDS thay cho TCP localhost. Chọn các quyết định đúng.', [
      'Đặt socket trong thư mục chỉ group quản trị truy cập được', 'Dùng abstract namespace để tận dụng phân quyền bằng chmod',
      'Kiểm tra UID của peer bằng SO_PEERCRED trước khi thực thi lệnh', 'Khi khởi động, thử connect file socket cũ; nếu ECONNREFUSED thì unlink rồi bind',
    ], 'ACD', 'UDS dạng pathname có quyền hệ thống tệp. Abstract socket không dùng chmod. Với D, giả định thư mục tin cậy, đã xác minh socket cũ thuộc dịch vụ và không có tiến trình khác đang khởi động.', 'uds'),
    question('db3-09', 'service', 'Cơ chế nào trong WS-ReliableMessaging giúp bên gửi biết được thông điệp đã được bên nhận nhận thành công hay chưa?', [
      'SOAP Header rỗng', 'Acknowledgment (xác nhận nhận)', 'UDDI publish response', 'WSDL binding response',
    ], 'B', 'SequenceAcknowledgement cho biết các số thứ tự đã nhận trong một chuỗi. Xác nhận nhận tin chưa chứng minh nghiệp vụ đã hoàn tất.', 'wsrm'),
    question('db3-10', 'distributed', 'Khi nhiều client đồng thời gọi phương thức trên cùng một remote object không đồng bộ hóa (synchronized) trên server, vấn đề nào có khả năng xảy ra?', [
      'RMI Registry sẽ tự động khóa toàn bộ đối tượng cho tới khi một client hoàn tất', 'Race condition dẫn tới dữ liệu trạng thái nội bộ của đối tượng bị sai lệch',
      'Không có vấn đề gì vì mỗi client luôn có một bản sao độc lập của remote object', 'Server sẽ tự động tạo activation group mới cho mỗi client',
    ], 'B', 'Hai lời gọi có thể cùng đọc giá trị 5 rồi cùng ghi 6 dù có hai lần tăng. Registry chỉ hỗ trợ tra cứu. Server phải bảo vệ thao tác cập nhật dùng chung.'),
    question('db3-11', 'concurrency', 'Chat server broadcast tới danh sách client dùng chung, các thread join/leave liên tục. Chọn các cách triển khai an toàn.', [
      'CopyOnWriteArrayList, phù hợp khi duyệt broadcast nhiều và thêm/xóa ít', 'ArrayList thường nếu chỉ accept thread thêm phần tử',
      'Collections.synchronizedList, với điều kiện duyệt iterator trong khối synchronized trên list', 'ConcurrentHashMap.newKeySet(), iterator weakly consistent không ném ConcurrentModificationException',
    ], 'ACD', 'Một luồng ghi vẫn có thể xung đột với luồng duyệt. CopyOnWrite an toàn nhưng tốn chi phí khi sửa nhiều. synchronizedList cần khóa lúc duyệt. newKeySet cho phép duyệt đồng thời.', 'collections'),
    question('db3-12', 'transport', 'Mạng doanh nghiệp chặn UDP 443. Trình duyệt xử lý thế nào để người dùng vẫn truy cập được?', [
      'Chuyển QUIC sang một port UDP ngẫu nhiên', 'Fallback sang HTTP/2 hoặc HTTP/1.1 trên TCP khi QUIC thất bại hoặc thua trong cuộc đua kết nối',
      'Tunnel QUIC bên trong ICMP', 'Báo lỗi và không tải trang',
    ], 'B', 'HTTP/3 dùng QUIC trên UDP. Nếu máy chủ cũng hỗ trợ HTTPS qua TCP, trình duyệt có thể dùng HTTP/2 hoặc HTTP/1.1 qua đường đó.', 'h3'),
    question('db3-13', 'multicast', 'Ứng dụng chỉ gửi dữ liệu multicast tới nhóm 239.1.1.1 có cần join nhóm đó không?', [
      'Có, nếu không join thì kernel từ chối sendto()', 'Có, vì router chỉ chấp nhận gói từ thành viên nhóm',
      'Có, để switch học được MAC của sender', 'Không, sender chỉ cần gửi tới địa chỉ nhóm; join chỉ cần cho phía nhận',
    ], 'D', 'Gửi chỉ cần chỉ định nhóm đích và cổng. Phía muốn nhận đăng ký thành viên trên giao diện thích hợp. Xem slide 7. NIC & Multicast trang 9–12.'),
    question('db3-14', 'transport', 'Congestion window (cwnd) trong TCP là gì?', [
      'Giới hạn phía sender về lượng dữ liệu chưa được ACK, điều chỉnh theo tình trạng mạng', 'Kích thước bộ đệm nhận do receiver quảng bá trong header',
      'Số lần retransmit tối đa trước khi đóng kết nối', 'Kích thước segment lớn nhất được thỏa thuận khi handshake',
    ], 'A', 'cwnd do bên gửi điều chỉnh theo tắc nghẽn. B mô tả cửa sổ nhận rwnd. MSS giới hạn lượng dữ liệu trong một segment.', 'reno'),
    question('db3-15', 'distributed', 'Mỗi phương thức khai báo trong Remote interface bắt buộc phải throws exception nào?', [
      'java.lang.Exception', 'java.io.IOException', 'java.rmi.NotBoundException', 'java.rmi.RemoteException',
    ], 'D', 'Đề mẫu chấm RemoteException, ngoại lệ đặc trưng của RMI. Đặc tả Java cũng cho phép khai báo lớp cha như IOException hoặc Exception. NotBoundException liên quan đến tên chưa đăng ký.', 'rmiSpec'),
  ];

  const topicGroups = {
    socket: [
      ['Địa chỉ, TCP & UDP', 'socket-04 socket-05 socket-06 socket-07 db3-03'],
      ['Ranh giới dữ liệu & Timeout', 'socket-01 socket-02 socket-03 socket-08'],
      ['ICMP, TTL & Raw socket', 'db2-01 db2-02'],
      ['Unix domain socket (UDS)', 'db3-08'],
    ],
    concurrency: [
      ['Java Stream & Thread', 'io-01 io-02 io-03 io-04 io-08 db2-05 db2-08'],
      ['Event loop & Quá tải', 'db-08 db-12 io-05 io-06 db2-12'],
      ['io_uring & Netty', 'db-01 db-09 io-07'],
      ['Worker pool & Collection dùng chung', 'db3-07 db3-11'],
    ],
    transport: [
      ['QUIC', 'db-02 transport-01 transport-02 transport-06 db2-07 db2-10 db3-12'],
      ['Cửa sổ TCP, Reno, CUBIC & HyStart', 'db-06 transport-03 transport-04 transport-05 db2-11 db3-14'],
      ['TLS & Forward secrecy', 'db2-04 db3-01'],
    ],
    multicast: [
      ['Địa chỉ, NIC & MulticastSocket', 'db-11 multicast-01 multicast-02 multicast-04 multicast-05 db2-13 db3-02 db3-13'],
      ['ASM & SSM', 'db-05 db-13 multicast-03'],
    ],
    load: [
      ['Health check', 'db-04 load-01 load-02 db3-06'],
      ['Chọn backend & Benchmark', 'db-07 load-03 load-04 load-05 load-06'],
    ],
    distributed: [
      ['Java RMI & CORBA', 'db-03 rmi-01 rmi-02 rmi-03 rmi-04 db3-04 db3-05 db3-10 db3-15'],
      ['Chord', 'db-10 chord-01 chord-02'],
      ['Consistent hashing & Vnode', 'db2-09'],
    ],
    protocols: [
      ['HTTP', 'http-01 http-02 http-03 http-04'],
      ['SMTP & FTP', 'smtp-01 smtp-02 ftp-01'],
    ],
    service: [
      ['SOA, SOAP, WSDL & WS-Security', 'db-14 soap-01 soap-02 soap-03 soap-04 soap-05 db2-14 db2-15 db3-09'],
      ['MVC', 'mvc-01 mvc-02'],
    ],
    jdbc: [
      ['Truy vấn & Giao dịch', 'jdbc-01 jdbc-02 jdbc-03 jdbc-07'],
      ['Connection pool & Failover', 'db-15 jdbc-04 jdbc-05 jdbc-06 db2-03 db2-06'],
    ],
  };
  const topics = chapters.flatMap(chapter => topicGroups[chapter.id].map(([name, ids], index) => ({
    id: `${chapter.id}-topic-${index + 1}`, chapter: chapter.id, name, ids: ids.split(' '),
  })));

  const sampleSets = [
    { id: 'daily', date: '2026-12-13', hash: 'de0ca0e36a1b3eeb952658604e1e4a771a595f2b4fc8d41639670e9bd34a568a', ids: dbLab.map(item => item.id) },
    { id: 'daily-2', date: '2026-12-15', hash: '38b135017c02b63c9bac230a3ae53610c5ed005531dddf60e055db878735e96a', ids: dayTwo.map(item => item.id) },
    { id: 'daily-3', date: '2026-12-17', hash: 'd745847a41a4118b8280653caae488a932c6a36017a091d98a7e6f9c73a5efe1', ids: dayThree.map(item => item.id) },
  ];
  return { chapters, topics, questions: [...dbLab, ...extra, ...dayTwo, ...dayThree], sampleSets, sources, letters };
})();
