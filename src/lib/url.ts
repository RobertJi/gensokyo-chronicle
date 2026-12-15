const base = import.meta.env.BASE_URL.replace(/\/$/, '');
/** 站内链接：自动补上部署的子路径。完整的 http(s) 地址（比如 R2 上的图）原样返回 */
export const url = (path = '/') =>
  /^https?:\/\//.test(path) ? path : `${base}${path.startsWith('/') ? path : `/${path}`}`;
