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
     ========================================================= */
  const BANK_MALE = [
    { d:"abandonment", s:"你其实很喜欢女朋友，但一个人或她晚回消息时，你心里偶尔会冒出“她会不会哪天就不需要我了”。这种念头——",
      o:{ S:"很少这样想，我比较相信她不会走。", A:"会，我常怕自己不够好、迟早被她抛下。", V:"我不太想这些，她走不走我都行。", F:"我一边怕她离开，一边又故意冷淡、先推开她。" } },
    { d:"abandonment", s:"当她出差或与闺蜜外出、一整天联系不多时，你通常——",
      o:{ S:"正常过自己的日子，晚上再聊就好。", A:"反复看手机、连环发消息，忍不住想知道她在干嘛。", V:"反而清静，我本来就不爱时刻报备。", F:"我从担心变成赌气，她找我我也拖着不回。" } },
    { d:"abandonment", s:"对“她有一天可能爱上别人”这件事，你更接近——",
      o:{ S:"基本不担心，我们之间有信任。", A:"挺怕的，有时会想翻她手机、追问她的行踪。", V:"无所谓，她要变心我也留不住。", F:"我很怕被背叛，却又装作不在意、故意疏远她。" } },
    { d:"abandonment", s:"当你俩关系特别顺、她对你特别好时，你内心深处其实是——",
      o:{ S:"踏实开心，也相信自己值得被这样对待。", A:"太高兴了，但隐隐担心这份好命不长、随时被收回。", V:"顺得让我有点不安，反而想自己先撤。", F:"我既享受她的付出，又不敢相信是真的，忽冷忽热。" } },

    { d:"reassurance", s:"关于“需要她多频繁地表达爱意、哄你”——",
      o:{ S:"她说了我就信，我自己也能安心。", A:"我需要她经常表白、时刻把我放在心上才踏实。", V:"我看行动，不喜欢天天嘴上确认。", F:"我很想她主动哄我，又不好意思开口、怕没面子。" } },
    { d:"reassurance", s:"你衡量“她到底爱不爱我”，更看重——",
      o:{ S:"长期的稳定相处和相互扶持。", A:"她有没有秒回、主动、把我排在第一位。", V:"我不靠这些证明，各自独立也挺好。", F:"我很在意这些小细节，又觉得靠这些证明很可笑。" } },
    { d:"reassurance", s:"和她聊天时，如果她突然回复变短、语气变冷，你会——",
      o:{ S:"估计她忙或累了，关心一句就好。", A:"立刻慌：是不是我说错话、她生气了？", V:"随便她，我也正好不想多聊。", F:"我先焦虑地追问，追问不出就赌气不理她。" } },
    { d:"reassurance", s:"关于“主动说想她、主动示爱”——",
      o:{ S:"想说就说，不怕先开口。", A:"我特别想说，又怕她嫌我太黏。", V:"男生不必太主动，谁先认真谁被动。", F:"有时我热烈得不行，有时又死活不肯先表态。" } },

    { d:"volatility", s:"和女朋友吵架后，你这一天大多在——",
      o:{ S:"缓一缓，然后想着怎么把事谈开。", A:"反复回放细节、坐立不安，总想马上和好。", V:"睡一觉就过去了，不爱翻旧账。", F:"我先急着解释，接着又烦到什么都不想说。" } },
    { d:"volatility", s:"为了不让关系闹僵，你会不会委屈自己、顺着她？",
      o:{ S:"我会让步，但也守住自己的底线。", A:"我经常压着真实想法去哄她，很怕冲突。", V:"我不爱委屈自己，也讨厌她为我为难。", F:"我一会儿拼命顺着她，一会儿又突然爆发。" } },
    { d:"volatility", s:"当她情绪化、突然对你发小脾气时，你更接近——",
      o:{ S:"我尽量稳住，先听她说，再一起想办法。", A:"我一下就紧张，赶紧低头哄她，怕她不爱我。", V:"我觉得没必要，先冷处理让她自己静。", F:"我先是小心翼翼哄，哄不好又突然发火冷战。" } },
    { d:"volatility", s:"在这段关系里，你的心情被她影响有多大？",
      o:{ S:"会受一点，但基本能稳住自己。", A:"她开心我就上天堂，她不理我我一整天废掉。", V:"我不太被她左右，我有自己的节奏。", F:"我在“特别在乎她”和“突然什么都不想管”之间反复摆。" } },

    { d:"closeness", s:"当她很想黏着你、时刻想跟你在一起时，你的真实感受是——",
      o:{ S:"我挺享受，也乐于回应她的亲近。", A:"太好了，我巴不得跟她分分秒秒在一起。", V:"我会下意识想透口气，太黏让我发慌。", F:"我渴望她黏我，可贴太近又莫名想躲。" } },
    { d:"closeness", s:"关于“在她面前露出脆弱、示弱甚至哭”——",
      o:{ S:"需要时我愿意坦白，说了反而松一口气。", A:"我其实很想让她懂我的软处，越坦诚越安心。", V:"我不太会示弱，怕她觉得我不够可靠。", F:"我既希望她看见真实的我，又怕一示弱就被看轻。" } },
    { d:"closeness", s:"恋爱对你来说更像——",
      o:{ S:"两个各自完整的人一起往前走。", A:"是我整个生活的重心，想跟她融为一体。", V:"是对我个人空间和自由的一点挤压。", F:"我想要，却又不敢完全交出去。" } },
    { d:"closeness", s:"当她认真地说“我很需要你”时，你往往——",
      o:{ S:"会安心地回应“我也需要你”。", A:"特别受用，会加倍黏回去、表白。", V:"本能地有点压力，甚至开始挑她的毛病。", F:"先是被感动，转头又担心被需要太久、想撤。" } },

    { d:"selfreliance", s:"工作压力大、心情很差的时候，你通常——",
      o:{ S:"我愿意跟女朋友说，也接受她的照顾。", A:"我第一时间想靠在她那儿，被她陪着才好起来。", V:"我习惯自己扛、自己消化，不想麻烦谁。", F:"我其实很想她陪，却又硬撑说“没事，你不用管”。" } },
    { d:"selfreliance", s:"对“在感情里依赖她”这件事——",
      o:{ S:"适度依赖很正常，互相需要才亲近。", A:"我特别希望能多依赖她，越不分彼此越好。", V:"凡事还是得靠自己，靠别人不太踏实。", F:"我很想依赖她，又怕依赖后失望，于是干脆自己扛。" } },
    { d:"selfreliance", s:"当她希望你们凡事以“我们”为重、要你推掉一些个人安排时——",
      o:{ S:"我愿意协调，也在意两个人的平衡。", A:"我乐意，我本来就想围着她转。", V:"我会抗拒，想守住自己的爱好和圈子。", F:"我嘴上答应，心里却因被束缚而烦躁、偷偷反抗。" } },
    { d:"selfreliance", s:"关于“该不该离不开对象”，你更接近——",
      o:{ S:"独立和亲密可以并存，不必为她丢掉自己。", A:"没她我真提不起劲，一个人待着很难受。", V:"我一个人照样过得好，恋爱只是锦上添花。", F:"我以为自己不需要谁，可一旦投入又患得患失。" } },

    { d:"shutdown", s:"和女朋友闹矛盾时，你最真实的处理方式是——",
      o:{ S:"我会找时间把话说开，一起解决。", A:"我受不了冷战，想当场把感受都讲清楚。", V:"我倾向先各自冷静，不想吵、自己静静。", F:"我一会儿追着她要说法，一会儿又彻底闭嘴不理人。" } },
    { d:"shutdown", s:"关于“把真实情绪摊给她看”——",
      o:{ S:"我尽量坦诚，也愿意接住她的情绪。", A:"我藏不住，一难受就想马上告诉她、要她回应。", V:"我习惯压着不说，觉得说了很软、没必要。", F:"我有时突然倾诉很多，有时又长时间冷着脸不回她。" } },
    { d:"shutdown", s:"当关系走到谈婚论嫁、变得特别“认真”时，你会不会突然想逃？",
      o:{ S:"不会，认真让关系更踏实。", A:"我反而更想推进，好让她更确定我。", V:"会，一旦太认真我就发慌、想往后撤。", F:"我先热情地规划未来，转头又怕承诺而冷下来、躲她。" } },
    { d:"shutdown", s:"你有多难把心里那扇门完全对女朋友打开？",
      o:{ S:"我愿意敞开，也信她接得住。", A:"我恨不得对她毫无保留。", V:"我心底总留一块不给任何人，包括她。", F:"我反复在“想打开”和“又关上”之间拉扯。" } },
  ];

  /* =========================================================
     女生专属题库（对象：男朋友 / 他）
     ========================================================= */
  const BANK_FEMALE = [
    { d:"abandonment", s:"你其实很喜欢男朋友，但一个人或他忙起来时，你心里偶尔会冒出“他会不会哪天就不喜欢我了”。这种念头——",
      o:{ S:"很少这样想，比较相信他不会走。", A:"会，我常怕自己不够好、哪天被他抛下。", V:"我不太纠结这个，他来去我都还行。", F:"我一边怕他离开，一边又故意作、先推开他。" } },
    { d:"abandonment", s:"当他忙于工作、一整天联系不多时，你通常——",
      o:{ S:"正常安排自己的事，晚上再聊就好。", A:"反复看手机、胡思乱想，怕他是不是不在乎我了。", V:"反而清静，我本来也不爱一直粘着聊天。", F:"我从担心变成赌气，他找我我也拖着不回。" } },
    { d:"abandonment", s:"对“他有一天可能喜欢上别人”这件事，你更接近——",
      o:{ S:"基本不担心，我们之间有信任。", A:"挺怕的，有时会想看他手机、在意他和谁聊。", V:"无所谓，他要变心我也留不住。", F:"我很怕被背叛，却又装作大度、故意疏远他。" } },
    { d:"abandonment", s:"当你俩关系特别甜、他对你特别好时，你内心深处其实是——",
      o:{ S:"踏实开心，也相信自己值得被这样爱。", A:"太幸福了，但我总怕这种好随时会被收回。", V:"甜得让我不安，反而想自己先冷一点。", F:"我既享受他的好，又不敢相信属于我，忽冷忽热。" } },

    { d:"reassurance", s:"关于“需要他多频繁地表白、哄你、给安全感”——",
      o:{ S:"他说了我就信，我自己也能安心。", A:"我需要他经常说爱我、把我放在心上才踏实。", V:"看行动就行，天天嘴上确认让我很烦。", F:"我很想他主动哄我，又不好意思开口、怕显得太作。" } },
    { d:"reassurance", s:"你衡量“他到底爱不爱我”，更看重——",
      o:{ S:"长期的稳定和相互扶持。", A:"他有没有秒回、主动、把我放在第一位。", V:"我不靠这些证明，各自独立也挺好。", F:"我很在意这些细节，又觉得靠这些证明很可笑。" } },
    { d:"reassurance", s:"和他聊天时，如果他突然回复变短、语气变冷，你会——",
      o:{ S:"估计他忙，关心一句就好。", A:"立刻慌：是不是我说错话、他生气了？", V:"随便他，我也正好不想多聊。", F:"我先焦虑地追问，问不出就赌气不理他。" } },
    { d:"reassurance", s:"关于“主动说想他、主动撒娇示爱”——",
      o:{ S:"想说就说，不怕先开口。", A:"我很想说，又怕他嫌我黏、嫌我太主动。", V:"不必太主动，谁先认真谁被动。", F:"有时我热得不行，有时又故意高冷、绝不先表态。" } },

    { d:"volatility", s:"和男朋友吵架后，你这一天大多在——",
      o:{ S:"缓一缓，然后想着怎么把话说开。", A:"反复回放细节、坐立不安，总想马上和好。", V:"睡一觉就过去了，不爱翻旧账。", F:"我先急着要解释，接着又烦到什么都不想说。" } },
    { d:"volatility", s:"为了不让关系闹僵，你会不会委屈自己、顺着他？",
      o:{ S:"我会让步，但也守住底线。", A:"我常压着真实想法去哄他，很怕冲突。", V:"我不爱委屈自己，也不喜欢他为我为难。", F:"我一会儿拼命顺着他，一会儿又突然爆发。" } },
    { d:"volatility", s:"当他压力大、变得沉默、不太说话时，你更接近——",
      o:{ S:"我给他空间，也留一句“需要我随时说”。", A:"我会不安地追问他怎么了，怕是他不爱我了。", V:"我不管他，各自冷静，我也做自己的事。", F:"我先小心翼翼凑上去，被他冷待后又赌气走开。" } },
    { d:"volatility", s:"在这段关系里，你的心情被他影响有多大？",
      o:{ S:"会受一点，但基本稳得住自己。", A:"他热情我就安心，他冷淡我一整天都塌了。", V:"我不太被他左右，我有自己的节奏。", F:"我在“特别爱他”和“突然想放弃一切”之间反复摆。" } },

    { d:"closeness", s:"当他很想黏着你、时刻想跟你在一起时，你真实感受是——",
      o:{ S:"我挺享受，也乐于回应他的亲近。", A:"太好了，我巴不得跟他分分秒秒在一起。", V:"我会下意识想透口气，太黏让我发慌。", F:"我渴望他黏我，可贴太近又莫名想躲。" } },
    { d:"closeness", s:"关于“在他面前露出脆弱、哭或示弱”——",
      o:{ S:"需要时我愿意坦白，说了反而松一口气。", A:"我很想让他懂我的软处，越坦诚越安心。", V:"我不太爱示弱，怕他觉得我不够独立。", F:"我既想被他看见真实的我，又怕一示弱被辜负。" } },
    { d:"closeness", s:"恋爱对你来说更像——",
      o:{ S:"两个各自完整的人一起往前走。", A:"是我生活的重心，想跟他融为一体。", V:"是对我个人空间和自由的一点挤压。", F:"我想要，却又不敢完全投入。" } },
    { d:"closeness", s:"当他认真地说“我很需要你”时，你往往——",
      o:{ S:"会安心地回应“我也需要你”。", A:"特别受用，加倍地回应、表白。", V:"本能地有点压力，甚至开始挑他的毛病。", F:"先是被感动，转头又怕被需要太久、想撤。" } },

    { d:"selfreliance", s:"遇到难处、心情很差的时候，你通常——",
      o:{ S:"我愿意跟男朋友说，也接受他的照顾。", A:"我第一时间想靠在他那儿，被他陪着才好起来。", V:"我习惯自己消化，不想给他添负担。", F:"我其实很想他陪，却又嘴硬说“不用你管”。" } },
    { d:"selfreliance", s:"对“在感情里依赖他”这件事——",
      o:{ S:"适度依赖很正常，互相需要才亲近。", A:"我特别希望能多依赖他，越不分彼此越好。", V:"靠别人不安全，我还是习惯凡事靠自己。", F:"我很想依赖他，又怕失望，于是干脆自己扛。" } },
    { d:"selfreliance", s:"当他希望你们凡事以“我们”为重、要你多迁就时——",
      o:{ S:"我愿意协调，也在意两人的平衡。", A:"我乐意，我本来就想围着他转。", V:"我会抗拒，想守住自己的空间和节奏。", F:"我嘴上答应，心里却因被束缚而焦虑、忽冷忽热。" } },
    { d:"selfreliance", s:"关于“一个人能不能也过得很好”，你更接近——",
      o:{ S:"独立和亲密并存，我不必为他丢掉自己。", A:"没他我就提不起劲，独处让我很难受。", V:"我一个人也很充实，恋爱只是锦上添花。", F:"我以为自己不需要恋爱，可一旦投入又患得患失。" } },

    { d:"shutdown", s:"和男朋友闹矛盾时，你最真实的处理方式是——",
      o:{ S:"我会找时机把话说开，一起解决。", A:"我受不了冷着，想当场把感受讲清楚。", V:"我倾向先各自冷静，不愿正面冲突。", F:"我一会儿追着要说法，一会儿又彻底不想理他。" } },
    { d:"shutdown", s:"关于“把真实情绪摊给他看”——",
      o:{ S:"我尽量坦诚表达，也接得住他的情绪。", A:"我藏不住，一有情绪就想马上告诉他。", V:"我习惯压着不说，怕显得太情绪化。", F:"我有时突然倾吐很多，有时又长时间冷脸不回他。" } },
    { d:"shutdown", s:"当关系变得特别“认真”、谈到未来时，你会不会突然想拉开距离？",
      o:{ S:"不会，认真让关系更踏实。", A:"我反而更投入，想让未来早点确定。", V:"会，一旦太认真我就想抽离、给自己留退路。", F:"我先热情规划，转头又因怕承诺而变冷、躲他。" } },
    { d:"shutdown", s:"你有多难对男朋友“完全打开自己”？",
      o:{ S:"我愿意敞开，也信他接得住。", A:"我恨不得对他毫无保留。", V:"我心里总有一块不想给任何人看。", F:"我反复在“想敞开”和“又关上”之间切换。" } },
  ];

  const BANKS = { male: BANK_MALE, female: BANK_FEMALE };
  const PARTNER = { male: "女朋友", female: "男朋友" };
  const PRON = { male: "她", female: "他" };

  /* ---------- 类型解读（按性别给代词）---------- */
  const TYPES = {
    secure: { name:"安全型依恋", en:"Secure",
      summary:"你能自在地靠近{t}，也能安然地做自己。既信任关系，也不怕独处。",
      deep:[["你在关系中的样子","从你的选择里，多数时候你既坦诚又稳定：会表达需求，也听得懂对方的感受，冲突对你不是威胁，而是沟通的机会。"],
            ["你的内在优势","稳定的自我价值感让你不必反复确认，也不靠疏离自保，这让你成为很多人眼中“相处起来很舒服”的伴侣。"]],
      advice:["把安全感传递出去，用言行一致继续为关系“充电”。","也允许自己偶尔不安，别因为“我本该很安全”而否定真实情绪。","留意{p}是否比你更易焦虑或回避，主动给予确认或空间。","继续经营自己的生活支点，独立与亲密并不冲突。"] },
    anxious: { name:"焦虑型依恋", en:"Anxious / Preoccupied",
      summary:"你爱得投入、渴望亲密，却容易被“{t}还爱我吗”的不安牵着走。",
      deep:[["你在关系中的样子","你的选项透露出对关系信号的高度敏感：一点点冷淡会被放大成被抛弃的恐惧，于是你更用力地靠近、确认，有时甚至试探。"],
            ["你的内在优势","敏感让你格外体贴、共情力强，愿意为关系投入真心，也善于察觉对方情绪的细微变化。"]],
      advice:["区分“事实”与“脑补”：不安升起时，先写下证据，再决定要不要沟通。","用直接表达替代试探，坦白告诉{p}“我有点想你、需要点确认”，比“作一下”更有效。","建立关系之外的支点，把精力分给朋友和爱好，降低对单一确认的依赖。","练习自我安抚：呼吸、散步、写情绪日记，给“被抛弃感”降温。"] },
    avoidant: { name:"回避型依恋", en:"Avoidant / Dismissing",
      summary:"你独立、理性，重视自我空间；当关系太近时，你会本能地后退、拉开距离。",
      deep:[["你在关系中的样子","你的选择显示出对亲近的克制：习惯靠自己处理情绪，面对过度靠近会不适，甚至不自觉地用挑毛病、冷处理来维持距离。"],
            ["你的内在优势","独立和边界感让关系不至于窒息，你也能在风波中保持冷静，尊重彼此作为独立个体。"]],
      advice:["把“后退”说出来：感到窒息时别直接消失，告诉{p}“我需要点时间，不是不爱你”。","练习小步袒露：每天分享一个真实感受，脆弱是亲密的入口，不是软弱。","觉察理想化独处：当你开始放大对方缺点，问自己是否在用它回避靠近。","给“依赖”去污名化：适度依靠在乎你的人，并不会削弱你的力量。"] },
    fearful: { name:"混乱型依恋", en:"Fearful / Disorganized",
      summary:"你既渴望被爱，又害怕受伤，常在“想靠近”与“想逃开”之间反复拉扯。",
      deep:[["你在关系中的样子","高焦虑让你担心被抛弃，高回避又让你不敢信任——你的选择常在热络与冷战、投入与抽离之间剧烈摆动。"],
            ["你的内在优势","你对情感有深刻的感受力和觉察潜力，一旦学会稳定自己，能给予他人非常深厚、真挚的联结。"]],
      advice:["先接住自己的情绪：当又想靠近又想逃时，停下来做一次深呼吸，别在极端情绪下行动。","命名你的恐惧：是怕被丢下，还是怕被吞没？分清楚，才能对症沟通。","与{p}约定“安全边界”，给吵架设一个暂停机制，避免冲动时做决定。","这种拉扯常源于过往经历，必要时寻求专业咨询，能陪你重建安全感。"] },
  };

  const THRESHOLD = 50;
  const STYLE_OPTS = ["S", "A", "V", "F"];
  const N = 24;

  /* ---------- 状态 ---------- */
  let gender = null;          // 'male' | 'female'
  let BANK = null;            // 当前分支题库
  let answers = new Array(N).fill(null);
  let idx = 0;
  let lastResult = null;
  let advancing = false;

  const $ = (id) => document.getElementById(id);
  const views = { intro: $("view-intro"), quiz: $("view-quiz"), result: $("view-result") };
  const gate = $("genderGate"), qBody = $("qBody");

  function fill(str) {
    return String(str).replace(/\{p\}/g, PARTNER[gender]).replace(/\{t\}/g, PRON[gender]);
  }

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
  $("startBtn").addEventListener("click", () => {
    gate.hidden = false; qBody.hidden = true;
    show("quiz");
  });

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
  const optBox = $("optList");

  /* ---------- 选项位置轮换 ---------- */
  function optsFor(qi) {
    const start = qi % 4, arr = [];
    for (let k = 0; k < 4; k++) arr.push(STYLE_OPTS[(start + k) % 4]);
    return arr;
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
    setTimeout(() => {
      if (idx < BANK.length - 1) { idx++; paintQuestion(); }
      else finish();
    }, 420);
  }

  $("prevBtn").addEventListener("click", () => {
    if (idx > 0) { idx--; paintQuestion(); }
    else { qBody.hidden = true; gate.hidden = false; }
  });
  $("skipBtn").addEventListener("click", () => {
    if (idx < BANK.length - 1) { idx++; paintQuestion(); } else finish();
  });

  /* ---------- 键盘 1–4 / ← ---------- */
  document.addEventListener("keydown", (e) => {
    if (!views.quiz.classList.contains("is-active") || qBody.hidden || advancing) return;
    if (e.key === "ArrowLeft") { $("prevBtn").click(); return; }
    const n = parseInt(e.key, 10);
    if (n >= 1 && n <= 4) { const b = optBox.children[n - 1]; if (b) b.click(); }
  });

  /* ---------- 评分 ---------- */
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
    let key = "secure";
    if (anx >= THRESHOLD && avo >= THRESHOLD) key = "fearful";
    else if (anx >= THRESHOLD) key = "anxious";
    else if (avo >= THRESHOLD) key = "avoidant";
    return { dimPct, anx, avo, key, counts, answered };
  }

  function finish() { const s = score(); lastResult = s; renderResult(s); show("result"); }

  /* ---------- 结果渲染 ---------- */
  function renderResult(s) {
    const type = TYPES[s.key];
    $("typeName").textContent = type.name;
    $("typeEn").textContent = type.en;
    $("typeSummary").textContent = fill(type.summary);

    $("anxPct").textContent = s.anx + "%";
    $("avoPct").textContent = s.avo + "%";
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

  $("restartBtn").addEventListener("click", () => {
    gender = null; BANK = null; answers = new Array(N).fill(null); idx = 0; lastResult = null;
    document.querySelectorAll(".gchip").forEach((c) => c.classList.remove("sel"));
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
