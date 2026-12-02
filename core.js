var SUPABASE_URL = 'https://azzhruqhvmxqwsyatlju.supabase.co';
var SUPABASE_KEY = 'sb_publishable_6o-6hZbA_1eFbuEPdSPisA_4duD6tlQ';
var OFFICE = '../jf-office/';
var sb = null, user = null;
function $(id) { return document.getElementById(id); }
function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function uid() { return Math.random().toString(36).slice(2, 10); }
function ic(name, small) { return '<svg class="i' + (small ? ' s' : '') + '"><use href="#' + name + '"/></svg>'; }
function h(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
function clone(o) { return JSON.parse(JSON.stringify(o)); }
function nameOf(u) { if (!u) return ''; var m = u.user_metadata || {}; return m.name || (u.email || '').split('@')[0]; }
function when(iso) {
  if (!iso) return '';
  var d = new Date(iso), n = new Date(), t = d.toLocaleTimeString('nl-NL', { hour: '2-digit', minute: '2-digit' });
  var day = 86400000, a = new Date(n.getFullYear(), n.getMonth(), n.getDate()) - new Date(d.getFullYear(), d.getMonth(), d.getDate());
  if (a <= 0) return 'Vandaag, ' + t;
  if (a <= day) return 'Gisteren, ' + t;
  return d.toLocaleDateString('nl-NL', { day: 'numeric', month: 'short', year: d.getFullYear() === n.getFullYear() ? undefined : 'numeric' });
}

/* ---------- toasts, modals, menus ---------- */
var toastTimer = null;
function toast(msg, action, fn) {
  var old = document.querySelector('.toast'); if (old) old.remove();
  var t = h('div', 'toast', '<span>' + esc(msg) + '</span>');
  if (action) { var b = h('button', '', esc(action)); b.onclick = function () { t.remove(); fn(); }; t.appendChild(b); }
  document.body.appendChild(t); clearTimeout(toastTimer); toastTimer = setTimeout(function () { t.remove(); }, 5000);
}
function modal(html, onOpen) {
  var ov = h('div', 'ov'), m = h('div', 'modal', html); ov.appendChild(m); document.body.appendChild(ov);
  function close() { ov.remove(); document.removeEventListener('keydown', key); }
  function key(e) { if (e.key === 'Escape') close(); }
  ov.addEventListener('mousedown', function (e) { if (e.target === ov) close(); });
  document.addEventListener('keydown', key);
  m.querySelectorAll('[data-close]').forEach(function (b) { b.onclick = close; });
  if (onOpen) onOpen(m, close);
  return { el: m, close: close };
}
function confirmBox(title, text, ok, danger) {
  return new Promise(function (res) {
    modal('<h2>' + esc(title) + '</h2><p>' + esc(text) + '</p><div class="foot"><button class="btn" data-close>Annuleren</button><button class="btn ' + (danger ? 'danger' : 'pri') + '" id="mOk">' + esc(ok) + '</button></div>', function (m, close) {
      m.querySelector('#mOk').onclick = function () { close(); res(true); };
      var c = m.querySelector('[data-close]'); c.onclick = function () { close(); res(false); };
    });
  });
}
function promptBox(title, label, value, ok) {
  return new Promise(function (res) {
    modal('<h2>' + esc(title) + '</h2><label class="field">' + esc(label) + '<input id="mIn"></label><div class="foot"><button class="btn" data-close>Annuleren</button><button class="btn pri" id="mOk">' + esc(ok) + '</button></div>', function (m, close) {
      var i = m.querySelector('#mIn'); i.value = value || ''; setTimeout(function () { i.focus(); i.select(); }, 0);
      function done() { close(); res(i.value.trim()); }
      m.querySelector('#mOk').onclick = done;
      i.onkeydown = function (e) { if (e.key === 'Enter') done(); };
      m.querySelector('[data-close]').onclick = function () { close(); res(null); };
    });
  });
}
var openPop = null;
function closePop() { if (openPop) { openPop.remove(); openPop = null; document.querySelectorAll('.mn button.open').forEach(function (b) { b.classList.remove('open'); }); } }
document.addEventListener('mousedown', function (e) { if (openPop && !openPop.contains(e.target) && !e.target.closest('[data-pop]')) closePop(); });
document.addEventListener('keydown', function (e) { if (e.key === 'Escape') closePop(); });
function placePop(p, anchor) {
  document.body.appendChild(p);
  var r = anchor.getBoundingClientRect(), w = p.offsetWidth, hh = p.offsetHeight;
  var x = Math.min(r.left, innerWidth - w - 8), y = r.bottom + 4;
  if (y + hh > innerHeight - 8) y = Math.max(8, r.top - hh - 4);
  p.style.left = Math.max(8, x) + 'px'; p.style.top = y + 'px';
  openPop = p;
}
function popMenu(anchor, items) {
  closePop();
  var p = h('div', 'pop');
  items.forEach(function (it) {
    if (!it) return;
    if (it === '-') { p.appendChild(h('div', 'sep')); return; }
    if (it.label) { p.appendChild(h('div', 'lbl', esc(it.label))); return; }
    if (it.html) { var d = h('div', '', it.html); p.appendChild(d); if (it.init) it.init(d); return; }
    var b = h('button', 'mi' + (it.off ? ' off' : ''), (it.ic ? ic(it.ic, 1) : '') + '<span>' + esc(it.t) + '</span>' + (it.k ? '<span class="k">' + esc(it.k) + '</span>' : ''));
    b.onmousedown = function (e) { e.preventDefault(); };
    b.onclick = function () { closePop(); it.fn && it.fn(); };
    p.appendChild(b);
  });
  placePop(p, anchor);
  return p;
}
var SWATCH = ['#16171a', '#5b5f68', '#9aa0aa', '#ffffff', '#d30f0f', '#d97a00', '#e5b800', '#1f8a4c', '#0f7c8a', '#2f5bd3', '#6b3fc4', '#c2307a', '#fbe2e2', '#fde9d2', '#fff3b0', '#dff1e5', '#dbeef1', '#e2e9fb', '#ece3f8', '#f8e1ee'];
function colorPop(anchor, cb, noneLabel) {
  var html = '<div class="sw">' + SWATCH.map(function (c) { return '<button data-c="' + c + '" style="background:' + c + '" title="' + c + '"></button>'; }).join('') + '</div>';
  var items = [{ html: html, init: function (d) { d.querySelectorAll('button').forEach(function (b) { b.onmousedown = function (e) { e.preventDefault(); }; b.onclick = function () { closePop(); cb(b.dataset.c); }; }); } }];
  if (noneLabel) items.push('-', { t: noneLabel, fn: function () { cb(''); } });
  return popMenu(anchor, items);
}
function download(name, mime, data) {
  var a = document.createElement('a'), url = URL.createObjectURL(new Blob([data], { type: mime }));
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
}
function safeName(s) { return (s || 'bestand').replace(/[\\/:*?"<>|]+/g, '').slice(0, 80) || 'bestand'; }
function readImage(file, max) {
  return new Promise(function (res, rej) {
    if (!file || !/^image\//.test(file.type)) return rej(new Error('type'));
    var r = new FileReader();
    r.onload = function () {
      var img = new Image();
      img.onload = function () {
        var s = Math.min(1, (max || 1200) / Math.max(img.width, img.height)), c = document.createElement('canvas');
        c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        res(c.toDataURL(file.type === 'image/png' ? 'image/png' : 'image/jpeg', .85));
      };
      img.onerror = rej; img.src = r.result;
    };
    r.onerror = rej; r.readAsDataURL(file);
  });
}
function pickFile(accept) {
  return new Promise(function (res) { var i = document.createElement('input'); i.type = 'file'; i.accept = accept; i.onchange = function () { res(i.files[0]); }; i.click(); });
}

/* ---------- history (undo/redo) ---------- */
function History(get, set) {
  var undo = [], redo = [], last = null;
  return {
    push: function () { var s = JSON.stringify(get()); if (s === last) return; if (last != null) undo.push(last); if (undo.length > 100) undo.shift(); redo = []; last = s; },
    reset: function () { undo = []; redo = []; last = JSON.stringify(get()); },
    undo: function () { if (!undo.length) return false; redo.push(last); last = undo.pop(); set(JSON.parse(last)); return true; },
    redo: function () { if (!redo.length) return false; undo.push(last); last = redo.pop(); set(JSON.parse(last)); return true; }
  };
}

/* ---------- connection + auth ---------- */
function bootFail(msg) {
  var b = $('boot'); if (!b) return;
  b.innerHTML = '<div class="state err"><div class="ico">' + ic('info') + '</div><h3>jf.office kan nu niet laden</h3><p>' + esc(msg) + '</p><button class="btn pri" onclick="location.reload()">' + ic('restore', 1) + 'Probeer opnieuw</button></div>';
}
function bootDone() { var b = $('boot'); if (b) b.remove(); }
async function connect() {
  if (!window.supabase) { bootFail('We kunnen de server niet bereiken. Check je internet en probeer het opnieuw.'); return false; }
  sb = supabase.createClient(SUPABASE_URL, SUPABASE_KEY);
  var s = null;
  try { var r = await sb.auth.getSession(); s = r.data && r.data.session; } catch (e) { s = null; }
  user = s ? s.user : null;
  return true;
}
/* ---------- alleen je eigen bestanden ---------- */
var OWN_COL = null;
async function ownerCol() {
  if (OWN_COL || !user) return OWN_COL;
  try { OWN_COL = localStorage.getItem('jf-owncol-' + user.id) || null; } catch (e) {}
  if (OWN_COL) return OWN_COL;
  var tables = ['documents', 'workbooks', 'presentations', 'notebooks'], names = ['user_id', 'owner', 'owner_id', 'created_by', 'uid', 'author'];
  for (var t = 0; t < tables.length && !OWN_COL; t++) {
    var r = await sb.from(tables[t]).select('*').limit(20);
    if (r.error || !r.data || !r.data.length) continue;
    var row = r.data.find(function (x) { return Object.keys(x).some(function (k) { return x[k] === user.id; }); });
    if (row) OWN_COL = Object.keys(row).find(function (k) { return row[k] === user.id && k !== 'id'; }) || null;
    if (!OWN_COL) OWN_COL = names.find(function (n) { return n in r.data[0]; }) || null;
  }
  if (OWN_COL) try { localStorage.setItem('jf-owncol-' + user.id, OWN_COL); } catch (e) {}
  return OWN_COL;
}
function mine(q) { return OWN_COL && user ? q.eq(OWN_COL, user.id) : q; }
function accountMenu(anchor) {
  popMenu(anchor, [
    { html: '<div style="padding:8px 16px 12px"><b style="font-size:15px">' + esc(nameOf(user)) + '</b><div style="color:#5b5f68">' + esc(user ? user.email : '') + '</div></div>' },
    '-',
    { t: 'Naar jf.office', ic: 'home', fn: function () { location.href = OFFICE; } },
    { t: 'Uitloggen', ic: 'logout', fn: async function () { await sb.auth.signOut(); location.href = OFFICE; } }
  ]);
}

/* ---------- document editor shell ---------- */
var DOC = { row: null, readOnly: false, saving: false, dirtyT: null, pending: false };
var APP = null;
function setStatus(t, bad) { var s = $('status'); if (s) { s.textContent = t; s.classList.toggle('bad', !!bad); } }
function markDirty() { if (DOC.readOnly || !DOC.row) return; DOC.pending = true; setStatus('Opslaan...'); clearTimeout(DOC.dirtyT); DOC.dirtyT = setTimeout(saveNow, 900); }
async function saveNow() {
  clearTimeout(DOC.dirtyT);
  if (!DOC.pending || DOC.readOnly || !DOC.row) return true;
  if (DOC.saving) { DOC.dirtyT = setTimeout(saveNow, 400); return false; }
  DOC.saving = true; DOC.pending = false;
  var title = ($('title').value || '').trim() || APP.untitled;
  var patch = { title: title.slice(0, 200), updated_at: new Date().toISOString() };
  patch[APP.field] = APP.getData();
  var r = await sb.from(APP.table).update(patch).eq('id', DOC.row.id);
  DOC.saving = false;
  if (r.error) { DOC.pending = true; setStatus('Niet opgeslagen, check je internet', true); DOC.dirtyT = setTimeout(saveNow, 5000); return false; }
  setStatus('Alles is opgeslagen');
  return true;
}
window.addEventListener('beforeunload', function (e) { if (DOC.pending) { saveNow(); e.preventDefault(); e.returnValue = ''; } });
document.addEventListener('visibilitychange', function () { if (document.hidden) saveNow(); });

function buildMenus(defs) {
  var bar = $('menubar'); bar.innerHTML = '';
  defs.forEach(function (d) {
    var b = h('button', '', esc(d[0])); b.setAttribute('data-pop', '1');
    b.onclick = function () { var was = b.classList.contains('open'); closePop(); if (was) return; b.classList.add('open'); popMenu(b, d[1]()); };
    b.onmouseenter = function () { if (openPop && !b.classList.contains('open') && bar.querySelector('.open')) b.click(); };
    bar.appendChild(b);
  });
}
function fileMenuItems(extra) {
  return [
    { t: APP.newLabel, ic: 'plus', fn: function () { saveNow().then(function () { location.href = '?new=1'; }); } },
    { t: 'Kopie maken', ic: 'dup', fn: makeCopy },
    '-',
    { t: 'Delen', ic: 'lock', fn: shareDialog },
  ].concat(extra || []).concat([
    '-',
    { t: 'Naar prullenbak', ic: 'trash', fn: trashDoc },
    { t: 'Terug naar jf.office', ic: 'home', fn: function () { saveNow().then(function () { location.href = OFFICE; }); } }
  ]);
}
async function makeCopy() {
  await saveNow();
  var row = { title: 'Kopie van ' + (($('title').value || '').trim() || APP.untitled) }; row[APP.field] = APP.getData();
  var r = await sb.from(APP.table).insert(row).select('id').single();
  if (r.error) return toast('Kopie maken lukte niet. Probeer het opnieuw.');
  window.open('?id=' + r.data.id, '_blank');
}
async function trashDoc() {
  var ok = await confirmBox('Naar de prullenbak?', 'Je kunt ' + APP.thisL.toLowerCase() + ' terugzetten vanuit de prullenbak in jf.office.', 'Naar prullenbak', true);
  if (!ok) return;
  DOC.pending = false;
  var r = await sb.from(APP.table).update({ deleted_at: new Date().toISOString(), is_public: false }).eq('id', DOC.row.id);
  if (r.error) return toast('Dat lukte niet. Check je internet en probeer het opnieuw.');
  location.href = OFFICE;
}
function shareDialog() {
  var link = location.origin + location.pathname + '?view=' + DOC.row.id;
  modal('<h2>Delen</h2><p>Zet delen aan en iedereen met de link kan ' + esc(APP.thisL.toLowerCase()) + ' bekijken. Alleen jij kunt het bewerken.</p>' +
    '<label style="display:flex;gap:12px;align-items:center;font-weight:500"><input type="checkbox" id="pub" style="width:20px;height:20px;accent-color:var(--acc)"> Iedereen met de link kan kijken</label>' +
    '<div id="lnk" style="display:flex;gap:8px"><input class="inp" style="flex:1" readonly value="' + esc(link) + '"><button class="btn" id="cp">' + ic('copy', 1) + 'Kopieer link</button></div>' +
    '<div class="foot"><button class="btn pri" data-close>Klaar</button></div>', function (m) {
      var pub = m.querySelector('#pub'), l = m.querySelector('#lnk');
      pub.checked = !!DOC.row.is_public; l.style.opacity = pub.checked ? 1 : .4;
      pub.onchange = async function () {
        var r = await sb.from(APP.table).update({ is_public: pub.checked }).eq('id', DOC.row.id);
        if (r.error) { pub.checked = !pub.checked; return toast('Delen aanpassen lukte niet. Probeer het opnieuw.'); }
        DOC.row.is_public = pub.checked; l.style.opacity = pub.checked ? 1 : .4;
      };
      m.querySelector('#cp').onclick = function () { navigator.clipboard.writeText(link).then(function () { toast('Link gekopieerd'); }); };
    });
}
function workState(html) { var w = $('work'); w.innerHTML = '<div style="padding:64px">' + html + '</div>'; }
async function startEditor(cfg) {
  APP = cfg;
  document.title = cfg.untitled + ' - ' + cfg.name;
  if (!(await connect())) return;
  var q = new URLSearchParams(location.search), view = q.get('view'), id = q.get('id');
  $('avatar').onclick = function () { if (user) accountMenu($('avatar')); else location.href = OFFICE; };
  if (view) {
    var pv = await sb.from(cfg.table).select('id,title,updated_at,' + cfg.field).eq('id', view).eq('is_public', true).maybeSingle();
    bootDone();
    DOC.readOnly = true; document.body.classList.add('ro');
    $('title').readOnly = true; $('star').classList.add('hidden'); $('shareBtn').classList.add('hidden');
    if (user) $('avatar').textContent = nameOf(user).charAt(0).toUpperCase(); else $('avatar').classList.add('hidden');
    if (pv.error || !pv.data) return workState('<div class="state err"><div class="ico">' + ic('lock') + '</div><h3>Dit bestand kun je niet bekijken</h3><p>Het delen staat uit of het bestand bestaat niet meer. Vraag de eigenaar om een nieuwe link.</p></div>');
    DOC.row = pv.data; $('title').value = pv.data.title; setStatus('Alleen bekijken');
    cfg.load(pv.data[cfg.field], true);
    return;
  }
  if (!user) { location.href = OFFICE + '?next=' + encodeURIComponent(location.href); return; }
  $('avatar').textContent = nameOf(user).charAt(0).toUpperCase();
  if (q.get('new')) {
    var row = { title: cfg.untitled }; row[cfg.field] = cfg.blank();
    var ins = await sb.from(cfg.table).insert(row).select('*').single();
    if (ins.error) { bootDone(); return workState('<div class="state err"><div class="ico">' + ic('info') + '</div><h3>' + esc(cfg.newLabel) + ' maken lukte niet</h3><p>Check je internet en probeer het opnieuw.</p><button class="btn pri" onclick="location.reload()">' + ic('restore', 1) + 'Probeer opnieuw</button></div>'); }
    history.replaceState(null, '', '?id=' + ins.data.id);
    id = ins.data.id; DOC.row = ins.data;
  } else if (id) {
    var g = await sb.from(cfg.table).select('*').eq('id', id).single();
    if (g.error || !g.data) { bootDone(); return workState('<div class="state err"><div class="ico">' + ic('info') + '</div><h3>' + esc(cfg.thisL) + ' kan niet openen</h3><p>Misschien is het verwijderd, of je internet doet het even niet.</p><button class="btn pri" onclick="location.href=OFFICE">' + ic('home', 1) + 'Naar jf.office</button></div>'); }
    DOC.row = g.data;
  } else { location.href = OFFICE; return; }
  bootDone();
  $('title').value = DOC.row.title || cfg.untitled;
  document.title = $('title').value + ' - ' + cfg.name;
  $('title').oninput = function () { document.title = ($('title').value || cfg.untitled) + ' - ' + cfg.name; markDirty(); };
  $('title').onkeydown = function (e) { if (e.key === 'Enter') { e.preventDefault(); $('title').blur(); } };
  $('star').classList.toggle('on', !!DOC.row.pinned);
  $('star').onclick = async function () {
    var v = !DOC.row.pinned, r = await sb.from(cfg.table).update({ pinned: v }).eq('id', DOC.row.id);
    if (r.error) return toast('Dat lukte niet. Probeer het opnieuw.');
    DOC.row.pinned = v; $('star').classList.toggle('on', v); toast(v ? 'Met ster gemarkeerd in jf.office' : 'Ster weggehaald');
  };
  $('shareBtn').onclick = shareDialog;
  setStatus('Alles is opgeslagen');
  cfg.load(DOC.row[cfg.field], false);
}

/* ---------- Word-bestanden openen (.docx, .doc, .html, .txt) ---------- */
var IMPORT_EXT = /\.(docx|doc|html?|txt|rtf)$/i;
function loadScript(src) { return new Promise(function (res, rej) { var s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); }); }
function textToHTML(t) { return t.replace(/\r\n?/g, '\n').split(/\n{2,}/).map(function (p) { return '<p>' + esc(p).replace(/\n/g, '<br>') + '</p>'; }).join(''); }
var DOC_SKIP = /^(Normal|Heading \d|.* Char|Default Paragraph Font|Table Normal|Table Grid|No List|Title|Subtitle|Strong|Emphasis|Quote|Intense .*|Subtle .*|Book Title|List.*|Body Text.*|Header|Footer|Caption|TOC .*|toc .*|Hyperlink|FollowedHyperlink|Root Entry|Header and Footer|WordDocument|.*SummaryInformation|CompObj|Data|[01]Table|Microsoft .*|MSWordDoc|Word\.Document\.\d+|Normal\.dotm?|Calibri.*|Cambria.*|Times New Roman|Arial.*|Symbol|Courier New|Wingdings.*|Liberation .*|DejaVu .*|Segoe .*|Macro Text|Balloon Text|annotation .*|Page Number|Placeholder Text|Light .*|Medium .*|Dark .*|Colorful .*|Grid .*|Revision|Bibliography|Index .*|Plain Text|HTML .*|Normal \(Web\)|No Spacing|Footnote .*|Endnote .*|Line Number|Comment .*|Mention|Hashtag|Smart .*|Unresolved Mention|Document Map|Outline List.*)$/i;
function binaryDocText(buf) {
  var b = new Uint8Array(buf), out = [];
  function scan(s) {
    var re = /[\t\r\n\x20-\x7EÀ-ÖØ-öø-ý‘-”€]{4,}/g, m, res = [];
    while ((m = re.exec(s))) {
      var r = m[0].replace(/^[\s\x00-\x1f]+|[\s]+$/g, '');
      if (r.length < 4 || DOC_SKIP.test(r)) continue;
      if ((r.match(/[a-zA-ZÀ-ý]/g) || []).length < r.length * .55) continue;
      if (!/ /.test(r) && r.length < 12) continue;
      res.push(r);
    }
    return res;
  }
  var u = ''; for (var i = 0; i + 1 < b.length; i += 2) u += String.fromCharCode(b[i] | (b[i + 1] << 8));
  var u2 = ''; for (i = 1; i + 1 < b.length; i += 2) u2 += String.fromCharCode(b[i] | (b[i + 1] << 8));
  var l = ''; for (i = 0; i < b.length; i++) l += String.fromCharCode(b[i]);
  var cands = [scan(u), scan(u2), scan(l)];
  function score(a) { return (a.join(' ').match(/[a-zA-ZÀ-ý]{2,}[ ,.;:!?\r\n]/g) || []).length; }
  cands.sort(function (x, y) { return score(y) - score(x); });
  return cands[0].join('\n\n').replace(/\r/g, '\n').replace(/\x07/g, '\n').replace(/[ \t]+\n/g, '\n').trim();
}
async function fileToHTML(f) {
  var ext = (f.name.match(/\.([^.]+)$/) || ['', ''])[1].toLowerCase(), note = '';
  if (ext === 'docx') {
    if (!window.mammoth) await loadScript('https://cdn.jsdelivr.net/npm/mammoth@1.8.0/mammoth.browser.min.js');
    var r = await mammoth.convertToHtml({ arrayBuffer: await f.arrayBuffer() }, { styleMap: ["p[style-name='Title'] => h1.title:fresh", "p[style-name='Subtitle'] => h2:fresh"], convertImage: mammoth.images.imgElement(function (img) { return img.read('base64').then(function (d) { return { src: 'data:' + img.contentType + ';base64,' + d }; }); }) });
    return { html: r.value || '<p><br></p>', note: '' };
  }
  if (ext === 'doc' || ext === 'rtf') {
    var buf = await f.arrayBuffer(), head = new Uint8Array(buf.slice(0, 8));
    var ole = head[0] === 0xD0 && head[1] === 0xCF && head[2] === 0x11 && head[3] === 0xE0;
    if (!ole) {
      var t = new TextDecoder('utf-8').decode(buf);
      if (/<html|<body|<p[\s>]/i.test(t)) return { html: (t.match(/<body[^>]*>([\s\S]*)<\/body>/i) || [0, t])[1], note: '' };
      if (/^\{\\rtf/.test(t)) return { html: textToHTML(t.replace(/\\par[d]?/g, '\n').replace(/\{\\[^{}]*\}|\\[a-z]+-?\d* ?|[{}]/g, '')), note: 'Alleen de tekst is overgenomen, zonder opmaak.' };
      return { html: textToHTML(t), note: '' };
    }
    var txt = binaryDocText(buf);
    if (!txt) throw new Error('leeg');
    return { html: textToHTML(txt.replace(/\n+/g, '\n\n')), note: 'Dit is een oud Word-bestand. Alleen de tekst is overgenomen, zonder opmaak en plaatjes.' };
  }
  var s = await f.text();
  if (ext === 'html' || ext === 'htm') return { html: (s.match(/<body[^>]*>([\s\S]*)<\/body>/i) || [0, s])[1], note: '' };
  return { html: textToHTML(s), note: '' };
}
async function importDoc(f) {
  if (!f) return;
  if (!IMPORT_EXT.test(f.name)) return toast('jf.pages opent .docx, .doc, .html en .txt bestanden');
  if (!sb || !user) return toast('Log eerst in om een bestand te openen');
  toast('Bezig met openen van ' + f.name + '...');
  var res;
  try { res = await fileToHTML(f); } catch (e) { return toast('Dit bestand kan jf.pages niet lezen. Sla het in Word op als .docx en probeer het opnieuw.'); }
  var html = window.DOMPurify ? DOMPurify.sanitize(res.html, { FORBID_TAGS: ['style', 'script'] }) : res.html.replace(/<script[\s\S]*?<\/script>/gi, '');
  var title = f.name.replace(/\.[^.]+$/, '').slice(0, 200) || 'Geopend document';
  var r = await sb.from('documents').insert({ title: title, content: html }).select('id').single();
  if (r.error) return toast('Opslaan in jf.office lukte niet. Check je internet en probeer het opnieuw.');
  if (res.note) try { sessionStorage.setItem('jf-import-note', res.note); } catch (e) {}
  location.href = (location.pathname.indexOf('/jf-pages/') >= 0 ? '' : '../jf-pages/') + '?id=' + r.data.id;
}
function pickAndImport() { pickFile('.docx,.doc,.html,.htm,.txt,.rtf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/msword').then(importDoc); }
function setupDrop() {
  var ov = null, depth = 0;
  function hasFile(e) { return e.dataTransfer && Array.from(e.dataTransfer.types || []).indexOf('Files') >= 0; }
  document.addEventListener('dragenter', function (e) {
    if (!hasFile(e) || !user || (window.DOC && DOC.readOnly)) return; depth++;
    if (!ov) { ov = h('div', 'ov', '<div class="modal" style="pointer-events:none"><h2>Laat los om te openen</h2><p>Word-bestanden (.docx en .doc), .html en .txt worden een nieuw document in jf.pages.</p></div>'); document.body.appendChild(ov); }
  });
  document.addEventListener('dragleave', function () { if (--depth <= 0 && ov) { ov.remove(); ov = null; depth = 0; } });
  document.addEventListener('dragover', function (e) { if (ov) e.preventDefault(); });
  document.addEventListener('drop', function (e) { if (!ov) return; e.preventDefault(); ov.remove(); ov = null; depth = 0; var f = e.dataTransfer.files[0]; if (f) importDoc(f); });
}
(function () {
  var oldFM = fileMenuItems;
  fileMenuItems = function (extra) {
    var items = oldFM(extra);
    if (APP && APP.table === 'documents') items.splice(2, 0, { t: 'Word-bestand openen', ic: 'up', k: '.docx, .doc', fn: pickAndImport });
    return items;
  };
  document.addEventListener('DOMContentLoaded', function () {
    setupDrop();
    try { var n = sessionStorage.getItem('jf-import-note'); if (n) { sessionStorage.removeItem('jf-import-note'); setTimeout(function () { toast(n); }, 1200); } } catch (e) {}
    var lh = document.querySelector('#main .lh');
    if (lh) { var b = h('button', 'btn', ic('up', 1) + 'Word-bestand openen'); b.style.marginLeft = 'auto'; b.onclick = pickAndImport; lh.appendChild(b); }
  });
})();
