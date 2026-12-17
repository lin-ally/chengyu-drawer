/* ============ 成语抽签器 · 渲染层逻辑 ============ */
(() => {
  'use strict';

  // ---------- 状态 ----------
  let ALL = [];                 // 全部成语
  let pool = [];                // 当前筛选池
  let current = null;           // 当前成语
  let category = '全部';
  let sentiment = '全部';       // 感情色彩筛选：全部/褒义/贬义/中性
  let rolling = false;
  let soundOn = true;

  const STORE_KEY = 'chengyu_drawer_v1';
  let store = loadStore();
  let history = store.history || [];   // {id, word, time}
  let favorites = store.favorites || []; // {id, word, time}
  let checkins = store.checkins || {};   // { 'YYYY-MM-DD': count }

  // ---------- DOM ----------
  const $ = (id) => document.getElementById(id);
  const el = {
    statToday: $('statToday'), statStreak: $('statStreak'), statTotal: $('statTotal'),
    soundBtn: $('soundBtn'), aboutBtn: $('aboutBtn'), modalVersion: $('modalVersion'),
    categoryChips: $('categoryChips'), sentimentChips: $('sentimentChips'),
    drawBtn: $('drawBtn'), drawCard: $('drawCard'), signTube: document.querySelector('.sign-tube'),
    drawPlaceholder: $('drawPlaceholder'), drawResult: $('drawResult'),
    drawWord: $('drawWord'), drawPinyin: $('drawPinyin'),
    detailEmpty: $('detailEmpty'), detailContent: $('detailContent'),
    detailWord: $('detailWord'), detailPinyin: $('detailPinyin'),
    detailTags: $('detailTags'), sentimentBadge: $('sentimentBadge'),
    detailMeaning: $('detailMeaning'), detailFocus: $('detailFocus'), focusWrap: $('focusWrap'),
    detailExample: $('detailExample'), detailSource: $('detailSource'),
    detailSyn: $('detailSyn'), detailAnt: $('detailAnt'),
    speakBtn: $('speakBtn'), favBtn: $('favBtn'),
    sourceWrap: $('sourceWrap'), synWrap: $('synWrap'), antWrap: $('antWrap'),
    checkinStreak: $('checkinStreak'), checkinTip: $('checkinTip'), calendar: $('calendar'),
    exportBtn: $('exportBtn'), historyList: $('historyList'), favoritesList: $('favoritesList'),
    favCount: $('favCount'), clearHistoryBtn: $('clearHistoryBtn'),
    aboutModal: $('aboutModal'), modalClose: $('modalClose'), toast: $('toast')
  };

  // ---------- 工具 ----------
  function loadStore() {
    try { return JSON.parse(localStorage.getItem(STORE_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveStore() {
    store.history = history;
    store.favorites = favorites;
    store.checkins = checkins;
    localStorage.setItem(STORE_KEY, JSON.stringify(store));
  }
  function todayKey(d = new Date()) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  }
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }
  function toast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => el.toast.classList.remove('show'), 1800);
  }
  function beep(kind) {
    if (!soundOn) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ctx = beep._ctx || (beep._ctx = new AC());
      const notes = kind === 'draw' ? [523, 659, 784] : [880];
      notes.forEach((f, i) => {
        const o = ctx.createOscillator(), g = ctx.createGain();
        o.type = 'sine'; o.frequency.value = f;
        g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.09);
        g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + i * 0.09 + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.09 + 0.22);
        o.connect(g).connect(ctx.destination);
        o.start(ctx.currentTime + i * 0.09);
        o.stop(ctx.currentTime + i * 0.09 + 0.25);
      });
    } catch (e) { /* 音效失败不影响功能 */ }
  }

  // ---------- 初始化 ----------
  async function init() {
    try {
      ALL = await window.api.getIdioms();
      if (!ALL || !ALL.length) throw new Error('empty');
    } catch (e) {
      document.querySelector('.stage').innerHTML = '<div style="padding:60px;color:#b23a2e">成语数据加载失败，请重新安装应用。</div>';
      return;
    }
    let info = {};
    try { info = await window.api.getAppInfo(); } catch (e) {}
    el.modalVersion.textContent = 'v' + (info.version || '1.0.0');

    buildCategories();
    applyFilter();
    refreshStats();
    renderCalendar();
    renderHistory();
    renderFavorites();
    bindEvents();
  }

  // ---------- 分类 ----------
  function buildCategories() {
    const counts = {};
    ALL.forEach(it => (it.tags || []).forEach(t => {
      if (!['褒义', '贬义', '中性'].includes(t)) counts[t] = (counts[t] || 0) + 1;
    }));
    const order = ['全部', '高频易混', '寓言故事', '历史典故', '人物品质', '人物才能', '学习积累', '学习工作', '发展变化', '自然景物', '感受', '文化', '教育', '常用'];
    const cats = order.filter(c => c === '全部' || counts[c]);
    Object.keys(counts).sort().forEach(c => { if (!cats.includes(c)) cats.push(c); });
    el.categoryChips.innerHTML = cats.map(c =>
      `<button class="chip${c === category ? ' active' : ''}" data-cat="${escapeHtml(c)}">${escapeHtml(c)}${c === '全部' ? ` <small>(${ALL.length})</small>` : ''}</button>`
    ).join('');
    el.categoryChips.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        category = chip.dataset.cat;
        el.categoryChips.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
        applyFilter();
        toast(`已切换：${category}（${pool.length} 条）`);
      });
    });

    // 感情色彩筛选
    const sentis = [
      { key: '全部', label: '全部' },
      { key: '褒义', label: '褒义' },
      { key: '贬义', label: '贬义' },
      { key: '中性', label: '中性' }
    ];
    el.sentimentChips.innerHTML = sentis.map(s =>
      `<button class="chip chip-${s.key}${s.key === sentiment ? ' active' : ''}" data-senti="${s.key}">${s.label}</button>`
    ).join('');
    el.sentimentChips.querySelectorAll('.chip').forEach(chip => {
      chip.addEventListener('click', () => {
        sentiment = chip.dataset.senti;
        el.sentimentChips.querySelectorAll('.chip').forEach(c => c.classList.toggle('active', c === chip));
        applyFilter();
        toast(`感情色彩：${sentiment}（${pool.length} 条）`);
      });
    });
  }
  function applyFilter() {
    pool = ALL.filter(it => {
      const catOk = category === '全部' || (it.tags || []).includes(category);
      const sentiOk = sentiment === '全部' || it.sentiment === sentiment;
      return catOk && sentiOk;
    });
    // 组合筛选结果为空时，回退到仅按感情色彩筛选，保证始终可抽
    if (!pool.length) {
      pool = sentiment === '全部' ? ALL.slice() : ALL.filter(it => it.sentiment === sentiment);
    }
    if (!pool.length) pool = ALL.slice();
  }

  // ---------- 抽签 ----------
  function draw() {
    if (rolling) return;
    rolling = true;
    el.drawBtn.classList.add('busy');
    el.drawCard.classList.add('flip');
    el.signTube.classList.add('drawing');
    beep('draw');

    // 滚动展示随机成语名
    el.drawPlaceholder.style.display = 'none';
    el.drawResult.style.display = 'block';
    el.drawCard.classList.add('rolling');
    let ticks = 0;
    const total = 14;
    const timer = setInterval(() => {
      const r = pool[Math.floor(Math.random() * pool.length)];
      el.drawWord.textContent = r.word;
      el.drawPinyin.textContent = r.pinyin;
      ticks++;
      if (ticks >= total) {
        clearInterval(timer);
        finish();
      }
    }, 65);

    function finish() {
      const pick = pool[Math.floor(Math.random() * pool.length)];
      current = pick;
      el.drawCard.classList.remove('rolling', 'flip');
      el.signTube.classList.remove('drawing');
      el.drawBtn.classList.remove('busy');
      el.drawWord.textContent = pick.word;
      el.drawPinyin.textContent = pick.pinyin;
      rolling = false;

      showDetail(pick);
      recordDraw(pick);
      beep('done');
    }
  }

  // ---------- 详情 ----------
  function showDetail(it) {
    el.detailEmpty.style.display = 'none';
    el.detailContent.style.display = 'block';
    el.detailContent.style.animation = 'none';
    void el.detailContent.offsetWidth;
    el.detailContent.style.animation = '';

    el.detailWord.textContent = it.word;
    el.detailPinyin.textContent = it.pinyin;
    el.detailMeaning.textContent = it.meaning || '—';
    el.detailExample.textContent = it.example || '—';

    // 感情色彩徽章（醒目展示）
    const senti = it.sentiment || '中性';
    const sentiClass = senti === '褒义' ? 'pos' : senti === '贬义' ? 'neg' : 'neu';
    const sentiIcon = senti === '褒义' ? '▲' : senti === '贬义' ? '▼' : '◆';
    el.sentimentBadge.className = 'sentiment-badge ' + sentiClass;
    el.sentimentBadge.textContent = sentiIcon + ' ' + senti;

    // 侧重点（备考辨析要点）
    setMeta(el.focusWrap, el.detailFocus, it.focus || '');

    // 标签（仅分类，感情色彩已由徽章展示，避免重复）
    const tags = (it.tags || [])
      .filter(t => !['褒义', '贬义', '中性'].includes(t))
      .map(t => `<span class="tag">${escapeHtml(t)}</span>`);
    el.detailTags.innerHTML = tags.join('');

    setMeta(el.sourceWrap, el.detailSource, it.source);
    setMeta(el.synWrap, el.detailSyn, (it.synonyms || []).join('、'));
    setMeta(el.antWrap, el.detailAnt, (it.antonyms || []).join('、'));

    const faved = favorites.some(f => f.id === it.id);
    el.favBtn.textContent = faved ? '★' : '☆';
    el.favBtn.classList.toggle('faved', faved);
  }
  function setMeta(wrap, node, val) {
    wrap.style.display = val ? '' : 'none';
    node.textContent = val || '';
  }

  // ---------- 记录 ----------
  function recordDraw(it) {
    const now = Date.now();
    history.unshift({ id: it.id, word: it.word, time: now });
    if (history.length > 200) history = history.slice(0, 200);
    const k = todayKey();
    checkins[k] = (checkins[k] || 0) + 1;
    store.total = (store.total || 0) + 1;
    saveStore();
    refreshStats();
    renderCalendar();
    renderHistory();
  }

  function refreshStats() {
    const k = todayKey();
    el.statToday.textContent = checkins[k] || 0;
    el.statStreak.textContent = calcStreak();
    el.statTotal.textContent = store.total || history.length;
    const streak = calcStreak();
    el.checkinStreak.textContent = streak;
    const todayCount = checkins[k] || 0;
    if (todayCount === 0) el.checkinTip.textContent = '抽一签，开启今天的学习吧';
    else if (todayCount < 5) el.checkinTip.textContent = `今日已抽 ${todayCount} 签，继续保持～`;
    else el.checkinTip.textContent = `今日已抽 ${todayCount} 签，打卡达标！真棒 🎉`;
  }

  function calcStreak() {
    // 从今天（或昨天）往前数连续有打卡的天数
    let streak = 0;
    const d = new Date();
    if (!checkins[todayKey(d)]) d.setDate(d.getDate() - 1); // 今天没打卡则从昨天算起
    while (checkins[todayKey(d)]) {
      streak++;
      d.setDate(d.getDate() - 1);
    }
    return streak;
  }

  // ---------- 日历 ----------
  function renderCalendar() {
    const weeks = 5;
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // 计算本周一
    const dayOfWeek = (today.getDay() + 6) % 7; // 周一=0
    const start = new Date(today);
    start.setDate(today.getDate() - dayOfWeek - (weeks - 1) * 7);

    const heads = ['一', '二', '三', '四', '五', '六', '日'].map(h => `<div class="cal-head">${h}</div>`).join('');
    let cells = '';
    for (let i = 0; i < weeks * 7; i++) {
      const d = new Date(start);
      d.setDate(start.getDate() + i);
      const key = todayKey(d);
      const count = checkins[key] || 0;
      const level = count === 0 ? '' : count < 4 ? 'l1' : count < 10 ? 'l2' : 'l3';
      const isToday = key === todayKey(today);
      const dayNum = d.getDate();
      cells += `<div class="cal-cell ${level}" title="${key}：${count} 签" style="${isToday ? 'outline:2px solid #b23a2e;outline-offset:-2px;' : ''}">${dayNum}</div>`;
    }
    el.calendar.innerHTML = heads + cells;
  }

  // ---------- 历史 ----------
  function renderHistory() {
    if (!history.length) {
      el.historyList.innerHTML = '<div class="empty-hint">还没有抽取记录<br>抽一签，开启积累之旅</div>';
      return;
    }
    el.historyList.innerHTML = history.slice(0, 60).map(h => {
      const it = ALL.find(x => x.id === h.id);
      return `<div class="record" data-id="${h.id}">
        <div class="record-info">
          <div class="record-word">${escapeHtml(h.word)}</div>
          <div class="record-meaning">${escapeHtml(it ? (it.meaning || '') : '')}</div>
          <div class="record-time">${formatTime(h.time)}</div>
        </div>
      </div>`;
    }).join('');
    bindRecordClicks(el.historyList);
  }

  // ---------- 收藏 ----------
  function renderFavorites() {
    el.favCount.textContent = favorites.length;
    if (!favorites.length) {
      el.favoritesList.innerHTML = '<div class="empty-hint">还没有收藏<br>点击详情卡右上角的 ☆ 收藏成语</div>';
      return;
    }
    el.favoritesList.innerHTML = favorites.map(f => {
      const it = ALL.find(x => x.id === f.id);
      return `<div class="record" data-id="${f.id}">
        <div class="fav-star">★</div>
        <div class="record-info">
          <div class="record-word">${escapeHtml(f.word)}</div>
          <div class="record-meaning">${escapeHtml(it ? (it.meaning || '') : '')}</div>
        </div>
        <button class="record-del" data-del="${f.id}" title="取消收藏">×</button>
      </div>`;
    }).join('');
    bindRecordClicks(el.favoritesList);
    el.favoritesList.querySelectorAll('.record-del').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(Number(btn.dataset.del));
      });
    });
  }

  function bindRecordClicks(container) {
    container.querySelectorAll('.record').forEach(rec => {
      rec.addEventListener('click', () => {
        const it = ALL.find(x => x.id === Number(rec.dataset.id));
        if (it) { current = it; showDetail(it); toast('已载入：' + it.word); }
      });
    });
  }

  function formatTime(ts) {
    const d = new Date(ts);
    const diff = Date.now() - ts;
    if (diff < 60000) return '刚刚';
    if (diff < 3600000) return Math.floor(diff / 60000) + ' 分钟前';
    if (diff < 86400000) return Math.floor(diff / 3600000) + ' 小时前';
    return `${d.getMonth() + 1}月${d.getDate()}日 ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
  }

  // ---------- 收藏/朗读/导出 ----------
  function toggleFav(id) {
    const idx = favorites.findIndex(f => f.id === id);
    if (idx >= 0) {
      const w = favorites[idx].word;
      favorites.splice(idx, 1);
      toast('已取消收藏：' + w);
    } else {
      const it = ALL.find(x => x.id === id);
      if (it) {
        favorites.unshift({ id: it.id, word: it.word, time: Date.now() });
        toast('已收藏：' + it.word);
      }
    }
    saveStore();
    renderFavorites();
    if (current) {
      const faved = favorites.some(f => f.id === current.id);
      el.favBtn.textContent = faved ? '★' : '☆';
      el.favBtn.classList.toggle('faved', faved);
    }
  }

  function speak() {
    if (!current) { toast('请先抽取一个成语'); return; }
    window.api.speak(current.word + '。' + current.meaning)
      .then(r => { if (r && r.ok) toast('正在朗读：' + current.word); else toast('当前系统暂无中文语音'); })
      .catch(() => toast('朗读功能不可用'));
  }

  function exportCheckins() {
    const lines = ['成语抽签器 · 打卡记录', '导出时间：' + new Date().toLocaleString('zh-CN'), ''];
    const keys = Object.keys(checkins).sort();
    if (!keys.length) lines.push('（暂无打卡记录）');
    keys.forEach(k => lines.push(`${k}　${checkins[k]} 签`));
    lines.push('', `累计抽取：${store.total || history.length}`, `连续打卡：${calcStreak()} 天`);
    const content = lines.join('\n');
    window.api.saveFile(`成语抽签打卡记录_${todayKey()}.txt`, content)
      .then(r => { if (r && r.ok) toast('已导出打卡记录'); })
      .catch(() => toast('导出失败'));
  }

  // ---------- 事件绑定 ----------
  function bindEvents() {
    el.drawBtn.addEventListener('click', draw);
    el.speakBtn.addEventListener('click', speak);
    el.favBtn.addEventListener('click', () => { if (current) toggleFav(current.id); else toast('请先抽取一个成语'); });
    el.exportBtn.addEventListener('click', exportCheckins);
    el.clearHistoryBtn.addEventListener('click', () => {
      if (!history.length) return;
      history = []; saveStore(); renderHistory(); toast('历史记录已清空');
    });

    // Tab 切换
    document.querySelectorAll('.tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.tab').forEach(t => t.classList.toggle('active', t === tab));
        document.querySelectorAll('.tab-panel').forEach(p => p.classList.toggle('active', p.id === 'panel-' + tab.dataset.tab));
      });
    });

    // 音效开关
    el.soundBtn.addEventListener('click', () => {
      soundOn = !soundOn;
      el.soundBtn.classList.toggle('off', !soundOn);
      toast(soundOn ? '音效已开启' : '音效已关闭');
    });

    // 关于
    el.aboutBtn.addEventListener('click', () => { el.aboutModal.style.display = 'flex'; });
    el.modalClose.addEventListener('click', () => { el.aboutModal.style.display = 'none'; });
    el.aboutModal.addEventListener('click', (e) => { if (e.target === el.aboutModal) el.aboutModal.style.display = 'none'; });

    // 快捷键
    document.addEventListener('keydown', (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (el.aboutModal.style.display !== 'none') {
        if (e.key === 'Escape') el.aboutModal.style.display = 'none';
        return;
      }
      if (e.code === 'Space') { e.preventDefault(); draw(); }
      else if (e.key.toLowerCase() === 'l') speak();
      else if (e.key.toLowerCase() === 'f') { if (current) toggleFav(current.id); }
    });
  }

  // 启动
  window.addEventListener('DOMContentLoaded', init);
})();
