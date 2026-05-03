export interface Letter {
  char: string;
  example: string;
  phonetic: string;
}

export const ALPHABET: Letter[] = [
  { char: 'A', example: 'Apple', phonetic: '/eɪ/' },
  { char: 'B', example: 'Biscuit', phonetic: '/biː/' },
  { char: 'C', example: 'Chips', phonetic: '/siː/' },
  { char: 'D', example: 'Dormouse', phonetic: '/diː/' },
  { char: 'E', example: 'Elevator (Lift)', phonetic: '/iː/' },
  { char: 'F', example: 'Favourite', phonetic: '/ɛf/' },
  { char: 'G', example: 'Garage', phonetic: '/dʒiː/' },
  { char: 'H', example: 'Holiday', phonetic: '/eɪtʃ/' },
  { char: 'I', example: 'Ice cream', phonetic: '/aɪ/' },
  { char: 'J', example: 'Jelly', phonetic: '/dʒeɪ/' },
  { char: 'K', example: 'Kettle', phonetic: '/keɪ/' },
  { char: 'L', example: 'Lorry', phonetic: '/ɛl/' },
  { char: 'M', example: 'Marmalade', phonetic: '/ɛm/' },
  { char: 'N', example: 'Nappy', phonetic: '/ɛn/' },
  { char: 'O', example: 'Orange', phonetic: '/əʊ/' },
  { char: 'P', phonetic: '/piː/', example: 'Pavement' },
  { char: 'Q', phonetic: '/kjuː/', example: 'Queue' },
  { char: 'R', phonetic: '/ɑː/', example: 'Rubbish' },
  { char: 'S', phonetic: '/ɛs/', example: 'Sofa' },
  { char: 'T', phonetic: '/tiː/', example: 'Trolley' },
  { char: 'U', phonetic: '/juː/', example: 'Umbrella' },
  { char: 'V', phonetic: '/viː/', example: 'Vegetable' },
  { char: 'W', phonetic: '/ˈdʌbljuː/', example: 'Wellies' },
  { char: 'X', phonetic: '/ɛks/', example: 'Xylophone' },
  { char: 'Y', phonetic: '/waɪ/', example: 'Yoghurt' },
  { char: 'Z', phonetic: '/zɛd/', example: 'Zebra' },
];

export const IMERSIVE_SCENARIOS = [
  {
    id: 'cafe',
    title: '当地街角咖啡馆',
    description: '学习如何像伦敦人一样点一杯“澳白”和一块司康。',
    keyPhrases: [
      { phrase: 'Can I have a...', meaning: '我能要一个...吗', audio: 'Can I have a flat white, please?' },
      { phrase: 'To stay or to go?', meaning: '在店里吃还是带走？', audio: 'Is that for here or to take away?' },
      { phrase: 'Keep the change.', meaning: '不用找零了。', audio: 'Keep the change.' },
    ],
    dialogue: [
      { role: 'Barista', text: "Morning! What can I get for you today?" },
      { role: 'You', text: "Hello! Can I have a large flat white and a blueberry muffin, please?" },
      { role: 'Barista', text: "Sure thing. Would you like that warmed up?" },
      { role: 'You', text: "Yes, please. That would be lovely." },
      { role: 'Barista', text: "That'll be six pounds fifty, please." },
    ]
  },
  {
    id: 'pub',
    title: '传统英式酒吧',
    description: '掌握点啤酒的艺术，并开启一段关于天气的闲聊。',
    keyPhrases: [
      { phrase: 'A pint of...', meaning: '来一品脱...', audio: 'A pint of lager, please.' },
      { phrase: "It's my round.", meaning: '这一轮我请。', audio: "Don't worry, it's my round." },
      { phrase: 'Lovely weather we\'re having!', meaning: '今天天气真不错！', audio: "Lovely weather we're having, isn't it?" },
    ],
    dialogue: [
      { role: 'Bartender', text: "What are you having, mate?" },
      { role: 'You', text: "Could I have a pint of the local ale, please?" },
      { role: 'Bartender', text: "Coming right up. Anything else?" },
      { role: 'You', text: "No, that's it. Cheers!" },
    ]
  },
  {
    id: 'directions',
    title: '街头问路',
    description: '轻松应对伦敦或爱丁堡错综复杂的街道。',
    keyPhrases: [
      { phrase: 'Excuse me, do you know where...', meaning: '打扰一下，请问你知道...在哪吗', audio: 'Excuse me, do you know where the nearest Tube station is?' },
      { phrase: "You can't miss it.", meaning: '你不会错过的。', audio: "It's just around the corner, you can't miss it." },
      { phrase: 'Cheers for your help!', meaning: '谢谢你的帮忙！', audio: 'Cheers for your help, have a good one!' },
    ],
    dialogue: [
      { role: 'You', text: "Excuse me, I'm a bit lost. Is the British Museum far from here?" },
      { role: 'Stranger', text: "Oh, it's not too bad. Just carry on straight down this road." },
      { role: 'You', text: "Brilliant. Thank you so much!" },
      { role: 'Stranger', text: "No problem at all. Mind how you go!" },
    ]
  }
];

export const CATEGORIES = [
  {
    id: 'common',
    name: '常用表达',
    items: [
      { english: 'Cheers!', pinyin: '谢谢 / 干杯', note: 'Very common British way to say thank you or goodbye.' },
      { english: 'Fancy a cuppa?', pinyin: '想喝杯茶吗？', note: 'A classic British invitation for tea.' },
      { english: "I'm chuffed to bits.", pinyin: '我非常高兴。', note: "'Chuffed' means very pleased and proud." },
      { english: "It's bucketing down.", pinyin: '雨下得很大。', note: 'Raining very hard.' },
      { english: "That's brilliant!", pinyin: '太棒了！', note: "Often used instead of 'awesome' or 'great'." },
      { english: "Bob's your uncle!", pinyin: '易如反掌 / 就这么简单。', note: "Used to say that something is finished or easily achieved." },
      { english: "Pulling my leg.", pinyin: '开我玩笑。', note: "To tease someone." },
      { english: "Ta!", pinyin: '谢谢！', note: "Very short, informal version of thank you." },
    ]
  },
  {
    id: 'slang',
    name: '俚语习语',
    items: [
      { english: "Knackered", pinyin: "精疲力竭", note: "Extremely tired. 'I'm absolutely knackered after that walk.'" },
      { english: "Gutted", pinyin: "非常失望", note: "Deeply disappointed. 'I was gutted when they lost.'" },
      { english: "Gobsmacked", pinyin: "目瞪口呆", note: "Utterly shocked or surprised." },
      { english: "Dodgy", pinyin: "可疑的 / 质量差的", note: "Suspicious or of low quality. 'A dodgy area' or 'a dodgy sandwich'." },
      { english: "Quid", pinyin: "英镑 (俚语)", note: "One pound sterling. 'Can you lend me five quid?'" },
      { english: "A skive", pinyin: "逃学 / 旷工", note: "To avoid work or school. 'He's having a skive today.'" },
      { english: "Posh", pinyin: "时髦的 / 高档的", note: "Upper class or elegant. 'A very posh restaurant.'" },
    ]
  },
  {
    id: 'social',
    name: '社交礼仪',
    items: [
      { english: "Pardon?", pinyin: "请再说一遍？", note: "Polite way to ask someone to repeat themselves." },
      { english: "I'm dreadfully sorry.", pinyin: "非常抱歉。", note: "A more formal, very British way to apologize." },
      { english: "Would you mind...?", pinyin: "你介意...吗？", note: "The standard polite way to ask for a favour." },
      { english: "Mind how you go!", pinyin: "慢走 / 路上小心！", note: "A friendly way to say goodbye." },
      { english: "Lovely to meet you.", pinyin: "很高兴见到你。", note: "Standard polite greeting." },
    ]
  },
  {
    id: 'food',
    name: '饮食文化',
    items: [
      { english: 'Chips', pinyin: '薯条', note: 'In US English, these are "fries".' },
      { english: 'Crisps', pinyin: '薯片', note: 'In US English, these are "chips".' },
      { english: 'Take away', pinyin: '外卖', note: 'US: Take out.' },
      { english: 'Bangers and Mash', pinyin: '香肠和土豆泥', note: 'A classic British comfort food.' },
      { english: 'Pudding', pinyin: '甜点', note: 'General term for dessert in the UK.' },
      { english: 'Aubergine', pinyin: '茄子', note: 'US: Eggplant.' },
      { english: 'Digestive biscuit', pinyin: '消化饼干', note: 'A very popular British semi-sweet biscuit.' },
    ]
  },
  {
    id: 'travel',
    name: '出行生活',
    items: [
      { english: 'The Tube', pinyin: '伦敦地铁', note: "The London Underground system." },
      { english: 'Lift', pinyin: '电梯', note: 'US: Elevator.' },
      { english: 'Motorway', pinyin: '高速公路', note: 'US: Highway.' },
      { english: 'Pavement', pinyin: '人行道', note: 'US: Sidewalk.' },
      { english: 'Zebra crossing', pinyin: '斑马线', note: 'Pedestrian crossing.' },
      { english: 'Lorry', pinyin: '卡车', note: 'US: Truck.' },
      { english: 'Roundabout', pinyin: '环岛', note: 'Very common in British road systems.' },
    ]
  }
];
