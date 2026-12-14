import {Image, ZStack} from 'await';

const minute = 60_000;
const artboard = {width: 1080, height: 510};
const slots = [
	{prefix: 'h1', centerX: 180},
	{prefix: 'h2', centerX: 392},
	{prefix: 'colon', centerX: 540},
	{prefix: 'm1', centerX: 688},
	{prefix: 'm2', centerX: 900},
];

function widgetTimeline(): Timeline {
	const now = new Date();
	const start = Math.floor(now.getTime() / minute) * minute;
	return {
		entries: Array.from({length: 30}, (_, index) => ({
			date: index === 0 ? now : new Date(start + index * minute),
		})),
		update: 'end',
	};
}

function widget({date, size}: WidgetEntry) {
	const hours = String(date.getHours()).padStart(2, '0');
	const minutes = String(date.getMinutes()).padStart(2, '0');
	const time = `${hours}:${minutes}`;
	const scale = Math.max(size.width / artboard.width, size.height / artboard.height);
	return (
		<ZStack frame={size} contentTransition='identity'>
			<Image url='assets/plate.png' resizable maxPixel={0} accented='fullColor'
				frame={{width: artboard.width * scale, height: artboard.height * scale}}/>
			{slots.map(({prefix, centerX}, index) => {
				const isColon = prefix === 'colon';
				const name = isColon ? prefix : `${prefix}-${time[index]}`;
				return <Image url={`assets/${name}.png`} resizable maxPixel={0} accented='fullColor'
					frame={{width: (isColon ? 88 : 240) * scale, height: 336 * scale}}
					offset={{x: (centerX - artboard.width / 2) * scale}}/>;
			})}
		</ZStack>
	);
}

Await.define({widget, widgetTimeline, widgetFamilies: ['medium'], autoAccented: false});
