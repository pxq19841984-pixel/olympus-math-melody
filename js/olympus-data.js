// 奥林匹斯数学冒险 · 北师大版（2024修订·2027春使用）四年级下册全册九神殿数据
// 严格对应：https://curriculum-standards-breakdown.vercel.app/textbooks/ed_4fd275bf2c77863dd8d1

export const WISDOM_LEVELS = [
  { level: 1, minStars: 0, title: '雅典见习生' },
  { level: 2, minStars: 12, title: '圣山攀登者' },
  { level: 3, minStars: 32, title: '星象几何师' },
  { level: 4, minStars: 60, title: '德尔菲智者' },
  { level: 5, minStars: 95, title: '奥林匹斯大贤者' }
];

export function getWisdomLevel(stars) {
  let current = WISDOM_LEVELS[0];
  for (const item of WISDOM_LEVELS) {
    if (stars >= item.minStars) current = item;
  }
  return current;
}

// 九座神殿沿 S 形路线从山脚交替向上攀登：01 在左、02 在右、03 在左……09 在左
export const TEMPLES = [
  {
    id: 't01',
    num: '01',
    side: 'left',
    unitLabel: '第一单元',
    unitTitle: '整数除法（二）',
    templeName: '宙斯雷霆圣殿',
    architecture: '宏伟高台 · 闪电穹顶',
    symbolId: 'bolt',
    symbolName: '雷霆之印',
    godName: '宙斯',
    godTitle: '众神之王 · 雷霆裁决',
    godPose: '高举金色闪电',
    templeImg: './assets/processed/temple_01_zeus.webp',
    godImg: './assets/processed/god_01_zeus.webp',
    elevation: '山脚起程 · 爱琴海畔',
    lessons: [
      { id: 't01-l1', badge: 'tree', title: '捐旧还绿', summary: '除数是整十数的口算与估算，感悟从未知到已知的转化' },
      { id: 't01-l2', badge: 'book', title: '图书包装', summary: '除数是两位数（不调商）的竖式计算方法' },
      { id: 't01-l3', badge: 'scroll', title: '读书计划', summary: '试商与调商技巧：先尝试商一个数，再灵活调整' },
      { id: 't01-l4', badge: 'compass', title: '研学旅行', summary: '除数是两位数除法的完整算理与实际应用' },
      { id: 't01-l5', badge: 'spark', title: '找规律', summary: '探索商不变规律：被除数与除数同乘或同除（零除外）' },
      { id: 't01-l6', badge: 'shield', title: '整理与复习', summary: '单元知识图谱整理、乘除互逆与估算策略' }
    ]
  },
  {
    id: 't02',
    num: '02',
    side: 'right',
    unitLabel: '第二单元',
    unitTitle: '三角形和四边形',
    templeName: '雅典娜几何圣殿',
    architecture: '多面体 · 几何结构',
    symbolId: 'prism',
    symbolName: '智慧棱镜',
    godName: '雅典娜',
    godTitle: '智慧与建筑女神',
    godPose: '怀抱智慧猫头鹰与金矛',
    templeImg: './assets/processed/temple_02_athena.webp',
    godImg: './assets/processed/god_02_athena.webp',
    elevation: '山麓石阶 · 橄榄林崖',
    lessons: [
      { id: 't02-l1', badge: 'poly', title: '图形分类', summary: '立体图形与平面图形分类，感受三角形的稳定性' },
      { id: 't02-l2', badge: 'triangle', title: '三角形分类', summary: '按角分（锐角/直角/钝角）与按边分（等腰/等边）' },
      { id: 't02-l3', badge: 'rhombus', title: '四边形分类', summary: '平行四边形、梯形、长方形与正方形的特征及包含关系' },
      { id: 't02-l4', badge: 'athena_shield', title: '整理与复习', summary: '三角形与四边形分类图谱及拓展思维挑战' }
    ]
  },
  {
    id: 't03',
    num: '03',
    side: 'left',
    unitLabel: '第三单元',
    unitTitle: '等量代换',
    templeName: '赫尔墨斯迷宫',
    architecture: '嵌套空间 · 错视楼梯',
    symbolId: 'caduceus',
    symbolName: '双蛇权杖',
    godName: '赫尔墨斯',
    godTitle: '思辨与交换之神',
    godPose: '踏飞翼鞋持杖挥手',
    templeImg: './assets/processed/temple_03_hermes.webp',
    godImg: './assets/processed/god_03_hermes.webp',
    elevation: '下山腰 · 迷宫石廊',
    lessons: [
      { id: 't03-l1', badge: 'scale', title: '天平中的代换', summary: '以“曹冲称象”与天平为例，理解等量的等量相等' },
      { id: 't03-l2', badge: 'card', title: '兑换卡片', summary: '借助图示与倍数关系完成多层等量兑换推理' },
      { id: 't03-l3', badge: 'calc', title: '按键失灵了', summary: '计算器巧拆数：用等价算式替代失灵数字键' },
      { id: 't03-l4', badge: 'swap', title: '换数游戏', summary: '保持得数不变的等量变换策略与思维拓展' }
    ]
  },
  {
    id: 't04',
    num: '04',
    side: 'right',
    unitLabel: '综合实践',
    unitTitle: '度量衡的故事',
    templeName: '正义天平殿',
    architecture: '巨型天平 · 古希腊市集',
    symbolId: 'scale',
    symbolName: '黄金天平',
    godName: '忒弥斯',
    godTitle: '秩序与度量女神',
    godPose: '端庄托举古铜正义天平',
    templeImg: './assets/processed/temple_04_themis.webp',
    godImg: './assets/processed/god_04_themis.webp',
    elevation: '山腰云台 · 古城集市',
    lessons: [
      { id: 't04-l1', badge: 'scale', title: '度量衡的故事', summary: '探寻秦朝统一度量衡与中外计量单位演变，建立量感' }
    ]
  },
  {
    id: 't05',
    num: '05',
    side: 'left',
    unitLabel: '第四单元',
    unitTitle: '尺规作图',
    templeName: '星象几何殿',
    architecture: '圆环 · 天文仪 · 几何阵列',
    symbolId: 'compass',
    symbolName: '星盘圆规',
    godName: '乌拉尼亚',
    godTitle: '星象与几何缪斯',
    godPose: '手持黄金圆规与浑天仪',
    templeImg: './assets/processed/temple_05_urania.webp',
    godImg: './assets/processed/god_05_urania.webp',
    elevation: '中峰云雾 · 观星石阵',
    lessons: [
      { id: 't05-l1', badge: 'drafting_compass', title: '了解尺规作图', summary: '认识无刻度直尺与圆规的古希腊几何作图规则' },
      { id: 't05-l2', badge: 'ring', title: '捕食范围', summary: '用圆规感受定长距离与圆弧边界的几何意义' },
      { id: 't05-l3', badge: 'ruler', title: '画等长线段', summary: '掌握用直尺和圆规作一条线段等于已知线段' },
      { id: 't05-l4', badge: 'wave', title: '谁走的路程长', summary: '用圆规截取比较折线与路径的长短' },
      { id: 't05-l5', badge: 'triangle', title: '尺规作三角形', summary: '用尺规精准作出等边三角形及指定边长三角形' }
    ]
  },
  {
    id: 't06',
    num: '06',
    side: 'right',
    unitLabel: '第五单元',
    unitTitle: '面积',
    templeName: '丰饶庭院殿',
    architecture: '层叠庭院 · 不同形状的平台',
    symbolId: 'grid',
    symbolName: '丰饶方格',
    godName: '德墨忒尔',
    godTitle: '大地与丰饶女神',
    godPose: '怀抱金色麦穗与橄榄枝',
    templeImg: './assets/processed/temple_06_demeter.webp',
    godImg: './assets/processed/god_06_demeter.webp',
    elevation: '云海梯田 · 圣园露台',
    lessons: [
      { id: 't06-l1', badge: 'rhombus', title: '什么是面积', summary: '直观认识物体表面或封闭图形的大小，区分周长与面积' },
      { id: 't06-l2', badge: 'grid', title: '面积单位', summary: '建立 1 平方厘米、1 平方分米、1 平方米的真实表象' },
      { id: 't06-l3', badge: 'swap', title: '面积单位的关系', summary: '探索相邻面积单位间进率 100 并灵活换算' },
      { id: 't06-l4', badge: 'card', title: '长方形的面积', summary: '用单位正方形摆一摆，推导长方形与正方形面积公式' },
      { id: 't06-l5', badge: 'compass', title: '面积的估计', summary: '掌握借助身边参照物估测图形面积的策略' },
      { id: 't06-l6', badge: 'leaf', title: '我家的小菜园', summary: '周长一定时如何围出最大面积的探索实践' },
      { id: 't06-l7', badge: 'shield', title: '整理与复习', summary: '铺地砖综合应用、单位换算与易错辨析' }
    ]
  },
  {
    id: 't07',
    num: '07',
    side: 'left',
    unitLabel: '第六单元',
    unitTitle: '认识分数',
    templeName: '分割神殿',
    architecture: '圆形分区 · 环形建筑',
    symbolId: 'crescent',
    symbolName: '新月分轮',
    godName: '阿尔忒弥斯',
    godTitle: '月轮与守护女神',
    godPose: '拉起银弓伴新月徽记',
    templeImg: './assets/processed/temple_07_artemis.webp',
    godImg: './assets/processed/god_07_artemis.webp',
    elevation: '高岭银月 · 环形圣坛',
    lessons: [
      { id: 't07-l1', badge: 'pie', title: '分一分（一）', summary: '理解平均分与几分之一、几分之几的初步意义' },
      { id: 't07-l2', badge: 'poly', title: '分一分（二）', summary: '理解分数与整体的关系：整体不同，相同分数对应的实际量也不同' },
      { id: 't07-l3', badge: 'grid', title: '分一分（三）', summary: '把多个物体看作一个整体，从连续图形拓展到物品集合' },
      { id: 't07-l4', badge: 'bars', title: '比大小', summary: '同分母分数与同分子分数的直观涂色比大小' },
      { id: 't07-l5', badge: 'ring', title: '吃西瓜', summary: '同分母分数加减法与“1 减几分之几”算理' },
      { id: 't07-l6', badge: 'leaf', title: '买竹笋', summary: '发现 0.1 与 1/10 的神奇桥梁，打通分数与一位小数' },
      { id: 't07-l7', badge: 'shield', title: '整理与复习', summary: '分数概念网络整理与综合变式题' }
    ]
  },
  {
    id: 't08',
    num: '08',
    side: 'right',
    unitLabel: '第七单元',
    unitTitle: '平均数',
    templeName: '汇聚之殿',
    architecture: '中心广场 · 汇流式建筑',
    symbolId: 'trident',
    symbolName: '汇流三叉戟',
    godName: '波塞冬',
    godTitle: '海洋与潮汐之神',
    godPose: '威严斜持金色三叉戟',
    templeImg: './assets/processed/temple_08_poseidon.webp',
    godImg: './assets/processed/god_08_poseidon.webp',
    elevation: '星瀑高台 · 四水汇流',
    lessons: [
      { id: 't08-l1', badge: 'spark', title: '能记住几个数字', summary: '通过“移多补少”直观理解平均数代表整体水平' },
      { id: 't08-l2', badge: 'wave', title: '跳绳比赛', summary: '人数不等时用平均数公平比较两队整体水平' },
      { id: 't08-l3', badge: 'star', title: '点亮四百星', summary: '读懂统计数据中的平均数趋势与变化规律' },
      { id: 't08-l4', badge: 'scroll', title: '上学时间（一）', summary: '收集真实生活数据并计算平均上学时间' },
      { id: 't08-l5', badge: 'bars', title: '上学时间（二）', summary: '整理数据绘制条形统计图，结合平均数分析判断' }
    ]
  },
  {
    id: 't09',
    num: '09',
    side: 'left',
    unitLabel: '综合实践',
    unitTitle: '二十四节气',
    templeName: '四季天象殿',
    architecture: '日晷 · 星盘 · 太阳轨道',
    symbolId: 'sun',
    symbolName: '烈日晷仪',
    godName: '阿波罗',
    godTitle: '太阳与星律之神',
    godPose: '托举烈日金轮与竖琴',
    templeImg: './assets/processed/temple_09_apollo.webp',
    godImg: './assets/processed/god_09_apollo.webp',
    elevation: '近巅天台 · 四季星轨',
    lessons: [
      { id: 't09-l1', badge: 'sun', title: '探索二十四节气的由来', summary: '圭表测影、24 时记时法、年月日与太阳运行轨道的奥秘' }
    ]
  }
];

export const HIDDEN_ISLAND = {
  id: 'hidden',
  unitLabel: '数学好玩 · 隐藏挑战岛',
  title: '怎样合理安排',
  islandName: '时序秘境云岛',
  symbolId: 'hourglass',
  desc: '藏在奥林匹斯山腰云雾中的神秘浮岛：探索沏茶、筹备祭典等统筹优化策略，用最短时间完成多项任务！',
  lessons: [
    { id: 'h-l1', badge: 'hourglass', title: '怎样合理安排', summary: '区分先后顺序与可同时进行的事项，画流程图求最优耗时' }
  ]
};

export const SUMMIT_TRIAL = {
  id: 'summit',
  unitLabel: '总复习 · 终极试炼',
  title: '奥林匹斯云巅圣坛',
  desc: '点亮全部九座神殿后，山顶云雾彻底散开，开启全册四大领域终极试炼，加冕“奥林匹斯大贤者”！',
  lessons: [
    { id: 's-l1', badge: 'crown', title: '数与代数', summary: '整数除法、等量代换、分数与小数的融会贯通' },
    { id: 's-l2', badge: 'crown', title: '图形与几何', summary: '三角形四边形分类、尺规作图与面积综合应用' },
    { id: 's-l3', badge: 'crown', title: '统计与概率', summary: '数据收集整理、条形统计图与平均数深度分析' },
    { id: 's-l4', badge: 'crown', title: '综合与实践', summary: '度量衡演变、二十四节气与统筹优化终极考核' }
  ]
};

export function getTempleMaxStars(temple) {
  // Each lesson gives 3 wisdom stars (知识讲解 + 典型例题 + 拓展思维), unit test lights up the temple!
  return temple.lessons.length * 3;
}
