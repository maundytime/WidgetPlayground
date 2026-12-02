import {
	Image,
	Text,
	VStack,
	ZStack,
} from 'await';

type EntryData = {
	latitude?: number;
	longitude?: number;
	locationName?: string;
	version: number;
};

const tileCount = 2048;
const tilePixels = 1000;
// One canvas pixel occupies this many points, independent of widget family.
const pixelSize = 0.6;
const tileSize = tilePixels * pixelSize;

function widget({size, latitude, longitude, version}: WidgetEntry<EntryData>) {
	if (latitude === undefined || longitude === undefined) {
		return (
			<VStack spacing={8} frame={size} background='#EAEDE8' foreground='#46534D'>
				<Text value='WPLACE' fontSize={14} fontWeight='bold' tracking={2}/>
				<Text value='请允许位置访问以查看附近画布' fontSize={12} textAlignment='center' padding={{horizontal: 20}}/>
			</VStack>
		);
	}

	const lat = Math.max(-85.05112878, Math.min(85.05112878, latitude));
	const worldX = ((longitude + 180) / 360) * tileCount;
	const radians = lat * Math.PI / 180;
	const worldY = (1 - Math.log(Math.tan(radians) + 1 / Math.cos(radians)) / Math.PI) / 2 * tileCount;
	const firstX = Math.floor(worldX - size.width / (2 * tileSize));
	const lastX = Math.floor(worldX + size.width / (2 * tileSize));
	const firstY = Math.max(0, Math.floor(worldY - size.height / (2 * tileSize)));
	const lastY = Math.min(tileCount - 1, Math.floor(worldY + size.height / (2 * tileSize)));
	const tiles = [];
	for (let y = firstY; y <= lastY; y++) {
		for (let x = firstX; x <= lastX; x++) {
			const wrappedX = ((x % tileCount) + tileCount) % tileCount;
			tiles.push(<Image
				url={`https://backend.wplace.live/files/s0/tiles/${wrappedX}/${y}.png?v=${version}`}
				resizable interpolation='none' accented='fullColor' maxPixel={1000}
				frame={{width: tileSize, height: tileSize}}
				offset={{x: (x + 0.5 - worldX) * tileSize, y: (y + 0.5 - worldY) * tileSize}}
			/>);
		}
	}

	return <ZStack frame={size} background='#EAEDE8' clipped>{tiles}</ZStack>;
}

type Coordinates = {latitude: number; longitude: number};

function validCoordinates(value: Coordinates | undefined): value is Coordinates {
	return typeof value?.latitude === 'number' && Number.isFinite(value.latitude)
		&& value.latitude >= -90 && value.latitude <= 90
		&& typeof value.longitude === 'number' && Number.isFinite(value.longitude)
		&& value.longitude >= -180 && value.longitude <= 180;
}

async function widgetTimeline(): Promise<Timeline<EntryData>> {
	let coordinates: Coordinates | undefined;
	try {
		const location = await AwaitLocation.get({desiredAccuracyMeters: 1000, timeoutSeconds: 10});
		if (validCoordinates(location)) {
			coordinates = {latitude: location.latitude, longitude: location.longitude};
			AwaitStore.set('lastLocation', coordinates);
		}
	} catch {
		// Fall back to the last successful location below.
	}

	if (!coordinates) {
		const saved = AwaitStore.get<Coordinates>('lastLocation');
		if (validCoordinates(saved)) {
			coordinates = saved;
		}
	}

	const now = new Date();
	return {
		entries: [{
			date: now, latitude: coordinates?.latitude, longitude: coordinates?.longitude, version: Math.floor(now.getTime() / 1_800_000),
		}],
		update: new Date(now.getTime() + 1_800_000),
	};
}

Await.define({
	widget, widgetTimeline, widgetFamilies: ['small', 'medium', 'large', 'extraLargePortrait', 'extraLarge'], autoAccented: false,
});
