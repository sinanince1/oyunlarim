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
    'body.yb header{background:linear-gradient(135deg,#1C2B6B 0%,#3A2E8C 48%,#7A3BA8 100%);padding-top:26px;padding-bottom:40px;-webkit-user-select:none;user-select:none}',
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
    '.yb-kar{position:absolute!important;left:0;top:0;width:100%;height:100%;z-index:1!important;pointer-events:none}',
    '.yb-kar-top{z-index:4!important}',
    '.yb-ipucu{position:absolute!important;left:50%;bottom:3px;transform:translateX(-50%);z-index:3!important;pointer-events:none;white-space:nowrap;',
      'background:#fff;color:#3A2E8C;font-weight:900;font-size:.82rem;line-height:1;padding:6px 14px;border-radius:99px;box-shadow:0 0 0 2px #D5E2F7}',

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
      karBirikintisi(header);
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

  /* ---------- KAR BİRİKİNTİSİ VE KARDAN ADAM ----------
     Başlığın altında kar birikir. Kar sürüklenince yuvarlanıp top olur,
     üst üste konan 3 top kardan adama dönüşür. Çift dokunuş dağıtır. */
  var yigin = null;
  function karBirikintisi(header) {
    var ADIM = 4, TABAN = 6, G = 0, H = 0, oran = 1, h = [], cisimler = [], pul = [], tut = null, fare = { x: 0, y: 0 };
    var kar = document.createElement('canvas'), top = document.createElement('canvas');
    kar.className = 'yb-kar'; top.className = 'yb-kar yb-kar-top';
    kar.setAttribute('aria-hidden', 'true'); top.setAttribute('aria-hidden', 'true');
    header.appendChild(kar); header.appendChild(top);
    var k = kar.getContext('2d'), t = top.getContext('2d');
    var gorunur = true, kirli = true, sonra = 0, son = 0;

    function enCok() { return G < 700 ? 22 : 26; }
    function dalga(x) { return Math.sin(x * 0.011) * 2.4 + Math.sin(x * 0.027 + 2) * 1.6; }
    function boyut() {
      var eskiG = G, eskiH = h, n;
      G = header.clientWidth; H = header.clientHeight;
      oran = Math.min(window.devicePixelRatio || 1, 2);
      [kar, top].forEach(function (c) { c.width = Math.round(G * oran); c.height = Math.round(H * oran); c.getContext('2d').setTransform(oran, 0, 0, oran, 0, 0); });
      n = Math.ceil(G / ADIM) + 2; h = [];
      for (var i = 0; i < n; i++) h.push(eskiH.length ? eskiH[Math.min(eskiH.length - 1, Math.round(i / n * eskiH.length))] : 17 + dalga(i * ADIM) + Math.random());
      if (eskiG && eskiG !== G) cisimler.forEach(function (c) { c.x = c.x / eskiG * G; });
      kirli = true;
    }
    function boy(x) {
      var f = Math.max(0, Math.min(h.length - 1.001, x / ADIM)), i = Math.floor(f);
      return h[i] + (h[i + 1] - h[i]) * (f - i);
    }
    function serp(x, alan, yari) {            // x çevresine alan kadar kar bırakır
      var a = Math.floor((x - yari) / ADIM), b = Math.ceil((x + yari) / ADIM), i, d, tavan = enCok();
      for (i = Math.max(0, a); i <= Math.min(h.length - 1, b); i++) {
        d = (i * ADIM - x) / yari; if (Math.abs(d) >= 1) continue;
        h[i] += Math.max(0, Math.min(1, (tavan + dalga(i * ADIM) - h[i]) / 5)) * (alan / yari) * (1 - d * d) * 0.75;
      }
      kirli = true;
    }
    function topla(x, yari) {                 // topun altındaki karı alır, alınan alanı döndürür
      var a = Math.max(0, Math.floor((x - yari) / ADIM)), b = Math.min(h.length - 1, Math.ceil((x + yari) / ADIM)), alan = 0, i, dip, fark;
      for (i = a; i <= b; i++) {
        dip = TABAN - 2 + Math.abs(Math.sin(i * 1.7)) * 1.4; fark = h[i] - dip;
        if (fark > 0) { fark *= 0.55; h[i] -= fark; alan += fark * ADIM; }
      }
      if (alan) kirli = true;
      return alan;
    }
    function yerY(c) { return H - Math.min(boy(c.x), 9) + 1; }
    function enBuyuk() { return Math.max(17, Math.min(27, H * 0.19)); }
    function yukseklik(c) { var y = 0; c.p.forEach(function (r, i) { y += i ? r * 1.62 : r * 1.9; }); return y; }
    function merkezler(c) {                   // alttan üste topların orta noktaları
      var y = yerY(c) - c.y, s = [];
      c.p.forEach(function (r, i) { y -= i ? c.p[i - 1] * 0.72 + r * 0.8 : r * 0.92; s.push(y); });
      return s;
    }
    function yeni(x, p) { return { x: x, y: 0, vy: 0, vx: 0, aci: 0, p: p, sal: 0, dogus: 1 }; }
    function bul(x, y, pay) {
      for (var i = cisimler.length - 1; i >= 0; i--) {
        var c = cisimler[i], m = merkezler(c);
        for (var j = 0; j < m.length; j++) if (Math.hypot(x - c.x, y - m[j]) < c.p[j] + pay) return c;
      }
      return null;
    }
    function pulSac(x, y, n) {
      if (azHareket) return;
      for (var i = 0; i < n; i++) { var a = Math.random() * Math.PI * 2, v = 0.6 + Math.random() * 2.2; pul.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 1.2, o: 1, r: 1 + Math.random() * 2 }); }
    }
    function dagit(c) {
      var alan = 0, m = merkezler(c);
      c.p.forEach(function (r, i) { alan += Math.PI * r * r; pulSac(c.x, m[i], 10); });
      cisimler.splice(cisimler.indexOf(c), 1);
      serp(c.x, alan * 0.5, 60);
    }
    function birlestir(c) {                   // bırakılan top başka bir topun üstündeyse yerleşir
      for (var i = 0; i < cisimler.length; i++) {
        var d = cisimler[i];
        if (d === c || d.p.length + c.p.length > 3 || Math.abs(d.x - c.x) > Math.max(d.p[0], c.p[0]) * 0.95) continue;
        d.p = d.p.concat(c.p).sort(function (a, b) { return b - a; });
        for (var j = 1; j < d.p.length; j++) d.p[j] = Math.max(j === 2 ? 9 : 10, Math.min(d.p[j], d.p[j - 1] * 0.82));
        d.p[0] = Math.max(d.p[0], 12);
        cisimler.splice(cisimler.indexOf(c), 1);
        d.sal = 1;
        if (d.p.length === 3) { d.dogus = azHareket ? 1 : 0; pulSac(d.x, merkezler(d)[1], 26); }
        return true;
      }
      return false;
    }
    function kaydet() {
      try { sessionStorage.setItem('ybKardan', JSON.stringify(cisimler.map(function (c) { return [+(c.x / G).toFixed(4), c.p.map(function (r) { return +r.toFixed(1); })]; }))); } catch (e) {}
    }

    /* Dokunma ve fare */
    function yer(e) { var r = header.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; }
    function dolu(e) { return !!(e.target.closest && e.target.closest('button,a,input,form')); }
    function karMi(n) { return n.y > H - Math.max(24, boy(n.x) + 5); }
    function yakala(e) { var n = yer(e); return dolu(e) ? false : (bul(n.x, n.y, 6) || karMi(n)); }
    header.addEventListener('touchstart', function (e) {
      var d = e.changedTouches[0];
      if (yakala({ clientX: d.clientX, clientY: d.clientY, target: e.target })) e.preventDefault();   // kar tutulunca sayfa kaymasın
    }, { passive: false });
    var sonDokunus = 0, sonCisim = null;
    header.addEventListener('pointerdown', function (e) {
      if (tut || e.button > 0 || dolu(e)) return;
      var n = yer(e), c = bul(n.x, n.y, 6), simdi = Date.now();
      if (c && c === sonCisim && simdi - sonDokunus < 380) { dagit(c); sonCisim = null; kaydet(); uyandir(); return; }
      sonCisim = c; sonDokunus = simdi;
      if (!c) {
        if (!karMi(n)) return;
        if (cisimler.length >= 12) dagit(cisimler.filter(function (q) { return q.p.length < 3; })[0] || cisimler[0]);
        c = yeni(n.x, [5]); cisimler.push(c);
      } else { cisimler.splice(cisimler.indexOf(c), 1); cisimler.push(c); if (c.p.length === 3) c.sal = 1; }
      e.preventDefault();
      tut = { c: c, id: e.pointerId, dx: c.x - n.x, y0: n.y };
      fare = n;
      try { header.setPointerCapture(e.pointerId); } catch (x) {}
      header.style.cursor = 'grabbing';
      uyandir();
    });
    header.addEventListener('pointermove', function (e) {
      if (tut) { if (e.pointerId === tut.id) { fare = yer(e); e.preventDefault(); } return; }
      if (e.pointerType === 'mouse') { var y = yakala(e) ? 'grab' : ''; if (header.style.cursor !== y) header.style.cursor = y; }
    });
    function birak(e) {
      if (!tut || e.pointerId !== tut.id) return;
      var c = tut.c; tut = null; header.style.cursor = '';
      if (!birlestir(c) && c.p.length === 1 && c.p[0] < 8) { cisimler.splice(cisimler.indexOf(c), 1); serp(c.x, 60, 18); }
      else if (ipucu) { ipucu.remove(); ipucu = null; yaz('ybIpucu', '1'); }
      kaydet(); uyandir();
    }
    header.addEventListener('pointerup', birak);
    header.addEventListener('pointercancel', birak);

    /* Hareket */
    function ilerle() {
      var i, c, d, m;
      if (tut) {
        c = tut.c;
        var ex = c.x, hx = Math.max(c.p[0], Math.min(G - c.p[0], fare.x + tut.dx)), adim = hx - ex, ust = Math.max(0, tut.y0 - fare.y - 12);
        c.y += (Math.min(ust, Math.max(0, H - yukseklik(c) - 14)) - c.y) * 0.4; c.vy = 0;
        var kac = Math.max(1, Math.ceil(Math.abs(adim) / 6));
        for (i = 0; i < kac; i++) {
          c.x += adim / kac * (c.y > 3 ? 0.6 : 0.5);
          if (c.p.length === 1 && c.y < 3 && c.p[0] < enBuyuk()) c.p[0] = Math.min(enBuyuk(), Math.sqrt(c.p[0] * c.p[0] + topla(c.x, c.p[0] * 0.8) * 0.24));
        }
        if (c.p.length === 1 && c.y < 3) c.aci += (c.x - ex) / c.p[0];
      }
      for (i = 0; i < cisimler.length; i++) {
        c = cisimler[i];
        if (!tut || tut.c !== c) {
          if (c.y > 0 || c.vy < 0) { c.vy += 0.7; c.y -= c.vy; if (c.y <= 0) { c.y = 0; if (c.vy > 3) { pulSac(c.x, yerY(c), 5); c.vy = -c.vy * 0.25; } else c.vy = 0; } }
          for (var j = 0; j < cisimler.length; j++) {     // çakışanlar birbirini iter
            d = cisimler[j]; if (d === c || (tut && tut.c === d)) continue;
            m = c.p[0] + d.p[0] + 2 - Math.abs(c.x - d.x);
            if (m > 0) c.vx += (c.x < d.x || (c.x === d.x && i < j) ? -1 : 1) * Math.min(0.5, m * 0.05);
          }
          c.vx *= 0.82; if (Math.abs(c.vx) < 0.03) c.vx = 0;
          c.x += c.vx; if (c.p.length === 1) c.aci += c.vx / c.p[0];
          c.x = Math.max(c.p[0], Math.min(G - c.p[0], c.x));
        }
        c.sal *= 0.95; if (c.sal < 0.01) c.sal = 0;
        if (c.dogus < 1) c.dogus = Math.min(1, c.dogus + 0.04);
      }
      for (i = pul.length - 1; i >= 0; i--) { d = pul[i]; d.x += d.vx; d.y += d.vy; d.vy += 0.12; d.o -= 0.025; if (d.o <= 0) pul.splice(i, 1); }
    }
    function hareketli() { return tut || pul.length || cisimler.some(function (c) { return c.y > 0 || c.vy || c.vx || c.sal || c.dogus < 1; }); }

    /* Çizim */
    function karCiz() {
      k.clearRect(0, 0, G, H);
      function yol(kay) {
        k.beginPath(); k.moveTo(0, H + 2); k.lineTo(0, H - h[0] + kay);
        for (var i = 1; i < h.length; i++) { var x = (i - 0.5) * ADIM; k.quadraticCurveTo((i - 1) * ADIM, H - h[i - 1] + kay, x, H - (h[i - 1] + h[i]) / 2 + kay); }
        k.lineTo(G + 8, H + 2); k.closePath();
      }
      k.fillStyle = '#fff'; yol(0); k.fill();
      var g = k.createLinearGradient(0, H - 16, 0, H); g.addColorStop(0, 'rgba(214,227,248,0)'); g.addColorStop(1, 'rgba(214,227,248,.85)');
      k.fillStyle = g; yol(4); k.fill();
      kirli = false;
    }
    function topCiz(x, y, r, aci) {
      var g = t.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.15, x, y, r * 1.05);
      g.addColorStop(0, '#fff'); g.addColorStop(0.55, '#F4F8FF'); g.addColorStop(1, '#B9CDEE');
      t.fillStyle = g; t.beginPath(); t.arc(x, y, r, 0, Math.PI * 2); t.fill();
      if (aci === null) return;
      t.strokeStyle = 'rgba(130,160,210,.5)'; t.lineWidth = 1.2; t.lineCap = 'round';
      for (var i = 0; i < 3; i++) { t.beginPath(); t.arc(x, y, r * (0.35 + i * 0.2), aci + i * 2.1, aci + i * 2.1 + 0.8); t.stroke(); }
    }
    function kardanAdam(c, m) {
      var x = c.x, A = c.p[0], B = c.p[1], C = c.p[2], y1 = m[1], y2 = m[2], s = c.dogus, i;
      var ses = s < 1 ? 1 + Math.sin(s * Math.PI) * 0.35 : 1; s = Math.min(1, s * 1.6);
      function nokta(px, py, r, renk) { t.fillStyle = renk; t.beginPath(); t.arc(px, py, Math.max(0.1, r * s), 0, Math.PI * 2); t.fill(); }
      t.strokeStyle = '#7A4E2B'; t.lineWidth = Math.max(1.6, B * 0.13); t.lineCap = 'round';
      [-1, 1].forEach(function (q) {
        var bx = x + q * B * 0.85, ux = x + q * (B + B * 0.85 * s), uy = y1 - B * (0.2 + 0.55 * s);
        t.beginPath(); t.moveTo(bx, y1 - B * 0.1); t.lineTo(ux, uy); t.moveTo(ux - q * B * 0.25, uy + B * 0.17); t.lineTo(ux - q * B * 0.08, uy - B * 0.22); t.stroke();
      });
      nokta(x, y1 - B * 0.05, B * 0.12, '#2D3250'); nokta(x, y1 + B * 0.42, B * 0.12, '#2D3250');
      // atkı
      var ay = y2 + C * 0.82;
      t.fillStyle = '#E63946'; t.beginPath(); t.ellipse(x, ay, C * 0.86 * s, C * 0.27, 0, 0, Math.PI * 2); t.fill();
      t.beginPath(); t.roundRect ? t.roundRect(x + C * 0.25, ay, C * 0.42 * s, C * 0.95 * s, C * 0.12) : t.rect(x + C * 0.25, ay, C * 0.42 * s, C * 0.95 * s); t.fill();
      t.fillStyle = '#FFD600'; t.fillRect(x + C * 0.25, ay + C * 0.52 * s, C * 0.42 * s, C * 0.15);
      // yüz
      nokta(x - C * 0.34, y2 - C * 0.16, C * 0.13, '#2D3250'); nokta(x + C * 0.34, y2 - C * 0.16, C * 0.13, '#2D3250');
      nokta(x - C * 0.58, y2 + C * 0.2, C * 0.14, 'rgba(255,120,150,.55)'); nokta(x + C * 0.58, y2 + C * 0.2, C * 0.14, 'rgba(255,120,150,.55)');
      t.strokeStyle = '#2D3250'; t.lineWidth = Math.max(1, C * 0.09); t.beginPath(); t.arc(x, y2 + C * 0.18, C * 0.36 * s, 0.35, Math.PI - 0.35); t.stroke();
      t.fillStyle = '#FF8A1F'; t.beginPath(); t.moveTo(x - C * 0.05, y2 - C * 0.03); t.lineTo(x + C * 0.72 * s, y2 + C * 0.13); t.lineTo(x - C * 0.05, y2 + C * 0.25); t.closePath(); t.fill();
      // şapka
      t.save(); t.translate(x, y2 - C * 0.72); t.scale(s * ses, s * ses); t.rotate(-0.08);
      t.fillStyle = '#E63946'; t.beginPath(); t.moveTo(-C * 0.78, 0); t.quadraticCurveTo(-C * 0.55, -C * 1.15, C * 0.25, -C * 1.2); t.quadraticCurveTo(C * 0.95, -C * 1.1, C * 1.08, -C * 0.5); t.quadraticCurveTo(C * 0.75, -C * 0.68, C * 0.58, -C * 0.55); t.quadraticCurveTo(C * 0.75, -C * 0.3, C * 0.78, 0); t.closePath(); t.fill();
      t.fillStyle = '#fff'; t.strokeStyle = '#D5E0F4'; t.lineWidth = 0.8;
      t.beginPath(); t.ellipse(0, 0, C * 0.92, C * 0.24, 0, 0, Math.PI * 2); t.fill(); t.stroke();
      t.beginPath(); t.arc(C * 1.08, -C * 0.42, C * 0.24, 0, Math.PI * 2); t.fill(); t.stroke();
      t.restore();
    }
    function cismleriCiz(z) {
      t.clearRect(0, 0, G, H);
      cisimler.forEach(function (c) {
        var m = merkezler(c), tam = c.p.length === 3, y = yerY(c);
        t.fillStyle = 'rgba(70,100,165,' + (c.y > 3 ? 0.12 : 0.22) + ')';
        t.beginPath(); t.ellipse(c.x, y, c.p[0] * 0.95, Math.max(2, c.p[0] * 0.16), 0, 0, Math.PI * 2); t.fill();
        t.save();
        if (c.sal && !azHareket) { t.translate(c.x, y); t.rotate(Math.sin(z / 55) * 0.13 * c.sal); t.translate(-c.x, -y); }
        for (var i = 0; i < m.length; i++) topCiz(c.x, m[i], c.p[i], tam ? null : c.aci + i);
        if (tam) kardanAdam(c, m);
        t.restore();
      });
      pul.forEach(function (d) { t.globalAlpha = Math.max(0, d.o); t.fillStyle = '#fff'; t.beginPath(); t.arc(d.x, d.y, d.r, 0, Math.PI * 2); t.fill(); });
      t.globalAlpha = 1;
    }

    /* Döngü: sürükleme varken akıcı, dururken saniyede birkaç kez */
    var calisan = false, bekleyen = 0;
    function uyandir() { if (calisan) return; clearTimeout(bekleyen); calisan = true; requestAnimationFrame(kare); }
    function kare(z) {
      calisan = false;
      if (!son || z - son > 60) son = z - 17;
      sonra += z - son; son = z;
      var n = 0; while (sonra > 8 && n < 3) { ilerle(); sonra -= 16.7; n++; }
      if (n === 3) sonra = 0;
      if (kirli) karCiz();
      cismleriCiz(z);
      if (hareketli()) uyandir(); else { clearTimeout(bekleyen); bekleyen = setTimeout(yag, 250); }
    }
    function yag() {
      if (document.hidden || !gorunur || document.querySelector('#modal-overlay.active')) { bekleyen = setTimeout(yag, 1200); return; }
      if (yigin.yagiyor) {
        for (var i = 0; i < G / 160; i++) serp(Math.random() * G, 9, 26 + Math.random() * 30);
        for (i = 1; i < h.length - 1; i++) h[i] += ((h[i - 1] + h[i + 1]) / 2 - h[i]) * 0.12;
      }
      uyandir();
    }
    if (window.IntersectionObserver) new IntersectionObserver(function (g) { gorunur = g[0].isIntersecting; }).observe(header);

    yigin = {
      yagiyor: true,
      kon: function (x, y) {                  // yağan tane karın yüzeyine değdi mi
        if (!gorunur || y > 400) return false;
        var r = yigin.kutu; if (!r) return false;
        var yy = r.bottom - scrollY - boy(x - r.left);
        if (y < yy || y > yy + 4 || Math.random() < 0.45) return false;
        serp(x - r.left, 26, 16); return true;
      }
    };
    function olc() { var r = header.getBoundingClientRect(); yigin.kutu = { left: r.left, bottom: r.bottom + scrollY }; }
    boyut(); olc();
    if (window.ResizeObserver) new ResizeObserver(function () { if (header.clientWidth !== G || header.clientHeight !== H) { boyut(); uyandir(); } olc(); }).observe(header);
    else window.addEventListener('resize', function () { boyut(); olc(); uyandir(); });
    try {
      (JSON.parse(sessionStorage.getItem('ybKardan')) || []).slice(0, 12).forEach(function (c) {
        var p = c[1].map(Number).filter(function (r) { return r > 4 && r < 40; }).slice(0, 3);
        if (p.length) cisimler.push(yeni(c[0] * G, p));
      });
    } catch (e) {}

    var ipucu = null;
    if (oku('ybIpucu') !== '1') {
      ipucu = document.createElement('div');
      ipucu.className = 'yb-ipucu';
      ipucu.textContent = 'Karı sürükle, kardan adam yap!';
      header.appendChild(ipucu);
    }
    uyandir();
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
        if (t.y > H + 8 || t.x < -10 || t.x > W + 10 || (yigin && yigin.kon(t.x, t.y))) { taneler[i] = yeniTane(false); continue; }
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
      if (yigin) yigin.yagiyor = acik || azHareket;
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
