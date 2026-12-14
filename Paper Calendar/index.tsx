import {Image, Text, ZStack} from 'await';

const months = ['一月', '二月', '三月', '四月', '五月', '六月', '七月', '八月', '九月', '十月', '十一月', '十二月'];
const weekdays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];
const weekdayShift = [0.7, 1.95, 1.05, 1.15, 0.35, 0.55, 0.7];
const fontURL = 'AwaitPaperCalendar-Regular.otf';

// Calendar arithmetic keeps each turn of the page on a local day boundary.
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

function inkURL(date: Date) {
	return date.getDay() === 0 ? 'images/ink-sunday.png' : 'images/ink.png';
}

function plate(date: Date, size: Size, scale: number) {
	const weekday = date.getDay();
	// The OTF has an 80% numeral cap height and a 90% Han design square.
	// Only the Han rows use tracking. The digit pairs use the font's kerning.
	return (
		<ZStack frame={size}>
			<Text
				value={months[date.getMonth()]}
				font={{url: fontURL, size: 15.4 * scale}}
				tracking={4.05 * scale}
				offset={{x: -0.3 * scale, y: -58.96 * scale}}
			/>
			<Text
				value={String(date.getDate())}
				font={{url: fontURL, size: 87 * scale}}
				offsetY={-0.15 * scale}
			/>
			<Text
				value={weekdays[weekday]}
				font={{url: fontURL, size: 16.75 * scale}}
				tracking={4.45 * scale}
				offset={{x: weekdayShift[weekday] * scale, y: 58.75 * scale}}
			/>
		</ZStack>
	);
}

function widget({date, size}: WidgetEntry) {
	const scale = Math.min(size.width, size.height) / 170;
	const tomorrow = midnight(date, 1);
	return (
		<ZStack frame={size} background='ffffff'>
			<Image
				url={inkURL(tomorrow)}
				resizable
				frame={size}
				mask={<Image>{plate(tomorrow, size, scale)}</Image>}
				blur={0.72 * scale}
				rotationEffect={-0.275}
				offset={{x: 0.35 * scale, y: 0.48 * scale}}
			/>
			<Image url='images/paper.png' resizable frame={size}/>
			<Image
				url={inkURL(date)}
				resizable
				frame={size}
				mask={<Image>{plate(date, size, scale)}</Image>}
			/>
		</ZStack>
	);
}

Await.define({widget, widgetTimeline, widgetFamilies: ['small']});
