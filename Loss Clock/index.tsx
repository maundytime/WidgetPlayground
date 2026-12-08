import {Image, RoundedRectangle, ZStack} from 'await';

function widget({size}: WidgetEntry) {
	const side = Math.max(size.width, size.height);
	const frame = {width: side, height: side};

	function layer(name: string, period?: 'minute' | 'hour' | 'second') {
		return <Image url={`assets/${name}.png`} resizable maxPixel={0} frame={frame} clockEffect={period}/>;
	}

	return (
		<ZStack frame={size} clipShape={<RoundedRectangle rectRadius={side * 86 / 510} style='continuous'/>}>
			{layer('dial')}
			<ZStack frame={frame} compositingGroup
				shadow={{
					color: '#030418CC', blur: 0, x: side * 11 / 510, y: side / 510,
				}}>
				{layer('indices')}
				{layer('minute', 'minute')}
				{layer('hour', 'hour')}
				{layer('second', 'second')}
			</ZStack>
		</ZStack>
	);
}

Await.define({widget, widgetFamilies: ['small']});
