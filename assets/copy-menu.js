// 글 아래 '복사하기' 메뉴 — 글 복사(제목+본문+출처) · 주소 복사 (홈페이지 글 쪽과 구글 블로그 theme.js가 함께 쓴다)
// 쪽에 <div class="dj-copy"></div> 를 두면 그 글(가장 가까운 article, 없으면 바로 앞의 article)에 메뉴가 붙는다.
//   data-title="h3"  : 제목을 글 안의 첫 h3에서 가져오고(앞 번호 '12. ' 빼기) 본문에서는 뺀다 (예화 모음 쪽)
//   data-join="line" : 문단을 빈 줄 없이 한 줄씩 잇는다 (한 줄 = 한 <p> 인 시)
// 블로그에서는 window.djCopyMenu(본문요소, {title, skip}) 로 부른다.
(function () {
  if (window.djCopyMenu) return;
  var CSS = '.dj-copy{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:18px 0 0;padding:14px 0 0;border-top:1px solid var(--rule,#dcd8cc);font-family:var(--body,inherit)}'
    + '.dj-copy .lb{font-size:.88rem;color:var(--muted,#62706f);margin-right:2px}'
    + '.dj-copy button{font:inherit;font-size:.95rem;font-weight:700;min-height:44px;min-width:44px;padding:8px 18px;border-radius:99px;cursor:pointer;'
    + 'border:1px solid var(--green,#2f5d50);background:var(--green,#2f5d50);color:var(--sheet,#fffefa);-webkit-tap-highlight-color:transparent}'
    + '.dj-copy button.u{background:transparent;color:var(--green,#2f5d50)}'
    + '.dj-copy button:focus-visible{outline:2px solid var(--gold,#a07b32);outline-offset:2px}'
    + '.dj-copy .ok{font-size:.88rem;color:var(--green,#2f5d50);font-weight:700}';
  function style() {
    if (document.getElementById('dj-copy-css')) return;
    var s = document.createElement('style'); s.id = 'dj-copy-css'; s.textContent = CSS; document.head.appendChild(s);
  }
  function clean(t) { return (t || '').replace(/ /g, ' ').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim(); }
  var BLOCK = /^(P|DIV|H1|H2|H3|H4|H5|H6|BLOCKQUOTE|UL|OL|LI|PRE|SECTION|TABLE|FIGURE)$/;
  // 문단 글자 모으기: 블록 자식이 있으면 들어가고, 없으면 그 요소의 보이는 글자(innerText — <br>은 줄바꿈)
  function collect(root, skip, out) {
    for (var c = root.firstElementChild; c; c = c.nextElementSibling) {
      if (c.classList.contains('dj-copy') || /^(SCRIPT|STYLE|NAV|ASIDE|BUTTON|NOSCRIPT)$/.test(c.tagName) || (skip && skip(c))) continue;
      var hasBlock = false;
      for (var k = c.firstElementChild; k; k = k.nextElementSibling) if (BLOCK.test(k.tagName)) { hasBlock = true; break; }
      if (hasBlock && c.tagName !== 'UL' && c.tagName !== 'OL') collect(c, skip, out);
      else out.push(clean(c.innerText));
    }
    if (!root.firstElementChild) out.push(clean(root.innerText));
    return out;
  }
  function copyText(text) {
    function old() {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:1px;height:1px;opacity:0';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta); return ok;
    }
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).then(function () { return true; }, function () { return old(); });
    return Promise.resolve(old());
  }
  function make(box, art, opt) {
    if (box.getAttribute('data-ready')) return; box.setAttribute('data-ready', '1');
    style();
    box.innerHTML = '<span class="lb">복사하기</span><button type="button" class="t">글 복사</button><button type="button" class="u">주소 복사</button><span class="ok" role="status" aria-live="polite"></span>';
    var ok = box.querySelector('.ok'), timer;
    function say(m) { ok.textContent = m; clearTimeout(timer); timer = setTimeout(function () { ok.textContent = ''; }, 2000); }
    function url() { var u = location.href.split('#')[0]; return opt.anchor && art.id ? u + '#' + art.id : u; }
    box.querySelector('.t').addEventListener('click', function () {
      var title = typeof opt.title === 'function' ? opt.title() : opt.title;
      var parts = collect(art, opt.skip, []).filter(function (s) { return s !== '' || opt.join === 'line'; });
      var body = clean(parts.join(opt.join === 'line' ? '\n' : '\n\n'));
      copyText((title ? title + '\n\n' : '') + body + '\n\n출처: ' + url()).then(function (r) { say(r ? '복사했습니다' : '복사하지 못했습니다'); });
    });
    box.querySelector('.u').addEventListener('click', function () {
      copyText(url()).then(function (r) { say(r ? '복사했습니다' : '복사하지 못했습니다'); });
    });
  }
  // 블로그: 본문 요소 뒤에 메뉴를 붙인다
  window.djCopyMenu = function (art, opt) {
    var box = document.createElement('div'); box.className = 'dj-copy';
    art.parentNode.insertBefore(box, art.nextSibling); make(box, art, opt || {}); return box;
  };
  function init() {
    [].forEach.call(document.querySelectorAll('div.dj-copy:not([data-ready])'), function (box) {
      var art = box.closest('article'), prev = box.previousElementSibling;
      if (!art && prev && prev.tagName === 'ARTICLE') art = prev;
      if (!art) return;
      var opt = { join: box.getAttribute('data-join') || '' }, h;
      if (box.getAttribute('data-title') === 'h3' && (h = art.querySelector('h3'))) {
        opt.title = h.innerText.replace(/^\s*\d+\.\s*/, '').trim(); opt.anchor = true;
        opt.skip = function (c) { return c === h; };
      } else {
        h = document.querySelector('h1'); opt.title = h ? clean(h.innerText) : document.title;
      }
      make(box, art, opt);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
