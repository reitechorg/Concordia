export function getDataFromParent(_target: HTMLElement, attribute: string, limit: number = 20) {
	let target = _target;
	let result;
	for (let i = 0; i < limit; i++) {
		result = target.getAttribute(attribute);
		if (target.parentElement === undefined || target.parentElement === null || typeof result === 'string') return result;
		target = target.parentElement;
	}
	return result ?? null;
}
