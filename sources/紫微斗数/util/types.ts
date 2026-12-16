export type PalaceData = {
  name: PalaceName;
  isBodyPalace: boolean;
  isOriginalPalace: boolean;
  heavenlyStem: HeavenlyStemName;
  earthlyBranch: EarthlyBranchName;
  majorStars: Star[];
  minorStars: Star[];
  adjectiveStars: Star[];
  changsheng12: StarName;
  boshi12: StarName;
  jiangqian12: StarName;
  suiqian12: StarName;
  decadal: Decadal;
  ages: number[];
};

type Decadal = {
  range: [number, number];
  heavenlyStem: HeavenlyStemName;
  earthlyBranch: EarthlyBranchName;
};

export type Star = {
  name: StarName;
  type: StarType;
  scope: Scope;
  brightness?: Brightness;
  mutagen?: Mutagen;
};

type StarType = "major" | "soft" | "tough" | "adjective" | "flower" | "helper" | "lucun" | "tianma";

type Scope = "origin" | "decadal" | "yearly";

type Brightness = "" | "庙" | "旺" | "得" | "利" | "平" | "不" | "陷";

type Mutagen = "禄" | "权" | "科" | "忌";

type PalaceName =
  | "命宫"
  | "身宫"
  | "兄弟"
  | "夫妻"
  | "子女"
  | "财帛"
  | "疾厄"
  | "迁移"
  | "仆役"
  | "官禄"
  | "田宅"
  | "福德"
  | "父母"
  | "来因";

type HeavenlyStemName = "甲" | "乙" | "丙" | "丁" | "戊" | "己" | "庚" | "辛" | "壬" | "癸";

type EarthlyBranchName =
  | "子"
  | "丑"
  | "寅"
  | "卯"
  | "辰"
  | "巳"
  | "午"
  | "未"
  | "申"
  | "酉"
  | "戌"
  | "亥";

type StarName =
  | "紫微"
  | "天机"
  | "太阳"
  | "武曲"
  | "天同"
  | "廉贞"
  | "天府"
  | "太阴"
  | "贪狼"
  | "巨门"
  | "天相"
  | "天梁"
  | "七杀"
  | "破军"
  | "左辅"
  | "右弼"
  | "文昌"
  | "文曲"
  | "禄存"
  | "天马"
  | "擎羊"
  | "陀罗"
  | "火星"
  | "铃星"
  | "天魁"
  | "天钺"
  | "地空"
  | "地劫"
  | "天空"
  | "天刑"
  | "天姚"
  | "解神"
  | "阴煞"
  | "天喜"
  | "天官"
  | "天福"
  | "天哭"
  | "天虚"
  | "龙池"
  | "凤阁"
  | "红鸾"
  | "孤辰"
  | "寡宿"
  | "蜚廉"
  | "破碎"
  | "台辅"
  | "封诰"
  | "天巫"
  | "天月"
  | "三台"
  | "八座"
  | "恩光"
  | "天贵"
  | "天才"
  | "天寿"
  | "截空"
  | "旬中"
  | "旬空"
  | "空亡"
  | "截路"
  | "月德"
  | "天伤"
  | "天使"
  | "天厨"
  | "长生"
  | "沐浴"
  | "冠带"
  | "临官"
  | "帝旺"
  | "衰"
  | "病"
  | "死"
  | "墓"
  | "绝"
  | "胎"
  | "养"
  | "博士"
  | "力士"
  | "青龙"
  | "小耗"
  | "将军"
  | "奏书"
  | "飞廉"
  | "喜神"
  | "病符"
  | "大耗"
  | "伏兵"
  | "官府"
  | "岁建"
  | "晦气"
  | "丧门"
  | "贯索"
  | "官符"
  | "龙德"
  | "白虎"
  | "天德"
  | "吊客"
  | "将星"
  | "攀鞍"
  | "岁驿"
  | "息神"
  | "华盖"
  | "劫煞"
  | "灾煞"
  | "天煞"
  | "指背"
  | "咸池"
  | "月煞"
  | "亡神"
  | "运魁"
  | "运钺"
  | "运昌"
  | "运曲"
  | "运鸾"
  | "运喜"
  | "运禄"
  | "运羊"
  | "运陀"
  | "运马"
  | "流魁"
  | "流钺"
  | "流昌"
  | "流曲"
  | "流鸾"
  | "流喜"
  | "流禄"
  | "流羊"
  | "流陀"
  | "流马"
  | "年解";
