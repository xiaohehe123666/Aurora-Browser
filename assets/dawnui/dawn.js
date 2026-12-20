/* =====================================================================
   DawnUI · Aurora 适配层（行为部分）
   组件与动效参数取自 DawnUI，见 dawn.css 头部说明与 NOTICE.md。
   Required Notice: Copyright 2026 清晨方白晓 (Fang Baixiao in the morning)
   PolyForm Noncommercial License 1.0.0
   ===================================================================== */

(function () {
  'use strict';

  const SPRING = 'cubic-bezier(.34,1.56,.64,1)';
  const $ = (tag, cls, html) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (html != null) el.innerHTML = html;
    return el;
  };

  const SVG_NS = 'http://www.w3.org/2000/svg';
  function icon(paths, size = 14, width = 2.6) {
    const svg = document.createElementNS(SVG_NS, 'svg');
    svg.setAttribute('viewBox', '0 0 24 24');
    svg.setAttribute('width', size);
    svg.setAttribute('height', size);
    svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor');
    svg.setAttribute('stroke-width', width);
    svg.setAttribute('stroke-linecap', 'round');
    svg.setAttribute('stroke-linejoin', 'round');
    const p = document.createElementNS(SVG_NS, 'path');
    p.setAttribute('d', paths);
    svg.appendChild(p);
    return { svg, path: p };
  }

  const PLUS = 'M12 5L12 19M5 12L19 12';
  const CHECK = 'M5 12.5L9.5 17M9.5 17L19 7.5';

  /* 前缘先走、后缘滞后跟上的拉伸（DawnUI core.stretch） */
  function stretch(el, left, right, dir, fast = 0.26, slow = 0.46) {
    const ease = 'cubic-bezier(.5,0,.2,1)';
    const lead = dir >= 0 ? 'right' : 'left';
    const trail = dir >= 0 ? 'left' : 'right';
    el.style.transition = `${lead} ${fast}s ${ease}, ${trail} ${slow}s ${SPRING} .06s`;
    el.style.left = `${left}px`;
    el.style.right = `${right}px`;
  }

  /* ------------------------------ 分段控制器 ------------------------------ */

  function segmented({ items = [], value, onChange } = {}) {
    const root = $('div', 'dwn-seg');
    root.setAttribute('role', 'tablist');
    const ind = $('div', 'dwn-seg-ind');
    root.appendChild(ind);

    let current = value != null ? value : (items[0] && items[0].key);
    let currentIndex = Math.max(0, items.findIndex((i) => i.key === current));

    const btns = items.map((item, i) => {
      const b = $('button', 'dwn-seg-btn');
      b.type = 'button';
      b.textContent = item.label;
      b.dataset.key = item.key;
      b.setAttribute('role', 'tab');
      b.addEventListener('click', () => {
        if (i === currentIndex) return;
        set(i, true);
        if (onChange) onChange(items[i].key);
      });
      root.appendChild(b);
      return b;
    });

    function place(dir) {
      const b = btns[currentIndex];
      if (!b) return;
      b.classList.add('on');
      btns.forEach((x, i) => {
        if (i !== currentIndex) x.classList.remove('on');
        x.setAttribute('aria-selected', i === currentIndex ? 'true' : 'false');
      });
      const left = b.offsetLeft;
      const right = root.clientWidth - b.offsetLeft - b.offsetWidth;
      if (dir == null) {
        ind.style.transition = 'none';
        ind.style.left = `${left}px`;
        ind.style.right = `${right}px`;
        // 先落位再加过渡，避免第一次出现时从左边飞过来
        requestAnimationFrame(() => { ind.style.transition = ''; });
      } else {
        stretch(ind, left, right, dir);
      }
    }

    function set(i, animate) {
      const dir = i > currentIndex ? 1 : -1;
      currentIndex = i;
      current = items[i].key;
      place(animate ? dir : null);
    }

    requestAnimationFrame(() => place(null));
    root.setValue = (key) => {
      const i = items.findIndex((x) => x.key === key);
      if (i >= 0) set(i, true);
    };
    root.getValue = () => current;
    // 容器尺寸变化（语言切换、窗口缩放、折叠展开）后重新对齐指示块
    root.refresh = () => place(null);
    if (typeof ResizeObserver === 'function') {
      let ready = false;
      const ro = new ResizeObserver(() => {
        if (!ready) { ready = true; return; }
        place(null);
      });
      ro.observe(root);
    }
    return root;
  }

  /* ------------------------------ 标签多选 ------------------------------ */

  function chips({ items = [], value, multi = false, onChange } = {}) {
    const root = $('div', 'dwn-chips');
    let current = multi ? new Set(value || []) : (value != null ? value : items[0] && items[0].key);

    const nodes = items.map((item) => {
      const on = multi ? current.has(item.key) : current === item.key;
      const c = $('span', `dwn-chip${on ? ' on' : ''}`);
      const check = icon(CHECK, 10, 3);
      const box = $('b');
      box.appendChild(check.svg);
      c.appendChild(box);
      c.appendChild(document.createTextNode(item.label));
      c.addEventListener('click', () => {
        if (multi) {
          if (current.has(item.key)) current.delete(item.key);
          else current.add(item.key);
          c.classList.toggle('on');
        } else {
          if (current === item.key) return;
          current = item.key;
          nodes.forEach((n) => n.classList.remove('on'));
          c.classList.add('on');
        }
        c.animate(
          [{ transform: 'scale(1)' }, { transform: 'scale(.9)' }, { transform: 'scale(1)' }],
          { duration: 300, easing: 'ease-out' }
        );
        if (onChange) onChange(multi ? [...current] : current);
      });
      root.appendChild(c);
      return c;
    });

    root.getValue = () => (multi ? [...current] : current);
    root.setValue = (v) => {
      if (multi) {
        current = new Set(v || []);
        nodes.forEach((n, i) => n.classList.toggle('on', current.has(items[i].key)));
        return;
      }
      if (!items.some((x) => x.key === v)) return;
      current = v;
      nodes.forEach((n, i) => n.classList.toggle('on', items[i].key === v));
    };
    return root;
  }

  /* ------------------------------ 关注按钮 ------------------------------ */

  function follow({ label = '', doneLabel = '', onLabel, onClick, disabled = false } = {}) {
    const root = $('button', 'dwn-btn');
    root.type = 'button';
    const { svg, path } = icon(PLUS, 13);
    root.appendChild(svg);
    const a = $('span', 'dwn-btn-a');
    const b = $('span', 'dwn-btn-b');
    a.textContent = label;
    b.textContent = doneLabel;
    root.appendChild(a);
    root.appendChild(b);
    root.disabled = !!disabled;

    let done = false;
    root.setDone = (next, animate = true) => {
      if (next === done) return;
      const w0 = root.offsetWidth;
      done = next;
      root.classList.toggle('done', done);
      path.setAttribute('d', done ? CHECK : PLUS);
      if (!animate) return;
      root.animate([{ width: `${w0}px` }, { width: `${root.offsetWidth}px` }], {
        duration: 480,
        easing: SPRING
      });
      root.animate([{ transform: 'scale(.94)' }, { transform: 'none' }], {
        duration: 300,
        easing: 'ease-out'
      });
    };
    root.setLabel = (text, nextLabel) => {
      a.textContent = text;
      if (nextLabel != null) b.textContent = nextLabel;
    };
    root.setBusy = (busy) => {
      root.disabled = !!busy;
      root.classList.toggle('busy', !!busy);
    };
    root.isDone = () => done;
    root.addEventListener('click', (e) => {
      if (root.disabled) return;
      if (onClick) onClick(e);
    });
    void onLabel;
    return root;
  }

  /* ------------------------------ 翻面开关 ------------------------------ */

  function knob({ on = false, title, disabled = false, onChange } = {}) {
    const root = $('button', 'dwn-knob');
    root.type = 'button';
    root.setAttribute('role', 'switch');
    root.innerHTML = '<b><i></i><i></i></b>';
    if (title) root.title = title;
    let state = !!on;
    root.classList.toggle('on', state);
    root.setAttribute('aria-checked', state ? 'true' : 'false');
    root.disabled = !!disabled;

    root.setOn = (next, animate = true) => {
      state = !!next;
      root.classList.toggle('on', state);
      root.setAttribute('aria-checked', state ? 'true' : 'false');
      if (animate) {
        root.animate([{ transform: 'scale(.94)' }, { transform: 'none' }], {
          duration: 260,
          easing: 'ease-out'
        });
      }
    };
    root.isOn = () => state;
    root.addEventListener('click', () => {
      if (root.disabled) return;
      root.setOn(!state);
      if (onChange) onChange(state);
    });
    return root;
  }

  /* ------------------------------ 潮汐进度 ------------------------------ */

  function tide() {
    const root = $('div', 'dwn-tide');
    root.appendChild($('i'));
    root.start = () => root.classList.add('on');
    root.stop = () => root.classList.remove('on');
    return root;
  }

  /* ------------------------------ 角标 ------------------------------ */

  function badge(text, kind) {
    const el = $('span', `dwn-badge${kind ? ' ' + kind : ''}`);
    el.textContent = text;
    return el;
  }

  window.DawnUI = { segmented, chips, follow, knob, tide, badge, icon, stretch };
})();
