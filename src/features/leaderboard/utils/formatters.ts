export const formatCurrency = (value: number) => {
	if (!value) return '-';
	if (isNaN(value)) return value;
	const cleanedValue = value.toString().replace(/,/g, '').trim();
	return Number.isNaN(Number(cleanedValue))
		? value
		: `₹${Number(cleanedValue).toLocaleString('en-IN')}`;
};

export const formatPoints = (points: string|number) => {
	if (!points && points !== 0) return '-';

	const num = parseFloat(String(points));
	if (isNaN(num)) return points;

	if (num % 1 !== 0) {
		return Number(num.toFixed(2));
	}

	return num;
};
