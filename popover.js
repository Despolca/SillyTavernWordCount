import { formatCount, parseTargetTags } from './counter-engine.js';

function escapeHtml(str) {
  return String(str ?? '').replace(/[&<>"']/g, ch => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  }[ch]));
}

export function createPopover({ getSettings }) {
  let root = document.getElementById('wc-popover');
  if (!root) {
    root = document.createElement('div');
    root.id = 'wc-popover';
    root.className = 'wc-popover';
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-label', 'Chi tiết thống kê số từ');
    root.hidden = true;
    document.body.append(root);
  }

  let state = {
    open: false,
    key: null,
    anchorEl: null,
  };

  const position = () => {
    if (!state.open || !state.anchorEl || !document.body.contains(state.anchorEl)) return;
    const margin = 10;
    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const rect = state.anchorEl.getBoundingClientRect();

    const w = root.offsetWidth || 248;
    const h = root.offsetHeight || 160;

    let left;
    let top;

    if (vw <= 540) {
      left = Math.round((vw - w) / 2);
      const spaceBelow = vh - rect.bottom - margin;
      const spaceAbove = rect.top - margin;
      top = (spaceBelow >= h || spaceBelow >= spaceAbove)
        ? rect.bottom + 8
        : rect.top - h - 8;
    } else {
      const anchorCenterX = rect.left + rect.width / 2;
      if (anchorCenterX < vw / 2) {
        left = rect.right + 10;
        if (left + w > vw - margin) left = rect.left - w - 10;
      } else {
        left = rect.left - w - 10;
        if (left < margin) left = rect.right + 10;
      }
      top = rect.top - 10;
    }

    left = Math.max(margin, Math.min(left, vw - w - margin));
    top = Math.max(margin, Math.min(top, vh - h - margin));

    root.style.left = `${Math.round(left)}px`;
    root.style.top = `${Math.round(top)}px`;
  };

  const buildRows = analysis => {
    const { primary, tags, outside } = analysis;
    const rows = [];

    if (primary.source === 'target' || primary.source === 'reasoning') {
      const activeTags = tags.filter(t => t.isTarget);
      const otherTags = tags.filter(t => !t.isTarget);

      // Show currently displayed tag(s) first, highlighted in accent color.
      for (const tag of activeTags) {
        rows.push({
          label: tag.label,
          count: tag.count,
          isPrimary: true,
          isCode: !tag.isReasoning,
        });
      }

      // If multiple target tags are combined, show their combined displayed total clearly.
      if (activeTags.length > 1) {
        rows.push({
          label: 'Tổng hiển thị',
          count: primary.count,
          isPrimary: true,
          isCode: false,
        });
      }

      for (const tag of otherTags) {
        rows.push({
          label: tag.label,
          count: tag.count,
          isPrimary: false,
          isCode: !tag.isReasoning,
        });
      }

      if (tags.length > 0 && outside.count > 0) {
        rows.push({
          label: 'Ngoài thẻ',
          count: outside.count,
          isPrimary: false,
          isCode: false,
        });
      }
      return rows;
    }

    // Plain message, fallback body, excluded-full mode, or strict zero mode.
    const primaryLabel = primary.source === 'missing_zero'
      ? `${parseTargetTags(getSettings().displayTargetRaw).map(t => `<${t.label}>`).join('/')} (không tìm thấy)`
      : 'Nội dung chính';

    rows.push({
      label: primaryLabel,
      count: primary.count,
      isPrimary: true,
      isCode: false,
    });

    for (const tag of tags) {
      rows.push({
        label: tag.label,
        count: tag.count,
        isPrimary: false,
        isCode: !tag.isReasoning,
      });
    }

    // In strict zero mode, also show outside text if present and not already shown as Nội dung chính.
    if (primary.source === 'missing_zero' && tags.length > 0 && outside.count > 0) {
      rows.push({
        label: 'Ngoài thẻ',
        count: outside.count,
        isPrimary: false,
        isCode: false,
      });
    }

    return rows;
  };

  const renderContent = ({ title, analysis, chatSummary, isLive = false }) => {
    const settings = getSettings();
    const rows = buildRows(analysis);

    const rowsHtml = rows.map(row => `
      <div class="wc-row${row.isPrimary ? ' is-primary' : ''}"${row.isPrimary ? ' title="Mục đang hiển thị"' : ''}>
        <div class="wc-row-label">
          <span class="wc-dot" aria-hidden="true"></span>
          <span class="${row.isCode ? 'wc-tag-name' : 'wc-label-text'}">${escapeHtml(row.label)}</span>
        </div>
        <span class="wc-num">${formatCount(row.count)} từ</span>
      </div>
    `).join('');

    // Only show total row when there are multiple items or total differs from the displayed count.
    const showTotalRow = rows.length > 1 || analysis.total.count !== analysis.primary.count;
    const totalHtml = showTotalRow ? `
      <div class="wc-divider"></div>
      <div class="wc-row wc-row-total">
        <span class="wc-label-text">Tổng tin này</span>
        <span class="wc-num wc-num-strong">${formatCount(analysis.total.count)} từ</span>
      </div>
    ` : '';

    let chatTotalsHtml = '';
    if (settings.showChatTotalsInPopover && chatSummary) {
      const showSplit = chatSummary.aiCount > 0 && chatSummary.userCount > 0;
      chatTotalsHtml = `
        <div class="wc-divider"></div>
        <div class="wc-row wc-row-chat">
          <span class="wc-label-text">Tổng chat (${formatCount(chatSummary.messageCount)} tin)</span>
          <span class="wc-num">${formatCount(chatSummary.totalPrimary)} từ</span>
        </div>
        ${showSplit ? `<div class="wc-subline">AI ${formatCount(chatSummary.aiPrimary)} · Người chơi ${formatCount(chatSummary.userPrimary)}</div>` : ''}
      `;
    }

    root.innerHTML = `
      <div class="wc-pop-head">
        <div class="wc-pop-title">
          <span>${escapeHtml(title)}</span>
          ${isLive ? '<span class="wc-chip wc-chip-live">Trực tiếp</span>' : ''}
        </div>
        <button type="button" class="wc-pop-close" aria-label="Đóng" title="Đóng">×</button>
      </div>

      <div class="wc-list">
        ${rowsHtml}
      </div>

      ${totalHtml}
      ${chatTotalsHtml}
    `;
  };

  const close = () => {
    if (!state.open) return;
    state.open = false;
    state.key = null;
    state.anchorEl = null;
    root.hidden = true;
  };

  const open = payload => {
    state.open = true;
    state.key = payload.key;
    state.anchorEl = payload.anchorEl;
    renderContent(payload);
    root.hidden = false;
    position();
  };

  const update = payload => {
    if (!state.open || state.key !== payload.key) return;
    if (payload.anchorEl) state.anchorEl = payload.anchorEl;
    renderContent(payload);
    position();
  };

  root.addEventListener('click', event => {
    const closeBtn = event.target.closest?.('.wc-pop-close');
    if (closeBtn) {
      event.preventDefault();
      close();
    }
  });

  document.addEventListener('pointerdown', event => {
    if (!state.open) return;
    if (root.contains(event.target)) return;
    if (event.target.closest?.('.wc-counter:not(.wc-static)')) return;
    close();
  });

  document.addEventListener('keydown', event => {
    if (state.open && event.key === 'Escape') {
      close();
    }
  });

  window.addEventListener('resize', position, { passive: true });
  window.addEventListener('scroll', event => {
    if (!state.open) return;
    if (event.target === root || (event.target instanceof Node && root.contains(event.target))) return;
    position();
  }, { passive: true, capture: true });

  return {
    open,
    update,
    close,
    isOpen: () => state.open,
    getKey: () => state.key,
  };
}