const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** 站内链接：自动补上 GitHub Pages 的子路径 */
export const url = (path = '/') => `${base}${path.startsWith('/') ? path : `/${path}`}`;
