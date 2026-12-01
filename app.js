/* =========================================================
   依恋罗盘 · app.js
   恋爱依恋类型测评（焦虑 × 回避 双轴 + 六维子倾向）
   男女两套独立场景题库 · 性别在测评内选择 · 选项自动进入下一题
   数据仅保存在浏览器本地，不上传。  By Hanhanha
   ========================================================= */
(function () {
  "use strict";

  /* ---------- 维度（3 焦虑侧 + 3 回避侧）---------- */
  const DIMS = {
    abandonment: { name: "抛弃担忧", side: "anx", desc: "对失去关系、被丢下的不安" },
    reassurance: { name: "确认需求", side: "anx", desc: "需要反复获得被爱的证据" },
    volatility:  { name: "情绪卷入", side: "anx", desc: "关系中情绪的起伏与思虑" },
    closeness:   { name: "亲密不适", side: "avo", desc: "对过度靠近、袒露的排斥" },
    selfreliance:{ name: "自立防御", side: "avo", desc: "凡事靠自己、抗拒依赖" },
    shutdown:    { name: "情感疏离", side: "avo", desc: "遇矛盾时回避与冷处理" },
  };
  const RADAR_ORDER = ["abandonment", "reassurance", "volatility", "closeness", "selfreliance", "shutdown"];
  const SCORE = { anx: { S: 15, A: 85, V: 35, F: 80 }, avo: { S: 15, A: 30, V: 85, F: 80 } };

  /* =========================================================
     男生专属题库（对象：女朋友 / 她）
     每题 4 个反应：S=安全  A=焦虑  V=回避  F=矛盾（想靠近又怕受伤）
     ========================================================= */
  const BANK_MALE = [
    { d:"abandonment", s:"你喜欢她，但偶尔会冒出“她会不会哪天就不需要我了”的念头。",
      o:{ S:"偶尔闪过，但我不太当真，我信她会留下。", A:"会，我常担心自己不够好，怕哪天被她落下。", V:"我很少往这想，关系里我习惯保持一点距离。", F:"我一边怕她走，一边又忍不住先冷淡、试探她。" } },
    { d:"abandonment", s:"当她出差或与闺蜜外出、联系比平时少时，你通常——",
      o:{ S:"照常过自己的事，晚点再聊。", A:"会多看手机、有点坐不住，想知道她在忙什么。", V:"反而清静，我本来就不爱时刻报备。", F:"我先是不安，接着又赌气地不想主动找她。" } },
    { d:"abandonment", s:"关于“她会不会有一天喜欢上别人”——",
      o:{ S:"基本不担心，我们之间有信任。", A:"会有点怕，偶尔想多了解她的行踪。", V:"我比较随缘，留不住的我也不强求。", F:"我很怕被背叛，却又不愿表现出太在意。" } },
    { d:"abandonment", s:"当关系特别顺、她对你特别好时，你内心其实是——",
      o:{ S:"踏实开心，也相信自己值得被这样对待。", A:"很开心，但会隐隐担心这种好不太长久。", V:"顺利时我反而有点警觉，习惯给自己留余地。", F:"我既享受，又不太敢相信，会忽冷忽热。" } },

    { d:"reassurance", s:"关于“需要她多频繁地表达爱意、哄你”——",
      o:{ S:"她说了我就信，我自己也能安心。", A:"我需要她经常表达、把我放在心上才踏实。", V:"我更看行动，不太需要天天嘴上确认。", F:"我很想她主动哄我，又不好意思开口。" } },
    { d:"reassurance", s:"你衡量“她到底爱不爱我”，更看重——",
      o:{ S:"长期的稳定相处和相互扶持。", A:"她有没有把我放在第一位、主动惦记我。", V:"我不太靠这些证明，各自独立也挺好。", F:"我很在意细节，又觉得靠细节证明没什么意义。" } },
    { d:"reassurance", s:"和她聊天时，如果她回复突然变短、语气变冷，你会——",
      o:{ S:"估计她忙或累了，关心一句就好。", A:"会有点慌，回想是不是自己哪句说错了。", V:"我也正好不想多聊，各做各的事。", F:"我先追问两句，问不出就赌气地也冷下来。" } },
    { d:"reassurance", s:"关于“主动说想她、主动示爱”——",
      o:{ S:"想说就说，不太纠结谁先开口。", A:"我很想说，又怕她嫌我太黏。", V:"我不太习惯主动，这更像我的性格。", F:"有时我热烈，有时又故意冷着、等她先表态。" } },

    { d:"volatility", s:"和女朋友吵架后，你这一天大多在——",
      o:{ S:"缓一缓，然后找机会把话说开。", A:"反复回想细节、坐立不安，很想马上和好。", V:"我先不想提，等它慢慢过去。", F:"一会儿急着解释，一会儿又烦到什么都不想说。" } },
    { d:"volatility", s:"为了不让关系闹僵，你会不会委屈自己、顺着她？",
      o:{ S:"我会让步，但也守住自己的底线。", A:"我常压着真实想法去哄她，很怕冲突。", V:"我不太愿意委屈自己，也不太喜欢她为难。", F:"我有时拼命迁就，有时又突然不耐烦。" } },
    { d:"volatility", s:"当她情绪化、突然发小脾气时，你更接近——",
      o:{ S:"我先稳住，听她说，再一起想办法。", A:"我会一下紧张，赶紧哄她、怕她不爱我。", V:"我觉得没必要闹，先各自冷静一下。", F:"我先小心翼翼哄，哄不好又突然来气。" } },
    { d:"volatility", s:"在这段关系里，你的心情被她影响的程度——",
      o:{ S:"会受一些，但基本能稳住自己。", A:"她的情绪很容易带动我，我在意她的反应。", V:"我不太被左右，我有自己的节奏。", F:"我会在“很在乎”和“突然什么都不想管”之间摆动。" } },

    { d:"closeness", s:"当她很想黏着你、时刻想在一起时，你真实感受是——",
      o:{ S:"我挺享受，也乐于回应她的亲近。", A:"我巴不得多和她待在一起。", V:"太黏会让我想透口气，需要一点空间。", F:"我渴望她亲近，可贴太近又莫名想躲。" } },
    { d:"closeness", s:"关于“在她面前露出脆弱、示弱”——",
      o:{ S:"需要时我愿意坦白，说了反而轻松。", A:"我很想让她懂我的软处，越坦诚越安心。", V:"我不太习惯示弱，怕显得不够可靠。", F:"我既希望她看见真实的我，又怕示弱后被看轻。" } },
    { d:"closeness", s:"恋爱对你来说更像——",
      o:{ S:"两个各自完整的人一起往前走。", A:"是我生活的重心，想和她更紧密地融合。", V:"需要小心守住我个人空间和自由。", F:"我想要，却又不敢完全交出去。" } },
    { d:"closeness", s:"当她认真地说“我很需要你”时，你往往——",
      o:{ S:"会安心地回应“我也需要你”。", A:"很受用，会加倍地回应她。", V:"会有点压力，本能地想拉开点距离。", F:"先被感动，转头又担心被需要太久、想撤。" } },

    { d:"selfreliance", s:"工作压力大、心情很差时，你通常——",
      o:{ S:"我愿意跟她说，也接受她的照顾。", A:"我第一时间想靠在她那儿，被她陪着才好起来。", V:"我习惯自己扛、自己消化，不太麻烦谁。", F:"我其实想要她陪，却又硬撑着说“没事”。" } },
    { d:"selfreliance", s:"对“在感情里依赖她”这件事——",
      o:{ S:"适度依赖很正常，互相需要才亲近。", A:"我希望能多依赖她，越不分彼此越好。", V:"我习惯靠自己，依赖别人让我有点不安。", F:"我很想依赖她，又怕失望，于是干脆自己扛。" } },
    { d:"selfreliance", s:"当她希望你们凡事以“我们”为重、要你推掉一些个人安排时——",
      o:{ S:"我愿意协调，也在意两个人的平衡。", A:"我乐意，本来就想多围着她转。", V:"我会抗拒，想守住自己的爱好和圈子。", F:"我嘴上答应，心里却因被束缚而烦躁。" } },
    { d:"selfreliance", s:"关于“一个人能不能也过得很好”——",
      o:{ S:"独立和亲密可以并存，不必为她丢掉自己。", A:"没她我会有点提不起劲，不太习惯独处。", V:"我一个人也过得好，恋爱更像锦上添花。", F:"我以为自己不需要谁，一旦投入又患得患失。" } },

    { d:"shutdown", s:"和女朋友闹矛盾时，你最真实的处理方式是——",
      o:{ S:"我会找时机把话说开，一起解决。", A:"我受不了冷着，想尽快把感受讲清楚。", V:"我倾向先各自冷静，不想正面吵。", F:"一会儿追着要说法，一会儿又彻底不想理人。" } },
    { d:"shutdown", s:"关于“把真实情绪摊给她看”——",
      o:{ S:"我尽量坦诚，也愿意接住她的情绪。", A:"我藏不太住，一难受就想告诉她、要她回应。", V:"我习惯压着不说，觉得说了没必要。", F:"我有时突然倾诉很多，有时又长时间不回应。" } },
    { d:"shutdown", s:"当关系走到谈婚论嫁、变得特别“认真”时，你会——",
      o:{ S:"踏实，愿意一起规划未来。", A:"更想推进，好让她更确定我们的关系。", V:"会发慌，本能地想给自己留退路。", F:"我先热情规划，转头又怕承诺而冷下来。" } },
    { d:"shutdown", s:"你有多难把心里那扇门完全对她打开？",
      o:{ S:"我愿意敞开，也信她接得住。", A:"我恨不得对她多敞开一些。", V:"我心里总留一块，不太给任何人看。", F:"我反复在“想打开”和“又关上”之间。" } },
  ];

  /* =========================================================
     女生专属题库（对象：男朋友 / 他）——更贴近女生常见的心理
     ========================================================= */
  const BANK_FEMALE = [
    { d:"abandonment", s:"你喜欢他，但偶尔会冒出“他会不会哪天就不喜欢我了”的念头。",
      o:{ S:"偶尔闪过，但我不太当真，我信他。", A:"会，我常担心自己不够好，怕哪天被他落下。", V:"我很少往这想，感情里我习惯留点余地。", F:"我一边怕他走，一边又故意说反话、推开他。" } },
    { d:"abandonment", s:"当他忙于工作、联系比平时少时，你通常——",
      o:{ S:"正常安排自己的事，晚点再聊。", A:"会多看手机、胡思乱想，猜他是不是不在乎我了。", V:"我正好也忙自己的，不太爱一直粘着聊天。", F:"我先是不安，接着又赌气地忍着不主动找他。" } },
    { d:"abandonment", s:"关于“他会不会有一天喜欢上别人”——",
      o:{ S:"基本不担心，我们之间有信任。", A:"会有点怕，忍不住在意他和谁聊得近。", V:"我比较随缘，要走的我留不住。", F:"我很怕被背叛，却又不想显得我在查他。" } },
    { d:"abandonment", s:"当关系特别甜、他对你特别好时，你内心其实是——",
      o:{ S:"踏实开心，也相信自己值得被这样爱。", A:"很幸福，但会隐隐担心这种好不太长久。", V:"太甜时我反而有点不安，习惯给自己留退路。", F:"我既享受，又不敢相信它会属于我，忽冷忽热。" } },

    { d:"reassurance", s:"关于“需要他多频繁地表白、哄你、给安全感”——",
      o:{ S:"他说了我就信，我自己也能安心。", A:"我需要他经常说爱我、把我放在心上才踏实。", V:"我更看行动，天天嘴上确认对我没那么重要。", F:"我很想他主动哄我，又不好意思开口、怕显得太作。" } },
    { d:"reassurance", s:"你衡量“他到底爱不爱我”，更看重——",
      o:{ S:"长期的稳定和相互扶持。", A:"他有没有把我放在第一位、主动惦记我。", V:"我不太靠这些证明，各自独立也挺好。", F:"我很在意细节，又觉得靠细节证明很傻。" } },
    { d:"reassurance", s:"和他聊天时，如果他突然回复变短、语气变冷，你会——",
      o:{ S:"估计他忙，关心一句就好。", A:"立刻慌：是不是我说错话、他生气了？", V:"我也正好不想多聊，各干各的。", F:"嘴上说没事，心里别扭，也会赌气地回复变短、和他一样冷。" } },
    { d:"reassurance", s:"关于“主动说想他、主动撒娇示爱”——",
      o:{ S:"想说就说，不怕先开口。", A:"我很想说，又怕他嫌我黏、嫌我太主动。", V:"我不太习惯主动，这更像我的性格，而不是不想他。", F:"有时我热得不行，有时又故意冷着、等他先开口。" } },

    { d:"volatility", s:"和男朋友吵架后，你这一天大多在——",
      o:{ S:"缓一缓，然后找机会和他把话说开。", A:"反复回想细节、坐立不安，很想马上说开。", V:"我先不想提，等它自己过去，不爱翻旧账。", F:"一会儿急着解释，一会儿又赌气什么都不想说。" } },
    { d:"volatility", s:"为了不让关系闹僵，你会不会委屈自己、顺着他？",
      o:{ S:"我会让步，但也守住底线。", A:"我常压着真实想法去哄他，很怕冲突。", V:"我不爱委屈自己，也不喜欢他为我为难。", F:"我有时拼命顺着他，有时又突然爆发。" } },
    { d:"volatility", s:"当他压力大、变得沉默、不太说话时，你更接近——",
      o:{ S:"我给他空间，也留一句“需要我随时说”。", A:"我会不安地猜他怎么了，怕是他不爱我了。", V:"我尊重他的空间，也去做自己的事。", F:"我先凑上去关心，被他冷待后又赌气走开。" } },
    { d:"volatility", s:"在这段关系里，你的心情被他影响的程度——",
      o:{ S:"会受一些，但基本稳得住自己。", A:"他热情我就安心，他冷淡我就很没底。", V:"我不太被他左右，我有自己的节奏。", F:"我会在“很爱他”和“突然想放弃”之间摆动。" } },

    { d:"closeness", s:"当他很想黏着你、时刻想在一起时，你真实感受是——",
      o:{ S:"我挺享受，也乐于回应他的亲近。", A:"我巴不得多和他待在一起。", V:"太黏会让我想透口气，需要一点空间。", F:"我渴望他亲近，可贴太近又莫名想躲。" } },
    { d:"closeness", s:"关于“在他面前露出脆弱、哭或示弱”——",
      o:{ S:"需要时我愿意坦白，说了反而轻松。", A:"我很想让他懂我的软处，越坦诚越安心。", V:"我不太爱示弱，怕他觉得我不够独立。", F:"我既想被他看见真实的我，又怕一示弱被辜负。" } },
    { d:"closeness", s:"恋爱对你来说更像——",
      o:{ S:"两个各自完整的人一起往前走。", A:"是我生活的重心，想和他更紧密地融合。", V:"需要小心守住我个人空间和自由。", F:"我想要，却又不敢完全投入。" } },
    { d:"closeness", s:"当他认真地说“我很需要你”时，你往往——",
      o:{ S:"会安心地回应“我也需要你”。", A:"很受用，会加倍地回应他。", V:"会有点压力，本能地想拉开点距离。", F:"先被感动，转头又怕被需要太久、想撤。" } },

    { d:"selfreliance", s:"遇到难处、心情很差时，你通常——",
      o:{ S:"我愿意跟他说，也接受他的照顾。", A:"我第一时间想靠在他那儿，被他陪着才好起来。", V:"我习惯自己消化，怕给他添负担。", F:"我其实很想他陪，却又嘴硬说“不用你管”。" } },
    { d:"selfreliance", s:"对“在感情里依赖他”这件事——",
      o:{ S:"适度依赖很正常，互相需要才亲近。", A:"我希望能多依赖他，越不分彼此越好。", V:"我习惯靠自己，不太敢依赖别人。", F:"我很想依赖他，又怕失望，于是干脆自己扛。" } },
    { d:"selfreliance", s:"当他希望你们凡事以“我们”为重、要你多迁就时——",
      o:{ S:"我愿意协调，也在意两人的平衡。", A:"我乐意，本来就想多围着他转。", V:"我会抗拒，想守住自己的空间和节奏。", F:"我嘴上答应，心里却因被束缚而焦虑。" } },
    { d:"selfreliance", s:"关于“一个人能不能也过得很好”——",
      o:{ S:"独立和亲密并存，我不必为他丢掉自己。", A:"没他我会有点提不起劲，不太习惯独处。", V:"我一个人也很充实，恋爱更像锦上添花。", F:"我以为自己不需要恋爱，一旦投入又患得患失。" } },

    { d:"shutdown", s:"和男朋友闹矛盾时，你最真实的处理方式是——",
      o:{ S:"我会找时机把话说开，一起解决。", A:"我受不了冷着，想尽快把感受讲清楚。", V:"我倾向先各自冷静，不愿正面冲突。", F:"一会儿追着要说法，一会儿又彻底不想理他。" } },
    { d:"shutdown", s:"关于“把真实情绪摊给他看”——",
      o:{ S:"我尽量坦诚表达，也接得住他的情绪。", A:"我藏不住，一有情绪就想马上告诉他。", V:"我习惯压着不说，怕显得太情绪化。", F:"我有时突然倾吐很多，有时又长时间冷脸不回他。" } },
    { d:"shutdown", s:"当关系变得特别“认真”、谈到未来时，你会——",
      o:{ S:"踏实，愿意一起规划未来。", A:"更投入，想让未来早点确定。", V:"会发慌，本能地想抽离、给自己留退路。", F:"我先热情规划，转头又怕承诺而变冷、躲他。" } },
    { d:"shutdown", s:"你有多难对他“完全打开自己”？",
      o:{ S:"我愿意敞开，也信他接得住。", A:"我恨不得对他多敞开一些。", V:"我心里总有一块，不想给任何人看。", F:"我反复在“想敞开”和“又关上”之间切换。" } },
  ];

  const BANKS = { male: BANK_MALE, female: BANK_FEMALE };
  const PARTNER = { male: "女朋友", female: "男朋友" };
  const PRON = { male: "她", female: "他" };

  /* ---------- 类型解读（含画像关键词）---------- */
  const TYPES = {
    secure: { name:"安全型依恋", en:"Secure", word:"安稳的同行者",
      summary:"你能自在地靠近{t}，也能安然地做自己。既信任关系，也不怕独处。",
      deep:[["你在关系中的样子","多数时候你既坦诚又稳定：会表达需求，也听得懂{t}的感受，冲突对你不是威胁，而是沟通的机会。"],
            ["你的内在优势","稳定的自我价值感让你不必反复确认，也不靠疏离自保，这让你成为很多人眼中“相处起来很舒服”的伴侣。"]],
      advice:["把安全感传递出去，用言行一致继续为关系“充电”。","也允许自己偶尔不安，别因为“我本该很安全”而否定真实情绪。","留意{p}是否比你更易焦虑或回避，主动给予确认或空间。","继续经营自己的生活支点，独立与亲密并不冲突。"] },
    anxious: { name:"焦虑型依恋", en:"Anxious / Preoccupied", word:"投入的恋人",
      summary:"你爱得投入、渴望亲密，却容易被“{t}还爱我吗”的不安牵着走。",
      deep:[["你在关系中的样子","你对关系信号格外敏感：一点点冷淡容易被放大成被抛弃的担忧，于是你更用力地靠近、确认，有时甚至试探。"],
            ["你的内在优势","敏感让你体贴、共情力强，愿意为关系投入真心，也善于察觉{t}情绪的细微变化。"]],
      advice:["区分“事实”与“脑补”：不安升起时，先写下证据，再决定要不要沟通。","用直接表达替代试探，坦白告诉{p}“我有点想你、需要点确认”，比“作一下”更有效。","建立关系之外的支点，把精力分给朋友和爱好，降低对单一确认的依赖。","练习自我安抚：呼吸、散步、写情绪日记，给“被落下感”降温。"] },
    avoidant: { name:"回避型依恋", en:"Avoidant / Dismissing", word:"独立的守护者",
      summary:"你独立、理性，重视自我空间；当关系太近时，你会本能地后退、拉开距离。",
      deep:[["你在关系中的样子","你习惯靠自己处理情绪，面对过度靠近会不适，有时不自觉地用留距离、冷处理来保护自己。"],
            ["你的内在优势","独立和边界感让关系不至于窒息，你也能在风波中保持冷静，尊重彼此作为独立个体。"]],
      advice:["把“后退”说出来：感到窒息时别直接消失，告诉{p}“我需要点时间，不是不爱你”。","练习小步袒露：每天分享一个真实感受，脆弱是亲密的入口，不是软弱。","觉察理想化独处：当你开始放大{t}的缺点，问自己是否在用它回避靠近。","给“依赖”去污名化：适度依靠在乎你的人，并不会削弱你的力量。"] },
    ambivalent: { name:"矛盾型依恋", en:"Fearful / Ambivalent", word:"在靠近与退缩间摆动的恋人",
      summary:"你既渴望被爱，又害怕受伤，常在“想靠近”与“想逃开”之间反复拉扯。",
      deep:[["你在关系中的样子","较高的焦虑让你担心被落下，较高的回避又让你不敢全信——你的选择常在热络与冷战、投入与抽离之间摆动。"],
            ["你的内在优势","你对情感有深刻的感受力和觉察潜力，一旦学会稳定自己，能给予他人非常深厚、真挚的联结。"]],
      advice:["先接住自己的情绪：当又想靠近又想逃时，停下来做一次深呼吸，别在极端情绪下行动。","命名你的恐惧：是怕被丢下，还是怕被吞没？分清楚，才能对症沟通。","与{p}约定“安全边界”，给吵架设一个暂停机制，避免冲动时做决定。","这种拉扯常源于过往经历，必要时寻求专业陪伴，能帮你重建安全感。"] },
  };

  const STYLE_OPTS = ["S", "A", "V", "F"];
  const STYLE_TO_KEY = { S:"secure", A:"anxious", V:"avoidant", F:"ambivalent" };
  const N = 24;

  /* ---------- 画像素材 ---------- */
  const DIM_TAG = {
    abandonment:"害怕失去", reassurance:"需要被确认", volatility:"情绪投入深",
    closeness:"需要距离感", selfreliance:"习惯自己扛", shutdown:"遇事想先躲",
  };
  const DIM_EXP = {
    abandonment:"你比较在意{t}会不会离开，容易把距离感解读成危险信号",
    reassurance:"你需要更多“被爱”的证据，{t}的主动会让你安心很多",
    volatility:"关系里的起伏你记得很细，情绪容易被它牵动",
    closeness:"太黏太近会让你本能地想退开，你需要自己的空间",
    selfreliance:"你习惯自己消化情绪，不太愿意麻烦{t}",
    shutdown:"遇到矛盾时，你的第一反应是先躲一躲、冷处理",
  };

  /* ---------- 状态 ---------- */
  let gender = null, BANK = null;
  let answers = new Array(N).fill(null);
  let idx = 0, lastResult = null, advancing = false;

  const $ = (id) => document.getElementById(id);
  const views = { intro: $("view-intro"), quiz: $("view-quiz"), result: $("view-result"), history: $("view-history") };
  const gate = $("genderGate"), qBody = $("qBody");
  const optBox = $("optList");

  function fill(str) { return String(str).replace(/\{p\}/g, PARTNER[gender]).replace(/\{t\}/g, PRON[gender]); }

  /* ---------- 主题 ---------- */
  $("themeToggle").addEventListener("click", () => {
    const cur = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", cur);
    try { localStorage.setItem("ax-theme", cur); } catch (e) {}
  });

  /* ---------- 视图切换 ---------- */
  function show(name) {
    Object.values(views).forEach((v) => v.classList.remove("is-active"));
    views[name].classList.add("is-active");
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  /* ---------- 进入测评：先显示性别关卡 ---------- */
  $("startBtn").addEventListener("click", () => { gate.hidden = false; qBody.hidden = true; show("quiz"); });

  /* ---------- 性别分支选择 ---------- */
  document.querySelectorAll(".gchip").forEach((chip) => {
    chip.addEventListener("click", () => {
      gender = chip.dataset.g;
      BANK = BANKS[gender];
      answers = new Array(BANK.length).fill(null);
      idx = 0; lastResult = null;
      gate.hidden = true; qBody.hidden = false;
      paintQuestion();
    });
  });

  $("qTotal").textContent = N;

  /* ---------- 选项顺序：每题统一（安全→焦虑→回避→矛盾），不再打乱 ---------- */
  function optsFor() {
    return STYLE_OPTS.slice();
  }

  /* ---------- 题目渲染 ---------- */
  function paintQuestion() {
    const stage = $("qStage");
    stage.classList.remove("swap"); void stage.offsetWidth; stage.classList.add("swap");
    const q = BANK[idx];
    $("qText").textContent = fill(q.s);
    $("qDimTag").textContent = DIMS[q.d].name + " · 场景";
    $("qNow").textContent = idx + 1;
    $("progressFill").style.width = ((idx + 1) / BANK.length) * 100 + "%";

    optBox.innerHTML = "";
    optsFor(idx).forEach((style, pos) => {
      const b = document.createElement("button");
      b.type = "button"; b.className = "choice"; b.dataset.style = style;
      b.innerHTML = `<span class="k">${"ABCD"[pos]}</span><span class="ct">${fill(q.o[style])}</span>`;
      if (answers[idx] === style) b.classList.add("sel");
      b.addEventListener("click", () => choose(style, b));
      optBox.appendChild(b);
    });
    $("prevBtn").disabled = false;
    advancing = false;
  }

  function choose(style, btn) {
    if (advancing) return;
    advancing = true;
    answers[idx] = style;
    [...optBox.children].forEach((c) => c.classList.toggle("sel", c === btn));
    btn.classList.add("pop");
    setTimeout(() => { if (idx < BANK.length - 1) { idx++; paintQuestion(); } else finish(); }, 420);
  }

  $("prevBtn").addEventListener("click", () => { if (idx > 0) { idx--; paintQuestion(); } else { qBody.hidden = true; gate.hidden = false; } });
  $("skipBtn").addEventListener("click", () => { if (idx < BANK.length - 1) { idx++; paintQuestion(); } else finish(); });

  /* ---------- 键盘 1–4 / ← ---------- */
  document.addEventListener("keydown", (e) => {
    if (!views.quiz.classList.contains("is-active") || qBody.hidden || advancing) return;
    if (e.key === "ArrowLeft") { $("prevBtn").click(); return; }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4) { const b = optBox.children[n - 1]; if (b) b.click(); }
  });

  /* ---------- 评分（众数定类型，确定且稳定）---------- */
  function score() {
    const counts = { S: 0, A: 0, V: 0, F: 0 };
    const agg = {}; RADAR_ORDER.forEach((k) => (agg[k] = []));
    let answered = 0;
    BANK.forEach((q, i) => {
      const st = answers[i]; if (!st) return;
      answered++; counts[st]++; agg[q.d].push(SCORE[DIMS[q.d].side][st]);
    });
    const dimPct = {};
    RADAR_ORDER.forEach((k) => (dimPct[k] = agg[k].length ? Math.round(agg[k].reduce((a, b) => a + b, 0) / agg[k].length) : 40));
    const n = answered || 1;
    const anx = Math.round(((counts.A + counts.F) / n) * 100);
    const avo = Math.round(((counts.V + counts.F) / n) * 100);

    // 类型 = 出现最多的反应风格（众数）；并列时按 焦虑>回避>矛盾>安全 的确定性顺序，再按轴高低
    const ranked = STYLE_OPTS.slice().sort((x, y) =>
      (counts[y] - counts[x]) || (STYLE_OPTS.indexOf(x) - STYLE_OPTS.indexOf(y))
    );
    const top = ranked[0], second = ranked[1];
    let key = STYLE_TO_KEY[top];
    if (counts[top] === counts[second]) {
      const pair = [STYLE_TO_KEY[top], STYLE_TO_KEY[second]].sort();
      if (pair.join() === "avoidant,secure") key = avo >= anx ? "avoidant" : "secure";
      else if (pair.join() === "anxious,secure") key = anx >= avo ? "anxious" : "secure";
      else key = STYLE_TO_KEY[top]; // 涉及矛盾/回避等组合，保留高编号风格
    }
    return { dimPct, anx, avo, key, counts, answered };
  }

  function finish() { const s = score(); lastResult = s; pushHistory(s); $("backHistoryBtn").hidden = true; renderResult(s); show("result"); }

  /* ---------- 用户画像 ---------- */
  function persona(s) {
    const type = TYPES[s.key];
    const sorted = RADAR_ORDER.slice().sort((a, b) => s.dimPct[b] - s.dimPct[a]);
    const hi = sorted.filter((k) => s.dimPct[k] >= 55).slice(0, 2);
    const lo = sorted[sorted.length - 1];
    const anxPhrase = s.anx >= 65 ? "很容易被{t}的态度牵动情绪" : s.anx >= 40 ? "对关系里的信号比较敏感" : "情绪上相对稳，不太患得患失";
    const avoPhrase = s.avo >= 65 ? "需要较多个人空间，太近会让你想退" : s.avo >= 40 ? "在亲密和独立之间找平衡" : "不太怕依赖，愿意向{t}敞开";
    let portrait = `在感情里，你更像一个「${type.word}」。`;
    if (hi.length) portrait += `你最突出的两面是「${DIM_TAG[hi[0]]}」${hi[1] ? `和「${DIM_TAG[hi[1]]}」` : ""}：${fill(DIM_EXP[hi[0]])}${hi[1] ? `，同时${fill(DIM_EXP[hi[1]])}` : ""}。`;
    else portrait += `各维度都比较均衡，说明你在关系里不太走极端。`;
    portrait += `${fill(anxPhrase)}，而${fill(avoPhrase)}。`;
    if (s.dimPct[lo] <= 35) portrait += `相比之下，「${DIM_TAG[lo]}」不太是你。`;

    const tags = [];
    tags.push(type.name.replace("依恋", ""));
    hi.forEach((k) => tags.push(DIM_TAG[k]));
    if (s.anx < 40 && s.avo < 40) tags.push("情绪稳定");
    if (s.avo >= 60) tags.push("重视边界");
    if (s.anx >= 60) tags.push("共情投入");
    const uniq = [...new Set(tags)].slice(0, 5);
    return { portrait: fill(portrait), tags: uniq };
  }

  /* ---------- 结果渲染 ---------- */
  function renderResult(s) {
    const type = TYPES[s.key];
    $("typeName").textContent = type.name;
    $("typeEn").textContent = type.en;
    $("typeSummary").textContent = fill(type.summary);
    $("anxPct").textContent = s.anx + "%";
    $("avoPct").textContent = s.avo + "%";

    const p = persona(s);
    $("personaText").textContent = p.portrait;
    $("personaTags").innerHTML = p.tags.map((t) => `<span class="tag">${t}</span>`).join("");
    lastResult.portrait = p.portrait;
    lastResult.tags = p.tags;

    $("deepGrid").innerHTML = type.deep.map((b) => `<div class="deep-block"><h4><span class="dot"></span>${b[0]}</h4><p>${fill(b[1])}</p></div>`).join("");
    $("adviceList").innerHTML = type.advice.map((a, i) => `<li><span class="ai">${i + 1}</span><span>${fill(a)}</span></li>`).join("");
    $("dimList").innerHTML = RADAR_ORDER.map((k) => {
      const d = DIMS[k];
      return `<li class="dim-item"><div class="dim-top"><span class="dim-name">${d.name}<small>${d.desc}</small></span><span class="dim-val">${s.dimPct[k]}</span></div><div class="dim-bar"><i data-w="${s.dimPct[k]}"></i></div></li>`;
    }).join("");

    requestAnimationFrame(() => {
      $("anxBar").style.width = s.anx + "%"; $("avoBar").style.width = s.avo + "%";
      document.querySelectorAll(".dim-bar i").forEach((el) => (el.style.width = el.dataset.w + "%"));
    });
    drawRadar(s.dimPct);
    $("copyTip").textContent = "";
  }

  /* ---------- 雷达图 ---------- */
  function drawRadar(dimPct) {
    const canvas = $("radar");
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 340;
    canvas.width = size * dpr; canvas.height = size * dpr;
    canvas.style.width = size + "px"; canvas.style.height = size + "px";
    const ctx = canvas.getContext("2d"); ctx.scale(dpr, dpr);
    const cs = getComputedStyle(document.documentElement);
    const accent = cs.getPropertyValue("--accent").trim();
    const line = cs.getPropertyValue("--line").trim();
    const muted = cs.getPropertyValue("--muted").trim();
    const cx = size / 2, cy = size / 2, R = 108, ND = RADAR_ORDER.length;
    const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / ND;
    const pt = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];
    let t = 0;
    (function frame() {
      t = Math.min(t + 0.05, 1); const e = 1 - Math.pow(1 - t, 3);
      ctx.clearRect(0, 0, size, size);
      for (let ring = 1; ring <= 4; ring++) {
        ctx.beginPath();
        for (let i = 0; i <= ND; i++) { const [x, y] = pt(i % ND, (R * ring) / 4); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); }
        ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.stroke();
      }
      for (let i = 0; i < ND; i++) { const [x, y] = pt(i, R); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.strokeStyle = line; ctx.stroke(); }
      ctx.beginPath();
      RADAR_ORDER.forEach((k, i) => { const [x, y] = pt(i, (R * (dimPct[k] / 100)) * e); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
      ctx.closePath(); ctx.fillStyle = hexA(accent, 0.2); ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 2; ctx.stroke();
      RADAR_ORDER.forEach((k, i) => {
        const [x, y] = pt(i, (R * (dimPct[k] / 100)) * e);
        ctx.beginPath(); ctx.arc(x, y, 3.5, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
        const [lx, ly] = pt(i, R + 24);
        ctx.fillStyle = muted; ctx.font = "12px sans-serif";
        ctx.textAlign = Math.abs(lx - cx) < 12 ? "center" : lx > cx ? "left" : "right"; ctx.textBaseline = "middle";
        ctx.fillText(DIMS[k].name, lx, ly);
      });
      if (t < 1) requestAnimationFrame(frame);
    })();
  }
  function hexA(hex, a) { const h = hex.replace("#", ""); if (h.length !== 6) return hex; const n = parseInt(h, 16); return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`; }

  /* ---------- 复制结果 ---------- */
  $("copyBtn").addEventListener("click", () => {
    if (!lastResult) return;
    const s = lastResult, type = TYPES[s.key];
    const dims = RADAR_ORDER.map((k) => `${DIMS[k].name} ${s.dimPct[k]}`).join("　");
    const text =
`【依恋罗盘 · 恋爱依恋类型测评｜By Hanhanha】
我的类型：${type.name}（${type.en}）
${fill(type.summary)}
你的画像：${s.portrait || persona(s).portrait}
依恋焦虑 ${s.anx}% ｜ 依恋回避 ${s.avo}%
六维倾向：${dims}
${type.advice.map((a, i) => `${i + 1}. ${fill(a)}`).join("\n")}`;
    const tip = $("copyTip");
    const done = () => { tip.textContent = "结果已复制，快分享给朋友或记进备忘录 ❤"; };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(done).catch(() => fallbackCopy(text, done, tip));
    else fallbackCopy(text, done, tip);
  });
  function fallbackCopy(text, ok, tip) {
    const ta = document.createElement("textarea"); ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    try { document.execCommand("copy"); ok(); } catch (e) { tip.textContent = "复制失败，请手动选择文本复制。"; }
    document.body.removeChild(ta);
  }

  /* ---------- 分享卡片（纯 Canvas 手绘，适配深浅色）---------- */
  const shareCanvas = $("shareCanvas");
  function tok(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function isDark() { return document.documentElement.getAttribute("data-theme") === "dark"; }
  function roundRect(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  function wrapText(ctx, text, maxW) {
    const chars = Array.from(text), lines = []; let cur = "";
    for (const ch of chars) { const test = cur + ch; if (ctx.measureText(test).width > maxW && cur) { lines.push(cur); cur = ch; } else cur = test; }
    if (cur) lines.push(cur); return lines;
  }
  function drawRadarStatic(ctx, cx, cy, R, dimPct, accent, line, muted) {
    const ND = RADAR_ORDER.length;
    const ang = (i) => -Math.PI / 2 + (i * 2 * Math.PI) / ND;
    const pt = (i, r) => [cx + Math.cos(ang(i)) * r, cy + Math.sin(ang(i)) * r];
    for (let ring = 1; ring <= 4; ring++) { ctx.beginPath(); for (let i = 0; i <= ND; i++) { const [x, y] = pt(i % ND, R * ring / 4); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.strokeStyle = line; ctx.lineWidth = 1.5; ctx.stroke(); }
    for (let i = 0; i < ND; i++) { const [x, y] = pt(i, R); ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(x, y); ctx.strokeStyle = line; ctx.stroke(); }
    ctx.beginPath();
    RADAR_ORDER.forEach((k, i) => { const [x, y] = pt(i, R * dimPct[k] / 100); i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y); });
    ctx.closePath(); ctx.fillStyle = hexA(accent, 0.22); ctx.fill(); ctx.strokeStyle = accent; ctx.lineWidth = 3; ctx.stroke();
    RADAR_ORDER.forEach((k, i) => {
      const [x, y] = pt(i, R * dimPct[k] / 100); ctx.beginPath(); ctx.arc(x, y, 5, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
      const [lx, ly] = pt(i, R + 26); ctx.fillStyle = muted; ctx.font = "600 22px " + F; ctx.textAlign = Math.abs(lx - cx) < 14 ? "center" : (lx > cx ? "left" : "right"); ctx.textBaseline = "middle"; ctx.fillText(DIMS[k].name, lx, ly);
    });
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
  }

  const F = "'PingFang SC','Microsoft YaHei','Hiragino Sans GB',sans-serif";
  const SITE_URL = "hanhanha-114514.github.io/yilianluopan";
  function buildShareCard() {
    if (!lastResult) return null;
    const s = lastResult, type = TYPES[s.key];
    const W = 1080, H = 1440, P = 72;
    shareCanvas.width = W; shareCanvas.height = H;
    const ctx = shareCanvas.getContext("2d");
    const dark = isDark();
    const accent = tok("--accent"), accent2 = tok("--accent-2"), text = tok("--text"), muted = tok("--muted");
    const bg = dark ? "#16151a" : "#f7f7f9";
    const line = dark ? "rgba(255,255,255,0.10)" : "rgba(0,0,0,0.08)";
    const panel = dark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.72)";

    ctx.fillStyle = bg; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = hexA(accent, dark ? 0.18 : 0.10); ctx.beginPath(); ctx.arc(90, 120, 220, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = hexA(accent2, dark ? 0.14 : 0.08); ctx.beginPath(); ctx.arc(1000, 300, 180, 0, Math.PI * 2); ctx.fill();

    let y = P;
    ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
    ctx.fillStyle = accent; ctx.font = "700 34px " + F; ctx.fillText("♥ 依恋罗盘", P, y + 30);
    ctx.fillStyle = muted; ctx.font = "400 24px " + F; ctx.fillText("恋爱依恋类型测评", P, y + 64);
    const d = new Date();
    ctx.textAlign = "right"; ctx.fillStyle = muted; ctx.font = "400 22px " + F;
    ctx.fillText(d.getFullYear() + "." + String(d.getMonth() + 1).padStart(2, "0") + "." + String(d.getDate()).padStart(2, "0"), W - P, y + 30);
    ctx.textAlign = "left";

    y += 100; ctx.strokeStyle = line; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(P, y); ctx.lineTo(W - P, y); ctx.stroke();

    y += 64; ctx.fillStyle = accent; ctx.font = "600 26px " + F; ctx.fillText("你的依恋类型", P, y);
    y += 92; ctx.fillStyle = text; ctx.font = "800 76px " + F; ctx.fillText(type.name, P, y);
    y += 40; ctx.fillStyle = muted; ctx.font = "500 28px " + F; ctx.fillText(type.en, P, y);

    y += 40;
    const axH = 210; roundRect(ctx, P, y, W - P * 2, axH, 22); ctx.fillStyle = panel; ctx.fill(); ctx.strokeStyle = line; ctx.stroke();
    const ix = P + 34, barW = W - P * 2 - 68 - 120;
    let ay = y + 58;
    ctx.fillStyle = text; ctx.font = "600 28px " + F; ctx.fillText("依恋焦虑", ix, ay);
    ctx.fillStyle = accent; ctx.textAlign = "right"; ctx.fillText(s.anx + "%", W - P - 34, ay); ctx.textAlign = "left";
    ay += 22; roundRect(ctx, ix, ay, barW, 16, 8); ctx.fillStyle = line; ctx.fill(); roundRect(ctx, ix, ay, barW * s.anx / 100, 16, 8); ctx.fillStyle = accent; ctx.fill();
    ay += 64;
    ctx.fillStyle = text; ctx.font = "600 28px " + F; ctx.fillText("依恋回避", ix, ay);
    ctx.fillStyle = accent; ctx.textAlign = "right"; ctx.fillText(s.avo + "%", W - P - 34, ay); ctx.textAlign = "left";
    ay += 22; roundRect(ctx, ix, ay, barW, 16, 8); ctx.fillStyle = line; ctx.fill(); roundRect(ctx, ix, ay, barW * s.avo / 100, 16, 8); ctx.fillStyle = accent2; ctx.fill();
    y += axH + 40;

    const radarBox = 340;
    drawRadarStatic(ctx, P + radarBox / 2 + 30, y + radarBox / 2, 150, s.dimPct, accent, line, muted);
    const tagsX = P + radarBox + 90; let tx = tagsX, ty = y + 40;
    ctx.font = "600 24px " + F; ctx.textBaseline = "middle";
    (s.tags || []).forEach((tg) => {
      const w = ctx.measureText(tg).width + 34;
      if (tx + w > W - P) { tx = tagsX; ty += 56; }
      roundRect(ctx, tx, ty - 22, w, 44, 22); ctx.fillStyle = hexA(accent, dark ? 0.22 : 0.14); ctx.fill(); ctx.strokeStyle = hexA(accent, 0.4); ctx.lineWidth = 1; ctx.stroke();
      ctx.fillStyle = accent; ctx.textAlign = "left"; ctx.fillText(tg, tx + 17, ty + 1); tx += w + 12;
    });
    ctx.textBaseline = "alphabetic";
    y += radarBox + 30;

    ctx.fillStyle = text; ctx.font = "400 30px " + F; ctx.textAlign = "left";
    const pl = s.portrait ? wrapText(ctx, s.portrait, W - P * 2) : [];
    pl.slice(0, 3).forEach((ln, i) => { y += 48; ctx.fillText(i === 2 && pl.length > 3 ? ln.replace(/.$/, "…") : ln, P, y); });

    // 网址 CTA（居中胶囊）
    ctx.font = "700 30px " + F;
    const ctaText = "访问 · " + SITE_URL;
    const ctaW = ctx.measureText(ctaText).width + 64;
    const ctaX = (W - ctaW) / 2, ctaY = y + 40;
    roundRect(ctx, ctaX, ctaY, ctaW, 70, 35);
    ctx.fillStyle = hexA(accent, dark ? 0.22 : 0.14); ctx.fill();
    ctx.strokeStyle = hexA(accent, 0.5); ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = accent; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(ctaText, W / 2, ctaY + 36);
    ctx.textAlign = "left"; ctx.textBaseline = "alphabetic";

    ctx.strokeStyle = line; ctx.beginPath(); ctx.moveTo(P, H - 120); ctx.lineTo(W - P, H - 120); ctx.stroke();
    ctx.fillStyle = muted; ctx.font = "400 22px " + F; ctx.textAlign = "left"; ctx.fillText("依恋罗盘 · 自我探索工具，仅供参考，不构成诊断", P, H - 72);
    ctx.fillStyle = accent; ctx.font = "700 26px " + F; ctx.textAlign = "right"; ctx.fillText("by Hanhanha", W - P, H - 72);
    ctx.textAlign = "left";
    return shareCanvas;
  }

  function getBlob() {
    return new Promise((res) => {
      const c = buildShareCard(); if (!c) return res(null);
      if (c.toBlob) c.toBlob((b) => res(b), "image/png");
      else { const d = c.toDataURL("image/png"); const bin = atob(d.split(",")[1]); const arr = new Uint8Array(bin.length); for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); res(new Blob([arr], { type: "image/png" })); }
    });
  }
  function download(blob) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob);
    a.download = "依恋罗盘-" + TYPES[lastResult.key].name + ".png";
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 1500);
  }

  $("saveBtn").addEventListener("click", async () => {
    if (!lastResult) return;
    const tip = $("copyTip"); tip.textContent = "正在生成图片…";
    const blob = await getBlob();
    if (blob) { download(blob); tip.textContent = "图片已保存，可直接发给朋友或发到自媒体 ❤"; }
    else tip.textContent = "生成图片失败，请重试。";
  });

  $("shareBtn").addEventListener("click", async () => {
    if (!lastResult) return;
    const tip = $("copyTip"); tip.textContent = "正在准备分享…";
    const blob = await getBlob(); if (!blob) { tip.textContent = "生成图片失败，请重试。"; return; }
    const file = new File([blob], "依恋罗盘-" + TYPES[lastResult.key].name + ".png", { type: "image/png" });
    const data = { title: "依恋罗盘 · 恋爱依恋类型测评", text: "我的依恋类型是「" + TYPES[lastResult.key].name + "」，来测测你的吧！", files: [file] };
    if (navigator.canShare && navigator.canShare({ files: [file] }) && navigator.share) {
      try { await navigator.share(data); tip.textContent = "已唤起分享。"; }
      catch (err) { if (err && err.name !== "AbortError") { download(blob); tip.textContent = "分享未完成，已改为保存图片到本地。"; } }
    } else { download(blob); tip.textContent = "当前浏览器不支持图片分享，已改为下载，可手动发送。"; }
  });

  /* ---------- 过往结果（localStorage，仅本机可见）---------- */
  const HKEY = "ax-history";
  function loadHist() { try { return JSON.parse(localStorage.getItem(HKEY)) || []; } catch (e) { return []; } }
  function saveHist(list) { try { localStorage.setItem(HKEY, JSON.stringify(list.slice(0, 30))); } catch (e) {} }
  function fmtDate(ts) { const d = new Date(ts); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0") + " " + String(d.getHours()).padStart(2, "0") + ":" + String(d.getMinutes()).padStart(2, "0"); }
  function pushHistory(s) {
    const list = loadHist();
    list.unshift({ ts: Date.now(), gender, key: s.key, anx: s.anx, avo: s.avo, dimPct: s.dimPct, counts: s.counts, answered: s.answered });
    saveHist(list);
  }
  function renderHistory() {
    const list = loadHist(), ul = $("histList"), empty = $("histEmpty");
    $("histSub").textContent = list.length ? ("共 " + list.length + " 次记录 · 保存在本设备浏览器中，仅你自己可见。") : "保存在本设备浏览器中，仅你自己可见。";
    ul.innerHTML = "";
    if (!list.length) { empty.hidden = false; return; }
    empty.hidden = true;
    list.forEach((rec) => {
      const type = TYPES[rec.key];
      const li = document.createElement("li");
      li.className = "hist-item";
      li.innerHTML = '<div class="hi-main"><span class="hi-type">' + type.name + '</span><span class="hi-date">' + fmtDate(rec.ts) + ' · ' + (rec.gender === "male" ? "男生版" : "女生版") + '</span></div>' +
        '<div class="hi-axes"><span>焦虑 ' + rec.anx + '%</span><span>回避 ' + rec.avo + '%</span><span class="hi-go">查看 ›</span></div>';
      li.addEventListener("click", () => openHistoryResult(rec));
      ul.appendChild(li);
    });
  }
  function openHistoryResult(rec) {
    gender = rec.gender;
    lastResult = { dimPct: rec.dimPct, anx: rec.anx, avo: rec.avo, key: rec.key, counts: rec.counts, answered: rec.answered };
    renderResult(lastResult);
    $("backHistoryBtn").hidden = false;
    show("result");
  }

  $("historyBtn").addEventListener("click", () => { renderHistory(); show("history"); });
  $("backHistoryBtn").addEventListener("click", () => { renderHistory(); show("history"); });
  $("histBackBtn").addEventListener("click", () => show("intro"));
  $("histStartBtn").addEventListener("click", () => show("intro"));
  $("clearHistBtn").addEventListener("click", () => { let ok = true; try { ok = confirm("确定清空本设备上的所有历史记录吗？"); } catch (e) { ok = true; } if (ok) { saveHist([]); renderHistory(); } });

  $("restartBtn").addEventListener("click", () => {
    gender = null; BANK = null; answers = new Array(N).fill(null); idx = 0; lastResult = null;
    document.querySelectorAll(".gchip").forEach((c) => c.classList.remove("sel"));
    $("backHistoryBtn").hidden = true;
    $("anxBar").style.width = "0"; $("avoBar").style.width = "0";
    show("intro");
  });

  /* ---------- 主题切换重绘雷达 ---------- */
  new MutationObserver(() => {
    if (views.result.classList.contains("is-active") && lastResult) drawRadar(lastResult.dimPct);
  }).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });

  /* ---------- 启动 ---------- */
  try { const saved = localStorage.getItem("ax-theme"); if (saved) document.documentElement.setAttribute("data-theme", saved); } catch (e) {}
  window.addEventListener("load", () => setTimeout(() => $("boot").classList.add("done"), 450));
})();
