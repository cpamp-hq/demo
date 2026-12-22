import { STORAGE_KEY_LANGUAGE, hasStoredDemoAuth } from './auth-seed';

export interface DemoBadgeCallbacks {
  onReset: () => void;
  onReenter: () => void;
}

function detectIsZh(): boolean {
  try {
    const raw = localStorage.getItem(STORAGE_KEY_LANGUAGE);
    if (raw) {
      if (raw.includes('en')) return false;
      if (raw.includes('zh')) return true;
    }
  } catch {
    // Ignore storage access errors.
  }
  const htmlLang = document.documentElement.lang || '';
  if (htmlLang) {
    return htmlLang.toLowerCase().startsWith('zh');
  }
  return (navigator.language || 'zh').toLowerCase().startsWith('zh');
}

const BADGE_STYLE = `
#cpamp-v2-demo-badge {
  position: fixed;
  right: 14px;
  bottom: 14px;
  z-index: 950;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 10px 6px 12px;
  border-radius: 999px;
  background: rgba(15, 23, 42, 0.9);
  color: #f8fafc;
  border: 1px solid rgba(148, 163, 184, 0.36);
  box-shadow: 0 4px 16px rgba(15, 23, 42, 0.28);
  font: 600 12px/1.35 -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", sans-serif;
  letter-spacing: 0.01em;
  -webkit-backdrop-filter: blur(8px);
  backdrop-filter: blur(8px);
  transition: opacity 0.15s ease, visibility 0.15s ease;
}
#cpamp-v2-demo-badge .cpamp-demo-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: #34d399;
  box-shadow: 0 0 0 2px rgba(52, 211, 153, 0.28);
  flex: none;
}
#cpamp-v2-demo-badge .cpamp-demo-label {
  white-space: nowrap;
  user-select: none;
}
#cpamp-v2-demo-badge .cpamp-demo-sep {
  width: 1px;
  height: 12px;
  background: rgba(148, 163, 184, 0.35);
  flex: none;
}
#cpamp-v2-demo-badge .cpamp-demo-action {
  appearance: none;
  border: 0;
  margin: 0;
  padding: 2px 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.1);
  color: #e2e8f0;
  font: inherit;
  font-size: 11px;
  cursor: pointer;
  text-decoration: none;
  white-space: nowrap;
  transition: background 0.15s ease, color 0.15s ease;
}
#cpamp-v2-demo-badge .cpamp-demo-action:hover {
  background: rgba(255, 255, 255, 0.2);
  color: #ffffff;
}
#cpamp-v2-demo-badge .cpamp-demo-action.cpamp-demo-primary {
  background: rgba(16, 185, 129, 0.26);
  color: #a7f3d0;
}
#cpamp-v2-demo-badge .cpamp-demo-action.cpamp-demo-primary:hover {
  background: rgba(16, 185, 129, 0.42);
  color: #ffffff;
}
#cpamp-v2-demo-badge .cpamp-demo-reenter[hidden] {
  display: none;
}
body:has(.sidebar.open, [role="dialog"]) #cpamp-v2-demo-badge {
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
}
@media (max-width: 640px) {
  #cpamp-v2-demo-badge {
    right: 8px;
    bottom: 8px;
    padding: 5px 8px;
    gap: 6px;
    font-size: 11px;
  }
  #cpamp-v2-demo-badge .cpamp-demo-label {
    max-width: 96px;
    overflow: hidden;
    text-overflow: ellipsis;
  }
}
`;

export function mountDemoBadge(callbacks: DemoBadgeCallbacks): void {
  if (document.getElementById('cpamp-v2-demo-badge')) return;

  const style = document.createElement('style');
  style.id = 'cpamp-v2-demo-badge-style';
  style.textContent = BADGE_STYLE;
  document.head.appendChild(style);

  const root = document.createElement('div');
  root.id = 'cpamp-v2-demo-badge';
  root.setAttribute('role', 'region');
  root.setAttribute('aria-label', 'CPAMP v2 Release Candidate Demo Controls');

  const dot = document.createElement('span');
  dot.className = 'cpamp-demo-dot';
  dot.setAttribute('aria-hidden', 'true');

  const label = document.createElement('span');
  label.className = 'cpamp-demo-label';

  const sep = document.createElement('span');
  sep.className = 'cpamp-demo-sep';
  sep.setAttribute('aria-hidden', 'true');

  const reenterBtn = document.createElement('button');
  reenterBtn.type = 'button';
  reenterBtn.className = 'cpamp-demo-action cpamp-demo-primary cpamp-demo-reenter';
  reenterBtn.addEventListener('click', () => callbacks.onReenter());

  const resetBtn = document.createElement('button');
  resetBtn.type = 'button';
  resetBtn.className = 'cpamp-demo-action';
  resetBtn.addEventListener('click', () => callbacks.onReset());

  const v1Link = document.createElement('a');
  v1Link.className = 'cpamp-demo-action';
  v1Link.href = '/';

  root.append(dot, label, sep, reenterBtn, resetBtn, v1Link);
  document.body.appendChild(root);

  const syncUi = () => {
    const zh = detectIsZh();
    label.textContent = zh ? 'v2 RC 演示' : 'v2 RC Demo';
    reenterBtn.textContent = zh ? '一键进入演示' : 'Enter Demo';
    resetBtn.textContent = zh ? '重置数据' : 'Reset';
    v1Link.textContent = zh ? '1.x 演示' : '1.x Demo';
    const loggedIn = hasStoredDemoAuth();
    reenterBtn.hidden = loggedIn;
  };

  syncUi();

  // Keep language & logout state in sync without touching product code.
  const observer = new MutationObserver(() => syncUi());
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ['lang'],
  });
  window.setInterval(syncUi, 1200);
}
