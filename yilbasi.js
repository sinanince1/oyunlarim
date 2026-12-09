/* Yılbaşı teması — sinanince.com
   9 Aralık – 10 Ocak arasında kendiliğinden açılır, sonra kendiliğinden kapanır.
   Deneme: index.html?yilbasi=1   Kapatma: index.html?yilbasi=0
   Kutlama ekranını denemek için: index.html?yilbasi=kutla
   Kar yağışı sağ alttaki ❄ düğmesiyle durdurulabilir (tercih hatırlanır).
   Sinan İnce 2026 */
(function () {
  'use strict';

  var BASLA = { ay: 11, gun: 9 };    // 9 Aralık (ay 0'dan başlar)
  var BITIR = { ay: 0, gun: 10 };    // 10 Ocak (dahil)

  var q = location.search;
  if (/[?&]yilbasi=0\b/.test(q)) return;
  var zorla = /[?&]yilbasi=(1|kutla)\b/.test(q);
  var kutlaZorla = /[?&]yilbasi=kutla\b/.test(q);

  var simdi = new Date();
  var ay = simdi.getMonth(), gun = simdi.getDate();
  var donemde = (ay === BASLA.ay && gun >= BASLA.gun) || (ay === BITIR.ay && gun <= BITIR.gun);
  if (!zorla && !donemde) return;

  var yeniYil = ay === 11 ? simdi.getFullYear() + 1 : simdi.getFullYear();
  window.YILBASI = { yil: yeniYil };   // cam_agaci.js bunu görünce ağacı vitrine koyar
  var azHareket = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function oku(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function yaz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  /* Kartların üstündeki kar deseni (140×24 döşeme) */
  var KAR_DESEN = 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27140%27 height=%2724%27 viewBox=%270 0 140 24%27%3E%3Cpath d=%27M0 0h140v9c-8 3-14 1-20 3-4 1-5 8-8 8s-3-6-7-7c-9-2-16 3-25 1-6-1-9 4-13 4-3 0-2-4-6-5-8-2-14 3-22 2-6-1-8 6-11 6s-2-5-6-6C15 7 8 12 0 9z%27 fill=%27%23D5E2F7%27/%3E%3Cpath d=%27M0 0h140v7c-8 3-14 1-20 3-4 1-5 8-8 8s-3-6-7-7c-9-2-16 3-25 1-6-1-9 4-13 4-3 0-2-4-6-5-8-2-14 3-22 2-6-1-8 6-11 6s-2-5-6-6C15 5 8 10 0 7z%27 fill=%27white%27/%3E%3C/svg%3E") repeat-x 0 0/140px 24px';

  /* ---------- STİL ---------- */
  var css = [
    /* Zemin: soğuk, karlı */
    'body.yb{background-color:#F2F6FD;background-image:',
      'radial-gradient(circle at 12% 18%,#CFE0FF55 0%,transparent 42%),',
      'radial-gradient(circle at 88% 78%,#FFD6E655 0%,transparent 40%),',
      'radial-gradient(circle at 50% 50%,#ffffff 0%,transparent 70%)}',
    'body.yb .floaties{display:none}',
    'body.yb .ust-cubuk{background:rgba(242,246,253,.94)}',

    /* Başlık: kış gecesi */
    'body.yb header{background:linear-gradient(135deg,#1C2B6B 0%,#3A2E8C 48%,#7A3BA8 100%);padding-top:26px;padding-bottom:30px}',
    'body.yb header::before{display:none}',
    'body.yb header::after{display:none}',
    'body.yb .baslik-sus{display:none}',
    'body.yb header>*{position:relative;z-index:2}',
    '.yb-gok{position:absolute!important;inset:0;z-index:0!important;pointer-events:none}',
    '.yb-gok i{position:absolute;width:3px;height:3px;border-radius:50%;background:#fff;opacity:.7;animation:ybParla 3s ease-in-out infinite}',
    '@keyframes ybParla{0%,100%{opacity:.25;transform:scale(.7)}50%{opacity:1;transform:scale(1.2)}}',

    /* Işık zinciri (üst kenar) */
    '.yb-zincir{position:absolute!important;left:0;right:0;top:0;height:30px;z-index:3!important;pointer-events:none}',
    '.yb-zincir svg{width:100%;height:100%;display:block;overflow:visible}',
    '.yb-ampul{animation:ybAmpul 2.4s ease-in-out infinite}',
    '@keyframes ybAmpul{0%,100%{opacity:1;filter:drop-shadow(0 0 4px currentColor)}50%{opacity:.35;filter:none}}',

    /* Kar örtüsü (alt kenar) */
    '.yb-kar{position:absolute!important;left:0;right:0;bottom:-1px;height:22px;z-index:1!important;pointer-events:none}',
    '.yb-kar svg{width:100%;height:100%;display:block}',

    /* Logoya Noel Baba şapkası */
    '.yb-logo-sar{position:relative;display:inline-flex}',
    '.yb-sapka{position:absolute;left:50%;top:-19px;width:44px;height:38px;margin-left:-20px;transform:rotate(-10deg);transform-origin:50% 100%;pointer-events:none;',
      'filter:drop-shadow(1px 2px 0 rgba(0,0,0,.25))}',
    '@media (max-width:600px){.yb-sapka{width:36px;height:31px;margin-left:-16px;top:-15px}}',

    /* Geri sayım rozeti */
    '.yb-sayac{display:inline-flex;align-items:center;gap:8px;padding:8px 16px 8px 10px;border-radius:99px;',
      'background:rgba(255,255,255,.14);border:2px solid rgba(255,255,255,.35);color:#fff;font-weight:900;',
      'font-size:1rem;white-space:nowrap;backdrop-filter:blur(2px)}',
    '.yb-sayac b{background:#FFD600;color:#2D2D2D;border-radius:99px;padding:2px 10px;font-size:1.05rem;min-width:2.2em;text-align:center;',
      'box-shadow:0 3px 0 #C9A800;font-variant-numeric:tabular-nums}',
    '.yb-sayac .yb-agac{width:26px;height:30px;flex:none}',
    '@media (max-width:1100px){.yb-sayac{order:3;margin:0 auto}}',
    '@media (max-width:600px){.yb-sayac{font-size:.88rem;padding:6px 12px 6px 8px}.yb-sayac b{font-size:.95rem}}',

    /* Bölüm ikonlarına kar şapkası */
    'body.yb .category-icon{position:relative}',
    'body.yb .category-icon::after{content:"";position:absolute;left:-4px;right:-4px;top:-7px;height:14px;',
      'background:#fff;border-radius:12px 12px 8px 8px;box-shadow:0 2px 0 rgba(0,0,0,.08);z-index:1;',
      'pointer-events:none}',
    'body.yb .category-icon::before{content:"";position:absolute;left:8px;top:3px;width:8px;height:9px;background:#fff;border-radius:0 0 5px 5px;z-index:1}',

    /* Oyun kartlarının üstünde biriken kar */
    'body.yb .game-card::before,body.yb .vitrin-kart::before{content:"";position:absolute;left:0;right:0;top:0;height:24px;z-index:2;pointer-events:none;',
      'background:url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 width=%27140%27 height=%2724%27 viewBox=%270 0 140 24%27%3E%3Cpath d=%27M0 0h140v9c-8 3-14 1-20 3-4 1-5 8-8 8s-3-6-7-7c-9-2-16 3-25 1-6-1-9 4-13 4-3 0-2-4-6-5-8-2-14 3-22 2-6-1-8 6-11 6s-2-5-6-6C15 7 8 12 0 9z%27 fill=%27%23D5E2F7%27/%3E%3Cpath d=%27M0 0h140v7c-8 3-14 1-20 3-4 1-5 8-8 8s-3-6-7-7c-9-2-16 3-25 1-6-1-9 4-13 4-3 0-2-4-6-5-8-2-14 3-22 2-6-1-8 6-11 6s-2-5-6-6C15 5 8 10 0 7z%27 fill=%27white%27/%3E%3C/svg%3E") repeat-x 0 0/140px 24px;',
      'filter:drop-shadow(0 2px 1px rgba(40,70,140,.18))}',
    'body.yb .game-card:nth-child(3n+2)::before,body.yb .vitrin-kart:nth-child(2n)::before{background-position-x:-47px}',
    'body.yb .game-card:nth-child(3n+3)::before{background-position-x:-93px}',
    'body.yb .new-badge,body.yb .special-badge,body.yb .ozel-etiket{z-index:3}',
    /* Vitrin başlığındaki yıldız → altın parıltı */
    'body.yb .vitrin-ust h2 .ik{color:#F4B400;animation:ybParla 2.8s ease-in-out infinite}',

    /* Kar yağışı katmanı */
    '#yb-kar-tuval{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}',
    '.yb-kar-dugme{position:fixed;left:16px;bottom:16px;z-index:60;width:50px;height:50px;border-radius:50%;border:none;cursor:pointer;',
      'background:#fff;color:#3A2E8C;font-size:1.5rem;box-shadow:0 4px 0 rgba(0,0,0,.15);display:flex;align-items:center;justify-content:center;',
      'transition:transform .15s}',
    '.yb-kar-dugme:hover{transform:translateY(-2px)}',
    '.yb-kar-dugme[aria-pressed="false"]{opacity:.55}',
    '.yb-kar-dugme[aria-pressed="false"]::after{content:"";position:absolute;width:30px;height:3px;background:#3A2E8C;border-radius:2px;transform:rotate(-45deg)}',
    '@media (max-width:600px){.yb-kar-dugme{left:12px;bottom:12px;width:44px;height:44px;font-size:1.3rem}}',

    /* Alt bilgi: karlı tepeler ve köy */
    '.yb-koy{position:relative;z-index:1;margin-top:20px;height:120px;pointer-events:none}',
    '.yb-koy svg{width:100%;height:100%;display:block}',
    '.yb-pencere{animation:ybPencere 4s ease-in-out infinite}',
    '@keyframes ybPencere{0%,100%{opacity:1}50%{opacity:.7}}',
    'body.yb footer{background:#fff;color:#6B6F80}',
    'body.yb footer::before{content:"Mutlu yıllar! Yeni yılda da birlikte oynayalım. ";font-weight:900;color:#3A2E8C;display:block;margin-bottom:4px}',

    /* Yeni yıl kutlaması (1–3 Ocak, oturum başına bir kez) */
    '#yb-kutla{position:fixed;inset:0;z-index:2147483000;background:radial-gradient(ellipse at 50% 40%,#2A2F7A 0%,#141A45 60%,#0A0D26 100%);',
      'display:flex;align-items:center;justify-content:center;flex-direction:column;cursor:pointer;opacity:0;transition:opacity .8s}',
    '#yb-kutla.ac{opacity:1}#yb-kutla.kapan{opacity:0}',
    '#yb-kutla canvas{position:absolute;inset:0;width:100%;height:100%}',
    '.yb-k-yazi{position:relative;text-align:center;color:#fff;font-family:Nunito,sans-serif;padding:20px}',
    '.yb-k-yazi h1{font-weight:900;font-size:clamp(2.4rem,8vw,5.5rem);line-height:1.05;text-shadow:0 6px 0 rgba(0,0,0,.3)}',
    '.yb-k-yil{display:block;text-shadow:none;font-size:clamp(4rem,16vw,10rem);background:linear-gradient(180deg,#FFF1B8,#FFD600 55%,#FF9F1C);',
      '-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 6px 0 rgba(0,0,0,.3))}',
    '.yb-k-yazi p{margin-top:14px;font-weight:800;font-size:clamp(1rem,2.6vw,1.4rem);opacity:.9}',
    '.yb-k-yazi small{display:block;margin-top:24px;font-weight:700;opacity:.6}',

    /* Yeni oyun kutlaması: konfeti yerine kar tanesi + şapka + yıldız */
    '.yb-dusen{position:fixed;top:-50px;z-index:10025;pointer-events:none;animation:ybDus linear forwards}',
    '.yb-dusen svg{display:block;width:100%;height:100%;animation:ybSalin ease-in-out infinite alternate;animation-duration:inherit}',
    '@keyframes ybDus{0%{transform:translateY(0);opacity:0}8%{opacity:1}85%{opacity:1}100%{transform:translateY(calc(100vh + 60px));opacity:0}}',
    '@keyframes ybSalin{0%{transform:translateX(-18px) rotate(-25deg)}100%{transform:translateX(18px) rotate(25deg)}}',
    /* Hakkımda sayfası */
    'body.yb .info-card{position:relative}',
    'body.yb .info-card::before{content:"";position:absolute;left:-3px;right:-3px;top:-3px;height:24px;border-radius:24px 24px 0 0;pointer-events:none;',
      'background:'+KAR_DESEN+';filter:drop-shadow(0 2px 1px rgba(40,70,140,.18))}',
    'body.yb .info-card:nth-of-type(2n)::before{background-position-x:-47px}',
    'body.yb .card-icon{position:relative}',
    'body.yb .card-icon::after{content:"";position:absolute;left:-4px;right:-4px;top:-7px;height:13px;background:#fff;border-radius:12px 12px 8px 8px;box-shadow:0 2px 0 rgba(0,0,0,.08)}',
    'body.yb .profile-photo-wrap{position:relative;background:linear-gradient(135deg,#1C2B6B,#3A2E8C 50%,#7A3BA8)}',
    'body.yb .profile-photo-wrap::before{content:"";position:absolute;left:-6px;right:-6px;top:-8px;height:26px;border-radius:30px 30px 0 0;z-index:2;pointer-events:none;',
      'background:'+KAR_DESEN+';filter:drop-shadow(0 2px 1px rgba(40,70,140,.2))}',
    '.yb-foto-sapka{position:absolute;right:-34px;top:-46px;width:110px;height:96px;transform:rotate(22deg) scaleX(-1);z-index:3;pointer-events:none;filter:drop-shadow(2px 4px 0 rgba(0,0,0,.2))}',
    '@media (max-width:600px){.yb-foto-sapka{width:84px;height:73px;right:-24px;top:-36px}}',
    'body.yb .profile-badges .badge{border-color:#D5E2F7;color:#3A2E8C}',
    'body.yb .back-btn{background:linear-gradient(135deg,#1C2B6B,#3A2E8C 55%,#7A3BA8)}',
    '.yb-mesaj{background:linear-gradient(160deg,#1C2B6B 0%,#3A2E8C 60%,#5B3A9E 100%)!important;color:#fff;overflow:hidden}',
    '.yb-mesaj h2{color:#fff!important}.yb-mesaj p{color:rgba(255,255,255,.88)!important}',
    '.yb-mesaj .yb-mesaj-btn{display:inline-flex;align-items:center;gap:8px;margin-top:16px;font-weight:900;font-size:1.02rem;color:#2D2D2D;background:#FFD600;',
      'border-radius:16px;padding:12px 20px;box-shadow:0 5px 0 #C9A800;text-decoration:none}',
    '.yb-mesaj .yb-mesaj-btn:hover{transform:translateY(-2px)}',
    '.yb-mesaj-agac{position:absolute;right:18px;bottom:-6px;width:110px;height:auto;opacity:.95;pointer-events:none}',
    '@media (max-width:600px){.yb-mesaj-agac{display:none}}',
    '@media (prefers-reduced-motion:reduce){.yb-gok i,.yb-ampul,.yb-pencere,body.yb .vitrin-ust h2 .ik{animation:none}}'
  ].join('');

  /* ---------- SVG PARÇALARI ---------- */
  var RENKLER = ['#FF6B35', '#FFD600', '#FF4D8D', '#00C9A7', '#4D9FFF', '#A855F7'];

  function zincirSVG(gen) {
    var adim = gen < 700 ? 54 : 70, n = Math.ceil(gen / adim) + 1, yol = 'M0 4', ampuller = '';
    for (var i = 0; i < n; i++) {
      var x0 = i * adim, x1 = x0 + adim;
      yol += ' Q' + (x0 + adim / 2) + ' 20 ' + x1 + ' 4';
      var t = 0.5, bx = x0 + adim / 2, by = 4 * (1 - t) * (1 - t) + 2 * (1 - t) * t * 20 + t * t * 4;
      var r = RENKLER[i % RENKLER.length], g = ((i % 3) * 0.8).toFixed(1);
      ampuller += '<g class="yb-ampul" style="color:' + r + ';animation-delay:' + g + 's">' +
        '<rect x="' + (bx - 3) + '" y="' + (by - 1) + '" width="6" height="5" rx="1" fill="#4B4F63"/>' +
        '<ellipse cx="' + bx + '" cy="' + (by + 10) + '" rx="5.5" ry="8" fill="' + r + '"/>' +
        '<ellipse cx="' + (bx - 1.8) + '" cy="' + (by + 7) + '" rx="1.6" ry="2.8" fill="#fff" opacity=".6"/></g>';
    }
    return '<svg viewBox="0 0 ' + gen + ' 30" preserveAspectRatio="none" aria-hidden="true">' +
      '<path d="' + yol + '" fill="none" stroke="#2B2F45" stroke-width="2"/>' + ampuller + '</svg>';
  }

  var karSVG =
    '<svg viewBox="0 0 1200 22" preserveAspectRatio="none" aria-hidden="true">' +
    '<path fill="#fff" d="M0 22V12c40-8 70 2 110-2s60-10 110-6 70 10 120 6 80-12 130-8 60 8 110 6 70-10 120-8 80 10 130 7 70-9 120-7 70 8 110 6 60-6 90-4L1200 10V22z"/>' +
    '<path fill="#E6EEFB" d="M0 22v-4c60-3 120 2 200 0s140-4 220-1 150 3 230 0 160-3 240 0 140 2 210 0 70-1 100 0v5z"/></svg>';

  var sapkaSVG =
    '<svg class="yb-sapka" viewBox="0 0 60 52" aria-hidden="true">' +
    '<path d="M7 42C8 24 18 8 34 6c9-1 16 5 18 15-5-3-10-3-13 0 2 7 3 14 3 21z" fill="#E63946"/>' +
    '<path d="M34 6c9-1 16 5 18 15-4-2-8-3-11-1" fill="#C1121F"/>' +
    '<path d="M16 30c4-8 9-13 15-15" stroke="#fff" stroke-opacity=".35" stroke-width="3" stroke-linecap="round" fill="none"/>' +
    '<rect x="2" y="37" width="48" height="13" rx="6.5" fill="#fff"/>' +
    '<path d="M6 43h40" stroke="#E3E8F2" stroke-width="2" stroke-linecap="round"/>' +
    '<circle cx="52" cy="23" r="6.5" fill="#fff"/></svg>';

  var agacSVG =
    '<svg class="yb-agac" viewBox="0 0 26 30" aria-hidden="true">' +
    '<path d="M13 2l6 8h-3l5 7h-3l5 8H3l5-8H5l5-7H7z" fill="#22C55E"/>' +
    '<rect x="11" y="25" width="4" height="4" rx="1" fill="#8B5A2B"/>' +
    '<circle cx="10" cy="14" r="1.5" fill="#FFD600"/><circle cx="16" cy="19" r="1.5" fill="#FF4D8D"/><circle cx="9" cy="21" r="1.5" fill="#4D9FFF"/>' +
    '<path d="M13 0l1 2h2l-1.6 1.3.6 2-2-1.2-2 1.2.6-2L10 2h2z" fill="#FFD600"/></svg>';

  function koySVG() {
    var ev = function (x, y, s, govde, cati) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
        '<rect x="0" y="14" width="40" height="30" rx="3" fill="' + govde + '"/>' +
        '<path d="M-5 16L20 -4 45 16z" fill="' + cati + '"/>' +
        '<path d="M-5 16L20 -4 45 16" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>' +
        '<rect class="yb-pencere" x="7" y="22" width="9" height="9" rx="1.5" fill="#FFD66B"/>' +
        '<rect class="yb-pencere" x="24" y="22" width="9" height="9" rx="1.5" fill="#FFD66B" style="animation-delay:1.3s"/>' +
        '<rect x="15" y="33" width="10" height="11" rx="2" fill="#6B4226"/></g>';
    };
    var agac = function (x, y, s) {
      return '<g transform="translate(' + x + ' ' + y + ') scale(' + s + ')">' +
        '<path d="M15 0l10 14h-5l8 12h-5l9 14H0l9-14H4l8-12H7z" fill="#2E9E5B"/>' +
        '<path d="M15 0l4 6h-8zM9 26l3-4 4 3 3-3 3 4z" fill="#fff" opacity=".9"/>' +
        '<rect x="13" y="40" width="5" height="6" fill="#6B4226"/></g>';
    };
    return '<svg viewBox="0 0 1200 120" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<path d="M0 120V70c120-30 220-34 340-14s200 22 300-6 220-40 330-18 160 26 230 14V120z" fill="#DCE6F8"/>' +
      agac(90, 14, 1.1) + agac(140, 26, .8) + ev(230, 26, 1, '#FF8A5B', '#C0392B') + agac(330, 20, .95) +
      ev(760, 20, 1.15, '#7FB3FF', '#3A2E8C') + agac(870, 14, 1.15) + agac(920, 30, .75) + ev(1040, 32, .9, '#FFD166', '#A855F7') + agac(1140, 22, .95) +
      '<path d="M0 120V92c140-22 260-20 400-6s260 14 400-2 260-18 400 0V120z" fill="#fff"/></svg>';
  }

  /* ---------- KURULUM ---------- */
  function kur() {
    var st = document.createElement('style');
    st.id = 'yb-stil';
    st.textContent = css;
    document.head.appendChild(st);
    document.body.classList.add('yb');

    var header = document.querySelector('header');
    if (header) {
      // yıldızlı gök
      var gok = document.createElement('div');
      gok.className = 'yb-gok';
      gok.setAttribute('aria-hidden', 'true');
      var yildizlar = '';
      for (var i = 0; i < 26; i++) {
        yildizlar += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (8 + Math.random() * 78).toFixed(1) +
          '%;animation-delay:' + (Math.random() * 3).toFixed(2) + 's;' + (i % 5 === 0 ? 'width:4px;height:4px' : '') + '"></i>';
      }
      gok.innerHTML = yildizlar;
      header.insertBefore(gok, header.firstChild);

      var zincir = document.createElement('div');
      zincir.className = 'yb-zincir';
      zincir.setAttribute('aria-hidden', 'true');
      var cizZincir = function () { zincir.innerHTML = zincirSVG(Math.max(320, header.clientWidth)); };
      cizZincir();
      header.appendChild(zincir);
      var zt; window.addEventListener('resize', function () { clearTimeout(zt); zt = setTimeout(cizZincir, 200); });

      var kar = document.createElement('div');
      kar.className = 'yb-kar';
      kar.innerHTML = karSVG;
      header.appendChild(kar);

      // logoya şapka
      var img = header.querySelector('.logo-img');
      if (img) {
        var sar = document.createElement('span');
        sar.className = 'yb-logo-sar';
        img.parentNode.insertBefore(sar, img);
        sar.appendChild(img);
        sar.insertAdjacentHTML('beforeend', sapkaSVG);
      }

      // geri sayım
      var sayac = document.createElement('div');
      sayac.className = 'yb-sayac';
      sayac.setAttribute('role', 'status');
      var logo = header.querySelector('.logo');
      if (logo && logo.nextSibling) header.insertBefore(sayac, logo.nextSibling); else header.appendChild(sayac);
      sayacGuncelle(sayac);
      setInterval(function () { sayacGuncelle(sayac); }, 1000);
    }

    // alt bilgi köyü (footer yoksa sayfa içeriğinin altına)
    var footer = document.querySelector('footer'), anaIcerik = document.querySelector('main');
    if (footer || anaIcerik) {
      var koy = document.createElement('div');
      koy.className = 'yb-koy';
      koy.setAttribute('aria-hidden', 'true');
      koy.innerHTML = koySVG();
      if (footer) footer.parentNode.insertBefore(koy, footer); else anaIcerik.parentNode.insertBefore(koy, anaIcerik.nextSibling);
    }

    // Hakkımda: fotoğrafa şapka, yeni yıl mesajı kartı
    var foto = document.querySelector('.profile-photo-wrap');
    if (foto) foto.insertAdjacentHTML('beforeend', sapkaSVG.replace('class="yb-sapka"', 'class="yb-foto-sapka"'));
    var ilkKart = document.querySelector('.info-card');
    if (ilkKart && !document.querySelector('.yb-mesaj')) {
      var ocakMi = new Date().getMonth() === 0;
      var mesaj = document.createElement('div');
      mesaj.className = 'info-card yb-mesaj';
      mesaj.innerHTML =
        '<div class="card-heading"><div class="card-icon" style="background:linear-gradient(135deg,#22C55E,#15803D);">🎄</div>' +
        '<h2>' + (ocakMi ? 'Mutlu Yıllar ' + yeniYil + '!' : 'Yeni yılınız şimdiden kutlu olsun!') + '</h2></div>' +
        '<p>Sevgili öğrencilerim ve değerli veliler, ' + yeniYil + ' yılının hepimize sağlık, mutluluk ve bol bol öğrenme getirmesini diliyorum. ' +
        'Yeni yılda da birlikte oynayıp birlikte öğrenmeye devam edeceğiz!</p>' +
        '<p>Sitemizin ortak <b>Yılbaşı Ağacı</b>na sen de bir süs as, yeni yıl dileğini yaz. 🌟</p>' +
        '<a class="yb-mesaj-btn" href="index.html#cam-agaci">✨ Yılbaşı Ağacına Git</a>' +
        '<svg class="yb-mesaj-agac" viewBox="0 0 26 30" aria-hidden="true">' + agacSVG.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '') + '</svg>';
      ilkKart.parentNode.insertBefore(mesaj, ilkKart);
    }

    window.launchConfetti = karKonfeti;   // yeni oyun kutlaması da yılbaşı temalı olsun
    karYagisi();
    kutlama();
  }

  function iki(n) { return (n < 10 ? '0' : '') + n; }
  function sayacGuncelle(el) {
    var s = new Date(), hedef = new Date(yeniYil, 0, 1, 0, 0, 0);
    var fark = hedef - s, html;
    if (fark <= 0) {
      html = agacSVG + '<span>Mutlu Yıllar</span><b>' + yeniYil + '</b>';
    } else if (fark < 24 * 3600 * 1000) {
      var sn = Math.floor(fark / 1000);
      html = agacSVG + '<span>Yeni yıla</span><b>' + iki(Math.floor(sn / 3600)) + ':' + iki(Math.floor(sn / 60) % 60) + ':' + iki(sn % 60) + '</b>';
    } else {
      var gunKaldi = Math.ceil(fark / (24 * 3600 * 1000));
      html = agacSVG + '<span>Yeni yıla</span><b>' + gunKaldi + '</b><span>gün kaldı</span>';
    }
    if (el.innerHTML !== html) el.innerHTML = html;
  }

  /* ---------- KONFETİ → KAR TANESİ / ŞAPKA / YILDIZ ---------- */
  var KAR_TANESI =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><g stroke="currentColor" stroke-width="2.2" stroke-linecap="round" fill="none">' +
    '<path d="M12 2v20M3.3 7l17.4 10M3.3 17l17.4-10"/>' +
    '<path d="M9.5 3.8 12 6l2.5-2.2M9.5 20.2 12 18l2.5 2.2M4.2 10.3l3.2.8-1 3M19.8 13.7l-3.2-.8 1-3M4.2 13.7l3.2-.8-1-3M19.8 10.3l-3.2.8 1 3"/></g></svg>';
  var KUCUK_SAPKA =
    '<svg viewBox="0 0 60 52" aria-hidden="true"><path d="M8 40C10 22 22 6 40 6c8 0 13 6 14 16-5-4-10-5-14-3 2 7 3 14 2 21z" fill="#E63946"/>' +
    '<rect x="3" y="36" width="44" height="12" rx="6" fill="#fff" stroke="#E3E8F2" stroke-width="1.5"/><circle cx="54" cy="24" r="6" fill="#fff" stroke="#E3E8F2" stroke-width="1.5"/></svg>';
  var ALTIN_YILDIZ =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.8 5.8 6.3.9-4.6 4.4 1.1 6.3L12 16.9l-5.6 3 1.1-6.3-4.6-4.4 6.3-.9z" fill="#FFC93C" stroke="#E0A000" stroke-width="1"/></svg>';
  var KAR_RENK = ['#FFFFFF', '#DCEBFF', '#B9D6FF', '#8FBFFF'];

  function karKonfeti(adet) {
    if (azHareket) return;
    adet = adet || 120;
    for (var i = 0; i < adet; i++) {
      var el = document.createElement('div'), z = Math.random(), boy;
      el.className = 'yb-dusen';
      if (z < 0.75) {
        boy = 12 + Math.random() * 16;
        el.innerHTML = KAR_TANESI;
        el.style.color = KAR_RENK[Math.floor(Math.random() * KAR_RENK.length)];
        el.style.filter = 'drop-shadow(0 0 1.5px rgba(60,90,160,.55))';
      } else if (z < 0.9) {
        boy = 22 + Math.random() * 10;
        el.innerHTML = KUCUK_SAPKA;
      } else {
        boy = 14 + Math.random() * 8;
        el.innerHTML = ALTIN_YILDIZ;
      }
      el.style.width = el.style.height = boy + 'px';
      el.style.left = (Math.random() * 100) + 'vw';
      var sure = 4 + Math.random() * 3, gecik = Math.random() * 2.2;
      el.style.animationDuration = sure + 's';
      el.style.animationDelay = gecik + 's';
      el.firstChild.style.animationDuration = (1.2 + Math.random() * 1.2) + 's';
      document.body.appendChild(el);
      (function (e) { setTimeout(function () { e.remove(); }, (sure + gecik) * 1000 + 300); })(el);
    }
  }

  /* ---------- KAR YAĞIŞI ---------- */
  function karYagisi() {
    var dugme = document.createElement('button');
    dugme.className = 'yb-kar-dugme';
    dugme.type = 'button';
    dugme.textContent = '❄';
    document.body.appendChild(dugme);

    var acik = oku('ybKar') !== '0' && !azHareket;
    var tuval = null, ctx = null, taneler = [], dongu = null, W = 0, H = 0, oran = 1;

    function boyut() {
      oran = Math.min(window.devicePixelRatio || 1, 2);
      W = window.innerWidth; H = window.innerHeight;
      tuval.width = W * oran; tuval.height = H * oran;
      ctx.setTransform(oran, 0, 0, oran, 0, 0);
      var hedef = Math.round(Math.min(90, Math.max(30, W * H / 16000)));
      while (taneler.length < hedef) taneler.push(yeniTane(true));
      taneler.length = hedef;
    }
    function yeniTane(rastgeleY) {
      var r = 1.4 + Math.random() * 3.2;
      return { x: Math.random() * W, y: rastgeleY ? Math.random() * H : -10, r: r,
        hiz: 0.35 + r * 0.22, salin: Math.random() * Math.PI * 2, genlik: 0.3 + Math.random() * 0.7, saydam: 0.55 + Math.random() * 0.4 };
    }
    function modalAcik() {
      var m = document.getElementById('modal-overlay');
      return m && m.classList.contains('active');
    }
    function ciz() {
      dongu = requestAnimationFrame(ciz);
      if (document.hidden || modalAcik()) return;   // oyun açıkken işlemciyi yorma
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < taneler.length; i++) {
        var t = taneler[i];
        t.y += t.hiz; t.salin += 0.012; t.x += Math.sin(t.salin) * t.genlik;
        if (t.y > H + 8 || t.x < -10 || t.x > W + 10) { taneler[i] = yeniTane(false); continue; }
        ctx.globalAlpha = t.saydam;
        ctx.beginPath(); ctx.arc(t.x, t.y, t.r, 0, Math.PI * 2);
        ctx.fillStyle = '#fff'; ctx.fill();
        ctx.lineWidth = 0.8; ctx.strokeStyle = 'rgba(120,150,210,.45)'; ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function baslat() {
      if (!tuval) {
        tuval = document.createElement('canvas');
        tuval.id = 'yb-kar-tuval';
        tuval.setAttribute('aria-hidden', 'true');
        document.body.appendChild(tuval);
        ctx = tuval.getContext('2d');
        window.addEventListener('resize', function () { if (tuval) boyut(); });
      }
      tuval.style.display = '';
      boyut();
      if (!dongu) ciz();
    }
    function durdur() {
      if (dongu) cancelAnimationFrame(dongu);
      dongu = null;
      if (tuval) tuval.style.display = 'none';
    }
    function guncelle() {
      dugme.setAttribute('aria-pressed', acik ? 'true' : 'false');
      dugme.title = acik ? 'Kar yağışını durdur' : 'Kar yağsın';
      dugme.setAttribute('aria-label', dugme.title);
      if (acik) baslat(); else durdur();
    }
    dugme.addEventListener('click', function () { acik = !acik; yaz('ybKar', acik ? '1' : '0'); guncelle(); });
    guncelle();
  }

  /* ---------- 1–3 OCAK KUTLAMASI ---------- */
  function kutlama() {
    var s = new Date();
    var gunu = s.getMonth() === 0 && s.getDate() <= 3;
    if (!kutlaZorla) {
      if (!gunu) return;
      try { if (sessionStorage.getItem('ybKutla') === '1') return; sessionStorage.setItem('ybKutla', '1'); } catch (e) {}
    }
    var yil = s.getMonth() === 11 ? s.getFullYear() + 1 : s.getFullYear();
    var k = document.createElement('div');
    k.id = 'yb-kutla';
    k.setAttribute('role', 'dialog');
    k.setAttribute('aria-label', 'Mutlu Yıllar ' + yil);
    k.innerHTML = '<canvas aria-hidden="true"></canvas><div class="yb-k-yazi"><h1>Mutlu Yıllar<span class="yb-k-yil">' + yil + '</span></h1>' +
      '<p>Yeni yılda bol oyunlu, bol öğrenmeli günler! — Sinan Öğretmen</p><small>Devam etmek için dokun</small></div>';
    document.body.appendChild(k);
    requestAnimationFrame(function () { k.classList.add('ac'); });

    var tv = k.querySelector('canvas'), c = tv.getContext('2d'), parca = [], d = null, W, H;
    function bo() { W = tv.width = innerWidth; H = tv.height = innerHeight; }
    bo();
    function patlat() {
      var x = W * (0.15 + Math.random() * 0.7), y = H * (0.12 + Math.random() * 0.4);
      var r = RENKLER[Math.floor(Math.random() * RENKLER.length)];
      for (var i = 0; i < 46; i++) {
        var a = Math.PI * 2 * i / 46, v = 2 + Math.random() * 3.2;
        parca.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, o: 1, r: r });
      }
    }
    var sayac = 0;
    function an() {
      d = requestAnimationFrame(an);
      c.fillStyle = 'rgba(10,13,38,.22)'; c.fillRect(0, 0, W, H);
      if (!azHareket && sayac++ % 34 === 0) patlat();
      for (var i = parca.length - 1; i >= 0; i--) {
        var p = parca[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.045; p.vx *= 0.985; p.o -= 0.012;
        if (p.o <= 0) { parca.splice(i, 1); continue; }
        c.globalAlpha = p.o; c.fillStyle = p.r;
        c.beginPath(); c.arc(p.x, p.y, 2.4, 0, Math.PI * 2); c.fill();
      }
      c.globalAlpha = 1;
    }
    if (!azHareket) an();
    function kapat() {
      if (!k.parentNode) return;
      k.classList.add('kapan');
      setTimeout(function () { cancelAnimationFrame(d); if (k.parentNode) k.parentNode.removeChild(k); }, 800);
    }
    k.addEventListener('click', kapat);
    document.addEventListener('keydown', function e(ev) { if (ev.key === 'Escape') { kapat(); document.removeEventListener('keydown', e); } });
    setTimeout(kapat, 9000);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', kur); else kur();
})();
