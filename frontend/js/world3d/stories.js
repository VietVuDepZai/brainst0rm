/* Lời dẫn và không khí của từng điểm hoạt động. Chỉ là dữ liệu, không đụng DOM.
   NỘI DUNG THỬ NGHIỆM, cần người có thẩm quyền duyệt. Giọng nhẹ nhàng, không chẩn đoán, không thúc ép,
   và không bao giờ nói rằng thao tác trong game thay cho việc làm ngoài đời. */

/** Việc nào hợp nơi nào (theo mã gốc), xếp theo thứ tự ưu tiên. 'play:<kiểu>' là góc hoạt động (luôn có sẵn, không cần Sao);
 *  công trình chỉ được dùng khi đã xây, để không mở nhiệm vụ giữa nền đất trống. Chỉ nơi có trên bản đồ hiện tại được dùng. */
const MEADOW_LAN = 'npc:meadow-lan', MEADOW_BAO = 'npc:meadow-bao', TALK = [MEADOW_BAO, 'npc:forest-minh', 'npc:sky-an'], HELP = [MEADOW_LAN, 'npc:forest-ha', 'npc:sky-vy']
export const BY_CODE = Object.freeze({
  'Y-01': ['play:rest', 'play:breathe'],                                    // chợp mắt: chiếc võng
  'Y-02': TALK,                                                             // câu hỏi buổi sáng: một người hỏi thăm
  'Y-03': ['play:light', 'play:gaze'],                                      // hạ ánh sáng, để mắt nghỉ
  'Y-04': ['building:library', ...HELP],
  'Y-05': ['building:clocktower', 'play:water', 'play:breathe'],            // buổi sáng: tưới vườn
  'G-01': ['building:tent', 'building:lantern', ...HELP],
  'G-02': ['play:gaze'],
  'G-03': ['play:breathe'],
  'R-01': TALK,
  'R-02': ['play:light', 'building:tent', ...HELP],
  'R-03': ['play:breathe'],
  'R-04': ['play:rest', 'play:breathe'],
  'R-05': ['building:library', ...HELP]
})
/** Nhiệm vụ do nhà nghiên cứu tự tạo (mã lạ): xếp theo mini-game, rồi theo cách hoàn thành. */
export const BY_GAME = Object.freeze({
  rest_timer: ['play:rest', 'play:breathe'],
  breathing: ['play:breathe'],
  three_plans: ['building:library', ...HELP]
})
export const BY_TYPE = Object.freeze({
  timer: ['play:breathe', 'play:gaze'],
  choice: TALK,
  count_chars: ['building:library', ...HELP]
})                                                            // self_report: giao cho nhân vật của bản đồ

/* Câu mở đầu khi một NHIỆM VỤ diễn ra ở đó: chỉ là khung cảnh. Tên, mô tả, hướng dẫn của nhiệm vụ luôn hiện nguyên văn bên dưới. */
export const FRAMES = Object.freeze({
  rest: 'Chiếc võng đung đưa dưới bóng cây, đợi bạn.',
  water: 'Vườn còn đọng sương, một ngày mới đang bắt đầu.',
  pick: 'Quanh chiếc giỏ, hoa đang nở.',
  gaze: 'Ở đây mắt được nhìn xa và thong thả.',
  swim: 'Mặt nước mát đang đợi.',
  breathe: 'Chỗ ngồi yên tĩnh, vòng sáng thở cùng bạn.',
  light: 'Ánh đèn ở đây dịu và ấm.',
  discover: 'Một góc kín đáo, ít ai để ý.'
})
export const LEADS = Object.freeze({
  'Y-01': 'Giữa trưa, gió vừa đủ mát.',
  'Y-02': 'Chào buổi sáng! Mình hỏi thăm bạn một chút nhé.',
  'Y-03': 'Sắp đến lúc cho mắt nghỉ ngơi.',
  'Y-04': 'Mình giữ chỗ yên tĩnh cho việc quan trọng của bạn.',
  'Y-05': 'Chào ngày mới!'
})

const story = (mood, place, prompt, intro, outro) => Object.freeze({ mood, place, prompt, intro: Object.freeze(intro), outro })

export const STORIES = Object.freeze({
  hammock: story('dusk', 'Võng dưới bóng cây', 'Ghé chiếc võng', ['Chiếc võng đung đưa theo gió, bóng lá che vừa đủ mát.', 'Nếu bạn muốn, đây là lúc để nghỉ một chút.'], 'Chiếc võng vẫn ở đây, đợi lần nghỉ sau của bạn.'),
  garden: story('leaf', 'Vườn hoa nhỏ', 'Ghé vườn hoa', ['Mấy luống hoa vừa hé, đất còn thơm mùi nước.', 'Một việc nhỏ của bạn cũng giống như chăm một mầm cây.'], 'Khu vườn trông tươi hơn một chút.'),
  teahouse: story('tea', 'Quán trà thảo mộc', 'Ghé quán trà', ['Ấm trà đang tỏa khói, quán yên tĩnh.', 'Bạn ngồi xuống và kể cho quán nghe hôm nay của mình.'], 'Cảm ơn bạn đã ghé. Trà lúc nào cũng ấm.'),
  tent: story('night', 'Lều nghỉ', 'Vào lều', ['Trong lều có chăn mềm và ánh sáng dịu.', 'Một góc nhỏ để chậm lại.'], 'Lều đã gọn gàng. Bạn có thể quay lại bất cứ lúc nào.'),
  lantern: story('dusk', 'Đèn lồng ánh ấm', 'Đến bên đèn lồng', ['Ngọn đèn tỏa ánh vàng ấm giữa khu rừng.', 'Ánh sáng dịu đi, mọi thứ cũng thong thả hơn.'], 'Ngọn đèn sáng vừa đủ, thật dễ chịu.'),
  clocktower: story('sky', 'Tháp đồng hồ', 'Đến tháp đồng hồ', ['Kim đồng hồ nhích đều, không vội vàng.', 'Mỗi người có một nhịp riêng.'], 'Tháp đồng hồ ngân một tiếng nhẹ chào bạn.'),
  library: story('paper', 'Thư viện tập trung', 'Vào thư viện', ['Kệ sách im ắng, một chiếc bàn trống đang chờ.', 'Ngồi vào bàn khi bạn đã sẵn sàng.'], 'Chiếc bàn lại trống, để dành cho lần sau.'),
  pond: story('water', 'Hồ thở', 'Ra bờ hồ', ['Mặt hồ phẳng, thỉnh thoảng gợn một vòng nước.', 'Bạn có thể dừng lại bên hồ một lát.'], 'Mặt hồ lại yên, giữ giúp bạn khoảnh khắc này.'),
  observatory: story('night', 'Đài ngắm sao', 'Lên đài ngắm sao', ['Trời trong, sao hiện từng chấm một.', 'Nhìn xa một chút trước khi tiếp tục.'], 'Những vì sao vẫn ở đó, không vội đi đâu.'),
  cloudhouse: story('sky', 'Nhà mây', 'Ghé nhà mây', ['Căn nhà bồng bềnh, mềm như một chiếc gối.', 'Ở đây không có gì phải vội.'], 'Nhà mây khẽ đung đưa tiễn bạn.'),
  bigtree: story('leaf', 'Cây cổ thụ', 'Ngồi dưới gốc cây', ['Tán cây rộng, rễ nổi thành những chiếc ghế nhỏ.', 'Bạn có thể đặt bớt một điều đang mang xuống đây.'], 'Cây cổ thụ vẫn đứng đó, rộng lòng như trước.'),
  npc: story('tea', '{name}', 'Giúp {name}', ['{name} vẫy tay khi thấy bạn.', '“Mình có một việc nhỏ muốn rủ bạn làm cùng, khi nào bạn thấy hợp.”'], '{name}: “Cảm ơn bạn đã ghé.”'),
  board: story('paper', 'Bảng việc hôm nay', 'Xem bảng việc', ['Một tờ giấy nhỏ được ghim trên bảng.'], 'Tờ giấy đã được đánh dấu.')
})

/** Hoạt động với môi trường, theo mã trong maps/*.js. Thao tác trong game chỉ cho quyền sở hữu, không bao giờ tính là việc ngoài đời. */
export const PLAYS = Object.freeze({
  meadow_hammock: story('dusk', 'Chiếc võng cũ', 'Nằm võng', ['Chiếc võng cũ giữa đồng đã lâu không ai ngồi.', 'Đẩy nhẹ vài cái cho nó đung đưa trở lại.'], 'Võng đung đưa đều đều, như đang ru cả đồng cỏ.'),
  meadow_garden: story('leaf', 'Luống hoa nhỏ', 'Tưới luống hoa', ['Mấy mầm cây đang khát.', 'Tưới thong thả, từng chút một.'], 'Luống hoa nở bung, đất thơm mùi nước.'),
  meadow_basket: story('tea', 'Giỏ hoa đồng', 'Hái hoa', ['Quanh chiếc giỏ là những bông hoa vừa độ.', 'Chọn từng bông bạn thích.'], 'Giỏ đầy sắc màu, thơm nhẹ.'),
  meadow_blooms: story('sky', 'Góc ngắm hoa', 'Ngồi ngắm hoa', ['Những khóm hoa cao đung đưa trong gió.', 'Ngồi xuống và để mắt đi dạo một lát.'], 'Bướm đậu quanh bạn, không vội bay đi.'),
  meadow_pool: story('water', 'Hồ bơi mát', 'Xuống bơi', ['Nước trong và mát.', 'Quạt tay đều, trái rồi phải.'], 'Mặt nước còn gợn những vòng tròn bạn để lại.'),
  meadow_lakeside: story('water', 'Ghế đá bên hồ', 'Ngồi bên hồ', ['Chiếc ghế nhìn ra mặt hồ phẳng lặng.', 'Thở cùng vòng sóng, theo nhịp thoải mái của bạn.'], 'Mặt hồ yên, và chỗ ngồi này đã quen bạn.'),
  meadow_grove: story('night', 'Cổng đá trong sương', 'Vén màn sương', ['Sau lớp sương có thứ gì đó lấp lánh.', 'Chạm vào từng đám sương để vén ra.'], 'Cổng đá hiện rõ, viên ngọc bên trong sáng dịu.'),
  forest_lanterns: story('night', 'Hàng đèn lồng', 'Thắp đèn lồng', ['Hàng đèn bên lối rừng còn tối.', 'Thắp từng chiếc, thứ tự nào cũng được.'], 'Cả lối đi ấm lên trong ánh vàng.'),
  forest_fireflies: story('night', 'Bãi đom đóm', 'Ngắm đom đóm', ['Đom đóm lập lòe giữa những khóm hoa đêm.', 'Đứng yên một chút, chúng sẽ đến gần.'], 'Đom đóm bay quanh bạn như những vì sao nhỏ.'),
  forest_spring: story('water', 'Suối ấm', 'Ngâm mình ở suối', ['Suối bốc hơi nhẹ giữa rừng đêm.', 'Khua tay chậm, trái rồi phải.'], 'Suối lại lặng, hơi ấm còn vương.'),
  forest_shrine: story('leaf', 'Cổng rêu bí mật', 'Vén màn sương', ['Giữa rừng sâu có một lối cũ bị sương che.', 'Vén từng đám sương để tìm đường.'], 'Lối cũ mở ra, rêu xanh quanh cổng đá.'),
  forest_bench: story('dusk', 'Ghế gỗ giữa rừng', 'Ngồi nghỉ chân', ['Một chiếc ghế gỗ chờ dưới tán cây.', 'Thở theo vòng sáng, không cần vội.'], 'Khu rừng yên, và chiếc ghế là chỗ của bạn.'),
  sky_pool: story('water', 'Hồ bơi trên mây', 'Xuống bơi', ['Hồ nhỏ nằm giữa đảo mây.', 'Quạt tay đều, trái rồi phải.'], 'Nước lấp lánh phản chiếu cả bầu trời.'),
  sky_garden: story('sky', 'Vườn mây', 'Tưới vườn mây', ['Hạt giống nảy trên đất mây mềm.', 'Tưới nhẹ tay cho chúng lớn.'], 'Vườn mây nở hoa, bồng bềnh và tươi.'),
  sky_telescope: story('night', 'Góc ngắm trời', 'Ngắm trời', ['Từ đây nhìn được rất xa.', 'Để mắt nghỉ bằng cách nhìn thật xa.'], 'Bầu trời rộng, đầy những đốm sáng hiền.'),
  sky_chimes: story('sky', 'Ghế gió', 'Ngồi đón gió', ['Gió thổi qua bến đảo, mát và đều.', 'Thở cùng vòng sáng theo nhịp của bạn.'], 'Gió dịu lại, chiếc ghế vẫn đợi bạn.'),
  sky_gate: story('dusk', 'Cổng cầu vồng', 'Vén màn mây', ['Một cánh cổng ẩn sau mây dày.', 'Chạm vào từng đám mây để mở lối.'], 'Cổng hiện ra, ánh ngọc trải khắp đảo.')
})

/** Lời dẫn khi mở một nhiệm vụ tại một điểm: câu theo việc (nếu có) rồi câu tả nơi đó. */
export function taskStory(spot, base, name = '', kind = '', open = true) {
  const place = storyFor(spot, name), lead = open ? LEADS[base] : null        // lời chào theo giờ chỉ khi việc đang mở
  const frame = spot.startsWith('play:') ? FRAMES[kind] : spot.startsWith('npc:') ? `${name} vẫy tay khi thấy bạn.` : place.intro[0]
  return { ...place, intro: [lead, frame].filter(Boolean), outro: spot.startsWith('npc:') ? `${name}: “Cảm ơn bạn đã ghé.”` : place.outro }
}

/** Lời dẫn cho một điểm: 'building:hammock' | 'npc:<id>' | 'board:'. `name` thay vào chỗ {name} của nhân vật. */
export function storyFor(spot, name = '') {
  const [kind, arg] = String(spot).split(':')
  const base = (kind === 'play' ? PLAYS[arg] : STORIES[kind === 'building' ? arg : kind]) || STORIES.board
  const fill = value => value.split('{name}').join(name)
  return { ...base, place: fill(base.place), prompt: fill(base.prompt), intro: base.intro.map(fill), outro: fill(base.outro) }
}
