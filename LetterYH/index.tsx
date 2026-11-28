import {ZStack, Image} from 'await';

// @panel {title:'Image URL',title_zh:'图片路径'}
const url = 'img.png';

function widget() {
	return (
		<ZStack>
			<Image url={url} resizable aspectRatio='fit'/>
		</ZStack>
	);
}

Await.define({
	widget,
});
