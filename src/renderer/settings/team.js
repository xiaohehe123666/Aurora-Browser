/* =====================================================================
   Aurora 设置页 · 团队和特别感谢
   名单集中在下方 DATA，后续调整成员/分工/头像只需改这里。
   avatar 支持相对头像路径（avatars/xxx.jpg）、data: URL 或 https: 地址，
   留空则自动用姓名首字生成字标头像。
   ===================================================================== */
(function () {
  const DATA = {
    intro: {
      kicker: 'AURORA TEAM',
      title: '一群认真做浏览器的人',
      desc: 'Aurora 从一张干净的标签页起步，慢慢长出了同步、音乐播放器、下载管理、隐私保护和许多趁手的内置工具。这些细节背后，是团队成员在代码、视觉和测试里一遍遍打磨的结果。比起堆满花哨功能，我们更愿意把每天点开的东西做得顺手、可靠。',
      meta: ['独立开发团队', '桌面端 · Android 双端', '持续迭代中']
    },
    members: [
      {
        name: '堇',
        role: '发起人 · 核心开发',
        tag: '主创',
        creator: true,
        bio: 'Aurora 的发起者与核心作者，负责整体架构、功能设计、交互取舍与版本发布。',
        avatar: 'avatars/jin.jpg',
        link: ''
      },
      {
        name: '松暶啾橘',
        role: '出谋划策 · Bug 反馈',
        tag: '',
        bio: '一起头脑风暴、出谋划策，也在日常使用中帮忙发现问题、反馈 Bug。',
        avatar: 'avatars/m-songjiu.svg',
        link: ''
      },
      {
        name: 'bwd仙人',
        role: '出谋划策 · Bug 反馈',
        tag: '',
        bio: '点子与脑洞担当，积极为功能出主意，也反馈了不少测试中的 Bug。',
        avatar: 'avatars/bwd-xianren.jpg',
        link: ''
      },
      {
        name: 'bwd我日你仙人',
        role: '出谋划策 · Bug 反馈',
        tag: '',
        bio: '讨论方案时贡献想法和建议，遇到问题及时反馈，帮忙把体验磨顺。',
        avatar: 'avatars/bwd2.jpg',
        link: ''
      },
      {
        name: '烤面包机',
        role: '团队成员',
        tag: '',
        bio: 'Aurora 团队的一员，参与日常讨论与使用体验改进，一起完善产品细节。',
        avatar: 'avatars/m-toaster.svg',
        link: ''
      },
      {
        name: '宋',
        role: '团队成员',
        tag: '',
        bio: '参与使用与讨论，陪伴 Aurora 一路迭代成长，见证每个版本的变化。',
        avatar: 'avatars/m-song-seal.svg',
        link: ''
      }
    ],
    thanks: [
      {
        name: '汉化翻译组',
        role: '多语言翻译与校对',
        icon: 'translate',
        bio: '感谢汉化翻译组的伙伴，把界面与文案翻译成多国语言并反复校对，让不同语言的用户都能顺畅使用 Aurora。',
        avatar: ''
      },
      {
        name: '广告制作组',
        role: '宣传片与视觉制作',
        icon: 'clapper',
        bio: '感谢广告制作组用心打磨宣传片与宣传素材，把 Aurora 的闪光点拍给更多人看，让更多人认识这款浏览器。',
        avatar: ''
      }
    ],
    oss: [
      { name: 'Electron', desc: '跨平台桌面应用框架，提供窗口、托盘与系统集成能力', lic: 'MIT 许可' },
      { name: 'Chromium', desc: '网页渲染引擎与浏览器内核基础', lic: 'BSD 许可' },
      { name: 'Node.js', desc: '底层运行时环境与本地系统接口支持', lic: 'MIT 许可' },
      { name: 'DawnUI', desc: '内置界面组件基础，遵循 PolyForm 非商业许可', lic: '组件设计' }
    ]
  };

  window.AURORA_TEAM_DATA = DATA;

  const ICONS = {
    translate: '<path d="M2.5 4.5h7M6 2.8v1.7M8.2 4.5c-.6 2.6-2.4 4.6-4.9 5.4M5.6 7.7c.7 1.2 1.9 2.2 3.3 2.8M9.3 13.5l3-7 3 7M10.2 11.6h4.3"/>',
    clapper: '<rect x="2.5" y="5.4" width="11" height="7.8" rx="1.2"/><path d="M2.5 8.6h11M5.2 5.4l1.5 3.2M8.8 5.4l1.5 3.2"/>'
  };

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function avatarHtml(person, cls) {
    const name = String(person.name || 'A');
    const initial = (name.trim().slice(0, 1) || 'A').toUpperCase();
    const img = person.avatar
      ? `<img class="av-img" src="${esc(person.avatar)}" alt="" referrerpolicy="no-referrer" draggable="false">`
      : '';
    const icon = !person.avatar && person.icon && ICONS[person.icon]
      ? `<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[person.icon]}</svg>`
      : `<span class="av-initial">${esc(initial)}</span>`;
    return `<span class="${cls}${person.icon && !person.avatar ? ' is-icon' : ''}" aria-hidden="true">${icon}${img}</span>`;
  }

  function render() {
    const sec = document.getElementById('sec-team');
    if (!sec) return;

    const intro = DATA.intro || {};
    const members = Array.isArray(DATA.members) ? DATA.members : [];
    const thanks = Array.isArray(DATA.thanks) ? DATA.thanks : [];
    const oss = Array.isArray(DATA.oss) ? DATA.oss : [];

    const memberHtml = members.map((m) => {
      const tag = m.tag ? `<span class="tm-tag">${esc(m.tag)}</span>` : '';
      const link = m.link
        ? `<a class="tm-link" href="${esc(m.link)}" target="_blank" rel="noopener noreferrer" data-external="1">个人主页 ↗</a>`
        : '';
      return `
      <div class="card team-member${m.creator ? ' creator' : ''}" data-searchable="1" data-search="${esc(`团队 成员 ${m.name} ${m.role} ${m.tag || ''}`)}">
        <div class="tm-top">
          ${avatarHtml(m, 'tm-avatar')}
          <div class="tm-head">
            <div class="tm-name"><span class="tm-name-txt">${esc(m.name)}</span>${tag}</div>
            <div class="tm-role">${esc(m.role)}</div>
          </div>
        </div>
        <div class="tm-bio">${esc(m.bio)}</div>
        ${link}
      </div>`;
    }).join('');

    const thanksHtml = thanks.map((t) => `
      <div class="card thanks-item" data-searchable="1" data-search="${esc(`感谢 鸣谢 ${t.name} ${t.role}`)}">
        <div class="th-top">
          ${avatarHtml(t, 'th-avatar')}
          <div class="th-head">
            <div class="th-name">${esc(t.name)}</div>
            <div class="th-role">${esc(t.role)}</div>
          </div>
        </div>
        <div class="th-bio">${esc(t.bio)}</div>
      </div>`).join('');

    const ossHtml = oss.map((o) => `
      <div class="row">
        <div class="row-text">
          <div class="row-label">${esc(o.name)}</div>
          <div class="row-hint">${esc(o.desc)}</div>
        </div>
        <div class="row-ctl"><span class="oss-lic">${esc(o.lic)}</span></div>
      </div>`).join('');

    const metaHtml = Array.isArray(intro.meta) && intro.meta.length
      ? `<div class="team-meta">${intro.meta.map((x) => `<span>${esc(x)}</span>`).join('')}</div>`
      : '';
    const memberCols = members.length % 3 === 0 && members.length >= 3 ? ' cols-3' : ' cols-2';
    const thanksCols = thanks.length === 2 ? ' two' : '';

    const html = `
      <div class="card team-intro" data-searchable="1" data-search="团队 介绍 Aurora 团队介绍">
        <span class="team-logo" aria-hidden="true">
          <svg viewBox="0 0 32 32" fill="none">
            <path d="M3.5 21.5C8.5 21.5 10 9 16 9s7.5 12.5 12.5 12.5" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>
            <path d="M3.5 14.5C8.5 14.5 10 23 16 23s7.5-8.5 12.5-8.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" opacity=".45"/>
          </svg>
        </span>
        <div class="team-intro-body">
          <div class="team-kicker">${esc(intro.kicker)}</div>
          <div class="team-title">${esc(intro.title)}</div>
          <p class="team-desc">${esc(intro.desc)}</p>
          ${metaHtml}
        </div>
      </div>

      <div class="team-h team-h-members"><span>团队成员</span><span class="team-h-note">共 ${members.length} 位成员</span></div>
      <div class="team-grid${memberCols}">${memberHtml}</div>

      <div class="team-h team-h-thanks"><span>特别感谢</span><span class="team-h-note">感谢每一位让 Aurora 变得更好的人</span></div>
      <div class="thanks-grid${thanksCols}">${thanksHtml}</div>

      <div class="team-h team-h-oss"><span>开源与技术</span><span class="team-h-note">Aurora 建立在这些优秀的开源项目之上</span></div>
      <div class="card team-oss-card">${ossHtml}</div>
    `;

    sec.insertAdjacentHTML('beforeend', html);

    // 头像加载失败时回退为灰阶首字头像，不留下破图
    sec.querySelectorAll('.av-img').forEach((img) => {
      img.addEventListener('error', () => { img.style.display = 'none'; }, { once: true });
    });
  }

  render();
})();
