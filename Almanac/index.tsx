import {HStack, Image, Spacer, Svg, Text, ZStack} from 'await';
import {calendarDay} from './calendar';
import {brackets, grid, iconSvg, lines, moon, type Mark, type PrintAssets} from './plate';

// @panel {type:'menu',title:'京都配色',items:['比叡金窗','伏见鸟居','冈崎樱堤','祇园都舞','岚电京紫','贵船川床','鸭川纳凉','东福晚枫','平安松重','京阪特急']}
const palette = '比叡金窗';

// The current page and the one showing through it use the same two inks.
const inks = {
	比叡金窗: ['#b38212', '#105744'],
	伏见鸟居: ['#d85230', '#215647'],
	冈崎樱堤: ['#d55d84', '#135c78'],
	祇园都舞: ['#008b9c', '#a12b49'],
	岚电京紫: ['#97417f', '#343e79'],
	贵船川床: ['#19865f', '#164e71'],
	鸭川纳凉: ['#277abb', '#2d407c'],
	东福晚枫: ['#d36023', '#75305c'],
	平安松重: ['#819022', '#8c344a'],
	京阪特急: ['#c17a0b', '#a42d37'],
};
const [numberInk, textInk] = inks[palette];

function midnight(date: Date, daysAhead: number) {
	return new Date(date.getFullYear(), date.getMonth(), date.getDate() + daysAhead);
}

function widgetTimeline(): Timeline {
	const now = new Date();
	return {
		entries: [{date: now}, {date: midnight(now, 1)}, {date: midnight(now, 2)}],
		update: 'end',
	};
}

let artwork: PrintAssets | undefined;

// Core Text's variation name selects wdth 90 (0x5A in 16.16 format).
// Await's separate wdth option chooses a UIKit width trait, not the raw axis.
const numberFace = 'SFAdaptiveSoftNumeric-hg100wd_HGHT_wdth5A0000_wght_SOFT';

function printLayer(date: Date, art: PrintAssets, layout: ReturnType<typeof grid>) {
	const day = calendarDay(date);
	const {size, u, column, scale, centers, fonts, numberSize, numberY} = layout;
	const [month, advice, status, , weekday, lunar, season, star] = centers.map(y => y - size.height / 2);
	const {marks} = art;
	const color = textInk;
	const gap = 6 * scale;
	const frame = {width: 112 * column, height: 4 * u};
	const arc = brackets(layout, color);

	function text(value: string, role: keyof typeof fonts = 'caption', y = 0) {
		const font = fonts[role];
		return <Text value={value} fontSize={font.size} fontWeight={font.weight} foreground={color} fixedSize offsetY={y + font.dy}/>;
	}

	function pack(name: string, words: string[]) {
		const rows = lines(words, layout);
		return (
			<HStack spacing={6 * column}>
				<ZStack frame={{width: 30 * column}}>{text(name, 'head')}</ZStack>
				<ZStack frame={frame}>
					<Svg value={arc} frame={frame}/>
					{rows.map((items, index) => {
						const spacing = items.join('').length >= 7 ? 4 : items.length === 2 ? 13 : 5.8;
						return (
							<HStack spacing={spacing * column} offsetY={rows.length === 1 ? 0 : (2 * index - 1) * u}>
								{items.map(word => text(word))}
							</HStack>
						);
					})}
				</ZStack>
			</HStack>
		);
	}

	function group(icon: Mark, value: string, note?: string) {
		return (
			<HStack spacing={gap}>
				<Svg value={iconSvg(icon, color)} frame={{width: (icon.w + 1) * scale, height: 22 * scale}}/>
				{note ? <HStack spacing={2 * gap}>{text(value)}{text(note)}</HStack> : text(value)}
			</HStack>
		);
	}

	function pair(y: number, first: Mark, value: string, countdown: string, last: Mark, end: string, note: string) {
		return (
			<HStack spacing={0} frame={{width: 272 * column}} offsetY={y}>
				{group(first, value)}
				<Spacer minLength={gap}/>
				{text(countdown)}
				<Spacer minLength={gap}/>
				{group(last, end, note)}
			</HStack>
		);
	}

	return (
		<ZStack frame={size}>
			{text(day.month, 'month', month)}
			<HStack spacing={15 * column} offsetY={advice}>
				{pack('宜', day.yi)}
				{pack('忌', day.ji)}
			</HStack>
			<HStack spacing={0} frame={{width: 320 * column}} offsetY={status}>
				{group(marks.值神[day.god], day.summary)}
				<Spacer minLength={gap}/>
				{group(marks.生肖[day.clash], '与' + day.clash + '相冲')}
				<Spacer minLength={gap}/>
				{group(marks.方位[day.dir], '避开' + day.dir + '方')}
			</HStack>
			<Text
				value={String(day.d)}
				font={{name: numberFace, size: numberSize, wght: 650, HGHT: 120, SOFT: 0}}
				foreground={numberInk}
				fixedSize
				offsetY={numberY - size.height / 2}
			/>
			{text(day.week, 'week', weekday)}
			{day.fullDays === 0
				? <HStack offsetY={lunar}>{group(moon(1), day.lunar + '　满月')}</HStack>
				: pair(lunar, moon(day.lit, day.waning), day.lunar, day.fullCountdown, moon(1), '满月', day.fullText)}
			{pair(season, marks.节气[day.currentTerm], day.currentText, day.termCountdown, marks.节气[day.nextTerm], day.nextTerm, day.termNote)}
			<HStack offsetY={star}>{group(marks.九星[day.starNumber], day.star)}</HStack>
		</ZStack>
	);
}

function widget({date, size}: WidgetEntry) {
	const layout = grid(size);
	const {scale} = layout;
	const art = artwork ??= AwaitFile.readJSON('assets/print.json') as PrintAssets;

	return (
		<ZStack frame={size} background='fbf8f0' clipped>
			<Image url='assets/paper.png' resizable maxPixel={0} accented='fullColor' frame={size}/>
			<Image
				accented='fullColor'
				blur={1.1 * scale}
				rotationEffect={0.17}
				offset={{x: 1.45 * scale, y: 1.8 * scale}}
				mask={<Image url='assets/transmission.png' resizable frame={size}/>}
				opacity={0.125}
			>
				{printLayer(midnight(date, 1), art, layout)}
			</Image>
			<Image accented='fullColor'>
				<ZStack frame={size} compositingGroup>
					{printLayer(date, art, layout)}
					<Image url='assets/ink.png' resizable maxPixel={0} frame={size} opacity={0.68} blendMode='sourceAtop'/>
				</ZStack>
			</Image>
		</ZStack>
	);
}

Await.define({widget, widgetTimeline, widgetFamilies: ['extraLargePortrait'], autoAccented: false});
