// Full 24-Lesson Curriculum Map — 北师大版四年级下册数学 × 奥林匹斯数理秘典

export const SCHOLAR_RANKS = [
  { min: 0, title: '雅典见习生', latin: 'NOVICE OF ATHENS' },
  { min: 4, title: '星盘观测者', latin: 'ASTROLABE OBSERVER' },
  { min: 10, title: '几何哲人', latin: 'GEOMETRIC PHILOSOPHER' },
  { min: 17, title: '神殿大祭司', latin: 'HIGH SCHOLAR OF DELPHI' },
  { min: 24, title: '奥林匹斯大贤者', latin: 'GRAND SAGE OF OLYMPUS' }
];

export const PHILOSOPHERS = [
  {
    id: 'pythagoras',
    name: '毕达哥拉斯',
    greek: 'Πυθαγόρας · 公元前 570–495',
    motto: '“万物皆数。”',
    unlockLesson: 'u1-l1',
    story: '古希腊最著名的数学家之一。他不仅发现了直角三角形的神奇规律，还发现琴弦的长度比例（如 1:2、2:3）决定了音乐是否和谐悦耳——你刚刚听到的古希腊竖琴声，背后正是他的数学发现！'
  },
  {
    id: 'euclid',
    name: '欧几里得',
    greek: 'Εὐκλείδης · 约公元前 300',
    motto: '“几何学中没有专为国王铺设的坦途。”',
    unlockLesson: 'u2-l4',
    story: '《几何原本》的作者。他把三角形、四边形和角度的规律整理成严谨的逻辑大厦，影响了人类两千多年的数学学习。'
  },
  {
    id: 'archimedes',
    name: '阿基米德',
    greek: 'Ἀρχιμήδης · 公元前 287–212',
    motto: '“给我一个支点，我能撬动地球。”',
    unlockLesson: 'u3-l4',
    story: '既是数学天才也是机械大师。他用极其精巧的乘除与估算方法算出了圆周率的范围，还发明了杠杆和滑轮。'
  },
  {
    id: 'hypatia',
    name: '希帕提娅',
    greek: 'Ὑπατία · 公元 355–415',
    motto: '“保留你思考的权利，即便想错也胜过不去思考。”',
    unlockLesson: 'u5-l4',
    story: '人类历史上第一位载入史册的伟大女数学家、天文学家与哲学家。她在亚历山大港讲授代数、方程与星盘仪，深受各地学者敬仰。'
  }
];

export const REALMS = [
  {
    id: 'unit1',
    roman: 'I',
    god: '赫尔墨斯 · 雅典商贸港',
    unitTitle: '第一单元 · 小数的意义和加减法',
    lessons: [
      {
        id: 'u1-l1',
        num: '01',
        title: '小数的意义（一）（二）（三）',
        subtitle: '百格马赛克 · 数位算盘 · 单位换算与去零法则',
        ready: true,
        philosopherId: 'pythagoras'
      },
      {
        id: 'u1-l2',
        num: '02',
        title: '比大小 · 买菜',
        subtitle: '小数大小比较与不进位/不退位小数加减',
        ready: false
      },
      {
        id: 'u1-l3',
        num: '03',
        title: '比身高 · 歌手大赛',
        subtitle: '小数进退位竖式对齐与加减混合运算',
        ready: false
      },
      {
        id: 'u1-l4',
        num: '04',
        title: '第一单元综合试炼',
        subtitle: '全单元复习 + 神谕思维附加题',
        hasOracle: true,
        ready: false
      }
    ]
  },
  {
    id: 'unit2',
    roman: 'II',
    god: '雅典娜 · 帕特农几何圣殿',
    unitTitle: '第二单元 · 认识三角形和四边形',
    lessons: [
      { id: 'u2-l1', num: '05', title: '图形分类 · 三角形分类', subtitle: '按角与按边归类几何构件', ready: false },
      { id: 'u2-l2', num: '06', title: '探索与发现：三角形内角和', subtitle: '拖动三角形顶点亲证 180° 定律', ready: false },
      { id: 'u2-l3', num: '07', title: '三角形边的关系 · 四边形分类', subtitle: '木棍拼装实验与平行四边形/梯形包含关系', ready: false },
      { id: 'u2-l4', num: '08', title: '第二单元综合试炼', subtitle: '几何圣殿考核 + 神谕思维附加题', hasOracle: true, ready: false }
    ]
  },
  {
    id: 'unit3',
    roman: 'III',
    god: '波塞冬 · 爱琴海航道',
    unitTitle: '第三单元 · 小数乘法',
    lessons: [
      { id: 'u3-l1', num: '09', title: '买文具 · 小数点搬家', subtitle: '小数乘整数与小数点风帆 ×10/÷10 跃迁', ready: false },
      { id: 'u3-l2', num: '10', title: '街心广场 · 包装', subtitle: '积的小数位数规律与竖式精算', ready: false },
      { id: 'u3-l3', num: '11', title: '蚕丝 · 手拉手', subtitle: '末尾补零、积的大小规律与简便运算', ready: false },
      { id: 'u3-l4', num: '12', title: '第三单元综合试炼', subtitle: '远航核算考核 + 神谕思维附加题', hasOracle: true, ready: false }
    ]
  },
  {
    id: 'unit4',
    roman: 'IV',
    god: '代达罗斯 · 克里特立体迷宫',
    unitTitle: '第四单元 · 观察物体',
    lessons: [
      { id: 'u4-l1', num: '13', title: '看一看 · 我说你搭', subtitle: '360° 旋转 3D 大理石积木切换三视图', ready: false },
      { id: 'u4-l2', num: '14', title: '搭一搭 · 第四单元试炼', subtitle: '由三视图反推立体模型 + 神谕思维附加题', hasOracle: true, ready: false }
    ]
  },
  {
    id: 'unit5',
    roman: 'V',
    god: '忒弥斯 · 正义天平殿',
    unitTitle: '第五单元 · 认识方程',
    lessons: [
      { id: 'u5-l1', num: '15', title: '字母表示数 · 等量关系', subtitle: '用神秘符文 x 表达数量法则', ready: false },
      { id: 'u5-l2', num: '16', title: '方程 · 解方程（一）', subtitle: '金色天平两侧同步加减解出未知数', ready: false },
      { id: 'u5-l3', num: '17', title: '解方程（二）· 猜数游戏', subtitle: '天平两侧同步乘除与列方程解题', ready: false },
      { id: 'u5-l4', num: '18', title: '第五单元综合试炼', subtitle: '天平神谕考核 + 神谕思维附加题', hasOracle: true, ready: false }
    ]
  },
  {
    id: 'mathfun',
    roman: '✦',
    god: '阿波罗 · 奥林匹亚圣坛',
    unitTitle: '数学好玩 · 综合实践',
    lessons: [
      { id: 'mf-l1', num: '19', title: '密铺 · 奥运中的数学', subtitle: '正多边形地砖密铺画板与赛场精算', ready: false },
      { id: 'mf-l2', num: '20', title: '优化 · 统筹时间大师', subtitle: '沏茶与烙饼最优时间轴 + 神谕思维附加题', hasOracle: true, ready: false }
    ]
  },
  {
    id: 'unit6',
    roman: 'VI',
    god: '德墨忒尔 · 丰收观测园',
    unitTitle: '第六单元 · 数据的表示和分析',
    lessons: [
      { id: 'u6-l1', num: '21', title: '生日 · 栽蒜苗（一）', subtitle: '一格代表多单位的条形统计图绘制', ready: false },
      { id: 'u6-l2', num: '22', title: '栽蒜苗（二）· 平均数', subtitle: '折线变化趋势与水柱移多补少实验室', ready: false },
      { id: 'u6-l3', num: '23', title: '第六单元综合试炼', subtitle: '丰收数据考核 + 神谕思维附加题', hasOracle: true, ready: false }
    ]
  },
  {
    id: 'finale',
    roman: 'Ω',
    god: '奥林匹斯终极圣殿',
    unitTitle: '全册收官 · 大贤者加冕',
    lessons: [
      { id: 'final', num: '24', title: '奥林匹斯终极通关 & 羊皮卷证书', subtitle: '全册混合精华试炼 · 错题清零 · 荣誉证书', ready: false }
    ]
  }
];

export function getAllLessons() {
  return REALMS.flatMap((r) => r.lessons.map((l) => ({ ...l, realm: r })));
}

export function getScholarRank(completedCount) {
  let rank = SCHOLAR_RANKS[0];
  for (const r of SCHOLAR_RANKS) {
    if (completedCount >= r.min) rank = r;
  }
  return rank;
}
