// Simplified-Chinese, whole-day calculations used by Almanac.
export interface SolarDay {
	getMonth(): number;
	getDay(): number;
	getWeekInChinese(): string;
	toYmd(): string;
	getJulianDay(): number;
	getLunar(): LunarDay;
	subtract(other: SolarDay): number;
}
interface Term {
	getName(): string;
	getSolar(): SolarDay;
}
interface LunarDay {
	getDay(): number;
	getMonthInChinese(): string;
	getDayInChinese(): string;
	getDayYi(): string[];
	getDayJi(): string[];
	getDayTianShen(): string;
	getDayChongShengXiao(): string;
	getDaySha(): string;
	getDayNineStar(): {getNumber(): string; getColor(): string; getWuXing(): string};
	getPrevJieQi(wholeDay: true): Term;
	getNextJieQi(wholeDay: true): Term;
}
export const Solar: {
	J2000: number;
	fromYmd(year: number, month: number, day: number): SolarDay;
	fromJulianDay(day: number): SolarDay;
};
export const ShouXingUtil: {
	dtT(days: number): number;
	msaLon(centuries: number, moonTerms: number, sunTerms: number): number;
	msaLonT(angle: number): number;
};
