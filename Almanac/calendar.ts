import {Solar, ShouXingUtil as moon, type SolarDay} from './vendor/lunar.js';

const numbers = '零一二三四五六七八九十';
const meaning: Record<string, string> = {
	青龙: '喜事临门', 明堂: '贵人相助', 天刑: '官司纠纷', 朱雀: '口舌之争',
	金匮: '财富积累', 天德: '逢凶化吉', 白虎: '意外受伤', 玉堂: '功名与文书',
	天牢: '行动受阻', 玄武: '财物遗失', 司命: '福寿安康', 勾陈: '纠缠拖延',
};
const themes = ['', '人缘与感情', '疾病与忧患', '争执与是非', '学业与文才', '灾厄与变化', '权力与视野', '损耗与口角', '财富与积累', '喜庆与姻缘'];
const short: Record<string, string> = {
	动土: '开工', 作梁: '制梁', 行丧: '办丧', 修饰垣墙: '修墙', 平治道涂: '修路', 畋猎: '打猎',
	扫舍: '清扫', 移徙: '搬家', 词讼: '诉讼', 作灶: '建灶', 求嗣: '求子', 开市: '开业',
	立券: '签约', 无: '无特别禁忌', 诸事不宜: '诸事', 馀事勿取: '余事勿取', 嫁娶: '结婚',
	纳采: '提亲', 掘井: '打井', 开池: '挖池', 牧养: '放牧', 整手足甲: '修甲',
};
const priorities = '嫁娶 出行 祭祀 祈福 交易 栽种 开市 修造 沐浴 安床 动土 拆卸 裁衣 理发 掘井 入宅 伐木 盖屋 造桥 开渠 开仓 安门 开光 作灶'.split(' ');
const rank = (word: string) => priorities.indexOf(word) < 0 ? 100 : priorities.indexOf(word);

// The original proofs used shorter editorial selections from those days' lists.
const selections: Record<string, [string, string]> = {
	'2026-06-21': ['交易 栽种 开市 修造 安床 动土', '嫁娶 祭祀 入宅 作灶'],
	'2026-08-21': ['嫁娶 出行 祈福 移徙 开市 交易', '动土 理发 掘井 开池'],
	'2026-08-22': ['纳采 出行 祈福 开市 交易 栽种', '入宅 嫁娶 掘井 牧养'],
	'2026-08-23': ['嫁娶 祈福 裁衣 安床 交易 栽种', '出行 伐木 造桥 作梁 行丧 安葬'],
	'2026-08-24': ['嫁娶 纳采 出行 理发 安床 栽种', '入宅 上梁 盖屋 探病 作灶 伐木'],
	'2026-12-17': ['嫁娶 纳采 祈福 出行 入学 入宅', '斋醮 伐木 作梁 安葬 行丧'],
	'2026-12-25': ['祭祀 栽种 沐浴 理发 纳财 扫舍', '开市 安床 入宅 安门 作灶 会亲友'],
};
function select(words: string[], yes: boolean, custom?: string) {
	const sorted = custom ? custom.split(' ') : [...words].sort((a, b) => rank(a) - rank(b)).slice(0, 6);
	const actual = yes ? sorted.filter(v => v !== '诸事不宜' && v !== '馀事勿取') : sorted;
	return (actual.length ? actual : sorted).map(w => short[w] ?? w);
}

function numeral(n: number): string {
	if (n <= 10) return numbers[n];
	return (n < 20 ? '' : numbers[Math.floor(n / 10)]) + '十' + (n % 10 ? numbers[n % 10] : '');
}

export function countdown(days: number) {
	if (days === 0) return '';
	return (days === 2 ? '两' : numeral(days)) + '天后';
}

function termDate(s: SolarDay) {
	const d = s.getDay();
	return numeral(s.getMonth()) + '月' + (d > 20 && d < 30 ? '廿' + numbers[d % 10] : numeral(d)) + (d <= 10 ? '日' : '');
}

function lunarDate(s: SolarDay) {
	const lunar = s.getLunar();
	return lunar.getMonthInChinese() + '月' + lunar.getDayInChinese();
}

// Follow the device's civil date. Use UTC+8 for assigning the Chinese
// almanac's astronomical events to a day, including full moons near midnight.
function lunation(s: SolarDay) {
	const midnight = s.getJulianDay() - Solar.J2000 - 8 / 24;
	const angle = (t: number) => moon.msaLon((t + moon.dtT(t)) / 36525, -1, -1);
	const turn = 2 * Math.PI;
	const k = Math.ceil((angle(midnight) - Math.PI) / turn);
	function event(n: number) {
		const tt = moon.msaLonT(n * turn + Math.PI) * 36525;
		return Solar.fromJulianDay(Solar.J2000 + tt - moon.dtT(tt) + 8 / 24);
	}

	let full = event(k);
	if (full.subtract(s) < 0) full = event(k + 1);
	if (full.subtract(s) >= 29 && event(k - 1).subtract(s) >= 0) full = event(k - 1);
	const fullDays = full.subtract(s);
	const a = angle(midnight + 0.5);
	const illuminated = (1 - Math.cos(a)) / 2;
	const lit = fullDays === 0 ? 1 : s.getLunar().getDay() === 1 ? 0 : Math.max(0.14, Math.min(0.86, illuminated));
	return {fullDays, fullCountdown: countdown(fullDays), fullText: lunarDate(full), lit, waning: lit > 0 && lit < 1 && Math.sin(a) < 0};
}

export function calendarDay(date: Date) {
	const solar = Solar.fromYmd(date.getFullYear(), date.getMonth() + 1, date.getDate());
	const lunar = solar.getLunar();
	const key = solar.toYmd();
	const god = lunar.getDayTianShen();
	const nine = lunar.getDayNineStar();
	const starNumber = nine.getNumber();
	const name = starNumber + nine.getColor() + nine.getWuXing() + '星';
	const term = lunar.getPrevJieQi(true);
	const next = lunar.getNextJieQi(true);
	const ordinal = solar.subtract(term.getSolar()) + 1;
	const termDays = next.getSolar().subtract(solar);
	const custom = selections[key];
	return {
		key, god, starNumber,
		d: solar.getDay(), month: numeral(solar.getMonth()) + '月', week: '星期' + solar.getWeekInChinese(),
		yi: select(lunar.getDayYi(), true, custom?.[0]), ji: select(lunar.getDayJi(), false, custom?.[1]),
		clash: lunar.getDayChongShengXiao(), dir: lunar.getDaySha(), summary: god + '　象征' + meaning[god],
		star: name + '　象征' + themes[numbers.indexOf(starNumber)],
		lunar: lunarDate(solar), ...lunation(solar),
		currentTerm: term.getName(), currentText: term.getName() + '第' + numeral(ordinal) + '天',
		nextTerm: next.getName(), termDays, termCountdown: countdown(termDays), termNote: termDate(next.getSolar()),
	};
}
export type Day = ReturnType<typeof calendarDay>;
