import {
  DEFAULT_EXCLUDE_RULES,
  SETTINGS_KEY,
  normalizeSettings,
} from './counter-engine.js';

export function loadSettings(getContext) {
  const ctx = getContext?.();
  const store = ctx?.extensionSettings;
  if (!store) return normalizeSettings();
  if (!store[SETTINGS_KEY] || typeof store[SETTINGS_KEY] !== 'object') {
    store[SETTINGS_KEY] = normalizeSettings();
  } else {
    store[SETTINGS_KEY] = normalizeSettings(store[SETTINGS_KEY]);
  }
  return store[SETTINGS_KEY];
}

export function persistSettings(getContext, next) {
  const normalized = normalizeSettings(next);
  const ctx = getContext?.();
  if (ctx?.extensionSettings) {
    ctx.extensionSettings[SETTINGS_KEY] = normalized;
    ctx.saveSettingsDebounced?.();
  }
  return normalized;
}

export function mountSettingsDrawer({ getSettings, onUpdate }) {
  const host = document.getElementById('extensions_settings2') ?? document.getElementById('extensions_settings');
  if (!host) return null;
  const existing = document.getElementById('wc-extension-settings');
  if (existing) existing.remove();

  const container = document.createElement('div');
  container.id = 'wc-extension-settings';
  container.className = 'wc-extension-settings';
  container.innerHTML = `
    <div class="inline-drawer">
      <div class="inline-drawer-toggle inline-drawer-header">
        <b>Đếm số từ</b>
        <div class="inline-drawer-icon fa-solid fa-circle-chevron-down down"></div>
      </div>
      <div class="inline-drawer-content">
        <div class="wc-settings-body">
          <label class="checkbox_label wc-check-row" for="wc-enabled">
            <input id="wc-enabled" type="checkbox">
            <span>Bật đếm số từ</span>
          </label>

          <div class="wc-section">
            <div class="wc-section-title">Hiển thị & Giao diện</div>
            <div class="wc-inline-checks">
              <label class="checkbox_label wc-check-row" for="wc-show-ai">
                <input id="wc-show-ai" type="checkbox">
                <span>Phản hồi AI</span>
              </label>
              <label class="checkbox_label wc-check-row" for="wc-show-user">
                <input id="wc-show-user" type="checkbox">
                <span>Tin nhắn người chơi</span>
              </label>
              <label class="checkbox_label wc-check-row" for="wc-show-tps" title="Hiển thị tốc độ tạo (Token/giây) bên dưới mục t của phản hồi AI">
                <input id="wc-show-tps" type="checkbox">
                <span>TPS</span>
              </label>
            </div>
            <small class="wc-hint">Khi streaming, TPS hiển thị tốc độ tức thời; sẽ ẩn nếu không có dữ liệu tạo.</small>

            <div class="wc-field-row">
              <div class="wc-slider-head">
                <label for="wc-badge-scale">Cỡ chữ hiển thị</label>
                <div class="wc-slider-actions">
                  <span id="wc-badge-scale-val" class="wc-slider-value">100%</span>
                  <button type="button" id="wc-reset-scale" class="menu_button wc-mini-btn" title="Khôi phục cỡ chữ mặc định (bằng với t / s gốc)">Mặc định</button>
                </div>
              </div>
              <input id="wc-badge-scale" class="wc-range" type="range" min="70" max="150" step="5" value="100">
            </div>
          </div>

          <div class="wc-section">
            <div class="wc-section-title">Thẻ thống kê hiển thị (tự điền)</div>
            <input id="wc-display-target" class="text_pole wc-input" type="text" placeholder="VD: content, story (trống = toàn văn)" autocomplete="off">
            <small class="wc-hint">Hỗ trợ một hoặc nhiều thẻ (cách nhau bằng dấu phẩy), hỗ trợ cả dạng &lt;content&gt;; để trống sẽ đếm toàn văn sau khi loại trừ.</small>

            <label class="checkbox_label wc-check-row" for="wc-user-ignore-targets">
              <input id="wc-user-ignore-targets" type="checkbox">
              <span>Đếm trực tiếp toàn văn tin nhắn người chơi (không giới hạn theo thẻ chính)</span>
            </label>

            <label class="checkbox_label wc-check-row" for="wc-missing-fallback">
              <input id="wc-missing-fallback" type="checkbox">
              <span>Khi không thấy thẻ chính, hiển thị toàn văn sau khi đã loại trừ</span>
            </label>
          </div>

          <div class="wc-section">
            <div class="wc-section-title">Quy tắc đếm</div>
            <div class="wc-field-row">
              <label for="wc-count-unit">Cách tính số từ</label>
              <select id="wc-count-unit" class="text_pole wc-select">
                <option value="char">Theo ký tự (chữ Hán + chữ cái)</option>
                <option value="word">Theo từ (chữ Hán + từ Latin)</option>
              </select>
            </div>
            <label class="checkbox_label wc-check-row" for="wc-include-punctuation">
              <input id="wc-include-punctuation" type="checkbox">
              <span>Tính cả dấu câu</span>
            </label>
            <label class="checkbox_label wc-check-row" id="wc-include-spaces-row" for="wc-include-spaces">
              <input id="wc-include-spaces" type="checkbox">
              <span>Tính cả khoảng trắng (chỉ áp dụng khi đếm theo ký tự)</span>
            </label>
            <label class="checkbox_label wc-check-row" for="wc-strip-md">
              <input id="wc-strip-md" type="checkbox">
              <span>Bỏ ký hiệu định dạng Markdown (**, *, &gt;, v.v.)</span>
            </label>
          </div>

          <div class="wc-section">
            <div class="wc-section-head">
              <label class="checkbox_label wc-check-row" for="wc-exclude-enabled">
                <input id="wc-exclude-enabled" type="checkbox">
                <span>Loại trừ nội dung</span>
              </label>
              <button type="button" id="wc-reset-exclude" class="menu_button wc-mini-btn" title="Khôi phục quy tắc loại trừ mặc định">Khôi phục mặc định</button>
            </div>
            <div id="wc-exclude-list" class="wc-exclude-list"></div>
            <button type="button" id="wc-add-exclude" class="menu_button wc-add-btn">
              <i class="fa-solid fa-plus" aria-hidden="true"></i>
              <span>Thêm quy tắc loại trừ</span>
            </button>
            <small class="wc-hint">Hỗ trợ cặp thẻ và ký hiệu tùy chỉnh (VD: 『 → 』).<br>Nội dung bị loại trừ sẽ không tính vào số từ hiển thị và tổng chat, nhưng vẫn xem được phân bổ từng thẻ trong khung chi tiết.</small>
          </div>

          <div class="wc-section">
            <div class="wc-section-title">Thời gian thực & Hiển thị mở rộng</div>
            <label class="checkbox_label wc-check-row" for="wc-realtime-streaming">
              <input id="wc-realtime-streaming" type="checkbox">
              <span>Cập nhật số từ và tốc độ theo thời gian thực khi streaming</span>
            </label>
            <label class="checkbox_label wc-check-row" for="wc-realtime-editing">
              <input id="wc-realtime-editing" type="checkbox">
              <span>Cập nhật số từ theo thời gian thực khi sửa tin nhắn</span>
            </label>
            <label class="checkbox_label wc-check-row" for="wc-show-input-counter">
              <input id="wc-show-input-counter" type="checkbox">
              <span>Hiển thị số từ ở khung nhập liệu phía dưới</span>
            </label>
            <label class="checkbox_label wc-check-row" for="wc-show-chat-totals">
              <input id="wc-show-chat-totals" type="checkbox">
              <span>Hiển thị tổng số từ tích lũy của toàn bộ đoạn chat</span>
            </label>
          </div>
        </div>
      </div>
    </div>
  `;

  host.append(container);

  const el = id => container.querySelector(`#${id}`);
  const excludeList = el('wc-exclude-list');

  const commit = patch => {
    const current = getSettings();
    onUpdate({ ...current, ...patch });
  };

  const renderExcludeRows = rules => {
    excludeList.innerHTML = '';
    if (!rules.length) {
      const empty = document.createElement('div');
      empty.className = 'wc-exclude-empty';
      empty.textContent = 'Chưa có quy tắc loại trừ';
      excludeList.append(empty);
      return;
    }
    rules.forEach((rule, index) => {
      const row = document.createElement('div');
      row.className = 'wc-exclude-row';
      row.dataset.index = String(index);

      const startInput = document.createElement('input');
      startInput.type = 'text';
      startInput.className = 'text_pole wc-input';
      startInput.placeholder = 'Mở: <think>';
      startInput.value = rule.start ?? '';
      startInput.setAttribute('aria-label', 'Chuỗi bắt đầu loại trừ');

      const arrow = document.createElement('span');
      arrow.className = 'wc-exclude-arrow';
      arrow.textContent = '→';

      const endInput = document.createElement('input');
      endInput.type = 'text';
      endInput.className = 'text_pole wc-input';
      endInput.placeholder = 'Đóng: </think>';
      endInput.value = rule.end ?? '';
      endInput.setAttribute('aria-label', 'Chuỗi kết thúc loại trừ');

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'menu_button wc-icon-btn';
      removeBtn.title = 'Xóa quy tắc này';
      removeBtn.setAttribute('aria-label', 'Xóa quy tắc này');
      removeBtn.innerHTML = '<i class="fa-solid fa-trash-can" aria-hidden="true"></i>';

      const syncRow = () => {
        const nextRules = getSettings().excludeRules.map((r, i) =>
          i === index ? { start: startInput.value, end: endInput.value } : { ...r },
        );
        commit({ excludeRules: nextRules });
      };

      startInput.addEventListener('input', syncRow);
      endInput.addEventListener('input', syncRow);
      removeBtn.addEventListener('click', () => {
        const nextRules = getSettings().excludeRules.filter((_, i) => i !== index);
        commit({ excludeRules: nextRules });
        renderExcludeRows(getSettings().excludeRules);
      });

      row.append(startInput, arrow, endInput, removeBtn);
      excludeList.append(row);
    });
  };

  const syncDrawer = () => {
    const s = getSettings();
    el('wc-enabled').checked = s.enabled;
    el('wc-show-ai').checked = s.showAi;
    el('wc-show-user').checked = s.showUser;
    el('wc-show-tps').checked = s.showTps;
    el('wc-badge-scale').value = String(s.badgeFontScale);
    el('wc-badge-scale-val').textContent = `${s.badgeFontScale}%`;
    const targetInput = el('wc-display-target');
    if (document.activeElement !== targetInput) {
      targetInput.value = s.displayTargetRaw;
    }
    el('wc-user-ignore-targets').checked = s.userIgnoreTargets;
    el('wc-missing-fallback').checked = s.missingTargetMode !== 'zero';
    el('wc-count-unit').value = s.countUnit;
    el('wc-include-punctuation').checked = s.includePunctuation;
    const isWordMode = s.countUnit === 'word';
    const spacesCheckbox = el('wc-include-spaces');
    spacesCheckbox.checked = s.includeSpaces;
    spacesCheckbox.disabled = isWordMode;
    el('wc-include-spaces-row').classList.toggle('wc-dimmed', isWordMode);
    el('wc-strip-md').checked = s.stripMarkdown;
    el('wc-exclude-enabled').checked = s.excludeEnabled;
    el('wc-realtime-streaming').checked = s.realtimeStreaming;
    el('wc-realtime-editing').checked = s.realtimeEditing;
    el('wc-show-input-counter').checked = s.showInputCounter;
    el('wc-show-chat-totals').checked = s.showChatTotalsInPopover;

    const editingExclude = excludeList.contains(document.activeElement);
    if (!editingExclude) {
      renderExcludeRows(s.excludeRules);
    }
    excludeList.classList.toggle('wc-dimmed', !s.excludeEnabled);
  };

  el('wc-enabled').addEventListener('change', e => commit({ enabled: e.target.checked }));
  el('wc-show-ai').addEventListener('change', e => commit({ showAi: e.target.checked }));
  el('wc-show-user').addEventListener('change', e => commit({ showUser: e.target.checked }));
  el('wc-show-tps').addEventListener('change', e => commit({ showTps: e.target.checked }));
  el('wc-badge-scale').addEventListener('input', e => {
    const scale = Number(e.target.value);
    el('wc-badge-scale-val').textContent = `${scale}%`;
    commit({ badgeFontScale: scale });
  });
  el('wc-reset-scale').addEventListener('click', () => commit({ badgeFontScale: 100 }));
  el('wc-display-target').addEventListener('input', e => commit({ displayTargetRaw: e.target.value }));
  el('wc-user-ignore-targets').addEventListener('change', e => commit({ userIgnoreTargets: e.target.checked }));
  el('wc-missing-fallback').addEventListener('change', e => commit({ missingTargetMode: e.target.checked ? 'fallback' : 'zero' }));
  el('wc-count-unit').addEventListener('change', e => commit({ countUnit: e.target.value }));
  el('wc-include-punctuation').addEventListener('change', e => commit({ includePunctuation: e.target.checked }));
  el('wc-include-spaces').addEventListener('change', e => commit({ includeSpaces: e.target.checked }));
  el('wc-strip-md').addEventListener('change', e => commit({ stripMarkdown: e.target.checked }));
  el('wc-exclude-enabled').addEventListener('change', e => {
    commit({ excludeEnabled: e.target.checked });
    excludeList.classList.toggle('wc-dimmed', !e.target.checked);
  });
  el('wc-realtime-streaming').addEventListener('change', e => commit({ realtimeStreaming: e.target.checked }));
  el('wc-realtime-editing').addEventListener('change', e => commit({ realtimeEditing: e.target.checked }));
  el('wc-show-input-counter').addEventListener('change', e => commit({ showInputCounter: e.target.checked }));
  el('wc-show-chat-totals').addEventListener('change', e => commit({ showChatTotalsInPopover: e.target.checked }));

  el('wc-add-exclude').addEventListener('click', () => {
    const nextRules = [...getSettings().excludeRules, { start: '', end: '' }];
    commit({ excludeRules: nextRules });
    renderExcludeRows(getSettings().excludeRules);
    const lastInput = excludeList.querySelector('.wc-exclude-row:last-child input');
    lastInput?.focus();
  });

  el('wc-reset-exclude').addEventListener('click', () => {
    commit({ excludeRules: DEFAULT_EXCLUDE_RULES.map(r => ({ ...r })) });
    renderExcludeRows(getSettings().excludeRules);
  });

  syncDrawer();
  return { container, syncDrawer };
}