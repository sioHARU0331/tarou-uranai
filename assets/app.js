/* =====================================================================
   タロウと占いルーム  app.js
   ─本当のあなたを知るための空間─
   =====================================================================
   テーマ：恋愛（特に片思い中の女性向け）
   導線：TikTokライブの無料占い → このHPで、もう少し深く恋を占う
   構成：
     1. SETTINGS … 変更したい文章・画像・URL・占いデータは【ここだけ】
     2. STATE    … localStorage（訪問記録・占い済み）
     3. 画面処理 … 表示と演出だけを担当
   ===================================================================== */


/* =====================================================================
   1. SETTINGS（変更点はすべてここにまとめています）
   ===================================================================== */
const SETTINGS = {

  /* --- サイト名・タロウ本人 ------------------------------------- */
  siteTitle: "タロウと占いルーム",
  siteSub:   "─ 本当のあなたを知るための空間 ─",
  tarouName: "タロウ",
  tarouImage: "001.jpg",            // ← タロウ画像を変える時はここ

  /* --- LINE（1か所から全ボタンへ反映。空 "" で「LINE準備中」） --- */
  lineUrl: "https://line.me/R/ti/p/@777lgtcj",
  lineNote: "友だち追加後、毎日の恋占いや限定占いを無料で受け取れます", // ※実際に提供する内容だけ

  /* --- 共有するサイトURL（後で入れてください。空 "" でも動きます） - */
  shareUrl: "https://sioharu0331.github.io/tarou-uranai/",

  /* --- 時間帯ごとのタロウのセリフ（変更可） ---------------------- */
  greetings: {
    morning: "おはよう。今日、あの人とのことがうまくいくか、見てみる？",
    day:     "少し休憩していく？ 彼の気持ち、そっと覗いてみようか",
    evening: "今日もおつかれさま。今日の恋の流れを占ってみよう",
    night:   "こんばんは。眠る前に、あの人の気持ちを視ていこうか"
  },

  /* --- 状況ごとのセリフ ----------------------------------------- */
  speech: {
    tap: "うん、それを選ぶんだね。少し待ってね……",
    // 占い中（キーは占いのID）
    playing: {
      himfeel: "この3枚に、彼の本音が隠れているよ",
      hope:    "きみの片思いの行方を、そっと視ているよ",
      match:   "彼を思い浮かべて、直感で選んでね",
      lovecol: "今日のきみの恋を後押しする色を探しているよ"
    },
    // 結果が出た後（キーは占いのID）
    done: {
      himfeel: "彼の気持ち、そっと受け取ってね",
      hope:    "焦らなくて大丈夫。きみのペースでいこう",
      match:   "今の二人の距離感が、見えてきたね",
      lovecol: "今日はこの色を、味方につけてね"
    }
  },

  /* --- ① 彼の今の気持ち（タロット式・3枚から1枚選ぶ） ------------
     now=彼の今の気持ち / near=これからの二人 / careful=気をつけたいこと / advice=助言 */
  himFeelCards: [
    { name:"芽ばえ",   glyph:"🌱", now:"彼はあなたを、少しずつ意識し始めています。", near:"これから会話が自然に増えていきそう。", careful:"焦って距離を詰めすぎないこと。", advice:"自然体のあなたが、いちばん魅力的だよ。" },
    { name:"ときめき", glyph:"💗", now:"彼はあなたと一緒にいると、心が弾んでいます。", near:"ふとした瞬間に、特別な意識が芽生えそう。", careful:"駆け引きしすぎて、素直さを忘れないで。", advice:"笑顔でいるだけで、きみの魅力は伝わっているよ。" },
    { name:"とまどい", glyph:"🌫️", now:"彼は今、自分の気持ちに少しとまどっています。", near:"時間が、彼の心を落ち着かせてくれます。", careful:"答えを急かさないこと。", advice:"待つ勇気も、恋のやさしさだよ。" },
    { name:"信頼",     glyph:"🤝", now:"彼はあなたを、心を許せる相手だと感じています。", near:"信頼が、少しずつ好意に変わっていきます。", careful:"“友だち止まり”を恐れて焦らないで。", advice:"積み重ねた信頼は、いちばん強い土台だよ。" },
    { name:"まなざし", glyph:"👀", now:"彼は、あなたのことをよく見ています。", near:"目が合う回数が、これから増えていきそう。", careful:"見られていないと決めつけないこと。", advice:"きみが思うより、彼はきみを見ているよ。" },
    { name:"すれ違い", glyph:"🍃", now:"彼とは今、少しタイミングがずれています。", near:"小さなきっかけで、流れが変わりそう。", careful:"沈黙を“脈なし”と思い込まないで。", advice:"タイミングは、きっとまた巡ってくるよ。" },
    { name:"あたたかさ", glyph:"☀️", now:"彼はあなたに、居心地の良さを感じています。", near:"一緒に過ごす時間が、二人を近づけます。", careful:"尽くしすぎて無理をしないこと。", advice:"きみが心地よくいられる関係が、いちばんだよ。" },
    { name:"高鳴り",   glyph:"✨", now:"彼はあなたに、はっきりと惹かれ始めています。", near:"彼から近づいてくるきざしがあります。", careful:"期待しすぎて空回りしないこと。", advice:"きみの直感、けっこう当たっているよ。" }
  ],

  /* --- ② 片思いは実る？（成就度。同じ日は同じ結果） --------------
     4つの星＝成就の可能性/彼の関心度/距離の縮まりやすさ/今日の一歩の吉度 */
  hopeCards: [
    { name:"もうすぐ動き出す恋", glyph:"🌸", s1:5,s2:4,s3:5,s4:4,
      caution:"良い流れ。でも、がっつきすぎは禁物。",
      step:"彼の話に、いつもより少しだけ笑顔で相づちを。",
      word:"実る可能性は高いよ。きみから一歩、踏み出してみて。" },
    { name:"ゆっくり育つ恋", glyph:"🌿", s1:3,s2:3,s3:3,s4:4,
      caution:"結果を急がないこと。今は種まきの時期。",
      step:"あいさつ＋ひと言を、今日だけ足してみる。",
      word:"時間はかかっても、育つ恋だよ。焦らずいこう。" },
    { name:"きっかけ待ちの恋", glyph:"🔑", s1:4,s2:4,s3:3,s4:5,
      caution:"待つだけだと、流れが止まりがち。",
      step:"共通の話題を、ひとつ用意して話しかけてみる。",
      word:"あと少し。小さなきっかけが、扉を開くよ。" },
    { name:"見つめ直しの恋", glyph:"🌙", s1:2,s2:3,s3:2,s4:3,
      caution:"無理に押すと、逆効果になりやすい日。",
      step:"今日はいったん、自分の時間を大切に。",
      word:"一度深呼吸。きみの魅力は、休んでも消えないよ。" },
    { name:"距離が縮まる恋", glyph:"💞", s1:4,s2:5,s3:4,s4:4,
      caution:"うれしくても、独占欲を出しすぎないこと。",
      step:"「ありがとう」を、いつもより丁寧に伝える。",
      word:"彼との距離、確実に近づいているよ。" },
    { name:"再チャンスの恋", glyph:"🍀", s1:3,s2:4,s3:4,s4:4,
      caution:"過去にとらわれすぎないこと。",
      step:"新しい話題で、軽く連絡してみる。",
      word:"チャンスはもう一度巡ってくる。準備しておこう。" },
    { name:"追い風の恋", glyph:"🎐", s1:5,s2:4,s3:4,s4:5,
      caution:"勢いのまま、言いすぎに注意。",
      step:"気になっていたお誘いを、今日そっとしてみる。",
      word:"今日は追い風。動いた分だけ、恋が進むよ。" },
    { name:"しずかな片思い", glyph:"🕯️", s1:3,s2:3,s3:3,s4:3,
      caution:"比べたり、焦ったりしないこと。",
      step:"彼の好きなものを、ひとつ覚えておく。",
      word:"あわてなくて大丈夫。きみの想いは、ちゃんと届くよ。" }
  ],

  /* --- ③ 二人の相性（心理テスト式・毎日1問。同じ日は同じ問題） ---- */
  matchTests: [
    { q:"彼を思い浮かべて。今すぐ連絡するなら、どれ？",
      choices:[
        { ico:"💬", label:"LINEでメッセージ", title:"じっくり型の相性", body:"言葉で気持ちを伝え合える二人。焦らず会話を重ねるほど、絆が深まる相性だよ。" },
        { ico:"📞", label:"思いきって電話", title:"情熱型の相性", body:"感情がまっすぐ伝わる二人。素直な気持ちを見せることで、一気に距離が縮まるよ。" },
        { ico:"🚶", label:"直接会いにいく", title:"行動型の相性", body:"一緒にいる時間が二人を近づける相性。会う口実を作るほど、恋が前に進むよ。" }
      ] },
    { q:"二人で出かけるなら、行きたいのは？",
      choices:[
        { ico:"☕", label:"静かなカフェ", title:"安心できる相性", body:"落ち着いて素の自分を見せ合える二人。無理をしない関係が、長続きのカギだよ。" },
        { ico:"🎡", label:"にぎやかな場所", title:"盛り上がる相性", body:"一緒にいると笑顔が増える二人。楽しい時間の共有が、恋を加速させるよ。" },
        { ico:"🌊", label:"景色のきれいな所", title:"心が通う相性", body:"感動を分かち合える二人。同じ景色を見るだけで、気持ちが近づいていくよ。" }
      ] },
    { q:"彼のどんなところに、いちばん惹かれる？",
      choices:[
        { ico:"😊", label:"やさしい笑顔", title:"癒やし合う相性", body:"お互いを安心させられる二人。あなたの笑顔も、彼の支えになっているよ。" },
        { ico:"💪", label:"頼れるところ", title:"支え合う相性", body:"甘えと頼りのバランスが良い二人。素直に頼ると、彼はもっと張りきるよ。" },
        { ico:"🧠", label:"話が合うところ", title:"わかり合う相性", body:"価値観が近い二人。会話の心地よさが、恋の土台になっていくよ。" }
      ] },
    { q:"彼から返信が遅いとき、あなたは？",
      choices:[
        { ico:"🌱", label:"のんびり待つ", title:"おだやかな相性", body:"相手のペースを尊重できるあなた。その余裕が、彼に安心感を与えているよ。" },
        { ico:"📝", label:"別の話題を送る", title:"歩み寄る相性", body:"関係を動かせるあなた。軽い一歩が、二人の距離を縮めていくよ。" },
        { ico:"🤔", label:"少し不安になる", title:"想いの強い相性", body:"それだけ本気ということ。不安は、彼を大切に思う気持ちの裏返しだよ。" }
      ] },
    { q:"理想の二人の関係は、どれに近い？",
      choices:[
        { ico:"🤝", label:"何でも話せる親友のよう", title:"信頼ベースの相性", body:"友情から愛へ育つタイプの二人。積み重ねた信頼が、強い恋になるよ。" },
        { ico:"🔥", label:"ドキドキが続く関係", title:"刺激し合う相性", body:"お互いを高め合える二人。新鮮さを大切にすると、恋が長く輝くよ。" },
        { ico:"🏠", label:"一緒にいて安らぐ関係", title:"安らぎの相性", body:"そばにいるだけで満たされる二人。自然体でいられることが、何よりの証だよ。" }
      ] }
  ],

  /* --- ④ 今日の恋愛運（恋のラッキーカラー。12色以上・日替わり） ---
     meaning=恋における意味 / action=今日の恋のおすすめ / wear=取り入れ方 / avoid=避けたいこと / word=一言 */
  loveColors: [
    { name:"ローズピンク", hex:"#f06fa0", meaning:"愛らしさと素直さ。あなたの魅力が輝く色。", action:"好きな気持ちを、少しだけ表に出してみて。", wear:"リップやチークに、やわらかいピンクを。", avoid:"駆け引きしすぎること。", word:"今日は素直なあなたが、いちばんかわいいよ。" },
    { name:"コーラル", hex:"#ff8a73", meaning:"親しみと明るさ。距離をぐっと縮める色。", action:"彼に、明るくひと言話しかけてみて。", wear:"顔まわりに、あたたかいコーラルを。", avoid:"遠慮して黙り込むこと。", word:"今日は話しかけた分だけ、恋が近づくよ。" },
    { name:"ラベンダー", hex:"#b39ddb", meaning:"直感と癒やし。恋の勘が冴える色。", action:"ふと感じた予感を、信じてみて。", wear:"小物に、淡い紫をひとつ。", avoid:"考えすぎて動けなくなること。", word:"今日のあなたの直感、当たっているよ。" },
    { name:"スカイブルー", hex:"#5aa9e6", meaning:"誠実と落ち着き。信頼を深める色。", action:"約束や連絡を、ていねいに守って。", wear:"上半身に、澄んだ青を。", avoid:"感情的になりすぎること。", word:"今日は落ち着いたあなたが、信頼を集めるよ。" },
    { name:"サニーイエロー", hex:"#f6c744", meaning:"笑顔と幸運。会話がはずむ色。", action:"楽しい話題を、自分から出してみて。", wear:"黄色い小物を、お守りに。", avoid:"無理に明るくふるまいすぎること。", word:"今日は笑顔が、うれしい返事を呼ぶよ。" },
    { name:"ミントグリーン", hex:"#6fcf97", meaning:"安心とリセット。自然体になれる色。", action:"背伸びせず、素のあなたで接して。", wear:"やわらかい緑を、ゆったりと。", avoid:"がんばりすぎて疲れること。", word:"今日は肩の力を抜くほど、うまくいくよ。" },
    { name:"チェリーレッド", hex:"#e5455f", meaning:"情熱と勇気。一歩を後押しする色。", action:"迷っていた連絡を、今日そっと送ってみて。", wear:"ワンポイントに、赤を効かせて。", avoid:"勢いだけで突っ走ること。", word:"今日は勇気が、恋を動かすよ。" },
    { name:"パールホワイト", hex:"#eef2f8", meaning:"清らかさと始まり。心をリセットする色。", action:"わだかまりを、そっと手放してみて。", wear:"清潔感のある白を、一点に。", avoid:"完璧を求めすぎること。", word:"今日はまっさらな気持ちが、恋を軽くするよ。" },
    { name:"ピーチ", hex:"#ffb59e", meaning:"やわらかさと親密さ。甘えを許す色。", action:"素直に「うれしい」を伝えてみて。", wear:"ふんわりしたピーチ色を、頬に。", avoid:"意地を張ること。", word:"今日は甘え上手が、恋の近道だよ。" },
    { name:"ロイヤルパープル", hex:"#7c4dbe", meaning:"品と魅了。特別感を高める色。", action:"自分の価値を、低く見積もらないで。", wear:"紫を、さりげなく主役に。", avoid:"見栄をはりすぎること。", word:"今日のあなたには、静かな魅力があるよ。" },
    { name:"シャンパンゴールド", hex:"#d4af6a", meaning:"祝福と余裕。恋を底上げする色。", action:"がんばる自分に、小さなごほうびを。", wear:"金色の小物を、ひとつだけ。", avoid:"見返りを求めすぎること。", word:"今日は満たされた心が、良い縁を引き寄せるよ。" },
    { name:"ターコイズ", hex:"#3fc1c9", meaning:"素直な表現。自分を出せる色。", action:"気持ちを、自分の言葉で伝えてみて。", wear:"青緑を、アクセントに。", avoid:"相手に合わせすぎること。", word:"今日はあなたらしさが、彼の心に響くよ。" },
    { name:"ボルドー", hex:"#9b2d4f", meaning:"大人の落ち着き。深い愛情の色。", action:"聞き役にまわって、彼を包んであげて。", wear:"深い赤を、落ち着いた面積で。", avoid:"重くなりすぎること。", word:"今日はやさしい余裕が、あなたを美しく見せるよ。" }
  ],

  /* --- おすすめ占いサイト（必ず PR 表示。URL "" で押せない状態） -- */
  affiliateSites: [
    { name:"電話占い ○○（恋愛相談）", desc:"恋の悩みを、プロの占い師に直接相談できます。",
      features:"24時間相談OK／初回特典あり", recommendedFor:"彼のことを今すぐ相談したい人",
      cta:"サイトを見る →", url:"" },            // ← アフィリエイトURLを入れてください
    { name:"本格タロット占い △△", desc:"あなたと彼の相性を、じっくり鑑定。",
      features:"匿名OK／恋愛専門の占い師多数", recommendedFor:"片思いを深く視てほしい人",
      cta:"サイトを見る →", url:"" }             // ← アフィリエイトURLを入れてください
  ],

  /* --- 連続訪問による部屋の変化（背景の飾り。控えめ） ------------ */
  roomMilestones: [
    { days:1,  cls:"d-star",    glyph:"⭐" },
    { days:3,  cls:"d-crystal", glyph:"🔮" },
    { days:7,  cls:"d-moon",    glyph:"🌙" },
    { days:14, cls:"d-aura",    glyph:"✨" }
  ]
};

/* 占いメニュー（表示順・見た目クラスは style.css の tool--* と対応）
   art …道具の見た目。id …内部処理キー。tag …カードに重なるピンクの帯。 */
const MENU = [
  { id:"himfeel", name:"彼の今の気持ち", sub:"彼の本音を視る",   tag:"#タロット #彼の本音",   toolClass:"tool--tarot",   art:"tarot"  },
  { id:"hope",    name:"片思いは実る？", sub:"成就度を占う",     tag:"#片思い #成就度",       toolClass:"tool--fortune", art:"fortune"},
  { id:"match",   name:"二人の相性",     sub:"今の相性を占う",   tag:"#心理テスト #相性",     toolClass:"tool--psych",   art:"psych"  },
  { id:"lovecol", name:"今日の恋愛運",   sub:"今日の恋を後押し", tag:"#今日の運勢 #ラッキー", toolClass:"tool--color",   art:"color"  }
];


/* =====================================================================
   2. STATE（localStorage：本人の端末内の記録）
   ===================================================================== */
const STORE_KEY = "tarou_love_v1";
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function todayKey(d){
  d = d || new Date();
  return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
}
function loadState(){ try{ return JSON.parse(localStorage.getItem(STORE_KEY))||{}; }catch(e){ return {}; } }
function saveState(s){ try{ localStorage.setItem(STORE_KEY, JSON.stringify(s)); }catch(e){} }
let state = loadState();

/* 訪問記録・連続日数（背景の飾り用に内部で保持。画面には出しません） */
function touchVisit(){
  const today = todayKey();
  if (!state.days) state.days = {};
  if (state.lastVisit !== today){
    const y = new Date(); y.setDate(y.getDate()-1);
    if (state.lastVisit === todayKey(y)) state.streak = (state.streak||0)+1;
    else state.streak = 1;
    state.lastVisit = today; saveState(state);
  }
  if (!state.streak) state.streak = 1;
}
function isSeen(id){ const d=state.days[todayKey()]; return !!(d&&d[id]); }
function markSeen(id){ const t=todayKey(); if(!state.days[t]) state.days[t]={}; state.days[t][id]=true; saveState(state); }


/* =====================================================================
   3. ユーティリティ
   ===================================================================== */
function esc(s){ return String(s).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;"); }
function hashStr(str){ let h=2166136261; for(let i=0;i<str.length;i++){ h^=str.charCodeAt(i); h=Math.imul(h,16777619);} return (h>>>0); }
function pickByDay(arr, salt){ return arr[ hashStr(todayKey()+"|"+salt) % arr.length ]; }
function pickManyByDay(arr, salt, n){
  const idx = arr.map((_,i)=>i);
  let seed = hashStr(todayKey()+"|"+salt);
  for(let i=idx.length-1;i>0;i--){ seed=(seed*1103515245+12345)>>>0; const j=seed%(i+1); [idx[i],idx[j]]=[idx[j],idx[i]]; }
  return idx.slice(0,n).map(i=>arr[i]);
}
function timeOfDay(){ const h=new Date().getHours(); if(h>=5&&h<10)return"morning"; if(h>=10&&h<16)return"day"; if(h>=16&&h<19)return"evening"; return"night"; }
function starHtml(n){ let s=""; for(let i=1;i<=5;i++) s+='<span class="'+(i<=n?"on":"off")+'">★</span>'; return '<span class="st-stars">'+s+'</span>'; }

/* 文字送り（約1.4秒で終了。reduceMotion は即表示） */
let typeTimer=null;
function typeSpeech(text){
  const el=document.getElementById("speechText"); if(!el) return;
  if (typeTimer) clearInterval(typeTimer);
  if (reduceMotion){ el.textContent=text; return; }
  const caret='<span class="caret">&nbsp;</span>';
  let i=0; const total=text.length;
  const step=Math.max(18, Math.min(60, Math.floor(1400/Math.max(total,1))));
  el.innerHTML=caret;
  typeTimer=setInterval(()=>{ i++; el.innerHTML=esc(text.slice(0,i))+(i<total?caret:""); if(i>=total){ clearInterval(typeTimer); typeTimer=null; } }, step);
}


/* =====================================================================
   4. 背景・時間帯・タロウ
   ===================================================================== */
function initScene(){
  document.body.setAttribute("data-time", timeOfDay());

  const starsEl=document.getElementById("sceneStars");
  let html=""; const n=reduceMotion?20:46;
  for(let i=0;i<n;i++){ const t=Math.random()*100,l=Math.random()*100,d=(Math.random()*4).toFixed(1),du=(3+Math.random()*3).toFixed(1);
    html+='<i style="top:'+t+'%;left:'+l+'%;animation-delay:'+d+'s;animation-duration:'+du+'s;"></i>'; }
  starsEl.innerHTML=html;

  const aura=document.getElementById("tarouAura");
  let a=""; const m=reduceMotion?0:6;
  for(let i=0;i<m;i++){ const l=20+Math.random()*60,b=30+Math.random()*50,d=(Math.random()*7).toFixed(1),du=(5+Math.random()*4).toFixed(1);
    a+='<i style="left:'+l+'%;bottom:'+b+'%;animation-delay:'+d+'s;animation-duration:'+du+'s;"></i>'; }
  aura.innerHTML=a;

  const room=document.getElementById("sceneRoom");
  let deco=""; SETTINGS.roomMilestones.forEach(ms=>{ if((state.streak||1)>=ms.days) deco+='<span class="room-deco '+ms.cls+'">'+ms.glyph+'</span>'; });
  room.innerHTML=deco;

  const img=document.getElementById("tarouImg");
  img.src=SETTINGS.tarouImage; img.alt=SETTINGS.tarouName;
  img.addEventListener("error", ()=> document.getElementById("tarouStage").classList.add("img-error"));
}
function tarouReact(){ const f=document.getElementById("tarouFigure"); f.classList.remove("is-react"); void f.offsetWidth; f.classList.add("is-react"); }
function tarouBright(on){ document.getElementById("tarouStage").classList.toggle("is-bright", !!on); }


/* =====================================================================
   5. 画面切り替え（暗転→中央に光→下からせり上がり）
   ===================================================================== */
function showScreen(id){
  const cur=document.querySelector(".screen.is-active"); const next=document.getElementById(id);
  if(!next||cur===next) return;
  document.body.classList.add("is-warp");
  const swap=()=>{ if(cur)cur.classList.remove("is-active"); next.classList.add("is-active"); window.scrollTo(0,0); setTimeout(()=>document.body.classList.remove("is-warp"),260); };
  if(reduceMotion) swap(); else setTimeout(swap,160);
}


/* =====================================================================
   6. LINEボタン・アフィリエイト（設定から1か所反映）
   ===================================================================== */
function lineButtonHTML(label, variant){
  const url=SETTINGS.lineUrl, note=SETTINGS.lineNote;
  let inner;
  if(!url) inner='<span class="line-btn--disabled" aria-disabled="true">LINE準備中</span>';
  else inner='<a class="line-btn'+(variant==="secondary"?" line-btn--secondary":"")+'" href="'+esc(url)+'" target="_blank" rel="noopener">'+esc(label)+'</a>';
  return '<div class="line-btn-area">'+inner+'</div><div class="line-btn-note">'+esc(note)+'</div>';
}
function renderLineCTAs(root){
  (root||document).querySelectorAll(".line-cta").forEach(el=>{
    el.innerHTML=lineButtonHTML(el.getAttribute("data-line-label")||"LINEで友だち追加", el.getAttribute("data-line-variant")||"");
  });
}
function affiliateHTML(){
  const items=SETTINGS.affiliateSites.map(s=>{
    const active=s.url && s.url!=="#";
    const open=active?'<a class="aff-item" href="'+esc(s.url)+'" target="_blank" rel="noopener sponsored">':'<div class="aff-item is-disabled" aria-disabled="true">';
    const close=active?'</a>':'</div>';
    return open+'<span class="pr-badge">PR</span>'
      +'<div class="aff-name">'+esc(s.name)+'</div>'
      +'<div class="aff-desc">'+esc(s.desc)+'</div>'
      +'<div class="aff-feat"><b>特徴：</b>'+esc(s.features)+' ／ <b>おすすめ：</b>'+esc(s.recommendedFor)+'</div>'
      +'<span class="aff-cta">'+esc(active?s.cta:"準備中")+'</span>'+close;
  }).join("");
  return '<div class="affiliate">'
    +'<div class="aff-head">🔮 もっと詳しく占いたい人へ</div>'
    +'<div class="aff-note">※ 下記は広告（PR）です。LINE友だち追加とは別のサービスです。</div>'
    +items+'</div>';
}


/* =====================================================================
   7. トップ画面（シンプル：タイトル＋タロウ＋恋の占い＋LINE）
   ===================================================================== */
function renderTop(){
  // タイトル・日付
  // ロゴを画像にした場合、これらの要素は無いことがあるので null を許容する
  const elTitle = document.getElementById("siteTitle");
  const elSub   = document.getElementById("siteSub");
  if (elTitle) elTitle.textContent = SETTINGS.siteTitle;
  if (elSub)   elSub.textContent   = SETTINGS.siteSub;
  const now=new Date(); const wd=["日","月","火","水","木","金","土"][now.getDay()];
  document.getElementById("siteDate").textContent = (now.getMonth()+1)+"月"+now.getDate()+"日（"+wd+"）";
  // 雑誌風の英字日付（例：2026/07/22 WED）
  const wdEn=["SUN","MON","TUE","WED","THU","FRI","SAT"][now.getDay()];
  document.getElementById("siteDateEn").textContent =
    now.getFullYear()+"/"+String(now.getMonth()+1).padStart(2,"0")+"/"+String(now.getDate()).padStart(2,"0")+" "+wdEn;

  // 占いメニュー（4つの道具）
  const art = {
    fortune:'<span class="art"></span>',
    tarot:  '<span class="art"><i></i><i></i><i></i></span>',
    psych:  '<span class="art"><span class="book"></span><span class="key">🗝️</span></span>',
    color:  '<span class="art"><span class="gem"></span></span>'
  };
  document.getElementById("tools").innerHTML = MENU.map(m=>
    '<button class="tool '+m.toolClass+(isSeen(m.id)?" is-seen":"")+'" type="button" data-id="'+m.id+'" data-tag="'+esc(m.tag)+'">'
    +'<span class="seen-mark">✓ 見た</span>'
    +'<span class="tool-name">'+esc(m.name)+'</span>'
    +'<span class="tool-sub">'+esc(m.sub)+'</span>'
    +art[m.art]+'</button>'
  ).join("");
  document.querySelectorAll("#tools .tool").forEach(btn=> btn.addEventListener("click", ()=> startPlay(btn.getAttribute("data-id"))));

  typeSpeech(SETTINGS.greetings[timeOfDay()]);
  renderLineCTAs(document.getElementById("screen-top"));
}


/* =====================================================================
   8. 占い開始の演出（1〜2秒。すぐ結果ボタンあり）
   ===================================================================== */
let skipHandler=null;
function startPlay(id){
  tarouReact(); typeSpeech(SETTINGS.speech.tap);

  const artOf = { himfeel:"tarot", hope:"fortune", match:"psych", lovecol:"color" };
  const visuals = {
    fortune:'<div class="pv-card" id="pvCard"><div class="pv-back">🃏</div><div class="pv-face">🌸</div></div>',
    tarot:  '<div class="pv-tarot"><span>✦</span><span>✦</span><span>✦</span></div>',
    psych:  '<div class="pv-book">📖</div>',
    color:  '<div class="pv-crystal"></div>'
  };
  const a = artOf[id];
  document.getElementById("playVisual").innerHTML = visuals[a];
  document.getElementById("playNote").textContent = SETTINGS.speech.playing[id];

  showScreen("screen-play");
  setTimeout(()=> typeSpeech(SETTINGS.speech.playing[id]), reduceMotion?0:220);
  if (a==="fortune" && !reduceMotion) setTimeout(()=>{ const c=document.getElementById("pvCard"); if(c)c.classList.add("open"); },250);

  const goResult=()=>{ if(skipHandler){ document.getElementById("skipBtn").removeEventListener("click",skipHandler); skipHandler=null; } renderResult(id); };
  const timer=setTimeout(goResult, reduceMotion?0:1600);
  skipHandler=()=>{ clearTimeout(timer); goResult(); };
  document.getElementById("skipBtn").addEventListener("click", skipHandler);
}


/* =====================================================================
   9. 結果画面
   並び順：結果 → タロウのひとこと → 共有 → LINE案内 → 区切り → おすすめ → 戻る
   ===================================================================== */
function resultShell(headTitle, lead, innerHtml){
  const lineGuide=
    '<div class="line-guide">'
    +'<div class="lg-lead">毎日、あなたの恋を<br>占ってほしい人へ</div>'
    +'<div class="line-cta" data-line-label="LINEで毎日の恋占いを受け取る"></div>'
    +'</div>';
  return '<div class="result-head"><div class="rh-title">'+esc(headTitle)+'</div></div>'
    +(lead?'<div class="result-lead">'+esc(lead)+'</div>':'')
    +innerHtml
    +'<div class="btn-row">'
    +  '<button class="btn" type="button" id="shareBtn">📤 結果を共有する</button>'
    +  '<button class="btn btn--ghost" type="button" id="againBtn">↺ もう一度見る</button>'
    +'</div>'
    +lineGuide
    +'<div class="divider">おすすめ占いサイト</div>'
    +affiliateHTML()
    +'<button class="back-btn" type="button" id="backBtn">← 占いルームへ戻る</button>';
}
function mountResult(headTitle, lead, innerHtml, id, shareText){
  document.getElementById("screen-result").innerHTML=resultShell(headTitle, lead, innerHtml);
  renderLineCTAs(document.getElementById("screen-result"));
  document.getElementById("backBtn").addEventListener("click", ()=>{ renderTop(); showScreen("screen-top"); });
  document.getElementById("againBtn").addEventListener("click", ()=> startPlay(id));
  document.getElementById("shareBtn").addEventListener("click", ()=> shareResult(shareText));
  markSeen(id);
  showScreen("screen-result");
  tarouBright(true); tarouReact();
  setTimeout(()=> typeSpeech(SETTINGS.speech.done[id]), reduceMotion?0:260);
}
function delayStyle(i){ return reduceMotion?"":' style="animation-delay:'+(i*0.12)+'s"'; }

function renderResult(id){
  if(id==="himfeel") return resultHimFeel();
  if(id==="hope")    return resultHope();
  if(id==="match")   return resultMatch();
  if(id==="lovecol") return resultLoveColor();
}

/* ① 彼の今の気持ち（3枚から選ぶ） */
function resultHimFeel(){
  const three=pickManyByDay(SETTINGS.himFeelCards, "himfeel", 3);
  const labels=["A","B","C"];
  document.getElementById("screen-result").innerHTML=
    '<div class="result-head"><div class="rh-title">💗 彼の今の気持ち</div></div>'
    +'<div class="result-lead">彼を思い浮かべて、1枚選んでね</div>'
    +'<div class="tarot-pick" id="pick">'
    + three.map((c,i)=>'<div class="tcard" data-i="'+i+'"><div class="tc-back">'+labels[i]+'</div><div class="tc-face">'+c.glyph+'<br>'+esc(c.name)+'</div></div>').join("")
    +'</div><div class="tarot-hint">直感で、気になる1枚を</div>'
    +'<button class="back-btn" type="button" id="backBtn">← 占いルームへ戻る</button>';
  document.getElementById("backBtn").addEventListener("click", ()=>{ renderTop(); showScreen("screen-top"); });
  showScreen("screen-result"); tarouReact();
  setTimeout(()=> typeSpeech(SETTINGS.speech.playing.himfeel), reduceMotion?0:200);
  document.querySelectorAll("#pick .tcard").forEach(el=>{
    el.addEventListener("click", function(){
      const c=three[+this.getAttribute("data-i")];
      document.querySelectorAll("#pick .tcard").forEach(x=>{ if(x===this)x.classList.add("flipped"); else x.classList.add("dimmed"); });
      setTimeout(()=> showHimReading(c), reduceMotion?0:650);
    });
  });
}
function showHimReading(c){
  const inner='<div class="orb-card">'
    +'<div class="rc-icon">'+c.glyph+'</div><div class="rc-title">「'+esc(c.name)+'」のカード</div>'
    +'<div class="result-block"><div class="rb-label">彼の今の気持ち</div><div class="rb-text">'+esc(c.now)+'</div></div>'
    +'<div class="result-block"><div class="rb-label">これからの二人</div><div class="rb-text">'+esc(c.near)+'</div></div>'
    +'<div class="result-block"><div class="rb-label">気をつけたいこと</div><div class="rb-text">'+esc(c.careful)+'</div></div>'
    +'<div class="tarou-word"><b>'+esc(SETTINGS.tarouName)+'より：</b><br>'+esc(c.advice)+'</div></div>';
  mountResult("💗 彼の今の気持ち", "きみが選んだカードだよ。", inner, "himfeel", "彼の気持ちを占ったら「"+c.name+"」のカードが出たよ。");
}

/* ② 片思いは実る？（成就度） */
function resultHope(){
  const c=pickByDay(SETTINGS.hopeCards, "hope"); let i=0;
  const inner='<div class="orb-card">'
    +'<div class="rc-icon">'+c.glyph+'</div><div class="rc-title">'+esc(c.name)+'</div>'
    +'<div class="stat-row"'+delayStyle(i++)+'><span class="st-label">成就の可能性</span>'+starHtml(c.s1)+'</div>'
    +'<div class="stat-row"'+delayStyle(i++)+'><span class="st-label">彼の関心度</span>'+starHtml(c.s2)+'</div>'
    +'<div class="stat-row"'+delayStyle(i++)+'><span class="st-label">距離の縮まりやすさ</span>'+starHtml(c.s3)+'</div>'
    +'<div class="stat-row"'+delayStyle(i++)+'><span class="st-label">今日の一歩の吉度</span>'+starHtml(c.s4)+'</div>'
    +'<div class="result-block"'+delayStyle(i++)+'><div class="rb-label">気をつけたいこと</div><div class="rb-text">'+esc(c.caution)+'</div></div>'
    +'<div class="result-block"'+delayStyle(i++)+'><div class="rb-label">今日の恋の一歩</div><div class="rb-text">'+esc(c.step)+'</div></div>'
    +'<div class="tarou-word"'+delayStyle(i++)+'><b>'+esc(SETTINGS.tarouName)+'より：</b><br>'+esc(c.word)+'</div></div>';
  mountResult("🌸 片思いは実る？", "きみの片思いの行方を、タロウが視たよ。", inner, "hope", "片思い占いは「"+c.name+"」だったよ。");
}

/* ③ 二人の相性（心理テスト式） */
function resultMatch(){
  const t=pickByDay(SETTINGS.matchTests, "match");
  document.getElementById("screen-result").innerHTML=
    '<div class="result-head"><div class="rh-title">💞 二人の相性</div></div>'
    +'<div class="result-lead">彼を思い浮かべて、直感で選んでね</div>'
    +'<div class="book-page" id="page"><div class="book-q">'+esc(t.q)+'</div>'
    + t.choices.map((ch,i)=>'<button class="book-choice" type="button" data-i="'+i+'"><span class="bc-ico">'+ch.ico+'</span><span>'+esc(ch.label)+'</span></button>').join("")
    +'</div><button class="back-btn" type="button" id="backBtn">← 占いルームへ戻る</button>';
  document.getElementById("backBtn").addEventListener("click", ()=>{ renderTop(); showScreen("screen-top"); });
  showScreen("screen-result"); tarouReact();
  setTimeout(()=> typeSpeech(SETTINGS.speech.playing.match), reduceMotion?0:200);
  document.querySelectorAll("#page .book-choice").forEach(btn=>{
    btn.addEventListener("click", function(){ showMatchAnswer(t.choices[+this.getAttribute("data-i")]); });
  });
}
function showMatchAnswer(ch){
  const inner='<div class="book-page"><div class="book-answer">'
    +'<div class="ba-title">'+esc(ch.title)+'</div><div style="margin-top:6px;">'+esc(ch.body)+'</div></div>'
    +'<div class="tarou-word" style="margin-top:14px;"><b>'+esc(SETTINGS.tarouName)+'より：</b><br>二人の距離は、きみの一歩でもっと近づくよ。</div></div>';
  mountResult("💞 二人の相性", "", inner, "match", "二人の相性を占ったら「"+ch.title+"」だったよ。");
}

/* ④ 今日の恋愛運（恋のラッキーカラー） */
function resultLoveColor(){
  const c=pickByDay(SETTINGS.loveColors, "lovecol");
  const textOn=readableText(c.hex);
  const inner=
    '<div class="color-hero" style="background:'+colorHeroBg(c.hex)+';color:'+textOn+';">'
    +'<div class="ch-swatch" style="background:'+c.hex+';"></div><div class="ch-name">'+esc(c.name)+'</div></div>'
    +'<div class="orb-card">'
    +'<div class="result-block"><div class="rb-label">恋におけるこの色の意味</div><div class="rb-text">'+esc(c.meaning)+'</div></div>'
    +'<div class="result-block"><div class="rb-label">今日の恋のおすすめ行動</div><div class="rb-text">'+esc(c.action)+'</div></div>'
    +'<div class="result-block"><div class="rb-label">服・メイクへの取り入れ方</div><div class="rb-text">'+esc(c.wear)+'</div></div>'
    +'<div class="result-block"><div class="rb-label">今日、避けたいこと</div><div class="rb-text">'+esc(c.avoid)+'</div></div>'
    +'<div class="tarou-word"><b>'+esc(SETTINGS.tarouName)+'より：</b><br>'+esc(c.word)+'</div></div>';
  mountResult("💗 今日の恋愛運", "今日のきみの恋を後押しする色だよ。", inner, "lovecol", "今日の恋愛運の色は「"+c.name+"」だったよ。");
}
function readableText(hex){ return luminance(hex)>0.6?"#3a2333":"#fff"; }
function colorHeroBg(hex){ return "linear-gradient(160deg,"+hex+","+shade(hex,-18)+")"; }
function luminance(hex){ const c=hex.replace("#",""); const r=parseInt(c.slice(0,2),16)/255,g=parseInt(c.slice(2,4),16)/255,b=parseInt(c.slice(4,6),16)/255; return 0.2126*r+0.7152*g+0.0722*b; }
function shade(hex,pct){ const c=hex.replace("#",""); let r=parseInt(c.slice(0,2),16),g=parseInt(c.slice(2,4),16),b=parseInt(c.slice(4,6),16); const f=(1+pct/100);
  r=Math.max(0,Math.min(255,Math.round(r*f)));g=Math.max(0,Math.min(255,Math.round(g*f)));b=Math.max(0,Math.min(255,Math.round(b*f)));
  return "#"+[r,g,b].map(x=>x.toString(16).padStart(2,"0")).join(""); }


/* =====================================================================
   10. 共有（Web Share API。無ければ文章を表示）
   ===================================================================== */
function shareResult(text){
  const url=SETTINGS.shareUrl?" "+SETTINGS.shareUrl:"";
  const full=text+" ─ "+SETTINGS.siteTitle+"で占ったよ。"+url;
  if(navigator.share){ navigator.share({ title:SETTINGS.siteTitle, text:full }).catch(()=>{}); }
  else { document.getElementById("shareText").value=full; document.getElementById("shareModal").classList.add("show"); }
}


/* =====================================================================
   11. 初期化
   ===================================================================== */
function init(){
  touchVisit();
  initScene();
  renderTop();
  renderLineCTAs(document.querySelector(".room-footer"));

  document.getElementById("shareClose").addEventListener("click", ()=> document.getElementById("shareModal").classList.remove("show"));
  document.getElementById("shareCopy").addEventListener("click", ()=>{ const ta=document.getElementById("shareText"); ta.select(); try{ document.execCommand("copy"); document.getElementById("shareCopy").textContent="コピーしました"; }catch(e){} });
  document.getElementById("shareModal").addEventListener("click", (e)=>{ if(e.target.id==="shareModal") e.currentTarget.classList.remove("show"); });
}
document.addEventListener("DOMContentLoaded", init);
