export const money = value => new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(Number(value) || 0);
export function imageSource(value) {
  if (!value || typeof value !== 'string') return '';
  if (value.startsWith('data:image/')) return value;
  const mime = value.startsWith('iVBOR') ? 'png' : value.startsWith('UklGR') ? 'webp' :
    value.startsWith('R0lG') ? 'gif' : 'jpeg';
  return 'data:image/' + mime + ';base64,' + value;
}
