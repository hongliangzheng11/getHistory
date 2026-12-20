// Wikisource's editions use different volume prefixes.
export const yuanBook = (volumes: number[]) => volumes.map(n => 'https://zh.wikisource.org/wiki/元史/卷' + String(n).padStart(3, '0'));
export const mingBook = (volumes: number[]) => volumes.map(n => 'https://zh.wikisource.org/wiki/明史/卷' + n);
export const qingBook = (volumes: number[]) => volumes.map(n => 'https://zh.wikisource.org/wiki/清史稿/卷' + n);
export const mingQingMuseum = 'https://www.chnmuseum.cn/portals/0/web/zt/gudai/detail8.html';
