/**
 * 页面记忆
 *
 * 记录用户当前所在的根页面（侧边栏 Tab / 工作台页面），
 * 让浏览器 Web 端按 F5 刷新、或桌面端重开窗口后仍停留在原页面。
 *
 * 存储位置为 localStorage（与 WebUI 外观/布局偏好同源），
 * 仅保存页面标识，不涉及任何配置数据。
 */

import { PAGE_VIEWS, type PageView } from '@/stores/types';
import { loggers } from '@/utils/logger';

const log = loggers.app;

const PAGE_KEY = 'mxu-last-page';

/** 取 localStorage；Node（单测）或无痕禁用时返回 null，调用方按无记忆处理。 */
function getStorage(): Storage | null {
  try {
    if (typeof localStorage === 'undefined') return null;
    return localStorage;
  } catch {
    return null;
  }
}

/** 判断任意值是否为当前版本仍存在的根页面（旧版本遗留的页面名会被丢弃）。 */
export function isPageView(value: unknown): value is PageView {
  return typeof value === 'string' && (PAGE_VIEWS as readonly string[]).includes(value);
}

/** 读取上次停留的页面；无记录或记录已失效时返回 null。 */
export function loadLastPage(): PageView | null {
  const storage = getStorage();
  if (!storage) return null;
  try {
    const raw = storage.getItem(PAGE_KEY);
    if (raw === null) return null;
    if (!isPageView(raw)) {
      log.warn(`页面记忆已失效，忽略记录值: ${raw}`);
      return null;
    }
    return raw;
  } catch {
    log.warn('页面记忆读取失败，将回到默认页面');
    return null;
  }
}

/** 记录当前页面，供下次刷新 / 启动时恢复。 */
export function saveLastPage(page: PageView): void {
  if (!isPageView(page)) return;
  const storage = getStorage();
  if (!storage) return;
  try {
    if (storage.getItem(PAGE_KEY) === page) return;
    storage.setItem(PAGE_KEY, page);
  } catch {
    log.warn('页面记忆保存失败');
  }
}

/** 清除页面记忆（回到默认首页）。 */
export function clearLastPage(): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.removeItem(PAGE_KEY);
  } catch {
    log.warn('页面记忆清除失败');
  }
}
