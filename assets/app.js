/* =====================================================================
   占い師タロウの部屋  app.js
   =====================================================================
   構成：
     1. SETTINGS … 変更したい文章・画像・URL・占いデータは【ここだけ】。
     2. STATE    … localStorage（訪問記録・占い済み・カード）
     3. 画面処理 … データには触らず、表示と演出だけを担当。
   ===================================================================== */


/* =====================================================================
   1. SETTINGS（管理しやすいよう、変更点はすべてここにまとめています）
   ===================================================================== */
const SETTINGS = {

  /* --- タロウ本人 ------------------------------------------------ */
  tarouName: "占い師タロウ",
  tarouImage: "001.jpg",            // ← タロウ画像を変える時はここ

  /* --- LINE（1か所から全ボタンへ反映。空 "" にすると「LINE準備中」） - */
  lineUrl: "https://line.me/R/ti/p/@777lgtcj",
  lineNote: "友だち追加後、今日の運勢や限定占いを無料で受け取れます", // ※実際に提供する内容だけ

  /* --- 共有するサイトURL（未設定なら空 ""。後で入れてください） ----- */
  shareUrl: "",

  /* --- 時間帯ごとのタロウのセリフ（変更可） ---------------------- */
  greetings: {
    morning: "おはよう。今日の運勢を見てから出かける？",
    day:     "少し休んでいく？ 今のきみに必要な言葉を見てみよう",
    evening: "今日もおつかれさま。残りの時間を占ってみようか",
    night:   "こんばんは。眠る前に、明日へつながるヒントを見ていって"
  },

  /* --- 状況ごとのセリフ ----------------------------------------- */
  speech: {
    tap: "いいね、それを選ぶんだね。少し準備するよ……",
    lineGuide: "友だち追加してくれたら、明日の占いも忘れずに届けるよ",
    allDone: "今日は全部見てくれたんだね。また明日も待ってるよ",
    // 占い中のセリフ
    playing: {
      fortune: "少し待ってね。今日の流れを見ているよ",
      tarot:   "この3枚の中に、今のきみに必要な答えがあるよ",
      psych:   "考えすぎず、最初に気になったものを選んで",
      color:   "今日のきみを助けてくれる色を探しているよ"
    },
    // 結果が出た後のセリフ
    done: {
      fortune: "これが今日のきみの運勢だよ。無理せずいこうね",
      tarot:   "選んだカードが、きみに語りかけているよ",
      psych:   "きみの心の声、ちゃんと聞こえたよ",
      color:   "今日はこの色を、そっと味方につけてね"
    }
  },

  /* --- 今日の小さなメッセージ（30種類以上・日替わり） ------------- */
  dailyMessages: [
    "今日は、言葉にすることで流れが変わる日",
    "急がないことが、今日の近道",
    "会いたい人を思い出したら、短い連絡をしてみて",
    "小さな「ありがとう」が、今日の運を回すよ",
    "迷ったら、ワクワクする方を選んでみて",
    "今日は聞き役にまわると、いい話が入ってくる",
    "深呼吸をひとつ。それだけで整う日",
    "後回しにしていた一歩を、今日ひとつだけ",
    "きれいな景色を、5秒だけ眺めてみて",
    "今日はいつもより早めに休むと吉",
    "誰かの良いところを、口に出してみる日",
    "予定を少し空けておくと、いいことが入る",
    "苦手なことは、今日は無理しなくていい",
    "笑顔をひとつ増やすと、良いことが返ってくる",
    "今日は「これでいい」と自分に言ってあげて",
    "新しい道を通ると、小さな発見がある日",
    "手元を片づけると、頭も軽くなる",
    "温かい飲み物が、今日のお守り",
    "がんばりを、ちゃんと自分で認めてあげて",
    "今日は直感を信じてよさそう",
    "空を見上げると、答えのかけらが見つかる",
    "遠慮しすぎないことが、今日のテーマ",
    "小さな親切が、めぐって返ってくる日",
    "今日は「まあいっか」が魔法の言葉",
    "好きな音楽が、背中を押してくれる",
    "焦りを感じたら、一度立ち止まってみて",
    "今日は自分を甘やかす日にしてもいい",
    "誰かに頼ることも、今日の勇気",
    "始めたかったことを、今日そっと始めてみて",
    "笑える出来事に、今日は敏感でいて",
    "静かな時間が、いい判断につながるよ",
    "今日は「ちょうどいい」を大事にしてね"
  ],

  /* --- 今日の運勢カード（同じ日は同じ1枚。日付で自動選択） -------- */
  /* overall/love/work/money は星の数(1〜5)。caution/luckyAction/word は文章。 */
  fortuneCards: [
    { name:"きらめき星のカード", glyph:"🌟", overall:5, love:4, work:5, money:4,
      caution:"はりきりすぎて、休憩を忘れないように。",
      luckyAction:"朝、いつもより少し背筋を伸ばして歩く。",
      word:"今日はきみの魅力がよく輝く日。自分から動くと運が味方するよ。" },
    { name:"しあわせクローバー", glyph:"🍀", overall:4, love:4, work:3, money:4,
      caution:"当たり前のことを、雑にしないこと。",
      luckyAction:"「ありがとう」を3回、口に出す。",
      word:"足元に小さな幸せが隠れている日。ていねいに過ごすとツキが増えるよ。" },
    { name:"ラッキーくじのカード", glyph:"🎫", overall:5, love:3, work:4, money:5,
      caution:"欲張りすぎると、するっと逃げるかも。",
      luckyAction:"午前中に、迷っていた用事を片づける。",
      word:"思いがけない幸運が舞い込みやすい日。「やってみる」を選ぶと吉。" },
    { name:"やすらぎムーン", glyph:"🌙", overall:3, love:4, work:2, money:3,
      caution:"頑張りすぎない。今日は守りの日。",
      luckyAction:"早めのおふろで、心と体をゆるめる。",
      word:"今日は充電の日。無理せず、自分をやさしく甘やかしてあげてね。" },
    { name:"はじまりのサン", glyph:"🌅", overall:4, love:3, work:5, money:3,
      caution:"最初の勢いのまま、確認を忘れずに。",
      luckyAction:"新しいことを、ひとつだけ始めてみる。",
      word:"新しい流れが動き出す日。小さな一歩が、明日の大きな流れをつくるよ。" },
    { name:"つながりのリボン", glyph:"🎀", overall:4, love:5, work:3, money:3,
      caution:"言葉足らずに注意。ひと言そえて。",
      luckyAction:"しばらく連絡していない人に、短いメッセージを。",
      word:"人との縁がうれしく動く日。素直な気持ちが、良い返事につながるよ。" },
    { name:"みのりの実", glyph:"🍎", overall:5, love:3, work:4, money:5,
      caution:"実った成果を、ひとりじめしないこと。",
      luckyAction:"がんばった自分に、小さなごほうびを。",
      word:"これまでの努力が実を結ぶ日。受け取ったら、まわりにも分けてあげて。" },
    { name:"しずかな湖", glyph:"💧", overall:3, love:3, work:4, money:3,
      caution:"感情のさざ波に、飲まれないように。",
      luckyAction:"5分だけ、静かに目を閉じてみる。",
      word:"心を静かに保つと、正しい判断ができる日。落ち着いて、ゆっくりね。" },
    { name:"風の羽根", glyph:"🪶", overall:4, love:4, work:4, money:2,
      caution:"予定をつめこみすぎないこと。",
      luckyAction:"いつもと違う道を通ってみる。",
      word:"軽やかに動けるほどツキが増す日。身軽さが、良い出会いを運ぶよ。" },
    { name:"守りの灯", glyph:"🕯️", overall:3, love:3, work:3, money:4,
      caution:"焦りは禁物。一歩ずつでいい。",
      luckyAction:"部屋の灯りを、少し暖かい色にしてみる。",
      word:"今日はあたたかく守られている日。安心して、自分のペースで進んでね。" }
  ],

  /* --- タロット3択（プールから毎日3枚を提示。選んだ1枚を鑑定） ---- */
  tarotDeck: [
    { name:"太陽", glyph:"☀", now:"前向きな気持ちが戻ってきています。", near:"うれしい知らせや、明るい出会いがありそう。", careful:"喜びを独り占めしないこと。", advice:"素直に喜ぶきみが、いちばん強いよ。" },
    { name:"月",   glyph:"☽", now:"少し不安がゆれている時期。", near:"迷いが晴れ、進む道が見えてきます。", careful:"考えすぎて動けなくならないように。", advice:"暗い夜も、必ず朝につながっているよ。" },
    { name:"星",   glyph:"✦", now:"希望を取り戻しつつあります。", near:"願いに近づく小さなチャンスが訪れます。", careful:"高望みで足元を見失わないこと。", advice:"きみの願いは、ちゃんと空に届いているよ。" },
    { name:"力",   glyph:"🦁", now:"内側にたくましさが育っています。", near:"我慢していたことが、良い形で報われます。", careful:"力みすぎず、やわらかさも大切に。", advice:"やさしさこそ、きみの本当の力だよ。" },
    { name:"車",   glyph:"🛞", now:"前へ進みたい気持ちが高まっています。", near:"物事がスピードを持って動き出します。", careful:"急ぎすぎて、周りを置き去りにしないこと。", advice:"目的地を見失わなければ、うまく進めるよ。" },
    { name:"恋人", glyph:"💞", now:"心が動く相手や物事があります。", near:"大切な選択のときが近づいています。", careful:"直感と流されを、取り違えないこと。", advice:"心が「うん」と言う方を、信じていいよ。" },
    { name:"世界", glyph:"🌍", now:"ひとつの区切りが近づいています。", near:"努力が実り、次の扉が開きます。", careful:"完璧を求めすぎないこと。", advice:"よくここまで来たね。次の旅も楽しんで。" },
    { name:"節制", glyph:"⚗", now:"バランスを取り戻そうとしています。", near:"落ち着いた良い流れが続きます。", careful:"極端に走らないこと。", advice:"ちょうどいいを大事にすると、うまくいくよ。" },
    { name:"星屑", glyph:"✨", now:"小さな幸運の種がまかれています。", near:"日常の中に、うれしい発見がありそう。", careful:"見落とさないよう、心にゆとりを。", advice:"幸せは、意外と近くで光っているよ。" }
  ],

  /* --- 心理テスト（5問以上。毎日1問・同じ日は同じ問題） ---------- */
  psychTests: [
    { q:"古い部屋の扉。手に取ったのは、どの鍵？",
      choices:[
        { ico:"🗝️", label:"錆びた大きな鍵", title:"じっくり型のきみ", body:"きみは物事にていねいに向き合う人。今日は焦らず、ひとつずつ進めると良い結果につながるよ。" },
        { ico:"🔑", label:"光る小さな鍵", title:"ひらめき型のきみ", body:"きみは直感が冴えている人。今日は最初に感じた「これ」を信じてみて。" },
        { ico:"🔓", label:"すでに開いた鍵", title:"開放型のきみ", body:"きみは新しい風を受け入れられる人。今日は思い切った一歩が幸運を呼ぶよ。" }
      ] },
    { q:"机の上のランプ。今、灯っている色は？",
      choices:[
        { ico:"🟡", label:"あたたかい黄色", title:"安心を求めるきみ", body:"今日は心を休めることが大切。無理をせず、自分をいたわる時間をとってね。" },
        { ico:"🔵", label:"澄んだ青", title:"冷静なきみ", body:"今日は落ち着いた判断ができる日。大事なことは、頭がクリアな午前に。" },
        { ico:"🟣", label:"神秘的な紫", title:"感受性ゆたかなきみ", body:"今日は感性が高まる日。美しいものに触れると、運気も上向くよ。" }
      ] },
    { q:"本を開くと、1枚の栞。どんな模様？",
      choices:[
        { ico:"🌙", label:"三日月", title:"内省型のきみ", body:"今日は静かな時間が味方する日。ひとりで考えを整理すると、答えが見えるよ。" },
        { ico:"⭐", label:"星", title:"挑戦型のきみ", body:"今日は前に出ると良い日。気になっていたことに、そっと手を伸ばしてみて。" },
        { ico:"🍃", label:"葉っぱ", title:"調和型のきみ", body:"今日は人との縁がカギ。誰かと協力すると、思わぬ幸運が舞い込むよ。" }
      ] },
    { q:"窓の外に見えたのは、どんな空？",
      choices:[
        { ico:"🌅", label:"朝焼け", title:"はじまりのきみ", body:"今日は新しいことを始めるのに向く日。小さな一歩でいいから踏み出して。" },
        { ico:"☁️", label:"やわらかな曇り", title:"マイペースなきみ", body:"今日は自分の速さで大丈夫。まわりと比べず、淡々と進むのが吉。" },
        { ico:"🌌", label:"満天の星", title:"夢見るきみ", body:"今日は想像力が広がる日。やりたいことを、ひとつ書き出してみて。" }
      ] },
    { q:"部屋に流れてきた香り。いちばん惹かれたのは？",
      choices:[
        { ico:"🌸", label:"花の香り", title:"やさしいきみ", body:"今日は人にやさしくすると、その分だけ返ってくる日。笑顔を大切に。" },
        { ico:"🌿", label:"草木の香り", title:"落ち着いたきみ", body:"今日は自然体でいるのがいちばん。深呼吸して、肩の力を抜いてね。" },
        { ico:"🍊", label:"柑橘の香り", title:"元気なきみ", body:"今日は行動力がツキを呼ぶ日。気になったら、まず動いてみて。" }
      ] },
    { q:"手のひらに、ひとつの光。どんな形？",
      choices:[
        { ico:"⚪", label:"まるい光", title:"包容力のきみ", body:"今日はまわりを受け止める余裕がある日。頼られたら、そっと支えてあげて。" },
        { ico:"🔺", label:"とがった光", title:"意志の強いきみ", body:"今日は決断がうまくいく日。迷っていたことに、答えを出してみて。" },
        { ico:"✨", label:"またたく光", title:"変化を楽しむきみ", body:"今日は変化がいい風を運ぶ日。いつもと違う選択を、ひとつしてみて。" }
      ] }
  ],

  /* --- 今日のラッキーカラー（12色以上・日付で自動選択） ---------- */
  luckyColors: [
    { name:"サンライズレッド", hex:"#e5533d", meaning:"情熱と行動力。背中を押してくれる色。", action:"迷っていたことに、一歩踏み出す。", wear:"赤い小物をひとつ、目立つ所に。", avoid:"カッとなって早口になること。", word:"今日はきみのやる気が輝くよ。" },
    { name:"コーラルピンク", hex:"#ff9aa2", meaning:"やさしさと親しみ。人との距離を縮める色。", action:"誰かに、素直にありがとうを伝える。", wear:"頬や指先に、やわらかいピンクを。", avoid:"言葉を飲み込みすぎること。", word:"今日はやさしさが、うれしい縁を呼ぶよ。" },
    { name:"サニーイエロー", hex:"#f6c744", meaning:"笑顔と金運。会話がはずむ色。", action:"明るい話題を、自分から出してみる。", wear:"黄色いハンカチやペンをお守りに。", avoid:"調子に乗って約束しすぎること。", word:"今日は笑顔が、いい知らせを呼び込むよ。" },
    { name:"リーフグリーン", hex:"#5cbf7a", meaning:"安定と回復。心を整える色。", action:"緑のある場所で、ひと息つく。", wear:"落ち着いた緑を、ゆったりと。", avoid:"無理して予定をつめること。", word:"今日はゆっくりが、いちばんの近道だよ。" },
    { name:"スカイブルー", hex:"#5aa9e6", meaning:"冷静と誠実。判断力が冴える色。", action:"大事な決めごとは、午前のうちに。", wear:"青いアクセントを、上半身に。", avoid:"考えすぎて動けなくなること。", word:"今日は落ち着いたきみが、いい流れを作るよ。" },
    { name:"ミッドナイトネイビー", hex:"#2f4a7c", meaning:"集中と信頼。地に足をつける色。", action:"やるべきことに、静かに集中する。", wear:"濃紺を、きりっと一点に。", avoid:"抱え込みすぎること。", word:"今日はきみの落ち着きが、信頼につながるよ。" },
    { name:"ラベンダー", hex:"#b39ddb", meaning:"直感と癒やし。感性が高まる色。", action:"静かな時間を、少しだけつくる。", wear:"淡い紫を、やわらかく取り入れる。", avoid:"刺激の強い情報に振り回されること。", word:"今日はひらめきが、いい方向へ導くよ。" },
    { name:"ロイヤルパープル", hex:"#7c4dbe", meaning:"品格と直観。特別な力を宿す色。", action:"自分の価値を、低く見積もらない。", wear:"紫を、さりげなく主役に。", avoid:"見栄をはりすぎること。", word:"今日はきみの内なる力が、静かに輝くよ。" },
    { name:"サンセットオレンジ", hex:"#f2933c", meaning:"活力と社交。人を元気にする色。", action:"気になる人に、明るく声をかける。", wear:"オレンジを、顔まわりに。", avoid:"勢いだけで突っ走ること。", word:"今日は明るさが、うれしい輪を広げるよ。" },
    { name:"ターコイズ", hex:"#3fc1c9", meaning:"自由と表現。自分を素直に出せる色。", action:"やりたいことを、ひとつ言葉にする。", wear:"青緑を、アクセントに効かせて。", avoid:"周りに合わせすぎること。", word:"今日はきみらしさが、いい風を呼ぶよ。" },
    { name:"シャンパンゴールド", hex:"#d4af6a", meaning:"豊かさと祝福。運気を底上げする色。", action:"がんばった自分に、小さなごほうびを。", wear:"金色の小物を、ひとつだけ。", avoid:"浪費に走りすぎること。", word:"今日は満たされた気持ちが、幸運を引き寄せるよ。" },
    { name:"パールホワイト", hex:"#e8eef5", meaning:"浄化とリセット。心を軽くする色。", action:"身のまわりを、少し片づける。", wear:"白を、清潔感のある一点に。", avoid:"完璧を求めすぎること。", word:"今日はまっさらな気持ちが、次の扉を開くよ。" },
    { name:"モスグリーン", hex:"#6b8e5a", meaning:"堅実と成長。じっくり育てる色。", action:"続けていることを、今日も一歩だけ。", wear:"深い緑を、落ち着いた面積で。", avoid:"結果を急ぎすぎること。", word:"今日は地道なきみが、確かな実りに近づくよ。" },
    { name:"チェリーローズ", hex:"#d6567f", meaning:"愛情と魅力。恋を後押しする色。", action:"好きな気持ちを、少しだけ表に出す。", wear:"ローズ系を、口元や指先に。", avoid:"駆け引きしすぎること。", word:"今日は素直なきみが、いちばん魅力的だよ。" }
  ],

  /* --- おすすめ占いサイト（必ず PR 表示。URL "" で押せない状態） -- */
  affiliateSites: [
    { name:"本格タロット占い ○○", desc:"プロの占い師によるオンライン鑑定。",
      features:"じっくり視てもらえる／匿名OK", recommendedFor:"深く相談したい人",
      cta:"サイトを見る →", url:"" },            // ← アフィリエイトURLを入れてください
    { name:"電話占い △△", desc:"24時間いつでも相談できる電話占い。",
      features:"待ち時間が少ない／初回特典あり", recommendedFor:"今すぐ話したい人",
      cta:"サイトを見る →", url:"" }             // ← アフィリエイトURLを入れてください
  ],

  /* --- 連続訪問による部屋の変化（cls は style.css の room-deco と対応） - */
  roomMilestones: [
    { days:1,  cls:"d-star",    glyph:"⭐" },
    { days:3,  cls:"d-crystal", glyph:"🔮" },
    { days:7,  cls:"d-moon",    glyph:"🌙" },
    { days:14, cls:"d-aura",    glyph:"✨" },
    { days:30, cls:"d-special", glyph:"" }
  ]
};

/* 占いメニューの定義（表示順・見た目クラスは style.css の tool--* と対応） */
const MENU = [
  { id:"fortune", name:"今日の運勢",      sub:"総合運を占う",     toolClass:"tool--fortune" },
  { id:"tarot",   name:"タロット3択",     sub:"3枚から1枚を選ぶ", toolClass:"tool--tarot" },
  { id:"psych",   name:"心理テスト",      sub:"今日のきみを知る", toolClass:"tool--psych" },
  { id:"color",   name:"ラッキーカラー",  sub:"今日の色を占う",   toolClass:"tool--color" }
];


/* =====================================================================
   2. STATE（localStorage：本人の端末内の記録）
   ===================================================================== */
const STORE_KEY = "tarou_room_v1";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function todayKey(d) {
  d = d || new Date();
  return d.getFullYear() + "-" + String(d.getMonth()+1).padStart(2,"0") + "-" + String(d.getDate()).padStart(2,"0");
}

function loadState() {
  try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
  catch (e) { return {}; }
}
function saveState(s) {
  try { localStorage.setItem(STORE_KEY, JSON.stringify(s)); } catch (e) {}
}

let state = loadState();

/* 訪問記録と連続日数を更新（1日1回だけ streak が動く） */
function touchVisit() {
  const today = todayKey();
  if (!state.days) state.days = {};        // 占い済み記録 { "YYYY-MM-DD": {fortune:true,...} }
  if (!state.cards) state.cards = {};       // 今日のカード { "YYYY-MM-DD": {name,glyph} }

  if (state.lastVisit !== today) {
    const y = new Date(); y.setDate(y.getDate() - 1);
    const yesterday = todayKey(y);
    if (state.lastVisit === yesterday) state.streak = (state.streak || 0) + 1;
    else state.streak = 1;
    state.lastVisit = today;
    state.totalDays = (state.totalDays || 0) + 1;
    saveState(state);
  }
  if (!state.streak) state.streak = 1;
}

/* 今日その占いを見たか / 見たことにする */
function isSeen(id) { const d = state.days[todayKey()]; return !!(d && d[id]); }
function markSeen(id) {
  const t = todayKey();
  if (!state.days[t]) state.days[t] = {};
  state.days[t][id] = true;
  saveState(state);
}
function seenCount() {
  const d = state.days[todayKey()] || {};
  return MENU.filter(m => d[m.id]).length;
}

/* 今日のカードを記録（今日の運勢を見た時） */
function recordCard(card) {
  state.cards[todayKey()] = { name: card.name, glyph: card.glyph };
  saveState(state);
}


/* =====================================================================
   3. ユーティリティ（日付シード・文字送りなど）
   ===================================================================== */
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }

/* 文字列 → 安定した整数（同じ入力なら常に同じ） */
function hashStr(str){ let h=2166136261; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0); }

/* 今日の日付をシードに、配列から1つ選ぶ（同じ日は同じ結果） */
function pickByDay(arr, salt){ return arr[ hashStr(todayKey()+"|"+salt) % arr.length ]; }

/* 今日の日付をシードに、配列から n 個を重複なく選ぶ */
function pickManyByDay(arr, salt, n){
  const idx = arr.map((_,i)=>i);
  // シードで安定シャッフル
  let seed = hashStr(todayKey()+"|"+salt);
  for(let i=idx.length-1;i>0;i--){ seed=(seed*1103515245+12345)>>>0; const j=seed%(i+1); [idx[i],idx[j]]=[idx[j],idx[i]]; }
  return idx.slice(0,n).map(i=>arr[i]);
}

/* 時間帯を返す */
function timeOfDay(){
  const h = new Date().getHours();
  if (h>=5  && h<10) return "morning";
  if (h>=10 && h<16) return "day";
  if (h>=16 && h<19) return "evening";
  return "night";
}

/* 星表示 HTML */
function stars(n){
  let s="";
  for(let i=1;i<=5;i++) s += '<span class="'+(i<=n?"on":"off")+'">★</span>';
  return '<span class="st-stars">'+s+'</span>';
}

/* 文字送り（1〜2秒で終わる。reduceMotion なら即表示） */
let typeTimer=null;
function typeSpeech(text){
  const el = document.getElementById("speechText");
  if (typeTimer) clearInterval(typeTimer);
  if (reduceMotion){ el.textContent = text; return; }
  el.innerHTML="";
  const caret = '<span class="caret">&nbsp;</span>';
  let i=0;
  const total = text.length;
  const step = Math.max(18, Math.min(60, Math.floor(1400/Math.max(total,1)))); // 合計〜1.4秒
  el.innerHTML = caret;
  typeTimer = setInterval(()=>{
    i++;
    el.innerHTML = esc(text.slice(0,i)) + (i<total?caret:"");
    if (i>=total){ clearInterval(typeTimer); typeTimer=null; }
  }, step);
}


/* =====================================================================
   4. 背景・時間帯・タロウ
   ===================================================================== */
function initScene(){
  document.body.setAttribute("data-time", timeOfDay());

  // 星をばらまく
  const stars = document.getElementById("sceneStars");
  let html="";
  const n = reduceMotion ? 20 : 46;
  for(let i=0;i<n;i++){
    const top=Math.random()*100, left=Math.random()*100, delay=(Math.random()*4).toFixed(1), dur=(3+Math.random()*3).toFixed(1);
    html += '<i style="top:'+top+'%;left:'+left+'%;animation-delay:'+delay+'s;animation-duration:'+dur+'s;"></i>';
  }
  stars.innerHTML = html;

  // タロウのまわりの光
  const aura = document.getElementById("tarouAura");
  let a="";
  const m = reduceMotion ? 0 : 6;
  for(let i=0;i<m;i++){
    const left=20+Math.random()*60, bottom=30+Math.random()*50, delay=(Math.random()*7).toFixed(1), dur=(5+Math.random()*4).toFixed(1);
    a += '<i style="left:'+left+'%;bottom:'+bottom+'%;animation-delay:'+delay+'s;animation-duration:'+dur+'s;"></i>';
  }
  aura.innerHTML=a;

  // 連続日数に応じた部屋の飾り
  const room = document.getElementById("sceneRoom");
  let deco="";
  SETTINGS.roomMilestones.forEach(ms=>{
    if ((state.streak||1) >= ms.days) deco += '<span class="room-deco '+ms.cls+'">'+ms.glyph+'</span>';
  });
  room.innerHTML=deco;

  // タロウ画像
  const img = document.getElementById("tarouImg");
  img.src = SETTINGS.tarouImage;
  img.alt = SETTINGS.tarouName;
  img.addEventListener("error", ()=> document.getElementById("tarouStage").classList.add("img-error"));
}

/* タロウのリアクション */
function tarouReact(){ const f=document.getElementById("tarouFigure"); f.classList.remove("is-react"); void f.offsetWidth; f.classList.add("is-react"); }
function tarouBright(on){ document.getElementById("tarouFigure").classList.toggle("is-bright", !!on); }


/* =====================================================================
   5. 画面切り替え（軽い演出：暗転→光→下からせり上がり）
   ===================================================================== */
function showScreen(id){
  const cur = document.querySelector(".screen.is-active");
  const next = document.getElementById(id);
  if (!next || cur === next) return;
  document.body.classList.add("is-warp");
  const swap = ()=>{
    if (cur) cur.classList.remove("is-active");
    next.classList.add("is-active");
    window.scrollTo(0,0);
    setTimeout(()=>document.body.classList.remove("is-warp"), 260);
  };
  if (reduceMotion) swap(); else setTimeout(swap, 160);
}


/* =====================================================================
   6. LINE ボタン・アフィリエイト（設定から1か所反映）
   ===================================================================== */
function lineButtonHTML(label, variant){
  const url = SETTINGS.lineUrl;
  const note = SETTINGS.lineNote;
  let inner;
  if (!url){
    inner = '<span class="line-btn--disabled" aria-disabled="true">LINE準備中</span>';
  } else {
    inner = '<a class="line-btn'+(variant==="secondary"?" line-btn--secondary":"")+'" href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
  }
  return '<div class="line-btn-area">'+inner+'</div><div class="line-btn-note">'+esc(note)+'</div>';
}
function renderLineCTAs(root){
  (root||document).querySelectorAll(".line-cta").forEach(el=>{
    el.innerHTML = lineButtonHTML(el.getAttribute("data-line-label")||"LINEで友だち追加", el.getAttribute("data-line-variant")||"");
  });
}

function affiliateHTML(){
  const items = SETTINGS.affiliateSites.map(s=>{
    const active = s.url && s.url !== "#";
    const tag = active
      ? '<a class="aff-item" href="'+esc(s.url)+'" target="_blank" rel="noopener sponsored">'
      : '<div class="aff-item is-disabled" aria-disabled="true">';
    const close = active ? '</a>' : '</div>';
    return tag
      + '<span class="pr-badge">PR</span>'
      + '<div class="aff-name">'+esc(s.name)+'</div>'
      + '<div class="aff-desc">'+esc(s.desc)+'</div>'
      + '<div class="aff-feat"><b>特徴：</b>'+esc(s.features)+' ／ <b>おすすめ：</b>'+esc(s.recommendedFor)+'</div>'
      + '<span class="aff-cta">'+esc(active ? s.cta : "準備中")+'</span>'
      + close;
  }).join("");
  return '<div class="affiliate">'
    + '<div class="aff-head">🔮 もっと詳しく占いたい人へ</div>'
    + '<div class="aff-note">※ 下記は広告（PR）です。LINE友だち追加とは別のサービスです。</div>'
    + items + '</div>';
}


/* =====================================================================
   7. トップ画面
   ===================================================================== */
function renderTop(){
  // 日付・連続日数
  const now = new Date();
  const wd = ["日","月","火","水","木","金","土"][now.getDay()];
  document.getElementById("todayDate").textContent =
    (now.getMonth()+1)+"月"+now.getDate()+"日（"+wd+"）";
  document.getElementById("streakLabel").innerHTML =
    '<span class="flame">🔥</span> タロウの部屋を '+(state.streak||1)+'日続けて訪れています';

  // 今日のメッセージ
  const msg = pickByDay(SETTINGS.dailyMessages, "dailymsg");
  document.getElementById("dailyText").textContent = msg;

  // メニュー（4つの道具・別々の見た目）
  const artHtml = {
    fortune: '<span class="art"></span>',
    tarot:   '<span class="art"><i></i><i></i><i></i></span>',
    psych:   '<span class="art"><span class="book"></span><span class="key">🗝️</span></span>',
    color:   '<span class="art"><span class="gem"></span></span>'
  };
  document.getElementById("tools").innerHTML = MENU.map(m=>
    '<button class="tool '+m.toolClass+(isSeen(m.id)?" is-seen":"")+'" type="button" data-id="'+m.id+'">'
    + '<span class="seen-mark">✓ 見た</span>'
    + '<span class="tool-name">'+esc(m.name)+'</span>'
    + '<span class="tool-sub">'+esc(m.sub)+'</span>'
    + artHtml[m.id]
    + '</button>'
  ).join("");
  document.querySelectorAll("#tools .tool").forEach(btn=>{
    btn.addEventListener("click", ()=> startPlay(btn.getAttribute("data-id")));
  });

  // 全部見た達成
  const ach = document.getElementById("achievement");
  if (seenCount() >= MENU.length){ ach.classList.add("show"); ach.textContent = "🌟 " + SETTINGS.speech.allDone; }
  else ach.classList.remove("show");

  // トップの吹き出し（時間帯セリフ）
  typeSpeech(SETTINGS.greetings[timeOfDay()]);

  renderLineCTAs(document.getElementById("screen-top"));
  startCountdown();
}

/* 次の更新（翌0時）までのカウントダウン */
let cdTimer=null;
function startCountdown(){
  const el = document.getElementById("countdownVal");
  if (!el) return;
  if (cdTimer) clearInterval(cdTimer);
  const tick = ()=>{
    const now = new Date();
    const next = new Date(now); next.setHours(24,0,0,0);
    let s = Math.max(0, Math.floor((next-now)/1000));
    const hh=String(Math.floor(s/3600)).padStart(2,"0");
    const mm=String(Math.floor((s%3600)/60)).padStart(2,"0");
    const ss=String(s%60).padStart(2,"0");
    el.textContent = hh+":"+mm+":"+ss;
    if (s<=0){ clearInterval(cdTimer); location.reload(); }
  };
  tick(); cdTimer=setInterval(tick,1000);
}


/* =====================================================================
   8. 占い開始の演出（1〜2秒。すぐ結果ボタンあり）
   ===================================================================== */
let skipHandler=null;
function startPlay(id){
  tarouReact();
  typeSpeech(SETTINGS.speech.tap);

  // 演出の見た目
  const visuals = {
    fortune: '<div class="pv-card" id="pvCard"><div class="pv-back">🃏</div><div class="pv-face">🌟</div></div>',
    tarot:   '<div class="pv-tarot"><span>✦</span><span>✦</span><span>✦</span></div>',
    psych:   '<div class="pv-book">📖</div>',
    color:   '<div class="pv-crystal"></div>'
  };
  document.getElementById("playVisual").innerHTML = visuals[id];
  document.getElementById("playNote").textContent = SETTINGS.speech.playing[id];

  showScreen("screen-play");
  setTimeout(()=> typeSpeech(SETTINGS.speech.playing[id]), reduceMotion?0:220);

  // 今日の運勢は伏せカードを開く動き
  if (id==="fortune" && !reduceMotion){
    setTimeout(()=>{ const c=document.getElementById("pvCard"); if(c) c.classList.add("open"); }, 250);
  }

  const goResult = ()=>{ if (skipHandler){ document.getElementById("skipBtn").removeEventListener("click",skipHandler); skipHandler=null; } renderResult(id); };
  const wait = reduceMotion ? 0 : 1600;
  const timer = setTimeout(goResult, wait);

  // 「すぐ結果を見る」
  skipHandler = ()=>{ clearTimeout(timer); goResult(); };
  document.getElementById("skipBtn").addEventListener("click", skipHandler);
}


/* =====================================================================
   9. 結果画面（占いごとに構築）
   表示順： 結果 → タロウのひとこと → 共有 → LINE案内 → 区切り → おすすめ
   ===================================================================== */
function resultShell(headTitle, lead, innerHtml, id){
  const lineGuide =
    '<div class="line-guide">'
    + '<div class="lg-lead">明日の運勢を忘れず<br>受け取りたい人へ</div>'
    + '<div class="line-cta" data-line-label="LINEで明日の占いを受け取る"></div>'
    + '</div>';
  return ''
    + '<div class="result-head"><div class="rh-title">'+esc(headTitle)+'</div></div>'
    + (lead ? '<div class="result-lead">'+esc(lead)+'</div>' : '')
    + innerHtml
    + '<div class="btn-row">'
    +   '<button class="btn" type="button" id="shareBtn">📤 結果を共有する</button>'
    +   '<button class="btn btn--ghost" type="button" id="againBtn">↺ もう一度見る</button>'
    + '</div>'
    + lineGuide
    + '<div class="divider">おすすめ占いサイト</div>'
    + affiliateHTML()
    + '<button class="back-btn" type="button" id="backBtn">← タロウの部屋へ戻る</button>';
}

function mountResult(headTitle, lead, innerHtml, id, shareText){
  document.getElementById("screen-result").innerHTML = resultShell(headTitle, lead, innerHtml, id);
  renderLineCTAs(document.getElementById("screen-result"));
  document.getElementById("backBtn").addEventListener("click", ()=>{ renderTop(); showScreen("screen-top"); });
  document.getElementById("againBtn").addEventListener("click", ()=> startPlay(id));
  document.getElementById("shareBtn").addEventListener("click", ()=> shareResult(shareText));
  markSeen(id);
  showScreen("screen-result");
  tarouBright(true); tarouReact();
  setTimeout(()=> typeSpeech(SETTINGS.speech.done[id]), reduceMotion?0:260);
}

/* 各運勢のブロックを順番に現す時の遅延スタイル */
function delayStyle(i){ return reduceMotion ? "" : ' style="animation-delay:'+(i*0.12)+'s"'; }

function renderResult(id){
  if (id==="fortune") return resultFortune();
  if (id==="tarot")   return resultTarotSelect();
  if (id==="psych")   return resultPsych();
  if (id==="color")   return resultColor();
}

/* --- 今日の運勢 --------------------------------------------------- */
function resultFortune(){
  const card = pickByDay(SETTINGS.fortuneCards, "fortune");
  recordCard(card);
  let i=0;
  const inner =
    '<div class="orb-card">'
    + '<div class="rc-icon">'+card.glyph+'</div>'
    + '<div class="rc-title">'+esc(card.name)+'</div>'
    + '<div class="stat-row"'+delayStyle(i++)+'><span class="st-label">総合運</span>'+stars(card.overall)+'</div>'
    + '<div class="stat-row"'+delayStyle(i++)+'><span class="st-label">恋愛運</span>'+stars(card.love)+'</div>'
    + '<div class="stat-row"'+delayStyle(i++)+'><span class="st-label">仕事・勉強運</span>'+stars(card.work)+'</div>'
    + '<div class="stat-row"'+delayStyle(i++)+'><span class="st-label">金運</span>'+stars(card.money)+'</div>'
    + '<div class="result-block"'+delayStyle(i++)+'><div class="rb-label">今日の注意点</div><div class="rb-text">'+esc(card.caution)+'</div></div>'
    + '<div class="result-block"'+delayStyle(i++)+'><div class="rb-label">今日のラッキー行動</div><div class="rb-text">'+esc(card.luckyAction)+'</div></div>'
    + '<div class="tarou-word"'+delayStyle(i++)+'><b>'+esc(SETTINGS.tarouName)+'より：</b><br>'+esc(card.word)+'</div>'
    + '</div>';
  const shareText = "今日の運勢は「"+card.name+"」だったよ。";
  mountResult("🌟 今日の運勢", "今日のきみに、タロウが1枚のカードを選んだよ。", inner, "fortune", shareText);
}

/* --- タロット3択：まず3枚選ばせる ------------------------------- */
function resultTarotSelect(){
  const three = pickManyByDay(SETTINGS.tarotDeck, "tarot", 3);
  const labels = ["A","B","C"];
  const inner =
    '<div class="tarot-pick" id="tarotPick">'
    + three.map((c,idx)=>
        '<div class="tcard" data-idx="'+idx+'">'
        + '<div class="tc-back">'+labels[idx]+'</div>'
        + '<div class="tc-face">'+c.glyph+'<br>'+esc(c.name)+'</div>'
        + '</div>').join("")
    + '</div>'
    + '<div class="tarot-hint">気になる1枚を選んでね</div>';

  // いったん「選ぶ」状態の簡易画面（結果shellは使わず選択専用に）
  document.getElementById("screen-result").innerHTML =
    '<div class="result-head"><div class="rh-title">🃏 タロット3択</div></div>'
    + '<div class="result-lead">'+esc("直感で、1枚を選んで")+'</div>'
    + inner
    + '<button class="back-btn" type="button" id="backBtn">← タロウの部屋へ戻る</button>';
  document.getElementById("backBtn").addEventListener("click", ()=>{ renderTop(); showScreen("screen-top"); });
  showScreen("screen-result");
  tarouReact();
  setTimeout(()=> typeSpeech("この3枚の中に、答えがあるよ"), reduceMotion?0:200);

  document.querySelectorAll("#tarotPick .tcard").forEach(cardEl=>{
    cardEl.addEventListener("click", function(){
      const idx = +this.getAttribute("data-idx");
      // 選んだカードは裏返し、他は暗くする
      document.querySelectorAll("#tarotPick .tcard").forEach(el=>{
        if (el===this) el.classList.add("flipped");
        else el.classList.add("dimmed");
      });
      const picked = three[idx];
      setTimeout(()=> showTarotReading(picked), reduceMotion?0:650);
    });
  });
}

function showTarotReading(c){
  const inner =
    '<div class="orb-card">'
    + '<div class="rc-icon">'+c.glyph+'</div>'
    + '<div class="rc-title">'+esc(c.name)+'のカード</div>'
    + '<div class="result-block"><div class="rb-label">今の状況</div><div class="rb-text">'+esc(c.now)+'</div></div>'
    + '<div class="result-block"><div class="rb-label">近いうちに起こりそうなこと</div><div class="rb-text">'+esc(c.near)+'</div></div>'
    + '<div class="result-block"><div class="rb-label">気をつけること</div><div class="rb-text">'+esc(c.careful)+'</div></div>'
    + '<div class="tarou-word"><b>'+esc(SETTINGS.tarouName)+'より：</b><br>'+esc(c.advice)+'</div>'
    + '</div>';
  const shareText = "タロット占いで「"+c.name+"」のカードが出たよ。";
  mountResult("🃏 タロット3択", "きみが選んだカードだよ。", inner, "tarot", shareText);
}

/* --- 心理テスト：本のページで質問 → 選ぶ ------------------------ */
function resultPsych(){
  const test = pickByDay(SETTINGS.psychTests, "psych");
  const inner =
    '<div class="book-page" id="bookPage">'
    + '<div class="book-q">'+esc(test.q)+'</div>'
    + test.choices.map((ch,idx)=>
        '<button class="book-choice" type="button" data-idx="'+idx+'">'
        + '<span class="bc-ico">'+ch.ico+'</span><span>'+esc(ch.label)+'</span>'
        + '</button>').join("")
    + '</div>';
  // 選択専用画面
  document.getElementById("screen-result").innerHTML =
    '<div class="result-head"><div class="rh-title">📖 心理テスト</div></div>'
    + '<div class="result-lead">'+esc("最初に気になったものを選んで")+'</div>'
    + inner
    + '<button class="back-btn" type="button" id="backBtn">← タロウの部屋へ戻る</button>';
  document.getElementById("backBtn").addEventListener("click", ()=>{ renderTop(); showScreen("screen-top"); });
  showScreen("screen-result");
  tarouReact();
  setTimeout(()=> typeSpeech(SETTINGS.speech.playing.psych), reduceMotion?0:200);

  document.querySelectorAll("#bookPage .book-choice").forEach(btn=>{
    btn.addEventListener("click", function(){
      const ch = test.choices[+this.getAttribute("data-idx")];
      showPsychAnswer(ch);
    });
  });
}

function showPsychAnswer(ch){
  const inner =
    '<div class="book-page">'
    + '<div class="book-answer">'
    +   '<div class="ba-title">'+esc(ch.title)+'</div>'
    +   '<div style="margin-top:6px;">'+esc(ch.body)+'</div>'
    + '</div>'
    + '<div class="tarou-word" style="margin-top:14px;"><b>'+esc(SETTINGS.tarouName)+'より：</b><br>'+esc("きみらしさが、ちゃんと出ていたよ。")+'</div>'
    + '</div>';
  const shareText = "心理テストの結果は「"+ch.title+"」だったよ。";
  mountResult("📖 心理テスト", "", inner, "psych", shareText);
}

/* --- ラッキーカラー：色が決まり、一部が染まる ------------------- */
function resultColor(){
  const c = pickByDay(SETTINGS.luckyColors, "color");
  const textOn = readableText(c.hex);
  const inner =
    '<div class="color-hero" style="background:'+ colorHeroBg(c.hex) +';color:'+textOn+';">'
    + '<div class="ch-swatch" style="background:'+c.hex+';"></div>'
    + '<div class="ch-name">'+esc(c.name)+'</div>'
    + '</div>'
    + '<div class="orb-card">'
    + '<div class="result-block"><div class="rb-label">色の意味</div><div class="rb-text">'+esc(c.meaning)+'</div></div>'
    + '<div class="result-block"><div class="rb-label">おすすめの行動</div><div class="rb-text">'+esc(c.action)+'</div></div>'
    + '<div class="result-block"><div class="rb-label">服・小物への取り入れ方</div><div class="rb-text">'+esc(c.wear)+'</div></div>'
    + '<div class="result-block"><div class="rb-label">避けた方がよいこと</div><div class="rb-text">'+esc(c.avoid)+'</div></div>'
    + '<div class="tarou-word"><b>'+esc(SETTINGS.tarouName)+'より：</b><br>'+esc(c.word)+'</div>'
    + '</div>';
  const shareText = "今日のラッキーカラーは「"+c.name+"」だったよ。";
  mountResult("🎨 今日のラッキーカラー", "今日のきみを助けてくれる色だよ。", inner, "color", shareText);
}
function readableText(hex){ return luminance(hex) > 0.55 ? "#2a2333" : "#fff"; }
function colorHeroBg(hex){ return "linear-gradient(160deg,"+hex+","+shade(hex,-18)+")"; }
function luminance(hex){
  const c=hex.replace("#",""); const r=parseInt(c.slice(0,2),16)/255, g=parseInt(c.slice(2,4),16)/255, b=parseInt(c.slice(4,6),16)/255;
  return 0.2126*r+0.7152*g+0.0722*b;
}
function shade(hex,pct){
  const c=hex.replace("#",""); let r=parseInt(c.slice(0,2),16),g=parseInt(c.slice(2,4),16),b=parseInt(c.slice(4,6),16);
  const f=(1+pct/100); r=Math.max(0,Math.min(255,Math.round(r*f))); g=Math.max(0,Math.min(255,Math.round(g*f))); b=Math.max(0,Math.min(255,Math.round(b*f)));
  return "#"+[r,g,b].map(x=>x.toString(16).padStart(2,"0")).join("");
}


/* =====================================================================
   10. 共有（Web Share API。無ければ文章を表示）
   ===================================================================== */
function shareResult(text){
  const url = SETTINGS.shareUrl ? " " + SETTINGS.shareUrl : "";
  const full = text + " ─ " + SETTINGS.tarouName + "の部屋で占ったよ。" + url;
  if (navigator.share){
    navigator.share({ title: SETTINGS.tarouName+"の部屋", text: full }).catch(()=>{});
  } else {
    const mask = document.getElementById("shareModal");
    document.getElementById("shareText").value = full;
    mask.classList.add("show");
  }
}


/* =====================================================================
   11. これまでのカード（過去7日）／おすすめ画面
   ===================================================================== */
function renderCollection(){
  let html="";
  for(let i=6;i>=0;i--){
    const d=new Date(); d.setDate(d.getDate()-i);
    const key=todayKey(d); const card=state.cards[key];
    const md=(d.getMonth()+1)+"/"+d.getDate();
    if (card){
      html += '<div class="col-card"><div class="cc-date">'+md+'</div><div class="cc-glyph">'+card.glyph+'</div><div class="cc-name">'+esc(card.name)+'</div></div>';
    } else {
      html += '<div class="col-card empty"><div class="cc-date">'+md+'</div><div class="cc-glyph">🂠</div><div class="cc-name">まだ</div></div>';
    }
  }
  document.getElementById("collectionGrid").innerHTML = html;
  showScreen("screen-collection");
  setTimeout(()=> typeSpeech("毎日1枚、集めていこうね"), reduceMotion?0:200);
}

function renderAffiliateScreen(){
  document.getElementById("affiliateBody").innerHTML = affiliateHTML();
  showScreen("screen-affiliate");
  setTimeout(()=> typeSpeech("もっと深く占いたい時は、こちらもどうぞ"), reduceMotion?0:200);
}


/* =====================================================================
   12. 初期化
   ===================================================================== */
function init(){
  touchVisit();
  initScene();
  renderTop();
  renderLineCTAs(document.querySelector(".room-footer"));

  // トップの小さな入口
  document.getElementById("openCollection").addEventListener("click", renderCollection);
  document.getElementById("openAffiliate").addEventListener("click", renderAffiliateScreen);

  // 各サブ画面の戻る
  document.getElementById("colBack").addEventListener("click", ()=> showScreen("screen-top"));
  document.getElementById("affBack").addEventListener("click", ()=> showScreen("screen-top"));

  // 共有モーダル
  document.getElementById("shareClose").addEventListener("click", ()=> document.getElementById("shareModal").classList.remove("show"));
  document.getElementById("shareCopy").addEventListener("click", ()=>{
    const ta=document.getElementById("shareText"); ta.select();
    try{ document.execCommand("copy"); document.getElementById("shareCopy").textContent="コピーしました"; }catch(e){}
  });
  document.getElementById("shareModal").addEventListener("click", (e)=>{ if(e.target.id==="shareModal") e.currentTarget.classList.remove("show"); });
}

document.addEventListener("DOMContentLoaded", init);
