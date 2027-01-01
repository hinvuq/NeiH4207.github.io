// Starter places, written for this app. Pins are approximate (about a street block).
// Row: [key, name, type, lat, lng, minutes to allow, tip]
const AREAS = {
  pp: ['Phnom Penh', 'KH', [
    ['palace', 'Hoàng cung và Chùa Bạc', 'culture', 11.5638, 104.9301, 90, 'Thường mở 8:00 đến 10:30 và 14:00 đến 17:00, vé khoảng 10 USD. Mặc áo có tay, quần hoặc váy qua gối. Ngày lễ nên hỏi lại trước khi đi.'],
    ['river', 'Bờ sông Sisowath', 'sight', 11.5685, 104.9318, 60, 'Chỗ ngắm hoàng hôn nơi sông Tonlé Sap gặp Mekong.'],
    ['walk', 'Phố đi bộ Chaktomuk', 'town', 11.5665, 104.9322, 90, 'Dịp năm mới mở 31/12 đến 3/1, từ 18:00 đến 23:00. Có đồ ăn và biểu diễn. Ghim ước chừng.'],
    ['night', 'Chợ đêm Phsar Reatrey', 'food', 11.5741, 104.9272, 75, 'Mua đồ ăn rồi ngồi chiếu ở giữa chợ.'],
    ['s21', 'Bảo tàng Tuol Sleng (S-21)', 'culture', 11.5494, 104.9176, 120, 'Thường mở 8:00 đến 17:00, vé khoảng 5 USD, thuê thêm máy thuyết minh. Nội dung nặng nề; nên đi trước Choeung Ek.'],
    ['ek', 'Cánh đồng chết Choeung Ek', 'culture', 11.4840, 104.9023, 120, 'Thường mở 7:30 đến 17:30, vé khoảng 6 USD gồm máy thuyết minh. Cách trung tâm khoảng 15 km.'],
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
    ['lake', 'Hoàn Kiếm Lake and Ngọc Sơn Temple', 'sight', 21.0307, 105.8524, 60, 'Cross the red bridge early, before the tour groups.'],
    ['oldq', 'Old Quarter streets', 'town', 21.0341, 105.8510, 120, 'Streets are named after the trade once sold there.'],
    ['lit', 'Temple of Literature', 'culture', 21.0293, 105.8355, 75, 'Five courtyards; the stone turtles list old exam winners.'],
    ['mau', 'Hồ Chí Minh Mausoleum', 'culture', 21.0368, 105.8347, 60, 'Morning visits only, and shoulders and knees covered.'],
    ['cit', 'Imperial Citadel of Thăng Long', 'culture', 21.0345, 105.8402, 90, 'Do not miss the wartime command bunker.'],
    ['hoa', 'Hỏa Lò Prison', 'culture', 21.0253, 105.8465, 75, 'The audio guide is worth it.'],
    ['tran', 'Trấn Quốc Pagoda', 'sight', 21.0479, 105.8369, 40, 'Best at sunset over West Lake.'],
    ['giang', 'Café Giảng', 'cafe', 21.0334, 105.8544, 40, 'Egg coffee, down a narrow passage and up the stairs.'],
    ['dong', 'Đồng Xuân Market', 'shop', 21.0382, 105.8496, 60, 'Food stalls sit along the side alley.'],
    ['eth', 'Museum of Ethnology', 'culture', 21.0405, 105.7987, 120, 'Full-size village houses in the garden.'],
  ]],
  nb: ['Ninh Bình', 'VN', [
    ['trang', 'Tràng An boat trip', 'nature', 20.2528, 105.9155, 180, 'About three hours by rowing boat, through caves.'],
    ['tam', 'Tam Cốc', 'nature', 20.2157, 105.9370, 120, 'Rice turns gold around late May.'],
    ['mua', 'Múa Cave viewpoint', 'sight', 20.2298, 105.9355, 90, 'About 500 steps. Go at opening or late afternoon.'],
    ['bich', 'Bích Động Pagoda', 'culture', 20.2176, 105.9165, 45, 'Three small pagodas climbing one hillside.'],
    ['hoalu', 'Hoa Lư ancient capital', 'culture', 20.2857, 105.9066, 60, 'The tenth-century capital, flat and easy by bicycle.'],
    ['bai', 'Bái Đính Pagoda', 'culture', 20.2760, 105.8652, 120, 'Very large; take the electric cart one way.'],
  ]],
  hl: ['Hạ Long and Cát Bà', 'VN', [
    ['port', 'Tuần Châu harbour', 'sight', 20.9243, 106.9866, 30, 'Most bay cruises leave from here around noon.'],
    ['sung', 'Sửng Sốt Cave', 'nature', 20.8440, 107.0916, 60, 'The biggest cave on the usual cruise route.'],
    ['titop', 'Ti Tốp Island', 'sight', 20.8591, 107.0815, 60, 'Steep climb to the classic bay view, then a swim.'],
    ['lan', 'Lan Hạ Bay', 'nature', 20.7600, 107.1000, 240, 'Same limestone, fewer boats. Good for kayaking.'],
    ['catba', 'Cát Bà National Park', 'nature', 20.7970, 106.9960, 180, 'Hike to Ngự Lâm peak; bring plenty of water.'],
  ]],
  sp: ['Sa Pa', 'VN', [
    ['fan', 'Fansipan summit', 'nature', 22.3033, 103.7750, 240, 'Cable car most of the way; it is cold up there all year.'],
    ['cat', 'Cát Cát village', 'town', 22.3290, 103.8310, 120, 'Downhill walk from town; take a ride back up.'],
    ['tavan', 'Tả Van village', 'nature', 22.3023, 103.8893, 240, 'End a Mường Hoa valley trek at a homestay here.'],
    ['ham', 'Hàm Rồng hill', 'sight', 22.3350, 103.8470, 90, 'Garden paths and a view over town.'],
    ['bac', 'Silver Waterfall', 'nature', 22.3610, 103.7795, 45, 'On the road to Ô Quy Hồ pass.'],
  ]],
  hue: ['Huế', 'VN', [
    ['imp', 'Imperial City', 'culture', 16.4698, 107.5796, 180, 'Start at Ngọ Môn gate; there is little shade inside.'],
    ['thien', 'Thiên Mụ Pagoda', 'culture', 16.4530, 107.5449, 45, 'Reach it by dragon boat on the Perfume River.'],
    ['khai', 'Khải Định Tomb', 'culture', 16.3990, 107.5903, 60, 'Plain concrete outside, dazzling mosaic inside.'],
    ['minh', 'Minh Mạng Tomb', 'culture', 16.3877, 107.5712, 75, 'The calmest of the royal tombs, set among lakes.'],
    ['tu', 'Tự Đức Tomb', 'culture', 16.4328, 107.5654, 75, 'The emperor used it as a retreat while alive.'],
    ['ba', 'Đông Ba Market', 'food', 16.4725, 107.5885, 60, 'Try bún bò Huế and little steamed rice cakes.'],
  ]],
  dn: ['Đà Nẵng', 'VN', [
    ['hai', 'Hải Vân Pass', 'sight', 16.1886, 108.1317, 45, 'Old gate at the top; clearest in the morning.'],
    ['drag', 'Dragon Bridge', 'sight', 16.0612, 108.2272, 45, 'Breathes fire on weekend nights.'],
    ['mykhe', 'Mỹ Khê Beach', 'beach', 16.0617, 108.2470, 120, 'Swim early; locals are out before sunrise.'],
    ['marb', 'Marble Mountains', 'nature', 16.0042, 108.2634, 120, 'Caves, shrines and a lift if you need it.'],
    ['linh', 'Linh Ứng Pagoda, Sơn Trà', 'culture', 16.1003, 108.2778, 60, 'The tall white Lady Buddha; watch for langurs on the way.'],
    ['cham', 'Museum of Cham Sculpture', 'culture', 16.0606, 108.2233, 75, 'See it before you go to Mỹ Sơn.'],
    ['han', 'Hàn Market', 'shop', 16.0681, 108.2243, 45, 'Dried seafood downstairs, clothes upstairs.'],
  ]],
  ha: ['Hội An', 'VN', [
    ['bridge', 'Japanese Covered Bridge', 'sight', 15.8771, 108.3260, 30, 'Quiet before 8 in the morning.'],
    ['old', 'Ancient Town houses', 'town', 15.8768, 108.3283, 120, 'One ticket covers several old houses and halls.'],
    ['mkt', 'Central Market', 'food', 15.8772, 108.3312, 60, 'Look for cao lầu, the noodle dish found here.'],
    ['anb', 'An Bàng Beach', 'beach', 15.9135, 108.3405, 180, 'An easy bicycle ride from town.'],
    ['tra', 'Trà Quế vegetable village', 'nature', 15.9015, 108.3390, 90, 'Cooking classes start in the herb gardens.'],
    ['myson', 'Mỹ Sơn Sanctuary', 'culture', 15.7637, 108.1243, 180, 'Cham towers in a jungle valley. Leave by 7.'],
  ]],
  nt: ['Nha Trang', 'VN', [
    ['ponagar', 'Po Nagar towers', 'culture', 12.2654, 109.1954, 60, 'Still an active place of worship.'],
    ['long', 'Long Sơn Pagoda', 'culture', 12.2511, 109.1804, 45, 'Climb to the seated white Buddha.'],
    ['beach', 'City beach', 'beach', 12.2380, 109.1970, 150, 'Calmest from about February to August.'],
    ['chong', 'Hòn Chồng rocks', 'sight', 12.2726, 109.2062, 45, 'Big boulders and a good sunset.'],
  ]],
  dl: ['Đà Lạt', 'VN', [
    ['xh', 'Xuân Hương Lake', 'nature', 11.9420, 108.4455, 60, 'A gentle loop on foot or by bicycle.'],
    ['ga', 'Đà Lạt Railway Station', 'sight', 11.9416, 108.4544, 45, 'Art deco station with a short heritage train.'],
    ['crazy', 'Crazy House', 'sight', 11.9349, 108.4307, 60, 'A tree-shaped guesthouse you can climb over.'],
    ['dat', 'Datanla Falls', 'nature', 11.9033, 108.4494, 90, 'Ride the alpine coaster down to the water.'],
    ['phuoc', 'Linh Phước Pagoda', 'culture', 11.9447, 108.4997, 60, 'Covered in broken glass and pottery.'],
    ['lang', 'Langbiang mountain', 'nature', 12.0190, 108.4240, 180, 'Jeep or a half-day hike; go for the morning air.'],
    ['night', 'Night market', 'food', 11.9430, 108.4370, 90, 'Grilled rice paper and hot soy milk.'],
  ]],
  sg: ['Hồ Chí Minh City', 'VN', [
    ['war', 'War Remnants Museum', 'culture', 10.7795, 106.6921, 120, 'Heavy going; leave something light for afterwards.'],
    ['pal', 'Independence Palace', 'culture', 10.7770, 106.6954, 75, 'A 1960s time capsule with bunkers below.'],
    ['post', 'Central Post Office', 'sight', 10.7799, 106.7000, 30, 'You can still post a card here.'],
    ['ben', 'Bến Thành Market', 'shop', 10.7725, 106.6980, 60, 'Bargain kindly; food stalls are in the middle.'],
    ['jade', 'Jade Emperor Pagoda', 'culture', 10.7920, 106.6983, 45, 'Smoky, small and full of carved figures.'],
    ['nguyen', 'Nguyễn Huệ walking street', 'town', 10.7741, 106.7036, 60, 'Go after dark, and visit the café apartment block.'],
    ['cuchi', 'Củ Chi Tunnels', 'culture', 11.0614, 106.5280, 240, 'Half a day with travel. Bến Đình is the closer site.'],
  ]],
  ct: ['Cần Thơ', 'VN', [
    ['cai', 'Cái Răng floating market', 'food', 10.0050, 105.7460, 120, 'Be on the water by 5:30; it winds down by 8.'],
    ['ninh', 'Ninh Kiều wharf', 'town', 10.0330, 105.7886, 60, 'Evening stroll and boats for the next morning.'],
    ['binh', 'Bình Thủy ancient house', 'culture', 10.0670, 105.7480, 45, 'French front, Vietnamese inside.'],
  ]],
  pq: ['Phú Quốc', 'VN', [
    ['sao', 'Sao Beach', 'beach', 10.0570, 104.0370, 180, 'White sand on the south-east side.'],
    ['cau', 'Dinh Cậu shrine', 'sight', 10.2173, 103.9562, 45, 'Small shrine on the rocks; come for sunset.'],
    ['hon', 'Hòn Thơm cable car', 'sight', 10.0268, 104.0080, 180, 'A very long ride over the southern islands.'],
    ['nmkt', 'Night market', 'food', 10.2178, 103.9600, 90, 'Seafood by weight; agree the price first.'],
  ]],
  bk: ['Bangkok', 'TH', [
    ['grand', 'Grand Palace', 'culture', 13.7500, 100.4913, 150, 'Strict dress code; arrive at opening.'],
    ['pho', 'Wat Pho', 'culture', 13.7465, 100.4930, 75, 'Reclining Buddha, then a massage at the school.'],
    ['arun', 'Wat Arun', 'culture', 13.7437, 100.4889, 60, 'Take the small ferry across the river.'],
    ['china', 'Yaowarat, Chinatown', 'food', 13.7410, 100.5085, 120, 'Street food gets going after 6.'],
    ['jim', 'Jim Thompson House', 'culture', 13.7492, 100.5283, 75, 'Teak houses in a canal-side garden.'],
    ['chat', 'Chatuchak Market', 'shop', 13.7999, 100.5505, 180, 'Weekends only for the full market.'],
  ]],
  si: ['Singapore', 'SG', [
    ['gard', 'Gardens by the Bay', 'nature', 1.2816, 103.8636, 150, 'Stay for the evening light show.'],
    ['bot', 'Botanic Gardens', 'nature', 1.3138, 103.8159, 120, 'Free; the orchid garden has a ticket.'],
    ['max', 'Maxwell Food Centre', 'food', 1.2803, 103.8448, 60, 'Go off-peak for chicken rice without the queue.'],
    ['glam', 'Kampong Glam', 'town', 1.3023, 103.8590, 90, 'Sultan Mosque, murals and small shops.'],
    ['gal', 'National Gallery', 'culture', 1.2902, 103.8515, 120, 'South-east Asian art in the old city hall.'],
  ]],
  ky: ['Kyoto', 'JP', [
    ['fush', 'Fushimi Inari', 'culture', 34.9671, 135.7727, 120, 'Keep climbing; the crowd thins after the first loop.'],
    ['kiyo', 'Kiyomizu-dera', 'culture', 34.9949, 135.7850, 90, 'Wooden stage over the hillside.'],
    ['gion', 'Gion', 'town', 35.0037, 135.7750, 90, 'Keep to the public streets; private lanes are signed.'],
    ['kin', 'Kinkaku-ji', 'sight', 35.0394, 135.7292, 60, 'The gold pavilion, a short one-way loop.'],
    ['ara', 'Arashiyama bamboo grove', 'nature', 35.0170, 135.6713, 120, 'Before 8 it is almost empty.'],
    ['nish', 'Nishiki Market', 'food', 35.0050, 135.7649, 60, 'Eat where you buy, not while walking.'],
  ]],
  tk: ['Tokyo', 'JP', [
    ['sen', 'Sensō-ji', 'culture', 35.7148, 139.7967, 75, 'Lit up and peaceful at night.'],
    ['ueno', 'Ueno Park', 'nature', 35.7156, 139.7745, 120, 'Several national museums in one park.'],
    ['tsu', 'Tsukiji Outer Market', 'food', 35.6655, 139.7707, 90, 'Breakfast place; many stalls close by early afternoon.'],
    ['mei', 'Meiji Jingū', 'culture', 35.6764, 139.6993, 75, 'Forest walk next to Harajuku.'],
    ['shib', 'Shibuya Crossing', 'town', 35.6595, 139.7005, 60, 'Watch once from above, then cross.'],
    ['gyo', 'Shinjuku Gyoen', 'nature', 35.6852, 139.7100, 90, 'Three garden styles; closed most Mondays.'],
  ]],
};

export const places = Object.entries(AREAS).flatMap(([a, [area, cc, rows]]) => rows.map(([k, name, cat, lat, lng, mins, tip]) => ({ key: a + ':' + k, a, area, cc, name, cat, lat, lng, mins, tip })));
export const areas = Object.entries(AREAS).map(([a, [name, cc]]) => {
  const p = places.filter(x => x.a === a), mid = k => p.map(x => x[k]).sort((m, n) => m - n)[p.length >> 1];
  return { a, name, cc, lat: mid('lat'), lng: mid('lng') };
});
export const byKey = Object.fromEntries(places.map(p => [p.key, p]));

export const routes = [
  { id: 'pp', name: 'Phnom Penh, bắt đầu hôm nay', place: 'Phnom Penh', mode: 'rail', now: true, local: 'USD', days: [['pp:palace@15:15', 'pp:river@17:15', 'pp:walk@18:15', 'pp:night@19:45'], ['pp:s21@08:00', 'pp:ek@10:45', 'pp:russian@14:30', 'pp:indep@17:45', 'pp:bassac@18:30'], ['pp:phnom@07:30', 'pp:thmei@08:30', 'pp:museum@10:00', 'pp:dach@14:00']] },
  { id: 'central', name: 'Hà Nội to Hội An', place: 'Vietnam', mode: 'car', days: [['hn:lake', 'hn:oldq', 'hn:giang', 'hn:dong'], ['hn:mau', 'hn:cit', 'hn:lit', 'hn:hoa', 'hn:tran'], ['nb:trang', 'nb:mua', 'nb:tam'], ['hue:imp', 'hue:ba', 'hue:thien'], ['hue:khai', 'dn:hai', 'dn:mykhe', 'dn:drag'], ['dn:marb', 'ha:anb', 'ha:old', 'ha:bridge'], ['ha:myson', 'ha:tra', 'ha:mkt']] },
  { id: 'north', name: 'Mountains and bay', place: 'Northern Vietnam', mode: 'car', days: [['hn:oldq', 'hn:lake', 'hn:giang'], ['sp:ham', 'sp:cat'], ['sp:fan', 'sp:bac'], ['sp:tavan'], ['hl:port', 'hl:sung', 'hl:titop'], ['hl:lan', 'hl:catba']] },
  { id: 'south', name: 'Saigon and the Mekong', place: 'Southern Vietnam', mode: 'car', days: [['sg:pal', 'sg:post', 'sg:war', 'sg:nguyen'], ['sg:cuchi', 'sg:jade', 'sg:ben'], ['ct:binh', 'ct:ninh'], ['ct:cai']] },
  { id: 'dalat', name: 'Đà Lạt long weekend', place: 'Đà Lạt', mode: 'moto', days: [['dl:ga', 'dl:phuoc', 'dl:xh', 'dl:night'], ['dl:lang', 'dl:crazy'], ['dl:dat']] },
  { id: 'japan', name: 'Kyoto and Tokyo', place: 'Japan', mode: 'rail', days: [['ky:fush', 'ky:kiyo', 'ky:gion'], ['ky:ara', 'ky:kin', 'ky:nish'], ['tk:shib', 'tk:mei', 'tk:gyo'], ['tk:tsu', 'tk:ueno', 'tk:sen']] },
  { id: 'bangkok', name: 'Bangkok weekend', place: 'Bangkok', mode: 'rail', days: [['bk:grand', 'bk:pho', 'bk:arun', 'bk:china'], ['bk:chat', 'bk:jim']] },
];

export const PACK = {
  'Any trip': ['Passport or ID card', 'Bank card and some cash', 'Phone charger and adapter', 'Power bank', 'Medicines you take', 'Toothbrush and toiletries', 'Underwear and socks', 'Sunscreen'],
  Beach: ['Swimwear', 'Sandals', 'Hat and sunglasses', 'Quick-dry towel', 'Waterproof phone pouch'],
  Mountains: ['Warm layer', 'Rain jacket', 'Walking shoes', 'Head torch', 'Blister plasters'],
  Motorbike: ['Driving licence and permit', 'Helmet that fits', 'Gloves', 'Rain poncho', 'Bungee cords', 'Small first-aid kit'],
  Abroad: ['Visa or entry form', 'Travel insurance papers', 'eSIM or roaming plan', 'Copies of documents', 'Local currency'],
};
