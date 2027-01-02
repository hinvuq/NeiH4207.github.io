// Địa điểm gợi ý, viết riêng cho app này. Ghim ước chừng trong phạm vi một dãy phố.
// Dòng: [khóa, tên, loại, vĩ độ, kinh độ, số phút, mẹo, tên tiếng Anh cũ]
const AREAS = {
  pp: ['Phnom Penh', 'KH', [
    ['palace', 'Hoàng cung và Chùa Bạc', 'culture', 11.5638, 104.9301, 90, 'Vé khoảng 10 USD. Mặc áo có tay, quần hoặc váy qua gối. Có thể đóng khi có lễ của hoàng gia.'],
    ['river', 'Bờ sông Sisowath', 'sight', 11.5685, 104.9318, 60, 'Chỗ ngắm hoàng hôn nơi sông Tonlé Sap gặp Mekong.'],
    ['walk', 'Phố đi bộ Chaktomuk', 'town', 11.5665, 104.9322, 90, 'Dịp năm mới mở 31/12 đến 3/1, từ 18:00 đến 23:00. Có đồ ăn và biểu diễn. Ghim ước chừng.'],
    ['night', 'Chợ đêm Phsar Reatrey', 'food', 11.5741, 104.9272, 75, 'Mua đồ ăn rồi ngồi chiếu ở giữa chợ.'],
    ['s21', 'Bảo tàng Tuol Sleng (S-21)', 'culture', 11.5494, 104.9176, 120, 'Vé khoảng 5 USD, thuê thêm máy thuyết minh. Nội dung nặng nề; nên đi trước Choeung Ek.'],
    ['ek', 'Cánh đồng chết Choeung Ek', 'culture', 11.4840, 104.9023, 120, 'Vé khoảng 6 USD gồm máy thuyết minh. Cách trung tâm khoảng 15 km.'],
    ['museum', 'Bảo tàng Quốc gia Campuchia', 'culture', 11.5655, 104.9293, 90, 'Tượng Khmer thời Angkor quanh một sân vườn. Vé khoảng 10 USD.'],
    ['phnom', 'Chùa Wat Phnom', 'sight', 11.5761, 104.9232, 45, 'Ngọn đồi gắn với tên thành phố. Đi sáng sớm cho mát.'],
    ['thmei', 'Chợ Trung tâm (Phsar Thmei)', 'shop', 11.5696, 104.9211, 60, 'Mái vòm art deco màu vàng. Nhớ trả giá.'],
    ['russian', 'Chợ Nga (Toul Tom Poung)', 'shop', 11.5405, 104.9147, 90, 'Quà lưu niệm, vải và quán ăn bên trong. Đi trước buổi chiều muộn.'],
    ['bassac', 'Bassac Lane', 'food', 11.5530, 104.9298, 90, 'Hẻm nhỏ nhiều quán ăn và bar, đông dần sau 18:00.'],
    ['indep', 'Đài Độc lập', 'sight', 11.5564, 104.9282, 30, 'Lên đèn đẹp nhất sau khi trời tối.'],
    ['botum', 'Công viên Wat Botum', 'nature', 11.5592, 104.9326, 40, 'Người dân ra đi dạo và tập thể dục lúc chiều mát.'],
    ['factory', 'Factory Phnom Penh', 'cafe', 11.5232, 104.9311, 90, 'Xưởng may cũ thành khu sáng tạo, có cà phê và tranh tường.'],
    ['dach', 'Đảo lụa Koh Dach', 'nature', 11.6681, 104.9372, 180, 'Làng dệt lụa giữa sông Mekong. Đi phà và thuê xe đạp.'],
    ['pich', 'Koh Pich (Đảo Kim Cương)', 'town', 11.5474, 104.9400, 60, 'Khu đô thị mới ven sông, dạo buổi tối.'],
  ]],
  hn: ['Hà Nội', 'VN', [
    ['lake', 'Hồ Hoàn Kiếm và đền Ngọc Sơn', 'sight', 21.0307, 105.8524, 60, 'Qua cầu Thê Húc từ sớm, trước khi đông khách.', 'Hoàn Kiếm Lake and Ngọc Sơn Temple'],
    ['oldq', 'Phố cổ Hà Nội', 'town', 21.0341, 105.8510, 120, 'Mỗi phố mang tên nghề từng bán ở đó.', 'Old Quarter streets'],
    ['lit', 'Văn Miếu Quốc Tử Giám', 'culture', 21.0293, 105.8355, 75, 'Năm lớp sân; bia rùa ghi tên tiến sĩ xưa.', 'Temple of Literature'],
    ['mau', 'Lăng Chủ tịch Hồ Chí Minh', 'culture', 21.0368, 105.8347, 60, 'Chỉ viếng buổi sáng, mặc kín vai và gối.', 'Hồ Chí Minh Mausoleum'],
    ['cit', 'Hoàng thành Thăng Long', 'culture', 21.0345, 105.8402, 90, 'Đừng bỏ qua hầm chỉ huy thời chiến.', 'Imperial Citadel of Thăng Long'],
    ['hoa', 'Nhà tù Hỏa Lò', 'culture', 21.0253, 105.8465, 75, 'Nên thuê máy thuyết minh.', 'Hỏa Lò Prison'],
    ['tran', 'Chùa Trấn Quốc', 'sight', 21.0479, 105.8369, 40, 'Đẹp nhất lúc hoàng hôn trên Hồ Tây.', 'Trấn Quốc Pagoda'],
    ['giang', 'Cà phê Giảng', 'cafe', 21.0334, 105.8544, 40, 'Cà phê trứng, đi qua ngõ nhỏ rồi lên gác.', 'Café Giảng'],
    ['dong', 'Chợ Đồng Xuân', 'shop', 21.0382, 105.8496, 60, 'Hàng ăn nằm dọc ngõ bên hông chợ.', 'Đồng Xuân Market'],
    ['eth', 'Bảo tàng Dân tộc học', 'culture', 21.0405, 105.7987, 120, 'Có nhà sàn, nhà rông nguyên cỡ ngoài vườn.', 'Museum of Ethnology'],
  ]],
  nb: ['Ninh Bình', 'VN', [
    ['trang', 'Đi thuyền Tràng An', 'nature', 20.2528, 105.9155, 180, 'Khoảng ba tiếng chèo thuyền qua các hang.', 'Tràng An boat trip'],
    ['tam', 'Tam Cốc', 'nature', 20.2157, 105.9370, 120, 'Lúa chín vàng khoảng cuối tháng 5.'],
    ['mua', 'Hang Múa', 'sight', 20.2298, 105.9355, 90, 'Khoảng 500 bậc. Đi lúc mở cửa hoặc chiều muộn.', 'Múa Cave viewpoint'],
    ['bich', 'Chùa Bích Động', 'culture', 20.2176, 105.9165, 45, 'Ba ngôi chùa nhỏ nối nhau lên sườn núi.', 'Bích Động Pagoda'],
    ['hoalu', 'Cố đô Hoa Lư', 'culture', 20.2857, 105.9066, 60, 'Kinh đô thế kỷ 10, đường bằng, dễ đạp xe.', 'Hoa Lư ancient capital'],
    ['bai', 'Chùa Bái Đính', 'culture', 20.2760, 105.8652, 120, 'Rất rộng; nên đi xe điện một chiều.', 'Bái Đính Pagoda'],
  ]],
  hl: ['Hạ Long và Cát Bà', 'VN', [
    ['port', 'Cảng Tuần Châu', 'sight', 20.9243, 106.9866, 30, 'Phần lớn du thuyền rời bến gần trưa.', 'Tuần Châu harbour'],
    ['sung', 'Hang Sửng Sốt', 'nature', 20.8440, 107.0916, 60, 'Hang lớn nhất trên tuyến du thuyền thường đi.', 'Sửng Sốt Cave'],
    ['titop', 'Đảo Ti Tốp', 'sight', 20.8591, 107.0815, 60, 'Leo dốc ngắm toàn vịnh rồi xuống tắm biển.', 'Ti Tốp Island'],
    ['lan', 'Vịnh Lan Hạ', 'nature', 20.7600, 107.1000, 240, 'Núi đá như Hạ Long mà vắng thuyền hơn, hợp chèo kayak.', 'Lan Hạ Bay'],
    ['catba', 'Vườn quốc gia Cát Bà', 'nature', 20.7970, 106.9960, 180, 'Leo đỉnh Ngự Lâm; mang nhiều nước.', 'Cát Bà National Park'],
  ]],
  sp: ['Sa Pa', 'VN', [
    ['fan', 'Đỉnh Fansipan', 'nature', 22.3033, 103.7750, 240, 'Cáp treo gần tới đỉnh; quanh năm đều lạnh.', 'Fansipan summit'],
    ['cat', 'Bản Cát Cát', 'town', 22.3290, 103.8310, 120, 'Đi bộ xuống dốc từ thị xã, về thì gọi xe.', 'Cát Cát village'],
    ['tavan', 'Bản Tả Van', 'nature', 22.3023, 103.8893, 240, 'Kết thúc cung đi bộ Mường Hoa ở một homestay.', 'Tả Van village'],
    ['ham', 'Núi Hàm Rồng', 'sight', 22.3350, 103.8470, 90, 'Đường dạo trong vườn, nhìn xuống thị xã.', 'Hàm Rồng hill'],
    ['bac', 'Thác Bạc', 'nature', 22.3610, 103.7795, 45, 'Trên đường lên đèo Ô Quy Hồ.', 'Silver Waterfall'],
  ]],
  hue: ['Huế', 'VN', [
    ['imp', 'Đại Nội Huế', 'culture', 16.4698, 107.5796, 180, 'Vào từ Ngọ Môn; bên trong ít bóng mát.', 'Imperial City'],
    ['thien', 'Chùa Thiên Mụ', 'culture', 16.4530, 107.5449, 45, 'Có thể đi thuyền rồng trên sông Hương.', 'Thiên Mụ Pagoda'],
    ['khai', 'Lăng Khải Định', 'culture', 16.3990, 107.5903, 60, 'Ngoài xám mộc, trong khảm sành sứ rực rỡ.', 'Khải Định Tomb'],
    ['minh', 'Lăng Minh Mạng', 'culture', 16.3877, 107.5712, 75, 'Lăng yên tĩnh nhất, nằm giữa hồ và cây.', 'Minh Mạng Tomb'],
    ['tu', 'Lăng Tự Đức', 'culture', 16.4328, 107.5654, 75, 'Vua từng nghỉ ngơi, làm thơ ở đây.', 'Tự Đức Tomb'],
    ['ba', 'Chợ Đông Ba', 'food', 16.4725, 107.5885, 60, 'Thử bún bò Huế và các loại bánh hấp nhỏ.', 'Đông Ba Market'],
  ]],
  dn: ['Đà Nẵng', 'VN', [
    ['hai', 'Đèo Hải Vân', 'sight', 16.1886, 108.1317, 45, 'Cửa ải cũ trên đỉnh; buổi sáng trời quang nhất.', 'Hải Vân Pass'],
    ['drag', 'Cầu Rồng', 'sight', 16.0612, 108.2272, 45, 'Phun lửa vào tối cuối tuần.', 'Dragon Bridge'],
    ['mykhe', 'Biển Mỹ Khê', 'beach', 16.0617, 108.2470, 120, 'Tắm sớm; người dân ra biển từ trước bình minh.', 'Mỹ Khê Beach'],
    ['marb', 'Ngũ Hành Sơn', 'nature', 16.0042, 108.2634, 120, 'Có hang, chùa và thang máy nếu cần.', 'Marble Mountains'],
    ['linh', 'Chùa Linh Ứng Sơn Trà', 'culture', 16.1003, 108.2778, 60, 'Tượng Phật Bà trắng cao lớn; để ý voọc trên đường.', 'Linh Ứng Pagoda, Sơn Trà'],
    ['cham', 'Bảo tàng Điêu khắc Chăm', 'culture', 16.0606, 108.2233, 75, 'Nên xem trước khi đi Mỹ Sơn.', 'Museum of Cham Sculpture'],
    ['han', 'Chợ Hàn', 'shop', 16.0681, 108.2243, 45, 'Tầng dưới hải sản khô, tầng trên quần áo.', 'Hàn Market'],
  ]],
  ha: ['Hội An', 'VN', [
    ['bridge', 'Chùa Cầu', 'sight', 15.8771, 108.3260, 30, 'Vắng nhất trước 8 giờ sáng.', 'Japanese Covered Bridge'],
    ['old', 'Nhà cổ Hội An', 'town', 15.8768, 108.3283, 120, 'Một vé vào được vài nhà cổ và hội quán.', 'Ancient Town houses'],
    ['mkt', 'Chợ Hội An', 'food', 15.8772, 108.3312, 60, 'Tìm cao lầu, món mì chỉ có ở đây.', 'Central Market'],
    ['anb', 'Biển An Bàng', 'beach', 15.9135, 108.3405, 180, 'Đạp xe từ phố cổ ra rất dễ.', 'An Bàng Beach'],
    ['tra', 'Làng rau Trà Quế', 'nature', 15.9015, 108.3390, 90, 'Lớp nấu ăn bắt đầu ngay giữa vườn rau.', 'Trà Quế vegetable village'],
    ['myson', 'Thánh địa Mỹ Sơn', 'culture', 15.7637, 108.1243, 180, 'Tháp Chăm giữa thung lũng. Khởi hành trước 7 giờ.', 'Mỹ Sơn Sanctuary'],
  ]],
  nt: ['Nha Trang', 'VN', [
    ['ponagar', 'Tháp Bà Ponagar', 'culture', 12.2654, 109.1954, 60, 'Vẫn là nơi thờ cúng hằng ngày.', 'Po Nagar towers'],
    ['long', 'Chùa Long Sơn', 'culture', 12.2511, 109.1804, 45, 'Leo lên tượng Phật trắng trên đồi.', 'Long Sơn Pagoda'],
    ['beach', 'Bãi biển Nha Trang', 'beach', 12.2380, 109.1970, 150, 'Biển êm nhất khoảng tháng 2 đến tháng 8.', 'City beach'],
    ['chong', 'Hòn Chồng', 'sight', 12.2726, 109.2062, 45, 'Đá lớn xếp chồng, hoàng hôn đẹp.', 'Hòn Chồng rocks'],
  ]],
  dl: ['Đà Lạt', 'VN', [
    ['xh', 'Hồ Xuân Hương', 'nature', 11.9420, 108.4455, 60, 'Đi bộ hoặc đạp xe một vòng nhẹ nhàng.', 'Xuân Hương Lake'],
    ['ga', 'Ga Đà Lạt', 'sight', 11.9416, 108.4544, 45, 'Nhà ga art deco, có chuyến tàu cổ ngắn.', 'Đà Lạt Railway Station'],
    ['crazy', 'Crazy House', 'sight', 11.9349, 108.4307, 60, 'Nhà hình thân cây, leo được lên mái.'],
    ['dat', 'Thác Datanla', 'nature', 11.9033, 108.4494, 90, 'Đi máng trượt xuống tận thác.', 'Datanla Falls'],
    ['phuoc', 'Chùa Linh Phước', 'culture', 11.9447, 108.4997, 60, 'Khảm kín mảnh sành và thủy tinh.', 'Linh Phước Pagoda'],
    ['lang', 'Núi Langbiang', 'nature', 12.0190, 108.4240, 180, 'Đi xe jeep hoặc leo nửa ngày; nên đi sáng.', 'Langbiang mountain'],
    ['night', 'Chợ đêm Đà Lạt', 'food', 11.9430, 108.4370, 90, 'Bánh tráng nướng và sữa đậu nành nóng.', 'Night market'],
  ]],
  sg: ['TP. Hồ Chí Minh', 'VN', [
    ['war', 'Bảo tàng Chứng tích Chiến tranh', 'culture', 10.7795, 106.6921, 120, 'Nặng nề; nên để điểm nhẹ nhàng ở sau.', 'War Remnants Museum'],
    ['pal', 'Dinh Độc Lập', 'culture', 10.7770, 106.6954, 75, 'Nội thất thập niên 1960 và hầm bên dưới.', 'Independence Palace'],
    ['post', 'Bưu điện Trung tâm', 'sight', 10.7799, 106.7000, 30, 'Vẫn gửi được bưu thiếp tại đây.', 'Central Post Office'],
    ['ben', 'Chợ Bến Thành', 'shop', 10.7725, 106.6980, 60, 'Trả giá vui vẻ; hàng ăn ở giữa chợ.', 'Bến Thành Market'],
    ['jade', 'Chùa Ngọc Hoàng', 'culture', 10.7920, 106.6983, 45, 'Nhỏ, nhiều nhang khói và tượng gỗ.', 'Jade Emperor Pagoda'],
    ['nguyen', 'Phố đi bộ Nguyễn Huệ', 'town', 10.7741, 106.7036, 60, 'Đi buổi tối, ghé chung cư cà phê.', 'Nguyễn Huệ walking street'],
    ['cuchi', 'Địa đạo Củ Chi', 'culture', 11.0614, 106.5280, 240, 'Mất nửa ngày cả đi lẫn về. Bến Đình gần hơn.', 'Củ Chi Tunnels'],
  ]],
  ct: ['Cần Thơ', 'VN', [
    ['cai', 'Chợ nổi Cái Răng', 'food', 10.0050, 105.7460, 120, 'Ra sông lúc 5:30; khoảng 8 giờ là vãn.', 'Cái Răng floating market'],
    ['ninh', 'Bến Ninh Kiều', 'town', 10.0330, 105.7886, 60, 'Dạo tối và đặt thuyền cho sáng hôm sau.', 'Ninh Kiều wharf'],
    ['binh', 'Nhà cổ Bình Thủy', 'culture', 10.0670, 105.7480, 45, 'Mặt tiền kiểu Pháp, bên trong thuần Việt.', 'Bình Thủy ancient house'],
  ]],
  pq: ['Phú Quốc', 'VN', [
    ['sao', 'Bãi Sao', 'beach', 10.0570, 104.0370, 180, 'Cát trắng mịn ở phía đông nam đảo.', 'Sao Beach'],
    ['cau', 'Dinh Cậu', 'sight', 10.2173, 103.9562, 45, 'Miếu nhỏ trên ghềnh đá; đến lúc hoàng hôn.', 'Dinh Cậu shrine'],
    ['hon', 'Cáp treo Hòn Thơm', 'sight', 10.0268, 104.0080, 180, 'Đi rất dài trên các đảo phía nam.', 'Hòn Thơm cable car'],
    ['nmkt', 'Chợ đêm Phú Quốc', 'food', 10.2178, 103.9600, 90, 'Hải sản tính theo cân; hỏi giá trước.', 'Night market'],
  ]],
  bk: ['Bangkok', 'TH', [
    ['grand', 'Hoàng cung Bangkok', 'culture', 13.7500, 100.4913, 150, 'Quy định trang phục nghiêm; đến lúc mở cửa.', 'Grand Palace'],
    ['pho', 'Wat Pho', 'culture', 13.7465, 100.4930, 75, 'Xem Phật nằm rồi massage ở trường trong chùa.'],
    ['arun', 'Wat Arun', 'culture', 13.7437, 100.4889, 60, 'Đi phà nhỏ qua sông.'],
    ['china', 'Phố Tàu Yaowarat', 'food', 13.7410, 100.5085, 120, 'Đồ ăn đường phố đông từ sau 18 giờ.', 'Yaowarat, Chinatown'],
    ['jim', 'Nhà Jim Thompson', 'culture', 13.7492, 100.5283, 75, 'Nhà gỗ tếch trong vườn cạnh kênh.', 'Jim Thompson House'],
    ['chat', 'Chợ Chatuchak', 'shop', 13.7999, 100.5505, 180, 'Họp đầy đủ vào cuối tuần.', 'Chatuchak Market'],
  ]],
  si: ['Singapore', 'SG', [
    ['gard', 'Gardens by the Bay', 'nature', 1.2816, 103.8636, 150, 'Ở lại xem nhạc ánh sáng buổi tối.'],
    ['bot', 'Vườn Bách thảo Singapore', 'nature', 1.3138, 103.8159, 120, 'Miễn phí; riêng vườn lan có vé.', 'Botanic Gardens'],
    ['max', 'Maxwell Food Centre', 'food', 1.2803, 103.8448, 60, 'Đến lệch giờ để ăn cơm gà không phải xếp hàng.'],
    ['glam', 'Kampong Glam', 'town', 1.3023, 103.8590, 90, 'Thánh đường Sultan, tranh tường và cửa hàng nhỏ.'],
    ['gal', 'Phòng trưng bày Quốc gia Singapore', 'culture', 1.2902, 103.8515, 120, 'Nghệ thuật Đông Nam Á trong tòa thị chính cũ.', 'National Gallery'],
  ]],
  ky: ['Kyoto', 'JP', [
    ['fush', 'Đền Fushimi Inari', 'culture', 34.9671, 135.7727, 120, 'Cứ leo tiếp; qua vòng đầu là vắng dần.', 'Fushimi Inari'],
    ['kiyo', 'Chùa Kiyomizu-dera', 'culture', 34.9949, 135.7850, 90, 'Sân khấu gỗ nhô ra sườn đồi.', 'Kiyomizu-dera'],
    ['gion', 'Khu Gion', 'town', 35.0037, 135.7750, 90, 'Đi phố công cộng; ngõ riêng có biển cấm.', 'Gion'],
    ['kin', 'Chùa Vàng Kinkaku-ji', 'sight', 35.0394, 135.7292, 60, 'Vòng tham quan ngắn, một chiều.', 'Kinkaku-ji'],
    ['ara', 'Rừng tre Arashiyama', 'nature', 35.0170, 135.6713, 120, 'Trước 8 giờ gần như không có ai.', 'Arashiyama bamboo grove'],
    ['nish', 'Chợ Nishiki', 'food', 35.0050, 135.7649, 60, 'Ăn ngay tại quầy, đừng vừa đi vừa ăn.', 'Nishiki Market'],
  ]],
  tk: ['Tokyo', 'JP', [
    ['sen', 'Chùa Sensō-ji', 'culture', 35.7148, 139.7967, 75, 'Buổi tối lên đèn và yên tĩnh.', 'Sensō-ji'],
    ['ueno', 'Công viên Ueno', 'nature', 35.7156, 139.7745, 120, 'Nhiều bảo tàng quốc gia trong một công viên.', 'Ueno Park'],
    ['tsu', 'Chợ ngoài Tsukiji', 'food', 35.6655, 139.7707, 90, 'Hợp ăn sáng; nhiều quầy đóng đầu giờ chiều.', 'Tsukiji Outer Market'],
    ['mei', 'Đền Meiji Jingū', 'culture', 35.6764, 139.6993, 75, 'Đường rừng ngay cạnh Harajuku.', 'Meiji Jingū'],
    ['shib', 'Ngã tư Shibuya', 'town', 35.6595, 139.7005, 60, 'Ngắm từ trên cao một lần rồi hãy băng qua.', 'Shibuya Crossing'],
    ['gyo', 'Vườn Shinjuku Gyoen', 'nature', 35.6852, 139.7100, 90, 'Ba kiểu vườn; thường đóng cửa thứ Hai.', 'Shinjuku Gyoen'],
  ]],
};

export const places = Object.entries(AREAS).flatMap(([a, [area, cc, rows]]) => rows.map(([k, name, cat, lat, lng, mins, tip, en]) => ({ key: a + ':' + k, a, area, cc, name, cat, lat, lng, mins, tip, en: en || name })));
export const areas = Object.entries(AREAS).map(([a, [name, cc]]) => {
  const p = places.filter(x => x.a === a), mid = k => p.map(x => x[k]).sort((m, n) => m - n)[p.length >> 1];
  return { a, name, cc, lat: mid('lat'), lng: mid('lng') };
});
export const byKey = Object.fromEntries(places.map(p => [p.key, p]));

export const routes = [
  { id: 'pp', name: 'Phnom Penh 3 ngày', place: 'Phnom Penh', mode: 'car', now: true, local: 'USD', days: [['pp:palace@15:15', 'pp:river@17:15', 'pp:walk@18:15', 'pp:night@20:15'], ['pp:s21@08:00', 'pp:ek@10:45', 'pp:russian@14:30', 'pp:indep@17:45', 'pp:bassac@18:30'], ['pp:phnom@07:30', 'pp:thmei@08:30', 'pp:museum@10:00', 'pp:dach@14:00']] },
  { id: 'central', name: 'Hà Nội đến Hội An', place: 'Việt Nam', mode: 'car', days: [['hn:lake', 'hn:oldq', 'hn:giang', 'hn:dong'], ['hn:mau', 'hn:cit', 'hn:lit', 'hn:hoa', 'hn:tran'], ['nb:trang', 'nb:mua', 'nb:tam'], ['hue:imp', 'hue:ba', 'hue:thien'], ['hue:khai', 'dn:hai', 'dn:mykhe', 'dn:drag'], ['dn:marb', 'ha:anb', 'ha:old', 'ha:bridge'], ['ha:myson', 'ha:tra', 'ha:mkt']] },
  { id: 'north', name: 'Núi và vịnh miền Bắc', place: 'Miền Bắc', mode: 'car', days: [['hn:oldq', 'hn:lake', 'hn:giang'], ['sp:ham', 'sp:cat'], ['sp:fan', 'sp:bac'], ['sp:tavan'], ['hl:port', 'hl:sung', 'hl:titop'], ['hl:lan', 'hl:catba']] },
  { id: 'south', name: 'Sài Gòn và miền Tây', place: 'Miền Nam', mode: 'car', days: [['sg:pal', 'sg:post', 'sg:war', 'sg:nguyen'], ['sg:cuchi', 'sg:jade', 'sg:ben'], ['ct:binh', 'ct:ninh'], ['ct:cai']] },
  { id: 'dalat', name: 'Đà Lạt 3 ngày', place: 'Đà Lạt', mode: 'moto', days: [['dl:ga', 'dl:phuoc', 'dl:xh', 'dl:night'], ['dl:lang', 'dl:crazy'], ['dl:dat']] },
  { id: 'japan', name: 'Kyoto và Tokyo', place: 'Nhật Bản', local: 'JPY', mode: 'rail', days: [['ky:fush', 'ky:kiyo', 'ky:gion'], ['ky:ara', 'ky:kin', 'ky:nish'], ['tk:shib', 'tk:mei', 'tk:gyo'], ['tk:tsu', 'tk:ueno', 'tk:sen']] },
  { id: 'bangkok', name: 'Bangkok cuối tuần', local: 'THB', place: 'Bangkok', mode: 'rail', days: [['bk:grand', 'bk:pho', 'bk:arun', 'bk:china'], ['bk:chat', 'bk:jim']] },
];

export const PACK = {
  'Cơ bản': ['Hộ chiếu hoặc CCCD', 'Thẻ ngân hàng và tiền mặt', 'Sạc điện thoại và ổ cắm chuyển', 'Pin dự phòng', 'Thuốc đang dùng', 'Đồ vệ sinh cá nhân', 'Đồ lót và tất', 'Kem chống nắng'],
  'Đi biển': ['Đồ bơi', 'Dép', 'Mũ và kính râm', 'Khăn nhanh khô', 'Túi chống nước cho điện thoại'],
  'Lên núi': ['Áo ấm', 'Áo mưa', 'Giày đi bộ', 'Đèn đeo đầu', 'Băng dán phồng rộp'],
  'Xe máy': ['Bằng lái', 'Mũ bảo hiểm vừa đầu', 'Găng tay', 'Áo mưa bộ', 'Dây chằng đồ', 'Túi sơ cứu nhỏ'],
  'Nước ngoài': ['Thị thực hoặc tờ khai nhập cảnh', 'Bảo hiểm du lịch', 'eSIM hoặc chuyển vùng', 'Bản sao giấy tờ', 'Tiền địa phương'],
};
// Giờ mở cửa thường gặp, viết theo kiểu OpenStreetMap. Đã đối chiếu tháng 1/2027 với OpenStreetMap và các trang du lịch.
// Dấu ~ ở đầu: chỉ là ước chừng, chưa tìm được nguồn ghi rõ.
export const HOURS = {
  'pp:palace': '08:00-11:00,14:00-17:00', 'pp:s21': '08:00-17:00', 'pp:ek': '07:30-17:30', 'pp:museum': '08:00-17:00', 'pp:phnom': '07:00-18:30', 'pp:thmei': '07:00-17:30', 'pp:russian': '07:00-17:00', 'pp:night': '17:00-23:00', 'pp:walk': '~Fr-Su 18:00-23:00', 'pp:bassac': '~17:00-23:30', 'pp:factory': '~08:00-18:00', 'pp:dach': '~07:00-17:00',
  'hn:lake': '07:00-18:00', 'hn:lit': '08:00-17:00', 'hn:mau': 'Tu-Th 07:30-10:30; Sa-Su 07:30-11:00', 'hn:cit': '08:00-17:00', 'hn:hoa': '08:00-17:00', 'hn:tran': '07:30-11:30,13:30-17:30', 'hn:giang': '~07:00-22:00', 'hn:dong': '06:00-19:00', 'hn:eth': 'Tu-Su 08:30-17:30',
  'nb:trang': '~07:00-17:00', 'nb:tam': '06:00-18:00', 'nb:mua': '~06:30-18:00', 'nb:bich': '07:30-16:30', 'nb:hoalu': '07:00-17:00', 'nb:bai': '~07:00-18:00', 'hl:sung': '~07:30-17:00', 'hl:titop': '~07:30-17:00', 'hl:lan': '~07:30-17:00', 'hl:catba': '~07:00-17:00',
  'sp:fan': '08:00-16:30', 'sp:cat': '~07:00-18:00', 'sp:ham': '~07:00-18:00', 'sp:bac': '~07:00-17:30', 'hue:imp': '07:00-17:00', 'hue:thien': '08:00-18:00', 'hue:khai': '07:00-17:00', 'hue:minh': '~07:00-17:00', 'hue:tu': '07:00-17:30', 'hue:ba': '~06:00-18:00',
  'dn:marb': '07:00-17:30', 'dn:linh': '06:00-21:00', 'dn:cham': '07:30-17:00', 'dn:han': '06:00-19:00', 'ha:old': '~08:00-21:00', 'ha:mkt': '~06:00-18:00', 'ha:tra': '~07:00-17:00', 'ha:myson': '~06:00-17:00', 'nt:ponagar': '~07:00-17:30', 'nt:long': '~07:30-17:00', 'nt:chong': '~06:00-18:00',
  'dl:ga': '08:00-16:30', 'dl:crazy': '08:30-19:00', 'dl:dat': '~07:30-17:00', 'dl:phuoc': '~07:00-17:00', 'dl:lang': '~07:30-17:00', 'dl:night': '~17:00-23:00', 'sg:war': '07:30-17:30', 'sg:pal': '~08:00-16:30', 'sg:post': '~07:30-18:00', 'sg:ben': '06:00-18:00', 'sg:jade': '~07:00-18:00', 'sg:cuchi': '07:00-17:00',
  'ct:cai': '05:00-09:00', 'ct:binh': '~08:00-12:00,14:00-17:00', 'pq:cau': '~06:00-19:00', 'pq:hon': '~09:00-17:30', 'pq:nmkt': '~17:00-23:00',
  'bk:grand': '08:30-16:30', 'bk:pho': '08:00-18:30', 'bk:arun': '08:00-18:00', 'bk:china': '~17:00-23:30', 'bk:jim': '10:00-17:00', 'bk:chat': 'Sa-Su 09:00-18:00', 'si:gard': '09:00-21:00', 'si:bot': '05:00-24:00', 'si:max': '08:00-22:00', 'si:gal': '10:00-19:00',
  'ky:fush': '24/7', 'ky:kiyo': '06:00-18:00', 'ky:kin': '09:00-17:00', 'ky:ara': '24/7', 'ky:nish': '10:00-18:00', 'tk:sen': '06:00-17:00', 'tk:ueno': 'Tu-Su 09:30-17:00', 'tk:tsu': '05:00-14:00', 'tk:mei': '~06:40-16:20', 'tk:gyo': 'Tu-Su 09:00-16:30',
};
// Khung giờ đẹp nhất để tới, nếu xếp được.
export const BEST = { 'pp:river': 'sunset', 'pp:phnom': '07:00-09:30', 'pp:indep': '18:00-21:30', 'pp:botum': '16:30-18:30', 'pp:pich': '17:30-21:00', 'pp:dach': '07:00-10:00', 'pp:russian': '07:00-11:30', 'pp:bassac': '18:00-20:30', 'pp:night': '18:00-20:30', 'pp:walk': '18:00-20:30', 'hn:lake': '07:00-09:30', 'hn:tran': '16:00-17:00', 'hn:oldq': '16:00-20:00', 'nb:mua': '15:30-16:45', 'nb:trang': '07:00-10:00', 'sp:fan': '08:00-10:00', 'dn:drag': '20:15-20:50', 'dn:mykhe': '06:00-09:00', 'dn:hai': '07:00-10:30', 'ha:bridge': '07:00-08:30', 'ha:old': '16:00-19:00', 'ha:myson': '06:30-08:30', 'nt:chong': 'sunset', 'dl:lang': '07:30-10:00', 'dl:night': '18:00-20:30', 'sg:nguyen': '18:00-21:00', 'ct:cai': '05:30-07:00', 'ct:ninh': '17:30-20:30', 'pq:cau': 'sunset', 'pq:hon': '09:00-10:30', 'pq:nmkt': '18:00-20:30', 'bk:grand': '08:30-10:00', 'bk:china': '18:00-20:30', 'si:gard': '17:30-18:45', 'ky:fush': '06:30-09:00', 'ky:ara': '06:30-09:00', 'ky:gion': '16:30-19:30', 'ky:kiyo': '06:30-09:30', 'tk:tsu': '07:00-10:30', 'tk:shib': '17:00-21:00' };
for (const p of places) { p.hours = HOURS[p.key] || ''; p.best = BEST[p.key] || ''; }
