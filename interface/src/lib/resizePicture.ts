export async function resizePicture(src: string, size = 256, quality = 0.8) {
	const img = new Image();
	img.src = src;
	await img.decode();

	const canvas = document.createElement('canvas');
	canvas.width = canvas.height = size;
	const ctx = canvas.getContext('2d')!;

	// JPEG has no transparency, so transparent areas would turn black
	ctx.fillStyle = '#ffffff';
	ctx.fillRect(0, 0, size, size);

	// Fill the square and crop the overflow from the center
	const scale = Math.max(size / img.naturalWidth, size / img.naturalHeight);
	const width = img.naturalWidth * scale;
	const height = img.naturalHeight * scale;
	ctx.imageSmoothingQuality = 'high';
	ctx.drawImage(img, (size - width) / 2, (size - height) / 2, width, height);

	return canvas.toDataURL('image/jpeg', quality);
}
