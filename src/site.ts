export const SITE_NAME = '游戏之外'
export const SITE_BASE = import.meta.env.BASE_URL

export function sitePath(path: string) {
  return SITE_BASE + path.replace(/^\//, '')
}
