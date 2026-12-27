/* ============================================================
   mickeytravelnote.kr · KO · EN · 中文 언어 전환 (대문 index.html)
   - 사전 키 = DOM 에서 읽은 원문 텍스트 노드(공백 정규화). 별도 API 없음.
   - ko: 처음 캡처한 원문 노드 값을 그대로 복원 (100%)
   - en: 원문의 앞뒤 공백을 유지한 채 영어 번역으로 교체
   - zh: 직접 작성한 중국어 간체(문자열 그대로)
   - 선택 언어는 localStorage['mt-lang-v1'] 에 저장 · <html lang> 도 전환
   - 공개 API: window.MTI18n = { lang, set, t, onChange }
   ============================================================ */
(function () {
  'use strict';

  var STORAGE_KEY = 'mt-lang-v1';
  var LANGS = ['ko', 'en', 'zh'];
  var HTML_LANG = { ko: 'ko', en: 'en', zh: 'zh-CN' };
  var DICT = {
 "본문으로 건너뛰기": [
  "Skip to content",
  "跳至正文"
 ],
 "미키 여행노트를 엽니다": [
  "Opening Mickey Travel Notes",
  "打开米奇旅行笔记"
 ],
 "여행은 계획하는 순간부터 시작된다고 믿습니다.": [
  "We believe every journey begins the moment you start planning.",
  "我们相信，旅行从计划的那一刻就已开始。"
 ],
 "첫 자유여행을 준비하는 분들을 위해 직접 다녀온 일정과 길 찾는 방법을 나눕니다.": [
  "For first-time independent travelers, we share itineraries we walked ourselves and the routes we actually took.",
  "为第一次自由行的朋友，分享亲自走过的行程与找路的方法。"
 ],
 "— 미키": [
  "— Mickey",
  "— 米奇"
 ],
 "음악과 함께 둘러보기": [
  "Explore with music",
  "伴随音乐浏览"
 ],
 "조용히 둘러보기": [
  "Browse quietly",
  "安静浏览"
 ],
 "오늘 하루 보지 않기": [
  "Don't show again today",
  "今天不再显示"
 ],
 "드디어 사이트 오픈!": [
  "We are officially live!",
  "正式上线开放！"
 ],
 "직접 다녀온 자유여행 가이드 15편과 여행 특가·할인코드를 한곳에 담았어요.": [
  "15 firsthand independent travel guides, hotel picks and booking perks in one place.",
  "汇集 15 篇亲历自由行攻略、酒店精选与预订优惠。"
 ],
 "미키 여행노트": [
  "Mickey Travel Notes",
  "米奇旅行笔记"
 ],
 "홈": [
  "Home",
  "首页"
 ],
 "자유여행 가이드": [
  "Travel Guides",
  "自由行指南"
 ],
 "호텔 & 호캉스": [
  "Hotels & Stays",
  "酒店 & 住宿度假"
 ],
 "여행 특가": [
  "Deals",
  "旅行特惠"
 ],
 "방명록": [
  "Guestbook",
  "留言簿"
 ],
 "예약 혜택 보기": [
  "View Booking Perks",
  "查看预订优惠"
 ],
 "브루클린 브리지와 맨해튼 야경": [
  "Brooklyn Bridge and the Manhattan skyline at night",
  "布鲁克林大桥与曼哈顿夜景"
 ],
 "여행은 자유롭게,": [
  "Travel freely,",
  "旅行自由自在，"
 ],
 "준비는 더 쉽게.": [
  "plan with ease.",
  "准备更加轻松。"
 ],
 "여행사 없이도 나만의 여행을 계획할 수 있도록,": [
  "So you can plan your own trip without a travel agency,",
  "无需旅行社，也能规划属于自己的旅行——"
 ],
 "직접 다녀온 여행지의 하루별 일정과 이동 방법, 숙소 선택 팁을 담았습니다.": [
  "here are day-by-day itineraries, transit tips and hotel picks from places we have walked ourselves.",
  "我们整理了亲历目的地的每日行程、交通方式与选宿建议。"
 ],
 "자유여행 가이드 보기": [
  "Browse travel guides",
  "查看自由行指南"
 ],
 "여행 특가·혜택": [
  "Deals & perks",
  "旅行特惠·福利"
 ],
 "자유여행 가이드, 총": [
  "Free travel guides,",
  "自由行指南，共 "
 ],
 "편": [
  " stories",
  " 篇"
 ],
 "일본 8 · 국내 호캉스 5 · 미주·중국 2": [
  "Japan 8 · Korea stays 5 · Americas & China 2",
  "日本 8 · 韩国住宿度假 5 · 美洲·中国 2"
 ],
 "전체 가이드 보기": [
  "All guides",
  "查看全部指南"
 ],
 "교통 · 온천": [
  "Transit · Onsen",
  "交通 · 温泉"
 ],
 "히로시마 · 미야지마 3박 4일": [
  "Hiroshima · Miyajima, 3N4D",
  "广岛 · 宫岛 4天3夜"
 ],
 "전차와 페리 타는 법, 미야하마 천연온천": [
  "Tram & ferry basics, Miyahama natural onsen",
  "电车与渡轮乘坐指南，宫滨天然温泉"
 ],
 "눈 · 온천": [
  "Snow · Onsen",
  "雪 · 温泉"
 ],
 "삿포로 · 오타루 3박 4일": [
  "Sapporo · Otaru, 3N4D",
  "札幌 · 小樽 4天3夜"
 ],
 "호헤이쿄 노천탕, 오타루 운하의 밤": [
  "Hoheikyo open-air bath, Otaru Canal at night",
  "丰平峡露天温泉，小樽运河之夜"
 ],
 "도심 · 미식": [
  "City · Food",
  "都市 · 美食"
 ],
 "도쿄 3박 4일": [
  "Tokyo, 3N4D",
  "东京 4天3夜"
 ],
 "아사쿠사에서 시부야까지, 실제 지출 요금": [
  "Asakusa to Shibuya, real costs",
  "从浅草到涩谷，实际花费"
 ],
 "자유여행 가이드 총": [
  "See all",
  "查看全部 "
 ],
 "편 모두 보기": [
  " travel guides",
  " 篇指南"
 ],
 "다음 여행은 어디로": [
  "Where will your",
  "下一趟旅行，"
 ],
 "떠나시나요?": [
  "next journey take you?",
  "想去哪里？"
 ],
 "여행지를 고르고, 미키가 직접 다녀온 일정에서 내 여행에 담고 싶은 코스를 골라보세요.": [
  "Pick a destination, then choose the moments from Mickey’s own itineraries that you want in your trip.",
  "选好目的地，再从米奇亲身走过的行程中，挑出想加入自己旅途的路线。"
 ],
 "전체": [
  "All",
  "全部"
 ],
 "일본": [
  "Japan",
  "日本"
 ],
 "국내 호캉스": [
  "Korea stays",
  "韩国住宿度假"
 ],
 "미주·중국": [
  "Americas & China",
  "美洲·中国"
 ],
 "전체 15편": [
  "All 15 guides",
  "共 15 篇"
 ],
 "일본 · 히로시마": [
  "Japan · Hiroshima",
  "日本 · 广岛"
 ],
 "전차와 페리를 어디서 갈아탈까요? 평화기념공원에서 미야지마까지, 날짜별 동선과 교통편을 정리했습니다.": [
  "Where do you switch between tram and ferry? From Peace Memorial Park to Miyajima, here is the day-by-day route and transit guide.",
  "电车和渡轮在哪里换乘？从和平纪念公园到宫岛，按日期整理了路线与交通。"
 ],
 "가이드 보기": [
  "View guide",
  "查看指南"
 ],
 "PDF 가이드": [
  "PDF guide",
  "PDF 指南"
 ],
 "항공권 예약": [
  "Book flights",
  "预订机票"
 ],
 "히로시마 남자 둘 · 밤의 12선": [
  "Hiroshima for Two Guys · 12 Nights Out",
  "广岛两个男人的夜晚 · 12选"
 ],
 "브루펍에서 일본주, 야키토리에서 굴, 위스키 바까지. 호텔에서 걸어갈 수 있는 사흘 밤의 열두 곳과 문 앞 다섯 곳을 정리했습니다.": [
  "Sake at a brewpub, oysters at a yakitori counter, then a whisky bar. Twelve spots within walking distance of the hotel — plus five right outside the door.",
  "从精酿酒吧的清酒、烤鸟店的牡蛎，到威士忌酒吧。整理了酒店步行可达的三夜十二处，以及门前的五家。"
 ],
 "호텔 옆 5곳 지도": [
  "Map: 5 spots by the hotel",
  "酒店旁5处地图"
 ],
 "일본 · 도쿄": [
  "Japan · Tokyo",
  "日本 · 东京"
 ],
 "아사쿠사에서 시부야까지, 낮과 밤을 나눠 걸은 도쿄 3박 4일. 실제로 지출한 교통 요금과 이동 순서를 그대로 담았습니다.": [
  "Asakusa to Shibuya, Tokyo split into day and night across 3 nights 4 days — with the fares we actually paid and the order we walked them.",
  "从浅草到涩谷，把昼夜分开走完的东京4天3夜。如实记录实际支出的交通费与移动顺序。"
 ],
 "예약 링크": [
  "Booking links",
  "预订链接"
 ],
 "히로시마 새벽 러닝 · 세 가지 거리": [
  "Hiroshima Dawn Runs · Three Distances",
  "广岛清晨跑步 · 三条路线"
 ],
 "일출 한 시간 전에 나서는 히로시마의 아침. 3.0km 성곽 해자 루프부터 7.7km 강변 코스까지 세 가지 거리를 안내합니다.": [
  "A Hiroshima morning that starts an hour before sunrise. Three routes, from the 3.0km castle moat loop to the 7.7km riverside course.",
  "日出前一小时出发的广岛清晨。从3.0km城郭护城河环线，到7.7km江畔路线，介绍三条距离。"
 ],
 "새벽 개방표": [
  "Dawn opening times",
  "清晨开放时间"
 ],
 "히로시마 숙소": [
  "Hiroshima stays",
  "广岛住宿"
 ],
 "일본 · 미야하마": [
  "Japan · Miyahama",
  "日本 · 宫滨"
 ],
 "미야하마 온천 べにまんさくの湯": [
  "Miyahama Onsen Benimansaku-no-yu",
  "宫滨温泉 红万作之汤"
 ],
 "평일 900엔, 10:00~22:00. 세토내해 너머 미야지마를 바라보는 노천탕의 요금과 가는 길을 정리했습니다.": [
  "¥900 on weekdays, 10:00–22:00. Fees and directions for the open-air bath overlooking Miyajima across the Seto Inland Sea.",
  "平日900日元，10:00~22:00。整理了隔着濑户内海眺望宫岛的露天温泉的价格与路线。"
 ],
 "요금표": [
  "Fee table",
  "价格表"
 ],
 "히로시마 평화기념자료관 · 원폭돔": [
  "Hiroshima Peace Memorial Museum · Atomic Bomb Dome",
  "广岛和平纪念资料馆 · 原爆圆顶"
 ],
 "8시 15분에서 멈춘 시계와 유품, 사다코의 종이학, 한국인 위령비. 성인 200엔으로 도는 도보 5단계 동선을 안내합니다.": [
  "A clock stopped at 8:15, relics, Sadako’s paper cranes and the Korean victims’ memorial. A five-stop walking route for ¥200 per adult.",
  "停在8点15分的时钟与遗物、贞子的纸鹤、韩国人慰灵碑。介绍成人200日元走完的步行五站路线。"
 ],
 "예약·입장": [
  "Tickets & entry",
  "预约·入场"
 ],
 "클룩 입장권": [
  "Klook tickets",
  "Klook 门票"
 ],
 "일본 · 삿포로": [
  "Japan · Sapporo",
  "日本 · 札幌"
 ],
 "눈 내리는 호헤이쿄 노천탕과 오타루 운하, 시로이 코이비토 파크. 눈길을 걸은 동선과 12월 방한 준비를 담았습니다.": [
  "Snowy Hoheikyo open-air bath, Otaru Canal and Shiroi Koibito Park — the route we walked in snow and how to dress for December.",
  "雪花飘落的丰平峡露天温泉、小樽运河与白色恋人公园。记录雪中步行的路线与12月防寒准备。"
 ],
 "미주 · 나이아가라": [
  "Americas · Niagara",
  "美洲 · 尼亚加拉"
 ],
 "나이아가라폭포 1박 2일": [
  "Niagara Falls, 1N2D",
  "尼亚加拉瀑布 2天1夜"
 ],
 "뉴저지 새벽 5시에 출발해 폭포 옆에서 하룻밤. 스카이론 런치와 시티 크루즈, 폭포뷰 호텔까지 실제 동선과 비용을 정리했습니다.": [
  "A 5 a.m. departure from New Jersey and a night beside the falls. Skylon lunch, City Cruise and a falls-view hotel — the real route and costs.",
  "清晨5点从新泽西出发，在瀑布旁过夜。从摩天塔午餐、城市游船到瀑布景观酒店，整理了实际路线与费用。"
 ],
 "비용 보기": [
  "Costs",
  "查看费用"
 ],
 "투어 예약": [
  "Book tour",
  "预订行程"
 ],
 "블로그 후기": [
  "Blog review",
  "博客游记"
 ],
 "도쿄 디즈니랜드 하루": [
  "Tokyo Disneyland in a Day",
  "东京迪士尼乐园一日"
 ],
 "입장 직후 앱에서 DPA부터 챙깁니다. 60분 룰과 20:30 불꽃, 21:40 셔틀까지 실제 하루를 시간 순서대로 담았습니다.": [
  "First thing after entry: grab a DPA on the app. From the 60-minute rule to the 20:30 fireworks and the 21:40 shuttle — a real day in order.",
  "入园后第一件事是在App里预约DPA。从60分钟规则、20:30烟花到21:40接驳车，按时间顺序记录真实的一天。"
 ],
 "동선 보기": [
  "Route",
  "查看路线"
 ],
 "중국 · 상하이": [
  "China · Shanghai",
  "中国 · 上海"
 ],
 "상하이 디즈니랜드 하루": [
  "Shanghai Disneyland in a Day",
  "上海迪士尼乐园一日"
 ],
 "도쿄와 반대로 DPA를 미리 삽니다. 면적 1.8배인 파크를 입구 왼쪽부터 도는 하루 동선을 안내합니다.": [
  "Unlike Tokyo, you buy DPA in advance. A one-day route that loops the 1.8×-larger park starting from the left of the entrance.",
  "与东京相反，DPA要提前购买。介绍从入口左侧开始逛完面积为1.8倍的乐园的一日路线。"
 ],
 "DPA 안내": [
  "DPA guide",
  "DPA 指南"
 ],
 "국내 · 서울 명동": [
  "Korea · Seoul Myeongdong",
  "韩国 · 首尔明洞"
 ],
 "레스케이프 서울 명동 & 명동·남대문 1박 2일": [
  "L’Escape Seoul Myeongdong & Myeongdong · Namdaemun, 1N2D",
  "首尔明洞莱斯凯普酒店 & 明洞·南大门 2天1夜"
 ],
 "신세계 본점 바로 앞 부티크 호텔의 층별 시설과 주차·발렛. 남대문시장에서 덕수궁까지 걸어서 잇는 1박 2일 코스입니다.": [
  "Floor-by-floor facilities, parking and valet at the boutique hotel right across from Shinsegae. A 1N2D course that walks from Namdaemun Market to Deoksugung Palace.",
  "新世界百货总店正对面的精品酒店，整理各楼层设施与停车·代客泊车。从南大门市场步行至德寿宫的2天1夜路线。"
 ],
 "지도 링크": [
  "Map links",
  "地图链接"
 ],
 "숙소 예약": [
  "Book stay",
  "预订住宿"
 ],
 "국내 · 서울 남대문": [
  "Korea · Seoul Namdaemun",
  "韩国 · 首尔南大门"
 ],
 "남대문 갈치조림 골목 & 동화식당": [
  "Namdaemun Galchi-jorim Alley & Donghwa Restaurant",
  "南大门炖带鱼巷 & 东华食堂"
 ],
 "갈치조림 1인분 14,000원, 조림을 시키면 갈치튀김이 서비스로 나옵니다. 골목 네 집의 영업시간과 일요일 영업 여부를 비교했습니다.": [
  "Galchi-jorim at ₩14,000 per person — order the stew and fried hairtail comes free. Hours and Sunday openings compared across four alley restaurants.",
  "炖带鱼每人14,000韩元，点炖带鱼就送炸带鱼。比较了巷子里四家店的营业时间与周日是否营业。"
 ],
 "맛집 지도": [
  "Food map",
  "美食地图"
 ],
 "영업시간표": [
  "Opening hours",
  "营业时间表"
 ],
 "국내 · 인천 영종도": [
  "Korea · Incheon Yeongjongdo",
  "韩国 · 仁川永宗岛"
 ],
 "인스파이어 엔터테인먼트 리조트 & 영종도 하루": [
  "Inspire Entertainment Resort & Yeongjongdo, One Day",
  "迎仕柏娱乐度假城 & 永宗岛 一日游"
 ],
 "150m 오로라와 로툰다 샌들리에, 스플래시 베이 이용 조건까지. 주차·셔틀과 12월 운영시간을 함께 정리했습니다.": [
  "The 150m Aurora, the Rotunda chandelier and Splash Bay conditions — plus parking, shuttles and December hours.",
  "150米极光长廊、中庭吊灯，以及水上乐园的使用条件。同时整理了停车、接驳车与12月运营时间。"
 ],
 "12월 다이닝": [
  "December dining",
  "12月餐饮"
 ],
 "국내 · 서울 장충동": [
  "Korea · Seoul Jangchungdong",
  "韩国 · 首尔奖忠洞"
 ],
 "앰배서더 서울 풀만 & 장충동·동대문 1박 2일": [
  "Ambassador Seoul Pullman & Jangchungdong · Dongdaemun, 1N2D",
  "首尔国宾铂尔曼酒店 & 奖忠洞·东大门 2天1夜"
 ],
 "사계절 온수풀 어반 이스케이프와 더 킹스 조식이 있는 장충동 호텔. 족발거리에서 DDP·흥인지문 성곽길까지 걷는 1박 2일 코스입니다.": [
  "A Jangchungdong hotel with the all-season Urban Escape heated pool and The Kings breakfast. A 1N2D walk from the jokbal street to DDP and Heunginjimun’s fortress wall.",
  "拥有四季恒温泳池Urban Escape与The Kings早餐的奖忠洞酒店。从猪蹄街步行至DDP·兴仁之门城墙路的2天1夜路线。"
 ],
 "파라다이스시티 & 씨메르 1박 2일": [
  "Paradise City & Cimer, 1N2D",
  "百乐达斯城 & 汐美 2天1夜"
 ],
 "벽면이 바다가 되는 실내 수영장 씨메르와 황금 날개 말의 로비. 원더박스와 다이닝, 요금·연령 기준까지 한 번에 정리했습니다.": [
  "Cimer, the indoor pool whose wall becomes the sea, and the golden winged-horse lobby. Wonderbox, dining, rates and age rules in one place.",
  "墙面化作大海的室内泳池汐美、金色飞马大厅。Wonderbox与餐饮、费用与年龄标准一并整理。"
 ],
 "다음 여행 노트 · 2027 예정": [
  "Next travel notes · coming 2027",
  "下一篇旅行笔记 · 2027年预定"
 ],
 "오사카 · 교토": [
  "Osaka · Kyoto",
  "大阪 · 京都"
 ],
 "도톤보리 야경과 교토 사찰 산책. 하루에 한 곳만 제대로 걷는 코스로 준비하고 있습니다.": [
  "Dotonbori by night and a Kyoto temple walk. We’re preparing a route that walks just one place properly each day.",
  "道顿堀夜景与京都寺院漫步。正在准备每天只好好走一处的路线。"
 ],
 "오사카 투어 ↗": [
  "Osaka tours ↗",
  "大阪行程 ↗"
 ],
 "후쿠오카 · 유후인": [
  "Fukuoka · Yufuin",
  "福冈 · 由布院"
 ],
 "하카타 라멘과 온천 마을 2박 3일. 기차로 잇는 규슈 소도시 여행.": [
  "Hakata ramen and an onsen town, 2N3D. A Kyushu small-town trip linked by train.",
  "博多拉面与温泉小镇3天2夜。乘火车串联的九州小城之旅。"
 ],
 "후쿠오카 투어 ↗": [
  "Fukuoka tours ↗",
  "福冈行程 ↗"
 ],
 "서울과 영종도,": [
  "Seoul & Yeongjongdo,",
  "首尔与永宗岛，"
 ],
 "머문 자리": [
  "where you stayed",
  "停留之处"
 ],
 "서울 명동·장충동과 인천 영종도의 호캉스, 남대문 미식 동선. 호텔과 동네를 한 편씩 리뷰처럼 정리한 국내여행 기록입니다.": [
  "Hotel stays in Myeongdong and Jangchungdong, Yeongjongdo in Incheon, and a Namdaemun food route — domestic trips written up hotel by neighborhood, feature by feature.",
  "首尔明洞·奖忠洞与仁川永宗岛的酒店度假、南大门美食路线。把酒店与街区逐篇写成评论般的国内旅行记录。"
 ],
 "레스케이프 서울 명동": [
  "L’Escape Seoul Myeongdong",
  "首尔明洞莱斯凯普酒店"
 ],
 "& 명동·남대문": [
  "& Myeongdong · Namdaemun",
  " & 明洞·南大门 "
 ],
 "1박 2일": [
  "1 Night, 2 Days",
  "2天1夜"
 ],
 "서울 중구 · 회현역 — 호텔 가이드 + 도보 동선": [
  "Jung-gu, Seoul · Hoehyeon Stn. — hotel guide + walking route",
  "首尔中区 · 会贤站 — 酒店指南 + 步行路线"
 ],
 "신세계 본점 바로 앞 부티크 호텔의 층별 시설과 주차·발렛을 정리하고, 남대문시장에서 명동 미디어파사드, 덕수궁·정동길까지 걸어서 잇는 1박 2일 코스. 비가 와도 실내로만 도는 대안까지 담았습니다.": [
  "Floor-by-floor facilities, parking and valet at a boutique hotel right across from Shinsegae, then a 1N2D walk from Namdaemun Market to the Myeongdong media facade, Deoksugung and Jeongdong-gil. Includes an all-indoor plan for rainy days.",
  "整理新世界总店正对面精品酒店的各楼层设施与停车·代客泊车，再从南大门市场步行串联明洞媒体立面、德寿宫·贞洞路的2天1夜路线。附下雨天也能全在室内游走的备选。"
 ],
 "레스케이프": [
  "L’Escape",
  "莱斯凯普"
 ],
 "명동 미디어파사드": [
  "Myeongdong Media Facade",
  "明洞媒体立面"
 ],
 "남대문 한양사": [
  "Hanyangsa, Namdaemun",
  "南大门汉阳社"
 ],
 "하이디라오": [
  "Haidilao",
  "海底捞"
 ],
 "덕수궁": [
  "Deoksugung Palace",
  "德寿宫"
 ],
 "가이드 열기": [
  "Open guide",
  "打开指南"
 ],
 "남대문 갈치조림 골목": [
  "Namdaemun Galchi-jorim Alley",
  "南大门炖带鱼巷"
 ],
 "& 동화식당": [
  "& Donghwa Restaurant",
  " & 东华食堂"
 ],
 "서울 중구 · 회현역 — 실방문 후기 + 맛집 지도": [
  "Jung-gu, Seoul · Hoehyeon Stn. — visit review + food map",
  "首尔中区 · 会贤站 — 实地探访后记 + 美食地图"
 ],
 "갈치조림 1인분 14,000원, 조림을 시키면 갈치튀김이 서비스로 나오는 골목. 실제로 먹은 동화식당의 한 상을 사진과 영상으로 남기고, 골목 네 집의 영업시간·일요일 영업 여부를 지도에서 비교했습니다. 2차 남대문 칼국수 골목과 주차·차 없는 거리까지.": [
  "An alley where galchi-jorim is ₩14,000 per person and fried hairtail comes free with the stew. We photographed and filmed the table at Donghwa, compared hours and Sunday openings of four alley restaurants on a map, and added the Namdaemun kalguksu alley for round two, plus parking and car-free street notes.",
  "炖带鱼每人14,000韩元，点炖带鱼就送炸带鱼的巷子。用照片和视频记录在东华食堂吃的一桌，并在地图上比较了巷内四家店的营业时间与周日营业情况。还有第二轮南大门刀削面巷与停车、无车街信息。"
 ],
 "동화식당": [
  "Donghwa Restaurant",
  "东华食堂"
 ],
 "갈치조림": [
  "Galchi-jorim",
  "炖带鱼"
 ],
 "갈치튀김": [
  "Fried hairtail",
  "炸带鱼"
 ],
 "칼국수 골목": [
  "Kalguksu alley",
  "刀削面巷"
 ],
 "남대문 주차": [
  "Namdaemun parking",
  "南大门停车"
 ],
 "인스파이어 엔터테인먼트 리조트": [
  "Inspire Entertainment Resort",
  "迎仕柏娱乐度假城"
 ],
 "& 영종도": [
  "& Yeongjongdo",
  " & 永宗岛"
 ],
 "하루": [
  "in One Day",
  " 一日游"
 ],
 "인천 영종구 · 공항문화로 127 — 시설 가이드 + 동선": [
  "Yeongjong-gu, Incheon · 127 Gonghangmunhwa-ro — facilities guide + route",
  "仁川永宗区 · 机场文化路127 — 设施指南 + 路线"
 ],
 "150m 오로라와 로툰다 샹들리에, 1,275실 호텔과 아레나까지. 직접 찍은 사진으로 공용 공간을 정리하고, 스플래시 베이 이용 조건과 주차·셔틀·12월 운영시간을 함께 담았습니다. 객실 후기가 아닌 방문 기록입니다.": [
  "The 150m Aurora, the Rotunda chandelier and its 1,275-room hotel and arena. Public spaces captured in our own photos, with Splash Bay conditions, parking, shuttles and December hours. A visit log, not a room review.",
  "150米极光长廊、中庭吊灯，以及1,275间客房与竞技场。用亲自拍摄的照片整理公共空间，并收录水上乐园使用条件、停车·接驳车·12月运营时间。不是客房评测，而是实地探访记录。"
 ],
 "오로라": [
  "Aurora",
  "极光长廊"
 ],
 "로툰다": [
  "Rotunda",
  "中庭"
 ],
 "스플래시 베이": [
  "Splash Bay",
  "水上乐园"
 ],
 "인스파이어 아레나": [
  "Inspire Arena",
  "迎仕柏竞技场"
 ],
 "셰프스 키친": [
  "Chef’s Kitchen",
  "主厨厨房"
 ],
 "15 Photos · 8 Sections · 12월": [
  "15 Photos · 8 Sections · Dec",
  "15 张照片 · 8 节 · 12月"
 ],
 "앰배서더 서울 풀만": [
  "Ambassador Seoul Pullman",
  "首尔国宾铂尔曼酒店"
 ],
 "& 장충동·동대문": [
  "& Jangchungdong · Dongdaemun",
  " & 奖忠洞·东大门"
 ],
 "서울 중구 · 동대입구역 — 호텔 가이드 + 동대문 동선": [
  "Jung-gu, Seoul · Dongguk Univ. Stn. — hotel guide + Dongdaemun route",
  "首尔中区 · 东国大学站 — 酒店指南 + 东大门路线"
 ],
 "남산을 등지고 선 장충동 호텔. 사계절 온수풀 어반 이스케이프와 웰니스센터, 더 킹스 조식·1955 그로서리아·호빈까지 시간과 요금을 정리하고, 장충동 족발·평양냉면 맛집에서 DDP·흥인지문 성곽길·청계천으로 잇는 1박 2일 코스를 담았습니다.": [
  "A Jangchungdong hotel backed by Namsan. Hours and rates for the all-season Urban Escape pool, wellness centre, The Kings breakfast, 1955 Groceria and Hobin — plus a 1N2D route from jokbal and Pyongyang naengmyeon spots to DDP, Heunginjimun’s fortress wall and Cheonggyecheon.",
  "背靠南山的奖忠洞酒店。整理了四季恒温泳池Urban Escape与康体中心、The Kings早餐·1955杂货餐厅·Hobin的时间与费用，以及从奖忠洞猪蹄·平壤冷面名店到DDP·兴仁之门城墙路·清溪川的2天1夜路线。"
 ],
 "어반 이스케이프": [
  "Urban Escape",
  "Urban Escape 泳池"
 ],
 "남산 뷰": [
  "Namsan view",
  "南山景观"
 ],
 "더 킹스 조식": [
  "The Kings breakfast",
  "The Kings 早餐"
 ],
 "장충동 족발": [
  "Jangchungdong jokbal",
  "奖忠洞猪蹄"
 ],
 "DDP·성곽길": [
  "DDP · Fortress wall",
  "DDP·城墙路"
 ],
 "파라다이스시티": [
  "Paradise City",
  "百乐达斯城"
 ],
 "& 씨메르": [
  "& Cimer",
  " & 汐美"
 ],
 "인천 영종구 · 공항 T1 차량 5분 — 시설 가이드 + 요금 정리": [
  "Yeongjong-gu, Incheon · 5 min by car from T1 — facilities guide + rates",
  "仁川永宗区 · 距机场T1车程5分钟 — 设施指南 + 费用整理"
 ],
 "벽면이 바다가 되는 실내 수영장 씨메르, 황금 날개 말이 서 있는 로비 플라자, 밤의 유원지 원더박스까지. 직접 찍은 사진으로 공용 공간을 정리하고, 씨메르 연령·신장 기준과 요금, 온더플레이트와 플라자 다이닝, 주차·공항 셔틀을 함께 담았습니다.": [
  "Cimer, the indoor pool where the wall turns into sea; the Plaza lobby with its golden winged horse; and Wonderbox after dark. Public spaces in our own photos, with Cimer’s age and height rules and rates, On the Plate and Plaza dining, parking and airport shuttles.",
  "墙面化作大海的室内泳池汐美、立着金色飞马的大堂广场，以及夜晚的游乐园Wonderbox。用亲自拍摄的照片整理公共空间，并收录汐美的年龄·身高标准与费用、On the Plate与广场餐饮、停车·机场接驳车。"
 ],
 "씨메르": [
  "Cimer",
  "汐美"
 ],
 "아쿠아스파": [
  "Aqua Spa",
  "水疗池"
 ],
 "원더박스": [
  "Wonderbox",
  "Wonderbox"
 ],
 "온더플레이트": [
  "On the Plate",
  "On the Plate"
 ],
 "플라자": [
  "Plaza",
  "广场"
 ],
 "5 Photos · 11 Sections · 12월": [
  "5 Photos · 11 Sections · Dec",
  "5 张照片 · 11 节 · 12月"
 ],
 "국내 호캉스 노트는 이 자리에 하나씩 쌓습니다.": [
  "More domestic staycation notes will build up here, one by one.",
  "国内住宿度假笔记会在这里一篇篇累积。"
 ],
 "특가 ·": [
  "Deals ·",
  "特惠 · "
 ],
 "예약": [
  "Booking",
  "预订"
 ],
 "지금 실제로 열려 있는 호텔·티켓·패스 제휴 특가만 골랐습니다. 기간과 적용 조건을 확인하고 바로 예약하세요. 아래 가이드의 예약 버튼과 같은 링크입니다.": [
  "Only partner offers that are genuinely live right now — hotels, tickets and passes. Check the dates and conditions, then book directly. These are the same links as the booking buttons in the guides below.",
  "只挑选了目前真实有效的酒店·门票·通票联盟优惠。确认期限与适用条件后即可直接预订。与下方指南里的预订按钮是同一链接。"
 ],
 "Book Direct · 바로 예약": [
  "Book Direct · Book now",
  "Book Direct · 直接预订"
 ],
 "트립닷컴 — 항공권 · 호텔 · 기차, 새 전용 링크": [
  "Trip.com — flights · hotels · trains, new dedicated link",
  "Trip.com — 机票 · 酒店 · 火车，全新专属链接"
 ],
 "호텔 · 항공": [
  "Hotels · Flights",
  "酒店 · 机票"
 ],
 "클룩 — 숙소 · 티켓 · 교통패스 한 번에": [
  "Klook — stays · tickets · transit passes in one place",
  "Klook — 住宿 · 门票 · 交通通票一站搞定"
 ],
 "입장권 · 패스": [
  "Tickets · Passes",
  "门票 · 通票"
 ],
 "마이리얼트립 — 투어 · 티켓 · 숙소": [
  "MyRealTrip — tours · tickets · stays",
  "MyRealTrip — 行程 · 门票 · 住宿"
 ],
 "투어 · 항공": [
  "Tours · Flights",
  "行程 · 机票"
 ],
 "이달의 호텔 · 항공 할인과 쿠폰 전체 보기": [
  "See all of this month’s hotel & flight deals and coupons",
  "查看本月酒店·机票优惠与优惠券全集"
 ],
 "할인 모음": [
  "Deal roundup",
  "优惠合集"
 ],
 "MyRealTrip — 패스 · 입장권": [
  "MyRealTrip — Passes · Tickets",
  "MyRealTrip — 通票 · 门票"
 ],
 "히로시마 한판정리": [
  "Hiroshima All-in-One",
  "广岛一站搞定"
 ],
 "기획전 진행 중 · 상품별 조건 상이 — 가격은 2026.12.18 확인 기준": [
  "Promotion running · terms vary by product — prices checked 18 Dec 2026",
  "活动进行中 · 各商品条件不同 — 价格为2026.12.18确认"
 ],
 "타비 패스(트램·버스+미야지마 페리)": [
  "Tabi Pass (tram · bus + Miyajima ferry)",
  "广岛Tabi通票（电车·巴士+宫岛渡轮）"
 ],
 "7,975원~": [
  "₩7,975~",
  "7,975韩元起"
 ],
 ", 조이패스 7일권": [
  ", Joy Pass 7-day ",
  "，Joy Pass 7日券 "
 ],
 "28,445원": [
  "₩28,445",
  "28,445韩元"
 ],
 ", 오리즈루타워 전망대": [
  ", Orizuru Tower Observatory ",
  "，折鹤塔展望台 "
 ],
 "5,751원~": [
  "₩5,751~",
  "5,751韩元起"
 ],
 ", JR 히로시마·야마구치 패스 5일권": [
  ", JR Hiroshima–Yamaguchi Pass 5-day ",
  "，JR广岛·山口通票5日券 "
 ],
 "60,270원": [
  "₩60,270",
  "60,270韩元"
 ],
 "까지 한 기획전에 모였습니다. 가격은 상품·날짜에 따라 달라집니다.": [
  " — all in one promotion. Prices vary by product and date.",
  "起，尽在一场促销中。价格因商品与日期而异。"
 ],
 "기획전 바로가기": [
  "Go to the promotion",
  "前往活动页"
 ],
 "히로시마 3박 4일 가이드": [
  "Hiroshima 3N4D guide",
  "广岛4天3夜指南"
 ],
 "Klook — 공식 입장권": [
  "Klook — Official Tickets",
  "Klook — 官方门票"
 ],
 "도쿄 디즈니 & 시부야 스카이": [
  "Tokyo Disney & Shibuya Sky",
  "东京迪士尼 & 涩谷SKY"
 ],
 "상시 판매 · 날짜지정 입장권": [
  "On sale year-round · date-specific tickets",
  "长期销售 · 指定日期门票"
 ],
 "1일 파크 티켓, 프라이빗 차량, 시부야 스카이 전망대까지 한 채널에서.": [
  "One-day park tickets, private transfers and Shibuya Sky observatory — all from one channel.",
  "一日乐园门票、私人包车、涩谷SKY展望台，一个渠道全搞定。"
 ],
 "디즈니 1일권 보기": [
  "See 1-day Disney ticket",
  "查看迪士尼一日券"
 ],
 "시부야 스카이 입장권": [
  "Shibuya Sky ticket",
  "涩谷SKY门票"
 ],
 "디즈니 프라이빗 이동": [
  "Disney private transfer",
  "迪士尼私人接送"
 ],
 "Trip.com — 첫 항공권 2.2만원": [
  "Trip.com — ₩22,000 off your first flight",
  "Trip.com — 首张机票减2.2万韩元"
 ],
 "12월 항공·호텔 할인코드": [
  "December flight & hotel promo codes",
  "12月机票·酒店优惠码"
 ],
 "코드 유효 2026.12.31까지": [
  "Code valid through 31 Dec 2026",
  "优惠码有效期至2026.12.31"
 ],
 "22만원 이상 5,000원 · 55만원 이상 22,000원. 첫 호텔은 앱 쿠폰 최대 10%.": [
  "₩5,000 off over ₩220,000 · ₩22,000 off over ₩550,000. Up to 10% app coupon on your first hotel.",
  "满22万韩元减5,000韩元 · 满55万韩元减22,000韩元。首次酒店预订可用App优惠券最高减10%。"
 ],
 "복사": [
  "Copy",
  "复制"
 ],
 "코드 적용 조건 보기": [
  "See code terms",
  "查看优惠码适用条件"
 ],
 "항공권 검색": [
  "Search flights",
  "搜索机票"
 ],
 "호텔 검색": [
  "Search hotels",
  "搜索酒店"
 ],
 "Tamice — 직접 이용": [
  "Tamice — used in person",
  "Tamice — 亲自体验"
 ],
 "뉴욕 출발 나이아가라 1박 2일": [
  "Niagara Falls from New York, 1N2D",
  "纽约出发 尼亚加拉瀑布 2天1夜"
 ],
 "상시 판매 · 뉴욕·뉴저지 출발": [
  "On sale year-round · departs New York / New Jersey",
  "长期销售 · 纽约·新泽西出发"
 ],
 "스카이론 런치와 폭포뷰 호텔 포함 상품. 2026년 8월에 실제로 다녀온 코스입니다.": [
  "Includes Skylon lunch and a falls-view hotel — the exact trip we took in August 2026.",
  "含摩天塔午餐与瀑布景观酒店。2026年8月亲身体验的行程。"
 ],
 "상품 보기 (마이리얼트립)": [
  "View tour (MyRealTrip)",
  "查看商品（MyRealTrip）"
 ],
 "후기·동선 가이드": [
  "Review & route guide",
  "后记·路线指南"
 ],
 "제휴 광고 · 위 링크(마이리얼트립·클룩·트립닷컴 파트너스)를 통해 예약하면 사이트 운영에 일정 수수료가 더해집니다. 가격·기간·적용 조건은 각 플랫폼 안내를 따릅니다. 타미스 고유 추적 링크와 아고다 파트너스는 준비 중이라, 타미스는 마이리얼트립 상품 링크로만 연결하고 아고다 직링크는 걸지 않았습니다.": [
  "Affiliate disclosure · Bookings through the links above (MyRealTrip, Klook and Trip.com partner programs) add a small commission toward running this site. Prices, dates and conditions follow each platform’s terms. Tamice’s own tracking link and the Agoda partnership are still in progress, so Tamice is linked only via its MyRealTrip product page and no direct Agoda links are used.",
  "联盟广告 · 通过上方链接（MyRealTrip·Klook·Trip.com合作伙伴）预订，网站运营将获得一定佣金。价格·期限·适用条件以各平台说明为准。Tamice专属追踪链接与Agoda合作伙伴尚在准备中，因此Tamice仅连接MyRealTrip商品链接，未放置Agoda直链。"
 ],
 "여행지에서 바로 쓰는 티켓과 투어": [
  "Tickets and tours you can use on the spot",
  "到目的地就能用的门票与行程"
 ],
 "입장권·교통 패스·현지 투어부터 숙소까지, 마이리얼트립에서 한 번에 살펴보세요. 여행 전에 미리 사 두면 현장에서 줄 서는 시간을 아낄 수 있습니다.": [
  "From tickets, transit passes and local tours to hotels — browse them all on MyRealTrip. Buying ahead saves you the queue on the day.",
  "从门票·交通通票·当地行程到住宿，在MyRealTrip一站式查看。提前买好，现场省去排队时间。"
 ],
 "제휴 광고 · 배너를 통해 예약하면 사이트 운영에 일정 수수료가 더해집니다. 상품·가격·예약 조건은 마이리얼트립에서 확인해 주세요.": [
  "Affiliate disclosure · Bookings via the banner add a small commission toward running this site. Products, prices and booking terms are shown on MyRealTrip.",
  "联盟广告 · 通过横幅预订，网站运营将获得一定佣金。商品·价格·预订条件请以MyRealTrip为准。"
 ],
 "마이리얼트립 둘러보기": [
  "Browse MyRealTrip",
  "逛逛MyRealTrip"
 ],
 "다음 여행을 위한 데스크": [
  "The desk for your next trip",
  "为下一趟旅行准备的服务台"
 ],
 "항공권부터 숙소, 입장권과 교통패스까지 — 여행 전에 한 번씩 열어 보는 링크들입니다.": [
  "Flights, stays, tickets and transit passes — the links worth opening once before every trip.",
  "从机票到住宿、门票与交通通票——出发前值得逐一打开的链接。"
 ],
 "숙소·티켓·교통패스 한 번에": [
  "Stays, tickets & transit passes in one place",
  "住宿·门票·交通通票一站搞定"
 ],
 "클룩 혜택 보기": [
  "See Klook offers",
  "查看Klook优惠"
 ],
 "Klook · 실시간 검색": [
  "Klook · Live search",
  "Klook · 实时搜索"
 ],
 "클룩 전 세계 호텔·투어 실시간 검색": [
  "Search Klook hotels & tours worldwide in real time",
  "Klook 全球酒店·行程实时搜索"
 ],
 "가고 싶은 도시나 액티비티를 넣으면 지금 예약되는 상품과 요금이 바로 뜹니다. 호텔·입장권·교통패스까지 같은 창에서 비교해 보세요.": [
  "Type a city or activity and see what is bookable right now, with prices. Compare hotels, tickets and transit passes in the same window.",
  "输入想去的城市或体验项目，立刻显示现在可预订的商品与价格。酒店·门票·交通通票都可在同一窗口比较。"
 ],
 "제휴 광고 · 위 검색창은 클룩 제휴 위젯입니다. 이 창을 통해 예약이 이뤄지면 사이트 운영에 일정 수수료가 더해지고, 결제 금액은 클룩이 정한 요금 그대로입니다.": [
  "Affiliate disclosure · The search box above is a Klook partner widget. Bookings made through it add a small commission toward running this site, and the amount you pay is exactly Klook’s price.",
  "联盟广告 · 上方搜索框为Klook联盟组件。通过该窗口完成预订，网站运营将获得一定佣金，支付金额与Klook公布价格一致。"
 ],
 "신칸센 · JR 패스": [
  "Shinkansen · JR Pass",
  "新干线 · JR通票"
 ],
 "도쿄·오사카에서 히로시마까지, 신칸센 한 번으로. 클룩에서 JR 패스를 미리 잡아 두면 역에서 표 사는 줄을 건너뜁니다.": [
  "From Tokyo or Osaka to Hiroshima on a single Shinkansen ride. Book the JR Pass on Klook ahead and skip the ticket line at the station.",
  "从东京·大阪到广岛，一张新干线车票直达。在Klook提前订好JR通票，免去在车站排队买票。"
 ],
 "항공권 할인": [
  "Flight deals",
  "机票优惠"
 ],
 "도쿄 · 삿포로 · 히로시마 노선": [
  "Tokyo · Sapporo · Hiroshima routes",
  "东京 · 札幌 · 广岛航线"
 ],
 "일본 eSIM": [
  "Japan eSIM",
  "日本 eSIM"
 ],
 "도착 즉시 켜지는 데이터": [
  "Data that turns on the moment you land",
  "落地即开的数据流量"
 ],
 "전망대 · 티켓": [
  "Observatories · Tickets",
  "展望台 · 门票"
 ],
 "도쿄 스카이트리 · 시부야 스카이": [
  "Tokyo Skytree · Shibuya Sky",
  "东京晴空塔 · 涩谷SKY"
 ],
 "도쿄 숙소": [
  "Tokyo stays",
  "东京住宿"
 ],
 "도쿄돔호텔 · 스이도바시": [
  "Tokyo Dome Hotel · Suidobashi",
  "东京巨蛋酒店 · 水道桥"
 ],
 "트립닷컴 항공권": [
  "Trip.com flights",
  "Trip.com 机票"
 ],
 "인천 → 히로시마·도쿄·삿포로": [
  "Incheon → Hiroshima · Tokyo · Sapporo",
  "仁川 → 广岛·东京·札幌"
 ],
 "트립닷컴 호텔": [
  "Trip.com hotels",
  "Trip.com 酒店"
 ],
 "히로시마·도쿄·삿포로·서울": [
  "Hiroshima · Tokyo · Sapporo · Seoul",
  "广岛·东京·札幌·首尔"
 ],
 "다음 여행을 준비하세요": [
  "Get ready for your next trip",
  "为下一趟旅行做好准备"
 ],
 "제휴 광고 · 링크를 통해 예약하면 일정 수수료를 제공받을 수 있습니다. 할인 및 예약 조건은 Trip.com에서 확인해 주세요.": [
  "Affiliate disclosure · Bookings through the link may earn us a commission. Discounts and booking terms are shown on Trip.com.",
  "联盟广告 · 通过链接预订，我们可能获得一定佣金。优惠及预订条件请以Trip.com为准。"
 ],
 "할인코드는 어디에 입력하나요?": [
  "Where do I enter the promo code?",
  "优惠码在哪里输入？"
 ],
 "트립닷컴 항공권 결제 화면의 쿠폰·프로모션 코드 입력란에": [
  "On the Trip.com flight checkout screen, enter ",
  "在Trip.com机票结账页面的优惠券·促销代码栏中输入 "
 ],
 "을 넣습니다. 첫 항공권 예약이 대상이고, 할인은 220,000원 이상 5,000원·550,000원 이상 22,000원입니다.": [
  " in the coupon / promo code field. Valid for a first flight booking: ₩5,000 off over ₩220,000, ₩22,000 off over ₩550,000.",
  "。仅限首次机票预订：满220,000韩元减5,000韩元，满550,000韩元减22,000韩元。"
 ],
 "제휴 링크로 예약하면 요금이 더 비싸지나요?": [
  "Does booking through an affiliate link cost more?",
  "通过联盟链接预订会更贵吗？"
 ],
 "아니요. 결제 금액은 플랫폼이 정한 요금 그대로이고, 사이트는 예약이 이뤄질 때 플랫폼에서 수수료를 받습니다. 같은 상품이라면 공식 앱·사이트와 요금이 같습니다.": [
  "No. You pay the platform’s own price; the site receives a commission from the platform when a booking is made. For the same product, the price is identical to the official app or website.",
  "不会。支付金额就是平台规定的价格，网站仅在预订完成时从平台获得佣金。同一商品的价格与官方App·网站相同。"
 ],
 "타미스·아고다 링크는 왜 없나요?": [
  "Why are there no Tamice or Agoda links?",
  "为什么没有Tamice·Agoda链接？"
 ],
 "타미스는 고유 추적 링크를 기다리는 중이고 아고다는 파트너 온보딩 단계입니다. 추적되지 않는 직링크를 걸면 수익이 남지 않아, 지금은 추적되는 마이리얼트립 링크로만 연결하고 아고다는 노출하지 않습니다.": [
  "Tamice is still awaiting its own tracking link and Agoda is in partner onboarding. An untracked direct link earns nothing, so for now we link only through tracked MyRealTrip links and do not show Agoda.",
  "Tamice正在等待专属追踪链接，Agoda处于合作伙伴入驻阶段。挂上无法追踪的直链不会产生收益，因此目前只连接可追踪的MyRealTrip链接，不展示Agoda。"
 ],
 "이달의 할인 전체 보기": [
  "See all of this month’s deals",
  "查看本月全部优惠"
 ],
 "여행은": [
  "Every journey",
  "旅行，"
 ],
 "계획하는 순간": [
  "begins the moment ",
  "从计划的那一刻"
 ],
 "부터 시작됩니다.": [
  "you start planning.",
  "就开始了。"
 ],
 "저는 가족과 여행을 떠나기 전, 지도 위에 가고 싶은 곳을 하나씩 표시합니다. 숙소에서 역까지 얼마나 걸리는지, 아이와 하루에 어디까지 걸을 수 있을지 생각하며 일정을 짭니다.": [
  "Before a family trip, I mark the places I want to see on a map, one by one. I plan the days around how far the hotel is from the station and how far a child can walk in a day.",
  "和家人出发前，我会在地图上把想去的地方一个个标出来。想着从住处到车站要走多久、和孩子一天能走多远，再排行程。"
 ],
 "도쿄에서는 성인 두 명으로 예약한 방에 아이가 함께 묵을 수 없어 객실을 하나 더 예약한 적도 있습니다. 그런 시행착오까지 기록해 두면 다음에 떠나는 분은 예약 전에 한 번 더 확인할 수 있겠지요.": [
  "In Tokyo, a room booked for two adults couldn’t take a child, so I ended up booking an extra room. Recording those stumbles means the next traveler can double-check before booking.",
  "在东京，曾因两名成人预订的房间无法让孩子同住，只好又订了一间。把这些试错也记下来，下次出发的人就能在预订前多确认一次。"
 ],
 "제가 다녀온 일정에서 마음에 드는 곳만 골라보세요. 그렇게 여러분만의 여행이 시작되면 좋겠습니다.": [
  "Pick only the places you like from my itineraries. I hope that is how your own trip begins.",
  "从我的行程里，只挑你心动的地方。愿你自己的旅行就此开始。"
 ],
 "다녀간 자리의 한 줄": [
  "A line from those who passed through",
  "到访者的一行字"
 ],
 "모든 여행 기록의 끝에는 다녀간 분들이 한 줄을 남기는 방명록이 있습니다. 가이드를 열고 맨 아래에서 읽거나, 직접 한 줄을 남겨 보세요.": [
  "At the end of every travel note is a guestbook where visitors leave a line. Open a guide and read it at the bottom — or leave a line of your own.",
  "每篇旅行记录的结尾都有到访者留下一句话的留言簿。打开指南，在页面底部阅读，或亲手留一句吧。"
 ],
 "히로시마 방명록": [
  "Hiroshima guestbook",
  "广岛留言簿"
 ],
 "도쿄 방명록": [
  "Tokyo guestbook",
  "东京留言簿"
 ],
 "할인 허브 방명록": [
  "Deals hub guestbook",
  "优惠中心留言簿"
 ],
 "Mickey Travel · 직접 걸은 도시, 오래 남는 문장": [
  "Mickey Travel · Cities walked firsthand, lines that linger",
  "Mickey Travel · 亲历的城市，留存的文字"
 ],
 "공유하면 이렇게 보입니다": [
  "This is how it looks when shared",
  "分享后显示效果"
 ],
 "이 여행 아카이브": [
  "Share this ",
  "分享这份"
 ],
 "공유하기": [
  "Share",
  "分享"
 ],
 "열다섯 편의 기록을 링크 하나로 보냅니다. 함께 떠나는 사람에게, 다음 여행을 정하는 사람에게. 동선과 사진, 예약 전에 확인할 것까지 그대로 열립니다.": [
  "Fifteen travel notes sent as a single link — to the person you’re traveling with, to the person choosing the next trip. Routes, photos and what to check before booking, all opening just as they are.",
  "把十五篇记录装进一条链接。送给同行的人，也送给决定下一趟旅行的人。路线与照片、预订前要确认的事项，原样展开。"
 ],
 "링크 복사": [
  "Copy link",
  "复制链接"
 ],
 "X · 네이버로 바로 보내기": [
  "Send straight to X · Naver",
  "直接发送到 X · Naver"
 ],
 "X에 공유": [
  "Share on X",
  "分享到 X"
 ],
 "네이버": [
  "Naver",
  "Naver"
 ],
 "휴대폰에서는 아래에서 올라오는 공유 시트가, 데스크톱에서는 공유 카드가 열립니다. 복사되는 주소는": [
  "On phones a share sheet slides up from the bottom; on desktop a share card opens. The copied address is ",
  "手机上会从底部弹出分享面板，桌面端会打开分享卡片。复制的地址是 "
 ],
 "입니다.": [
  ".",
  "。"
 ],
 "미키 여행노트 · Travel Archive": [
  "Mickey Travel Notes · Travel Archive",
  "米奇旅行笔记 · Travel Archive"
 ],
 "직접 걸은 도시, 오래 남는 문장. 다녀오고 확인한 동선·이동·머문 자리만 편집한 여행 가이드.": [
  "Cities walked firsthand, lines that linger. A travel guide edited to include only the routes, transit and stays we have walked and verified.",
  "亲历的城市，留存的文字。只编辑亲自走过并确认过的路线·交通·停留之处。"
 ],
 "이달의 여행 할인 허브": [
  "This month’s travel deals hub",
  "本月旅行优惠中心"
 ],
 "트립닷컴 12월 할인코드": [
  "Trip.com December promo code",
  "Trip.com 12月优惠码"
 ],
 "히로시마 3박 4일": [
  "Hiroshima, 3N4D",
  "广岛 4天3夜"
 ],
 "히로시마 새벽 러닝": [
  "Hiroshima dawn runs",
  "广岛清晨跑步"
 ],
 "미야하마 온천": [
  "Miyahama Onsen",
  "宫滨温泉"
 ],
 "히로시마 평화기념자료관": [
  "Hiroshima Peace Memorial Museum",
  "广岛和平纪念资料馆"
 ],
 "서울 · 레스케이프 명동 1박 2일": [
  "Seoul · L’Escape Myeongdong, 1N2D",
  "首尔 · 明洞莱斯凯普 2天1夜"
 ],
 "서울 · 남대문 갈치조림 골목": [
  "Seoul · Namdaemun Galchi-jorim Alley",
  "首尔 · 南大门炖带鱼巷"
 ],
 "서울 · 앰배서더 풀만 장충동 1박 2일": [
  "Seoul · Ambassador Pullman Jangchungdong, 1N2D",
  "首尔 · 国宾铂尔曼奖忠洞 2天1夜"
 ],
 "인천 · 인스파이어 리조트 호캉스": [
  "Incheon · Inspire Resort staycation",
  "仁川 · 迎仕柏度假城住宿度假"
 ],
 "인천 · 파라다이스시티 & 씨메르": [
  "Incheon · Paradise City & Cimer",
  "仁川 · 百乐达斯城 & 汐美"
 ],
 "여행 준비 · 예약": [
  "Trip prep · Booking",
  "旅行准备 · 预订"
 ],
 "가이드 PDF": [
  "Guide PDF",
  "指南 PDF"
 ],
 "네이버 블로그 ↗": [
  "Naver Blog ↗",
  "Naver 博客 ↗"
 ],
 "가격·영업시간·운행 정보는 확인 시점 기준이며 현장 사정으로 바뀔 수 있습니다. 마이리얼트립·트립닷컴 링크는 파트너스 링크로, 예약 시 사이트 운영에 일부 도움이 됩니다. 대문 커버 이미지는 AI로 생성한 이미지입니다.": [
  "Prices, hours and schedules are as of the time of checking and may change on site. MyRealTrip and Trip.com links are partner links that help support this site when you book. The homepage cover image is AI-generated.",
  "价格·营业时间·运行信息以确认时为准，可能因现场情况变动。MyRealTrip·Trip.com链接为合作伙伴链接，预订时对网站运营有所助益。首页封面图片为AI生成。"
 ],
 "Issue 04 · Winter 2026": [
  "Issue 04 · Winter 2026",
  "第04期 · 2026冬"
 ],
 "Grand Opening": [
  "Grand Opening",
  "正式上线"
 ],
 "INDEPENDENT TRAVEL, MADE SIMPLE.": [
  "INDEPENDENT TRAVEL, MADE SIMPLE.",
  "独立旅行，轻松启程。"
 ],
 "TRAVEL ARCHIVE": [
  "TRAVEL ARCHIVE",
  "旅行档案"
 ],
 "Field Notes": [
  "Field Notes",
  "旅行手记"
 ],
 "EXPLORE DESTINATIONS": [
  "EXPLORE DESTINATIONS",
  "探索目的地"
 ],
 "Next Issue": [
  "Next Issue",
  "下一期"
 ],
 "Staycation & Hotels": [
  "Staycation & Hotels",
  "住宿与酒店"
 ],
 "Staycation": [
  "Staycation",
  "住宿度假"
 ],
 "Deals & Booking · 2026.12": [
  "Deals & Booking · 2026.12",
  "优惠与预订 · 2026.12"
 ],
 "Travel Desk": [
  "Travel Desk",
  "旅行服务台"
 ],
 "Deals Hub": [
  "Deals Hub",
  "优惠中心"
 ],
 "Travel Desk · Plan & Book": [
  "Travel Desk · Plan & Book",
  "旅行服务台 · 规划与预订"
 ],
 "Editor’s Note": [
  "Editor’s Note",
  "编辑手记"
 ],
 "Guestbook": [
  "Guestbook",
  "访客留言"
 ],
 "Share The Archive — Issue 04": [
  "Share The Archive — Issue 04",
  "分享旅行档案 · 第04期"
 ],
 "Cover Story": [
  "Cover Story",
  "封面故事"
 ],
 "· Mickey Travel Notes": [
  "· Travel Archive",
  "· Mickey Travel Notes"
 ],
 "Archive": [
  "Archive",
  "攻略归档"
 ],
 "Contact": [
  "Contact",
  "联系方式"
 ],
 "15 Guides · 183 Photos · 2025—26": [
  "15 Guides · 183 Photos · 2025—26",
  "15 篇指南 · 183 张照片 · 2025—26"
 ],
 "2025—26 · USA & Japan · Seoul & Incheon · 15 Guides": [
  "2025—26 · USA & Japan · Seoul & Incheon · 15 Guides",
  "2025—26 · 美国 & 日本 · 首尔 & 仁川 · 15 篇指南"
 ],
 "L’Escape Hotel & Myeongdong Staycation": [
  "Boutique hotel guide · Myeongdong & Namdaemun walk",
  "L’Escape Hotel & Myeongdong Staycation"
 ],
 "Namdaemun Galchi Alley & Donghwa": [
  "Galchi-jorim alley · Donghwa Restaurant",
  "Namdaemun Galchi Alley & Donghwa"
 ],
 "Inspire Resort, Yeongjongdo": [
  "Resort day visit · Yeongjongdo, Incheon",
  "Inspire Resort, Yeongjongdo"
 ],
 "The Ambassador Seoul & Dongdaemun Staycation": [
  "Hotel guide · Jangchungdong & Dongdaemun",
  "The Ambassador Seoul & Dongdaemun Staycation"
 ],
 "Paradise City & Cimer": [
  "Hotel & Cimer guide · Yeongjongdo",
  "Paradise City & Cimer"
 ],
 "지금 떠나기 좋은": [
  "This season's",
  "此刻值得出发的"
 ],
 "겨울·새해": [
  "winter & new year",
  "冬日·新年"
 ],
 "큐레이션": [
  "curation",
  "精选"
 ],
 "해넘이와 새해 첫날, 그리고 겨울 호캉스. 이번 시즌에 가장 잘 어울리는 세 편의 가이드만 골라 담았습니다.": [
  "Sunset, New Year's Day and a winter hotel stay — three guides picked for this season.",
  "日落、新年第一天，还有冬日酒店度假——精选本季最应景的三篇指南。"
 ],
 "새해 5개국 특집": [
  "New Year in 5 Countries",
  "五国迎新年特辑"
 ],
 "첫 종소리 국내 10곳": [
  "10 Places for the First Bell",
  "国内十处新年钟声"
 ],
 "겨울 호캉스 · 칭다오": [
  "Winter Hotel Stay · Qingdao",
  "冬季酒店度假 · 青岛"
 ],
 "연말 카운트다운, 올해는 바다 건너서": [
  "This year's countdown is across the sea",
  "跨年倒计时，今年去海的另一边"
 ],
 "2027년 첫날, 가장 가깝게 맞는 새해의 종소리": [
  "The nearest place to hear the first bell of 2027",
  "2027年的第一天，在最近的地方听新年第一声钟响"
 ],
 "비행기 1시간 반, 5성급 호캉스와 야경의 도시": [
  "1.5 hours by plane — a five-star stay and a city of night views",
  "飞行1个半小时，五星级酒店度假与夜景之城"
 ],
 "AI 생성 예시 이미지": [
  "AI-generated illustrative image",
  "AI 生成示例图"
 ],
 "사진 Christophe95 · CC BY-SA 4.0": [
  "Photo Christophe95 · CC BY-SA 4.0",
  "照片 Christophe95 · CC BY-SA 4.0"
 ],
 "샹그릴라 칭다오 로비": [
  "Shangri-La Qingdao lobby",
  "青岛香格里拉大堂"
 ],
 "진행 중인 할인 코드 전체 보기": [
  "See all active discount codes",
  "查看全部进行中的优惠码"
 ]
};
  var UI = {
 "lang.group": [
  "언어 선택",
  "Select language",
  "选择语言"
 ],
 "lang.menuLabel": [
  "언어",
  "Language",
  "语言"
 ],
 "menu.open": [
  "메뉴 열기",
  "Open menu",
  "打开菜单"
 ],
 "menu.close": [
  "메뉴 닫기",
  "Close menu",
  "关闭菜单"
 ],
 "status.all": [
  "전체 {total}편",
  "All {total} guides",
  "共 {total} 篇"
 ],
 "status.filtered": [
  "전체 {total}편 중 {label} {shown}편",
  "All {total} guides · {label} {shown}",
  "共 {total} 篇 · {label} {shown} 篇"
 ],
 "breakdown.item": [
  "{label} {count}",
  "{label} {count}",
  "{label} {count}"
 ],
 "chip.koOnly": [
  "한국어 원문",
  "Full guide in Korean",
  "完整指南为韩文版"
 ],
 "copy.label": [
  "복사",
  "Copy",
  "复制"
 ],
 "copy.done": [
  "복사됨 ✓",
  "Copied ✓",
  "已复制 ✓"
 ],
 "copy.fail": [
  "길게 눌러 복사",
  "Long-press to copy",
  "长按复制"
 ],
 "music.resumeBadge": [
  "탭하여 이어 듣기",
  "Tap to resume",
  "点击继续播放"
 ],
 "music.resumeAria": [
  "음악 이어 듣기 — 여기를 누르거나 화면을 탭하면 이어서 재생됩니다",
  "Resume music — tap here or anywhere on screen to continue",
  "继续播放音乐 — 点击此处或屏幕任意位置继续播放"
 ],
 "music.play": [
  "재생",
  "Play",
  "播放"
 ],
 "music.pause": [
  "일시정지",
  "Pause",
  "暂停"
 ],
 "music.prev": [
  "이전 곡",
  "Previous track",
  "上一首"
 ],
 "music.next": [
  "다음 곡",
  "Next track",
  "下一首"
 ],
 "music.playerAria": [
  "mickeytravelnote 플레이리스트 음악 플레이어",
  "Mickey Travel Note playlist player",
  "mickeytravelnote 播放列表音乐播放器"
 ],
 "music.trackLabel": [
  "트랙 {n}/{total}",
  "Track {n}/{total}",
  "第 {n}/{total} 首"
 ],
 "share.titleEm": [
  "공유하기",
  "travel archive",
  "旅行档案"
 ],
 "share.copied": [
  "링크를 복사했어요!",
  "Link copied!",
  "链接已复制！"
 ],
 "share.copyFail": [
  "복사가 되지 않았습니다. 주소를 직접 선택해 주세요.",
  "Couldn't copy — please select the address manually.",
  "复制失败，请手动选择地址。"
 ],
 "share.copiedBtn": [
  "복사됨",
  "Copied",
  "已复制"
 ],
 "share.aria": [
  "미키 여행노트 공유하기",
  "Share Mickey Travel Notes",
  "分享米奇旅行笔记"
 ],
 "share.ticketKicker": [
  "이 기록 공유하기",
  "Share this note",
  "分享这篇笔记"
 ],
 "share.close": [
  "공유 시트 닫기",
  "Close share sheet",
  "关闭分享面板"
 ],
 "share.copy": [
  "복사",
  "Copy",
  "复制"
 ],
 "share.copyAria": [
  "공유 링크 복사",
  "Copy share link",
  "复制分享链接"
 ],
 "share.copiedBang": [
  "복사됨!",
  "Copied!",
  "已复制！"
 ],
 "share.toLabel": [
  "보낼 곳",
  "Share to",
  "分享到"
 ],
 "share.native": [
  "기기 공유",
  "Device share",
  "系统分享"
 ],
 "share.nativeFail": [
  "기기의 공유 창을 열 수 없습니다. 링크를 복사해 보내세요.",
  "Couldn't open the device share sheet. Copy the link instead.",
  "无法打开系统分享，请复制链接发送。"
 ],
 "share.x": [
  "X (트위터)",
  "X (Twitter)",
  "X（推特）"
 ],
 "share.facebook": [
  "페이스북",
  "Facebook",
  "Facebook"
 ],
 "share.email": [
  "이메일",
  "Email",
  "邮件"
 ],
 "share.kakao": [
  "카카오톡 복사",
  "Copy for KakaoTalk",
  "复制到 KakaoTalk"
 ],
 "share.kakaoCopied": [
  "카카오톡·단톡방에 붙여넣어 보내세요!",
  "Paste it into KakaoTalk or a group chat — ready to send!",
  "粘贴到 KakaoTalk 或群聊发送吧！"
 ],
 "share.note": [
  "공유 링크는 mickeytravelnote.kr 주소로 열립니다. 직접 다녀오고 확인한 기록만 담았습니다.",
  "Shared links open at mickeytravelnote.kr — only places visited and verified firsthand.",
  "分享链接将在 mickeytravelnote.kr 打开。只收录亲自到访并确认过的记录。"
 ]
};
  var META = {
 "ko": {
  "title": null,
  "desc": null
 },
 "en": {
  "title": "Mickey Travel Notes | Independent Travel Guides — Itineraries, Transit, Hotels & Booking",
  "desc": "Plan independent travel without a travel agency. Day-by-day itineraries, transit guides, hotel reviews and booking perks from trips Mickey has taken, all in one place."
 },
 "zh": {
  "title": "米奇旅行笔记 | 自由行攻略 · 行程、交通、酒店与预订",
  "desc": "无需旅行社，也能规划自由行。米奇亲历目的地的每日行程、交通方式、住宿体验与预订优惠，一站查看。"
 }
};

  var records = [];
  var listeners = [];
  var current = 'ko';
  var origTitle = '';
  var origDesc = '';
  var collected = false;

  function norm(s) { return String(s).replace(/\s+/g, ' ').trim(); }
  function idxOf(lang) { return LANGS.indexOf(lang); }

  function readMeta() {
    origTitle = document.title || '';
    var md = document.querySelector('meta[name="description"]');
    origDesc = md ? (md.getAttribute('content') || '') : '';
  }

  function setMeta(lang) {
    var m = META[lang] || {};
    var title = (lang === 'ko' || !m.title) ? origTitle : m.title;
    var desc = (lang === 'ko' || !m.desc) ? origDesc : m.desc;
    document.title = title;
    var pairs = [
      ['meta[name="description"]', desc, 'content'],
      ['meta[property="og:title"]', title, 'content'],
      ['meta[property="og:description"]', desc, 'content'],
      ['meta[name="twitter:title"]', title, 'content'],
      ['meta[name="twitter:description"]', desc, 'content']
    ];
    pairs.forEach(function (p) {
      var el = document.querySelector(p[0]);
      if (el) el.setAttribute(p[2], p[1]);
    });
  }

  /* ---------- DOM 텍스트 노드 캡처 ---------- */
  function collect() {
    if (collected || !document.body) return;
    collected = true;
    var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, {
      acceptNode: function (node) {
        var p = node.parentNode;
        if (!p || p.nodeType !== 1) return NodeFilter.FILTER_REJECT;
        var tag = p.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'NOSCRIPT' || tag === 'TEXTAREA' || tag === 'CODE') {
          return NodeFilter.FILTER_REJECT;
        }
        if (p.closest && p.closest('[data-mti], [data-i18n-skip]')) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      }
    });
    var node;
    while ((node = walker.nextNode())) {
      var raw = node.nodeValue;
      var key = norm(raw);
      if (!key) continue;
      var p = node.parentNode;
      var mtiKey = p.getAttribute && p.getAttribute('data-mti-key');
      var en, zh;
      if (mtiKey) {
        var row = UI[mtiKey];
        if (!row) continue;
        en = row[1]; zh = row[2];
      } else {
        var tr = DICT[key];
        if (!tr) continue;
        en = tr[0]; zh = tr[1];
      }
      var m = raw.match(/^(\s*)([\s\S]*?)(\s*)$/);
      records.push({ node: node, ko: raw, en: en, zh: zh, lead: m[1], trail: m[3] });
    }
  }

  /* ---------- 가이드 카드의 '한국어 원문' 칩 (EN/ZH 에서만 표시) ---------- */
  function applyChips(lang) {
    var anchors = document.querySelectorAll('.rc .rc-title, .sc-card .story-title, .paper-strip-item .paper-strip-text');
    Array.prototype.forEach.call(anchors, function (anchor) {
      var isStrip = anchor.classList.contains('paper-strip-text');
      var host = isStrip ? anchor : anchor.parentNode;
      var chip = null;
      if (host) {
        var kids = host.children;
        for (var i = 0; i < kids.length; i++) {
          if (kids[i].classList && kids[i].classList.contains('i18n-chip')) { chip = kids[i]; break; }
        }
      }
      if (!chip) {
        chip = document.createElement('span');
        chip.className = 'i18n-chip';
        chip.setAttribute('lang', 'ko');
        if (isStrip) anchor.appendChild(chip);
        else anchor.insertAdjacentElement('afterend', chip);
      }
      if (lang === 'ko') {
        chip.hidden = true;
      } else {
        chip.hidden = false;
        chip.textContent = t('chip.koOnly');
      }
    });
  }

  function applySwitcherState(lang) {
    var btns = document.querySelectorAll('[data-set-lang]');
    Array.prototype.forEach.call(btns, function (b) {
      var on = b.getAttribute('data-set-lang') === lang;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var groups = document.querySelectorAll('[data-lang-group]');
    Array.prototype.forEach.call(groups, function (g) {
      g.setAttribute('aria-label', t('lang.group'));
    });
  }

  function apply(lang) {
    if (LANGS.indexOf(lang) < 0) lang = 'ko';
    current = lang;
    document.documentElement.setAttribute('lang', HTML_LANG[lang]);
    document.documentElement.setAttribute('data-lang', lang);

    for (var i = 0; i < records.length; i++) {
      var r = records[i];
      if (lang === 'ko') r.node.nodeValue = r.ko;
      else if (lang === 'en') r.node.nodeValue = r.lead + r.en + r.trail;
      else r.node.nodeValue = r.zh;
    }
    var mtis = document.querySelectorAll('[data-mti]');
    Array.prototype.forEach.call(mtis, function (el) {
      el.textContent = t(el.getAttribute('data-mti'));
    });

    setMeta(lang);
    applySwitcherState(lang);
    applyChips(lang);

    for (var j = 0; j < listeners.length; j++) {
      try { listeners[j](lang); } catch (e) {}
    }
    try {
      document.dispatchEvent(new CustomEvent('mti18n:change', { detail: { lang: lang } }));
    } catch (e) {}
  }

  function set(lang) {
    if (LANGS.indexOf(lang) < 0) lang = 'ko';
    try { window.localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    apply(lang);
    return current;
  }

  function initialLang() {
    var stored = null;
    try { stored = window.localStorage.getItem(STORAGE_KEY); } catch (e) {}
    if (stored && LANGS.indexOf(stored) > -1) return stored;
    try {
      var q = new URLSearchParams(window.location.search).get('lang');
      if (q && LANGS.indexOf(q) > -1) {
        try { window.localStorage.setItem(STORAGE_KEY, q); } catch (e) {}
        return q;
      }
    } catch (e) {}
    return 'ko';
  }

  function t(key, vars, fallback) {
    if (typeof vars === 'string' && typeof fallback === 'undefined') { fallback = vars; vars = null; }
    var row = UI[key];
    var s;
    if (row) s = row[idxOf(current)] || row[0];
    else s = (typeof fallback === 'string') ? fallback : key;
    if (vars) {
      for (var k in vars) {
        if (Object.prototype.hasOwnProperty.call(vars, k)) s = s.split('{' + k + '}').join(String(vars[k]));
      }
    }
    return s;
  }

  function bind() {
    document.addEventListener('click', function (e) {
      var b = e.target && e.target.closest ? e.target.closest('[data-set-lang]') : null;
      if (!b) return;
      e.preventDefault();
      set(b.getAttribute('data-set-lang'));
    });
  }

  function init() {
    readMeta();
    collect();
    bind();
    apply(initialLang());
  }

  window.MTI18n = {
    lang: function () { return current; },
    set: set,
    t: t,
    onChange: function (fn) { if (typeof fn === 'function') listeners.push(fn); },
    langs: LANGS.slice()
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
