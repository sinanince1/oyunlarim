/* ==========================================================================
   cam_agaci.js — Sinan Öğretmen Akademi · Ortak Yılbaşı Ağacı
   Sinan İnce 2026

   - Yılbaşı döneminde (yilbasi.js window.YILBASI'yı kurar) "Bu Haftanın
     Oyunları"nın solunda ağacın güncel hâli görünür; tıklayınca ağaç açılır.
   - Her üye hesabı ağaca BİR süs asar: süsü seçer, ağaçta yerini seçer,
     adını yazar. Süs hemen görünür; kaba sözler otomatik süzgeçten geçer.
   - Misafirler ağaca bakabilir; süs asmak için giriş yapmaları istenir.
   - Dönem dışında ağaç arşivde durur: sinanince.com/#cam-agaci (yalnızca bakılır).
   - Veri: Firestore cam_agaci/{yıl} → susler: { uid: {t, x, y, ad, s, z} }
     (tek belge: ana sayfanın her açılışı tek okuma)
   - Deneme (Firebase'e dokunmaz): index.html?yilbasi=1&agacdemo=1
   ========================================================================== */
(function () {
  'use strict';

  var YB = window.YILBASI;
  var demo = /[?&]agacdemo=1\b/.test(location.search);
  var arsivLinki = location.hash === '#cam-agaci';
  if (!YB && !arsivLinki) return;

  var simdi = new Date();
  var YIL = YB ? YB.yil : (simdi.getMonth() === 11 ? simdi.getFullYear() + 1 : simdi.getFullYear());
  var ACIK = !!YB;                       // süs asma yalnızca dönem içinde
  var AD_UZUNLUK = 14, DILEK_UZUNLUK = 120, YAKINLIK = 24;   // ağaç koordinatında (600×800) iki süs arası en az

  function $(s, k) { return (k || document).querySelector(s); }
  function esc(t) { return String(t).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function lsAl(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsYaz(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  var AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

  /* ---------------- AD SÜZGECİ (Şekil Robotu ile aynı liste) ---------------- */
  var YASAK_ICEREN = atob("YWhtYWssYW1jaWssYW1jayxhbWluYSxhbWluYWtvLGFtaW5rb3lpbSxhbWssYW1xLGFuYW5pLGFuYW5pbixhbmFuaXNpa2V5aW0sYXB0YWwsZGFsbGFtYSxnYXZhdCxnZXJpemVrYWxpLGdlcnplayxnb2Rvcyxnb3RlbGVrLGdvdGxlayxnb3R1bmUsZ290dmVyZW4saGFzaWt0aXIsaWJuZSxrYWhiZSxrYWhwZSxrYWx0YWssb3Jvc3B1LG9ydXNwdSxwZXpldmVuayxwaWNsaWsscHVzdCxzYWxhayxzZXJlZnNpeixzaWtlcmltLHNpa2V5aW0sc2lraWssc2lraW0sc2lraXMsc2lra28sc2lrdGlyLHNpa3RyLHN1cnR1ayx5YXJhayx5YXJyYWsseWF2c2Fr").split(",");
  var YASAK_TAM = atob("YW0sYW1rLGFxLGJvayxkYW5nYWxhayxlc2VrLGVzc2VrLGdvdCxoYXl2YW4saXBuZSxtYWwsbWssb2Msb2t1eixwaWMsc2csc2lrLHlhcnJhaw==").split(",");
  function sadelestir(m) {
    var h = { 'ç': 'c', 'ğ': 'g', 'ı': 'i', 'ö': 'o', 'ş': 's', 'ü': 'u', 'â': 'a', 'î': 'i', 'û': 'u' };
    return String(m).toLocaleLowerCase('tr').replace(/[çğıöşüâîû]/g, function (c) { return h[c] || c; })
      .replace(/[^a-z]+/g, ' ').replace(/(.)\1+/g, '$1').trim();
  }
  function kabaMi(m) {
    var s = sadelestir(m); if (!s) return false;
    var b = s.replace(/ /g, '');
    if (YASAK_ICEREN.some(function (k) { return b.indexOf(k) !== -1; })) return true;
    if (YASAK_TAM.indexOf(b) !== -1) return true;
    return s.split(' ').some(function (k) { return YASAK_TAM.indexOf(k) !== -1; });
  }
  /* Dilek gibi uzun metinlerde kelimeler tek tek denetlenir (kelime sınırında yanlış alarm olmasın) */
  function kabaMetinMi(m) {
    var s = sadelestir(m); if (!s) return false;
    if (s.replace(/ /g, '').length <= 16 && kabaMi(m)) return true;
    return s.split(' ').some(function (k) { return YASAK_TAM.indexOf(k) !== -1 || YASAK_ICEREN.some(function (y) { return k.indexOf(y) !== -1; }); });
  }
  function dilekDuzelt(m) { return String(m || '').replace(/[<>{}\[\]`]/g, '').replace(/\s+/g, ' ').trim().slice(0, DILEK_UZUNLUK); }
  function adDuzelt(m) {
    return String(m || '').replace(/[^A-Za-zÇĞİÖŞÜçğıöşüÂâÎîÛû ]+/g, '').replace(/\s+/g, ' ').trim().slice(0, AD_UZUNLUK);
  }

  /* ---------------- SÜSLER (merkez 0,0 · yaklaşık 32 birim) ---------------- */
  var kanca = '<rect x="-4.5" y="-19" width="9" height="5" rx="1.5" fill="#D9A520"/><path d="M0-19v-4" stroke="#B8891A" stroke-width="1.6" fill="none"/>';
  function top(r1, r2) {
    return kanca + '<circle r="14" fill="' + r1 + '"/><circle r="14" fill="none" stroke="' + r2 + '" stroke-width="1.5"/>' +
      '<ellipse cx="-5" cy="-5" rx="3.6" ry="5.4" transform="rotate(30 -5 -5)" fill="#fff" opacity=".55"/>';
  }
  var SUSLER = [
    { ad: 'Kırmızı top', s: top('#E63946', '#B5212D') },
    { ad: 'Mavi top', s: top('#4D9FFF', '#2C78D6') },
    { ad: 'Altın top', s: top('#FFC93C', '#D9A520') },
    { ad: 'Mor top', s: top('#A855F7', '#7E2FD0') },
    { ad: 'Yeşil top', s: top('#00C9A7', '#00967D') },
    { ad: 'Pembe top', s: top('#FF4D8D', '#D92B69') },
    { ad: 'Çizgili top', s: kanca + '<circle r="14" fill="#E63946"/><path d="M-14 -1l4.7-4 4.7 4 4.6-4 4.7 4 4.6-4 4.7 4v6l-4.7-4-4.6 4-4.7-4-4.6 4-4.7-4-4.7 4z" fill="#fff"/><circle r="14" fill="none" stroke="#B5212D" stroke-width="1.5"/>' },
    { ad: 'Puantiyeli top', s: kanca + '<circle r="14" fill="#2C78D6"/><g fill="#fff"><circle cx="-6" cy="-6" r="2.3"/><circle cx="5" cy="-7" r="2"/><circle cx="7" cy="4" r="2.4"/><circle cx="-5" cy="6" r="2.2"/><circle cx="0" cy="0" r="1.7"/></g>' },
    { ad: 'Yıldız', s: '<path d="M0-21v5" stroke="#B8891A" stroke-width="1.6"/><path d="M0.0 -15.0 L4.1 -4.7 L15.2 -3.9 L6.7 3.2 L9.4 13.9 L0.0 8.0 L-9.4 13.9 L-6.7 3.2 L-15.2 -3.9 L-4.1 -4.7Z" fill="#FFC93C" stroke="#D9A520" stroke-width="1.6" stroke-linejoin="round"/><path d="M-2.0 -7.0 L-0.5 -3.1 L3.7 -2.9 L0.5 -0.2 L1.5 3.9 L-2.0 1.6 L-5.5 3.9 L-4.5 -0.2 L-7.7 -2.9 L-3.5 -3.1Z" fill="#fff" opacity=".45"/>' },
    { ad: 'Çan', s: '<path d="M0-20v4" stroke="#B8891A" stroke-width="1.6"/><path d="M-12 9c2-3 2-6 2-11a10 10 0 0 1 20 0c0 5 0 8 2 11z" fill="#FFC93C" stroke="#D9A520" stroke-width="1.5"/><circle cy="12" r="3.4" fill="#D9A520"/><path d="M-7-6c1-4 3-6 6-6" stroke="#fff" stroke-width="2" opacity=".6" fill="none" stroke-linecap="round"/>' },
    { ad: 'Şeker baston', s: '<path d="M4 16V-6a6.5 6.5 0 0 0-13 0v2" fill="none" stroke="#B5212D" stroke-width="8" stroke-linecap="round"/><path d="M4 16V-6a6.5 6.5 0 0 0-13 0v2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/><path d="M4 16V-6a6.5 6.5 0 0 0-13 0v2" fill="none" stroke="#E63946" stroke-width="6" stroke-linecap="butt" stroke-dasharray="3.2 3.2"/>' },
    { ad: 'Kar tanesi', s: '<g stroke="#4D9FFF" stroke-width="2.6" stroke-linecap="round" fill="none"><path d="M0-15v30M-13-7.5l26 15M-13 7.5l26-15"/><path d="M-4-11 0-7l4-4M-4 11 0 7l4 4M-12-2l5 1-2-5M12 2l-5-1 2 5M-12 2l5-1-2 5M12-2l-5 1 2-5"/></g><circle r="2.5" fill="#fff"/>' },
    { ad: 'Kurabiye adam', s: '<g fill="#C9803F" stroke="#9A5B25" stroke-width="1.2"><circle cy="-10" r="6"/><path d="M-4-5h8l8 4-2 4-6-2v6l5 8-4 3-5-7-5 7-4-3 5-8v-6l-6 2-2-4z"/></g><g fill="#fff"><circle cx="-2" cy="-11" r="1"/><circle cx="2" cy="-11" r="1"/><circle cy="0" r="1.2"/><circle cy="4" r="1.2"/></g><path d="M-2.5-7.5q2.5 2 5 0" stroke="#fff" stroke-width="1.1" fill="none"/>' },
    { ad: 'Kalp', s: '<path d="M0-19v5" stroke="#B8891A" stroke-width="1.6"/><path d="M0 14C-16 4-15-12-6-12c3 0 5 2 6 4 1-2 3-4 6-4 9 0 10 16-6 26z" fill="#FF4D8D" stroke="#D92B69" stroke-width="1.5"/><ellipse cx="-6" cy="-5" rx="2.4" ry="3.4" fill="#fff" opacity=".5"/>' },
    { ad: 'Hediye paketi', s: '<rect x="-12" y="-8" width="24" height="22" rx="2.5" fill="#00C9A7" stroke="#00967D" stroke-width="1.5"/><rect x="-3" y="-8" width="6" height="22" fill="#FFD600"/><rect x="-12" y="-1" width="24" height="5" fill="#FFD600"/><path d="M0-8c-6-9-12-4-6 0M0-8c6-9 12-4 6 0" fill="none" stroke="#FFD600" stroke-width="3" stroke-linecap="round"/>' },
    { ad: 'Fiyonk', s: '<path d="M0 0L-15-9v18zM0 0l15-9v18z" fill="#E63946" stroke="#B5212D" stroke-width="1.5" stroke-linejoin="round"/><path d="M-3 2-8 16M3 2l5 14" stroke="#E63946" stroke-width="4" stroke-linecap="round"/><circle r="4" fill="#C1121F"/>' },
    { ad: 'Kozalak', s: '<path d="M0-19v5" stroke="#6B4226" stroke-width="1.6"/><ellipse cy="2" rx="10" ry="15" fill="#8B5A2B"/><g fill="none" stroke="#5E3A1A" stroke-width="1.5"><path d="M-9-4q9 5 18 0M-10 3q10 5 20 0M-9 10q9 5 18 0M-6-10q6 4 12 0"/></g><path d="M-6-12q6-3 12 0" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none"/>' },
    { ad: 'Nazar boncuğu', s: '<path d="M0-19v4" stroke="#B8891A" stroke-width="1.6"/><circle r="14" fill="#1E3A8A"/><circle r="10" fill="#fff"/><circle r="6.5" fill="#7FC4FF"/><circle r="3.2" fill="#111"/><circle cx="-1" cy="-1" r="1" fill="#fff"/>' },
    { ad: 'Kardan adam', s: '<circle cy="7" r="9" fill="#fff" stroke="#BFD3F2" stroke-width="1.5"/><circle cy="-7" r="6.5" fill="#fff" stroke="#BFD3F2" stroke-width="1.5"/><rect x="-6" y="-19" width="12" height="7" rx="1" fill="#2D2D2D"/><rect x="-8.5" y="-13" width="17" height="2.5" rx="1" fill="#2D2D2D"/><circle cx="-2.3" cy="-8" r="1" fill="#222"/><circle cx="2.3" cy="-8" r="1" fill="#222"/><path d="M0-6l5 1.5L0-4.5z" fill="#FF8A3D"/><path d="M-6-1.5h12" stroke="#E63946" stroke-width="3" stroke-linecap="round"/><circle cy="5" r="1.2" fill="#222"/><circle cy="10" r="1.2" fill="#222"/>' },
    { ad: 'Ay yıldız', s: kanca + '<circle r="14" fill="#E30A17"/><circle r="14" fill="none" stroke="#B5121B" stroke-width="1.5"/><circle cx="-1.0" cy="0" r="8.00" fill="#fff"/><circle cx="1.0" cy="0" r="6.40" fill="#E30A17"/><polygon points="5.27,0.00 8.03,-0.90 8.03,-3.80 9.74,-1.45 12.50,-2.35 10.79,-0.00 12.50,2.35 9.74,1.45 8.03,3.80 8.03,0.90" fill="#fff"/>' },
    { ad: 'Kuş', s: '<ellipse cx="-1" cy="2" rx="12" ry="10" fill="#E63946"/><circle cx="6" cy="-5" r="7" fill="#E63946"/><path d="M12-5l6 2-6 2z" fill="#FFC93C"/><circle cx="8" cy="-6" r="1.4" fill="#222"/><path d="M-12 0l-7-5 2 8z" fill="#B5212D"/><path d="M-6 2q5 6 11 0" fill="#B5212D"/><ellipse cx="2" cy="6" rx="5" ry="3.5" fill="#FFD6DE"/>' },
    { ad: 'Fener', s: '<path d="M0-20v3" stroke="#B8891A" stroke-width="1.6"/><rect x="-6" y="-17" width="12" height="4" rx="1.5" fill="#2D2D2D"/><path d="M-9-13h18l-2 24H-7z" fill="#FFE27A" stroke="#2D2D2D" stroke-width="2" stroke-linejoin="round"/><path d="M-3-13v24M3-13v24" stroke="#2D2D2D" stroke-width="1.5"/><rect x="-8" y="11" width="16" height="4" rx="1.5" fill="#2D2D2D"/><circle cy="0" r="3" fill="#FF9F1C" opacity=".8"/>' },
    { ad: 'Çorap', s: '<path d="M-6-12h12v14l6 6c3 3 1 9-4 9-2 0-3-1-5-3L-6 8z" fill="#E63946" stroke="#B5212D" stroke-width="1.5" stroke-linejoin="round"/><rect x="-8" y="-17" width="16" height="7" rx="3" fill="#fff" stroke="#E3E8F2" stroke-width="1.2"/><path d="M-6 0h12M-6 5h10" stroke="#fff" stroke-width="2" opacity=".7"/>' },
    { ad: 'Buz damlası', s: '<path d="M0-19v4" stroke="#8FB7E8" stroke-width="1.6"/><path d="M0-15C6-6 11 0 11 6a11 11 0 0 1-22 0c0-6 5-12 11-21z" fill="#BFE3FF" stroke="#7FB3FF" stroke-width="1.5"/><ellipse cx="-4" cy="4" rx="2.3" ry="4" fill="#fff" opacity=".8"/>' }
  ];
  function susSVG(t, x, y, olcek) {
    var d = SUSLER[t] || SUSLER[0];
    return '<g transform="translate(' + x + ' ' + y + ')' + (olcek ? ' scale(' + olcek + ')' : '') + '">' + d.s + '</g>';
  }

  /* ---------------- AĞAÇ (600×800) ---------------- */
  var KATLAR = [   // üstten alta: tepe y, alt y, alttaki yarım genişlik
    { u: 78, a: 250, g: 112 },
    { u: 175, a: 385, g: 168 },
    { u: 300, a: 530, g: 222 },
    { u: 435, a: 690, g: 276 }
  ];
  function katYolu(k, boy) {
    var cx = 300, d = 'M' + cx + ' ' + k.u + ' L' + (cx + k.g) + ' ' + k.a;
    var n = Math.max(4, Math.round(k.g / 34)), adim = (2 * k.g) / n;
    for (var i = 0; i < n; i++) {
      var x1 = cx + k.g - (i + 1) * adim, xm = cx + k.g - (i + 0.5) * adim;
      d += ' Q' + xm.toFixed(1) + ' ' + (k.a + boy) + ' ' + x1.toFixed(1) + ' ' + k.a;
    }
    return d + ' Z';
  }
  function karYolu(k) {
    var cx = 300, n = Math.max(4, Math.round(k.g / 34)), adim = (2 * k.g) / n, d = 'M' + (cx + k.g - 2) + ' ' + (k.a - 3);
    for (var i = 0; i < n; i++) {
      var x1 = cx + k.g - (i + 1) * adim, xm = cx + k.g - (i + 0.5) * adim;
      d += ' Q' + xm.toFixed(1) + ' ' + (k.a + 14) + ' ' + x1.toFixed(1) + ' ' + (k.a - 3);
    }
    return d;
  }
  function agacGovde() {
    var s = '<defs><linearGradient id="caKat" x1="0" x2="1"><stop offset="0" stop-color="#2FA866"/><stop offset=".55" stop-color="#1F8A52"/><stop offset="1" stop-color="#16683D"/></linearGradient>' +
      '<radialGradient id="caIsik" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#FFF6C9" stop-opacity=".9"/><stop offset="1" stop-color="#FFF6C9" stop-opacity="0"/></radialGradient></defs>';
    // gövde ve hediyeler
    s += '<rect x="274" y="680" width="52" height="70" rx="6" fill="#7A4A26"/><rect x="274" y="680" width="18" height="70" fill="#8E5A30"/>';
    s += '<g><rect x="150" y="712" width="62" height="48" rx="5" fill="#4D9FFF"/><rect x="176" y="712" width="10" height="48" fill="#fff"/><rect x="150" y="730" width="62" height="9" fill="#fff"/></g>' +
         '<g><rect x="208" y="730" width="44" height="30" rx="5" fill="#FF4D8D"/><rect x="226" y="730" width="8" height="30" fill="#FFD600"/></g>' +
         '<g><rect x="352" y="704" width="56" height="56" rx="5" fill="#A855F7"/><rect x="375" y="704" width="10" height="56" fill="#FFD600"/><rect x="352" y="726" width="56" height="10" fill="#FFD600"/></g>' +
         '<g><rect x="404" y="734" width="46" height="26" rx="5" fill="#00C9A7"/><rect x="423" y="734" width="8" height="26" fill="#fff"/></g>';
    s += '<ellipse cx="300" cy="762" rx="250" ry="16" fill="#fff" opacity=".9"/>';
    for (var i = KATLAR.length - 1; i >= 0; i--) {
      var k = KATLAR[i];
      s += '<path d="' + katYolu(k, 22) + '" fill="#145C36"/>';
      s += '<path d="' + katYolu(k, 16) + '" fill="url(#caKat)"/>';
      s += '<path d="' + karYolu(k) + '" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>';
    }
    // tepe yıldızı
    s += '<circle cx="300" cy="62" r="46" fill="url(#caIsik)" class="ca-yildiz-isik"/>' +
      '<path d="M300.0 26.0 L309.4 51.1 L336.1 52.3 L315.2 68.9 L322.3 94.7 L300.0 80.0 L277.7 94.7 L284.8 68.9 L263.9 52.3 L290.6 51.1Z" fill="#FFD600" stroke="#E0A800" stroke-width="3" stroke-linejoin="round"/>';
    return s;
  }
  function agactaMi(x, y) {
    if (y < 105 || y > 688) return false;
    for (var i = 0; i < KATLAR.length; i++) {
      var k = KATLAR[i];
      if (y < k.u + 28 || y > k.a + 2) continue;
      var yg = k.g * (y - k.u) / (k.a - k.u) - 12;
      if (Math.abs(x - 300) <= yg) return true;
    }
    return false;
  }
  function agacSVG(susler, sinif, kimin) {
    var s = '<svg class="' + sinif + '" viewBox="0 0 600 800" role="img" aria-label="' + YIL + ' yılbaşı ağacı">' + agacGovde() + '<g class="ca-susler">';
    Object.keys(susler || {}).forEach(function (uid) {
      var o = susler[uid]; if (!o) return;
      if (duzenle && ekran && uid === kimin && sinif === 'ca-buyuk') return;   // düzenlerken kendi süsü önizlemede
      s += '<g class="ca-sus' + (uid === kimin ? ' ca-benim' : '') + '" data-uid="' + esc(uid) + '" tabindex="-1">' +
        susSVG(o.t, o.x, o.y) + '</g>';
    });
    return s + '</g><g class="ca-onizleme"></g></svg>';
  }

  /* ---------------- VERİ ---------------- */
  var ONBELLEK = 'camAgaci-' + YIL;
  var veri = null;           // { uid: süs }
  var dinleyiciler = [];
  function veriYay() { dinleyiciler.forEach(function (f) { f(veri); }); }

  function demoVeri() {
    var adlar = ['Elif', 'Can', 'Zeynep', 'Mert', 'Defne', 'Ali', 'Ada', 'Kerem', 'Ece', 'Emir', 'Nehir', 'Aras', 'Duru', 'Yusuf', 'Lina', 'Ömer', 'Asya', 'Deniz'];
    var o = {}, n = 0, deneme = 0;
    while (n < 46 && deneme < 3000) {
      deneme++;
      var x = 120 + Math.random() * 360, y = 110 + Math.random() * 575;
      if (!agactaMi(x, y) || cokYakin(o, x, y)) continue;
      o['demo' + n] = { t: Math.floor(Math.random() * SUSLER.length), x: Math.round(x), y: Math.round(y), ad: adlar[n % adlar.length], s: 1 + (n % 4), d: n % 3 ? 'Yeni yılda herkes mutlu ve sağlıklı olsun!' : undefined, z: Date.now() - Math.random() * 8 * 864e5 };
      n++;
    }
    return o;
  }
  function cokYakin(susler, x, y, haric) {
    return Object.keys(susler || {}).some(function (u) {
      if (u === haric) return false;
      var o = susler[u]; return o && Math.hypot(o.x - x, o.y - y) < YAKINLIK;
    });
  }
  function zamanMs(z) { return z && z.toMillis ? z.toMillis() : (typeof z === 'number' ? z : (z && z.seconds ? z.seconds * 1000 : Date.now())); }
  function onbellegeYaz() {
    try {
      var sade = {};
      Object.keys(veri || {}).forEach(function (u) { var o = veri[u]; sade[u] = { t: o.t, x: o.x, y: o.y, ad: o.ad, s: o.s, d: o.d, z: zamanMs(o.z) }; });
      localStorage.setItem(ONBELLEK, JSON.stringify(sade));
    } catch (e) {}
  }
  function db() {
    if (typeof window.fbDb === 'function') return window.fbDb();
    return Promise.reject(new Error('fbDb yok'));
  }
  function belge(d) { return d.collection('cam_agaci').doc(String(YIL)); }

  function birKezOku() {
    if (demo) { veri = demoVeri(); veriYay(); return; }
    try { var c = JSON.parse(lsAl(ONBELLEK) || 'null'); if (c) { veri = c; veriYay(); } } catch (e) {}
    db().then(function (d) { return belge(d).get(); }).then(function (sn) {
      veri = (sn.exists && sn.data().susler) || {};
      onbellegeYaz(); veriYay();
    }).catch(function () { if (!veri) { veri = {}; veriYay(); } });
  }
  var canliKapat = null;
  function canliDinle() {
    if (demo || canliKapat) return;
    db().then(function (d) {
      canliKapat = belge(d).onSnapshot(function (sn) {
        veri = (sn.exists && sn.data().susler) || {};
        onbellegeYaz(); veriYay();
      }, function () {});
    }).catch(function () {});
  }
  function canliBirak() { if (canliKapat) { canliKapat(); canliKapat = null; } }

  /* ---------------- HESAP ---------------- */
  function hesapDurum() {
    if (demo) return { uid: 'demo-ben', ad: 'Sinan' };
    try { return JSON.parse(lsAl('hs_durum') || 'null'); } catch (e) { return null; }
  }
  function authKullanici() {
    if (demo) return Promise.resolve({ uid: 'demo-ben' });
    if (!window.Hesap) return Promise.resolve(null);
    return Hesap.firebase().then(function (fb) {
      return new Promise(function (ok) {
        var bitti = false, kapat = fb.auth().onAuthStateChanged(function (u) { if (bitti) return; bitti = true; kapat(); ok(u); });
        setTimeout(function () { if (!bitti) { bitti = true; kapat(); ok(fb.auth().currentUser); } }, 6000);
      });
    });
  }
  function susKaydet(sus) {
    if (demo) { veri = Object.assign({}, veri); veri['demo-ben'] = Object.assign({ z: Date.now() }, sus); veriYay(); return Promise.resolve(); }
    return authKullanici().then(function (u) {
      if (!u) throw { code: 'giris-yok' };
      return db().then(function (d) {
        var ref = belge(d), kayit = Object.assign({}, sus, { z: firebase.firestore.FieldValue.serverTimestamp() });
        // set + merge: belge yoksa oluşturur, varsa yalnızca bu hesabın süsünü ekler.
        // (update() henüz olmayan belgede kural hatasıyla "izin yok" döndürüyordu.)
        var ek = { susler: {} }; ek.susler[u.uid] = kayit;
        return ref.set(ek, { merge: true });
      });
    });
  }

  /* ---------------- STİL ---------------- */
  var CSS = [
    /* Ana sayfa kartı */
    '.ca-kart{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.05fr);align-items:stretch;cursor:pointer;',
      'background:linear-gradient(160deg,#1C2B6B 0%,#3A2E8C 60%,#5B3A9E 100%)!important;border-color:#fff!important;color:#fff;min-height:330px}',
    '.ca-kart .ca-sahne{position:relative;display:flex;align-items:flex-end;justify-content:center;padding:26px 6px 0;overflow:hidden}',
    '.ca-kart .ca-mini{width:100%;max-width:300px;height:auto;display:block;filter:drop-shadow(0 6px 10px rgba(0,0,0,.25))}',
    '.ca-kart .ca-bilgi{display:flex;flex-direction:column;justify-content:center;gap:12px;padding:30px 26px 24px 8px}',
    '.ca-kart h3{font-weight:900;font-size:clamp(1.35rem,2.4vw,1.75rem);line-height:1.15}',
    '.ca-kart p{font-weight:700;opacity:.85;line-height:1.45;font-size:.98rem}',
    '.ca-sayi{display:inline-flex;align-self:flex-start;align-items:center;gap:6px;background:rgba(255,255,255,.14);border-radius:99px;padding:5px 13px;font-weight:900;font-size:.92rem}',
    '.ca-dugme{align-self:flex-start;display:inline-flex;align-items:center;gap:8px;font-family:inherit;font-weight:900;font-size:1.08rem;color:#2D2D2D;',
      'background:#FFD600;border:none;border-radius:16px;padding:13px 22px;box-shadow:0 5px 0 #C9A800;cursor:pointer;transition:transform .15s}',
    '.ca-kart:hover .ca-dugme{transform:translateY(-2px)}.ca-dugme:active{transform:translateY(3px);box-shadow:0 2px 0 #C9A800}',
    '.ca-kart .ca-yildiz-isik,.ca-buyuk .ca-yildiz-isik{animation:caIsik 2.6s ease-in-out infinite;transform-origin:300px 62px}',
    '@keyframes caIsik{0%,100%{opacity:.55;transform:scale(.9)}50%{opacity:1;transform:scale(1.15)}}',
    '.ca-kart .ca-kar i{position:absolute;width:4px;height:4px;border-radius:50%;background:#fff;opacity:.7}',
    '@media (max-width:1100px){.ca-kart{grid-template-columns:1fr 1fr}}',
    '@media (max-width:600px){.ca-kart{grid-template-columns:1fr;min-height:0}.ca-kart .ca-sahne{padding-top:30px}.ca-kart .ca-mini{max-width:220px}',
      '.ca-kart .ca-bilgi{padding:14px 20px 22px;text-align:center;align-items:center}.ca-sayi,.ca-dugme{align-self:center}}',

    /* Ağaç ekranı */
    '#ca-ekran{position:fixed;inset:0;z-index:10020;display:flex;flex-direction:column;font-family:Nunito,sans-serif;color:#fff;',
      'background:linear-gradient(180deg,#070C2E 0%,#121C55 35%,#26307A 65%,#4A4296 88%,#6B57A8 100%);opacity:0;transition:opacity .3s;overflow:hidden}',
    '.ca-gok{position:absolute;inset:0;pointer-events:none;z-index:0}',
    '.ca-gok i{position:absolute;border-radius:50%;background:#fff;animation:caParla 3.2s ease-in-out infinite}',
    '@keyframes caParla{0%,100%{opacity:.25}50%{opacity:1}}',
    '.ca-ay{position:absolute;top:70px;left:7%;width:64px;height:64px;border-radius:50%;background:radial-gradient(circle at 40% 40%,#FFFBE6,#F3E3A6);box-shadow:0 0 40px 12px rgba(255,244,200,.25)}',
    '.ca-tepeler{position:absolute;left:0;right:0;bottom:0;height:34%;pointer-events:none;z-index:0}',
    '.ca-tepeler svg{width:100%;height:100%;display:block}',
    '#ca-kar{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2}',
    '@media (max-width:600px){.ca-ay{width:40px;height:40px;top:64px}}',
    '#ca-ekran.acik{opacity:1}',
    '.ca-ust{display:flex;align-items:center;gap:12px;padding:12px 16px 6px;position:relative;z-index:3}',
    '.ca-ust h2{font-weight:900;font-size:clamp(1.15rem,2.6vw,1.6rem);flex:1;min-width:0}',
    '.ca-ust .ca-sayi{font-size:.9rem}',
    '.ca-kapat{width:46px;height:46px;border-radius:50%;border:none;background:rgba(255,255,255,.16);color:#fff;font-size:1.2rem;font-weight:900;cursor:pointer;flex:none}',
    '.ca-kapat:hover{background:rgba(255,255,255,.28)}',
    '.ca-orta{flex:1;min-height:0;position:relative;z-index:1;display:flex;align-items:center;justify-content:center;padding:0 10px}',
    '.ca-buyuk{height:100%;max-height:100%;width:auto;max-width:100%;display:block;touch-action:none;user-select:none;-webkit-user-select:none}',
    '.ca-sus{cursor:pointer}.ca-sus:hover>g:last-child{filter:brightness(1.15)}',
    '.ca-vurgu{fill:none;stroke:#FFD600;stroke-width:4;transform-box:fill-box;transform-origin:center;animation:caVurgu 1s ease-out 3 both}',
    '@keyframes caVurgu{0%{transform:scale(1);opacity:1}100%{transform:scale(2.3);opacity:0}}',
    '@keyframes caDon{to{transform:rotate(360deg)}}',
    '.ca-yeni{animation:caDus .7s cubic-bezier(.3,1.6,.5,1) both}',
    '@keyframes caDus{from{transform:translateY(-40px);opacity:0}}',
    '.ca-onizleme g.ca-on{cursor:grab}.ca-onizleme circle.ca-on-halka{fill:rgba(255,255,255,.18);stroke:#fff;stroke-width:2.5;stroke-dasharray:5 4}',
    '.ca-gezgin{position:fixed;z-index:10030;width:56px;height:56px;margin:-28px 0 0 -28px;pointer-events:none;filter:drop-shadow(0 4px 6px rgba(0,0,0,.35))}',
    '.ca-balon{position:absolute;z-index:4;transform:translate(-50%,calc(-100% - 22px));background:#fff;color:#2D2D2D;border-radius:16px;padding:9px 14px;',
      'font-weight:800;font-size:.95rem;white-space:nowrap;box-shadow:0 6px 18px rgba(0,0,0,.3);pointer-events:none;text-align:center}',
    '.ca-balon.dilekli{white-space:normal;width:max-content;max-width:min(280px,80vw)}',
    '.ca-balon q{display:block;margin:7px 0 2px;padding:8px 10px;background:#FFF6D6;border-radius:10px;font-style:italic;font-weight:800;color:#5A4A1A;line-height:1.35;quotes:"“" "”"}',
    '.ca-balon.benim{pointer-events:auto}',
    '.ca-duzenle-btn{display:block;margin:8px auto 0;font-family:inherit;font-weight:900;font-size:.92rem;color:#fff;background:#3A2E8C;border:none;border-radius:12px;padding:8px 14px;cursor:pointer;box-shadow:0 3px 0 #241B66}',
    '.ca-sec-sus{cursor:pointer;position:relative}.ca-sec-sus:hover{border-color:#3A2E8C!important}',
    '.ca-sec-sus::after{content:"değiştir";position:absolute;bottom:-18px;left:0;right:0;text-align:center;font-size:.7rem;font-weight:800;color:#7A7468}',
    '.ca-balon b{display:block;font-size:1.1rem;font-weight:900}.ca-balon small{display:block;color:#7A7468;font-weight:700;font-size:.8rem;margin-top:1px}',
    '.ca-balon::after{content:"";position:absolute;left:50%;bottom:-8px;margin-left:-8px;border:8px solid transparent;border-bottom:0;border-top-color:#fff}',
    '.ca-ipucu{position:absolute;left:50%;top:8px;transform:translateX(-50%);background:rgba(0,0,0,.45);padding:8px 16px;border-radius:99px;font-weight:800;font-size:.95rem;z-index:3;white-space:nowrap;transition:opacity .3s}',
    '.ca-ipucu.uyari{background:#E63946}',
    '.ca-alt{position:relative;z-index:3;background:#fff;color:#2D2D2D;border-radius:24px 24px 0 0;padding:14px 16px calc(14px + env(safe-area-inset-bottom));box-shadow:0 -6px 24px rgba(0,0,0,.25)}',
    '.ca-alt-ic{max-width:980px;margin:0 auto}',
    '.ca-alt-baslik{font-weight:900;font-size:1.05rem;margin-bottom:8px;display:flex;align-items:center;gap:8px;flex-wrap:wrap}',
    '.ca-alt-baslik small{font-weight:700;color:#7A7468;font-size:.88rem}',
    '.ca-serit-sar{position:relative}',
    '.ca-serit{display:flex;gap:10px;overflow-x:auto;scroll-snap-type:x proximity;padding:4px 2px 10px;scrollbar-width:thin;-webkit-overflow-scrolling:touch}',
    '.ca-serit button{flex:none;width:78px;height:86px;border-radius:18px;border:3px solid #EADFD3;background:#F6F8FD;cursor:pointer;scroll-snap-align:start;',
      'display:flex;flex-direction:column;align-items:center;justify-content:center;gap:2px;font-family:inherit;font-weight:800;font-size:.68rem;color:#6B6F80;touch-action:pan-x;transition:transform .15s,border-color .15s}',
    '.ca-serit button svg{width:44px;height:44px;pointer-events:none}',
    '.ca-serit button:hover{transform:translateY(-3px)}',
    '.ca-serit button.secili{border-color:#3A2E8C;background:#EEEAFE;color:#3A2E8C;box-shadow:0 4px 0 #3A2E8C}',
    '.ca-ok{position:absolute;top:50%;margin-top:-22px;width:38px;height:38px;border-radius:50%;border:none;background:#3A2E8C;color:#fff;font-size:1.1rem;cursor:pointer;z-index:2;box-shadow:0 3px 0 rgba(0,0,0,.2)}',
    '.ca-ok.sol{left:-8px}.ca-ok.sag{right:-8px}',
    '@media (hover:none){.ca-ok{display:none}}',
    '.ca-form{display:flex;align-items:center;gap:14px;flex-wrap:wrap}',
    '.ca-form .ca-sec-sus{width:64px;height:64px;flex:none;background:#F6F8FD;border-radius:18px;border:3px solid #EADFD3;display:flex;align-items:center;justify-content:center}',
    '.ca-form .ca-sec-sus svg{width:48px;height:48px}',
    '.ca-alanlar{flex:1;min-width:220px;display:flex;flex-direction:column;gap:8px}',
    '.ca-alanlar label{font-weight:900;font-size:.9rem}',
    '.ca-girdi{font-family:inherit;font-weight:800;font-size:1.05rem;padding:10px 14px;border-radius:14px;border:3px solid #EADFD3;outline:none;width:100%;max-width:260px}',
    '.ca-girdi:focus{border-color:#3A2E8C}',
    '.ca-dilek{max-width:none;resize:none;font-size:.98rem;line-height:1.35}',
    '.ca-dilek-alan{flex:1.4;min-width:240px}',
    '.ca-siniflar{display:flex;gap:6px;flex-wrap:wrap}',
    '.ca-siniflar button{font-family:inherit;font-weight:900;font-size:.9rem;padding:7px 12px;border-radius:99px;border:3px solid #EADFD3;background:#fff;cursor:pointer}',
    '.ca-siniflar button.secili{background:#3A2E8C;border-color:#3A2E8C;color:#fff}',
    '.ca-satir{display:flex;gap:10px;flex-wrap:wrap;align-items:center}',
    '.ca-as{font-family:inherit;font-weight:900;font-size:1.08rem;color:#fff;background:#22A35B;border:none;border-radius:16px;padding:13px 22px;box-shadow:0 5px 0 #17773F;cursor:pointer}',
    '.ca-as:disabled{opacity:.6;cursor:wait}',
    '.ca-vazgec{font-family:inherit;font-weight:900;font-size:.98rem;color:#6B6F80;background:#F0F2F7;border:none;border-radius:14px;padding:12px 16px;cursor:pointer}',
    '.ca-not{font-weight:700;font-size:.85rem;color:#7A7468}',
    '.ca-hata{font-weight:800;font-size:.9rem;color:#C1121F;min-height:1.1em}',
    '.ca-durum{display:flex;align-items:center;gap:14px;flex-wrap:wrap;justify-content:center;text-align:center;padding:6px 0}',
    '.ca-durum .ca-buyuk-yazi{font-weight:900;font-size:1.15rem}',
    '.ca-giris{font-family:inherit;font-weight:900;font-size:1.05rem;color:#fff;background:linear-gradient(135deg,#00C9A7,#4D9FFF);border:none;border-radius:16px;padding:12px 20px;box-shadow:0 5px 0 rgba(0,0,0,.15);cursor:pointer}',
    '.ca-goster{font-family:inherit;font-weight:900;font-size:1rem;color:#3A2E8C;background:#EEEAFE;border:none;border-radius:14px;padding:11px 16px;cursor:pointer}',
    '@media (max-width:600px){.ca-ust{padding:10px 10px 4px}.ca-serit button{width:68px;height:76px}.ca-serit button svg{width:38px;height:38px}.ca-ipucu{font-size:.82rem;white-space:normal;width:max-content;max-width:90vw;text-align:center}}',
    '@media (prefers-reduced-motion:reduce){.ca-gok i,.ca-vurgu,.ca-yildiz-isik,.ca-yeni{animation:none!important}}'
  ].join('');
  function stilKur() {
    if ($('#ca-stil')) return;
    var st = document.createElement('style'); st.id = 'ca-stil'; st.textContent = CSS; document.head.appendChild(st);
  }

  /* ---------------- ANA SAYFA KARTI ---------------- */
  var kartlar = [];
  function susSayisi() { return Object.keys(veri || {}).length; }
  function kartCiz(k) {
    var n = susSayisi(), ben = hesapDurum(), benimki = ben && veri && veri[ben.uid];
    $('.ca-sahne', k).innerHTML = agacSVG(veri, 'ca-mini', ben && ben.uid) +
      '<div class="ca-kar" aria-hidden="true">' + '<i style="left:12%;top:18%"></i><i style="left:84%;top:12%"></i><i style="left:70%;top:40%"></i><i style="left:20%;top:55%"></i><i style="left:90%;top:70%"></i>' + '</div>';
    $('.ca-sayi', k).innerHTML = veri ? '🎄 ' + (n ? n + ' süs asıldı' : 'İlk süsü sen as!') : '🎄 Ağaç yükleniyor…';
    $('.ca-dugme', k).innerHTML = benimki ? '🎄 Ağaca git, süsünü bul!' : '✨ Tıkla, çam ağacını süsle!';
  }
  window.vitrinSolKart = function () {
    if (!YB) return null;
    stilKur();
    var k = document.createElement('article');
    k.className = 'vitrin-kart ca-kart';
    k.setAttribute('aria-label', 'Yılbaşı ağacı: tıkla, çam ağacını süsle');
    k.innerHTML = '<div class="ca-sahne"></div><div class="ca-bilgi">' +
      '<span class="ca-sayi"></span>' +
      '<h3>Sitemizin Yılbaşı Ağacı</h3>' +
      '<p>Herkes ağaca bir süs asıyor! Sen de süsünü seç, adını yaz, ağaçta istediğin yere as.</p>' +
      '<button type="button" class="ca-dugme"></button></div>';
    k.addEventListener('click', ekranAc);
    kartlar = kartlar.filter(function (x) { return document.body.contains(x); });
    kartlar.push(k);
    kartCiz(k);
    if (!veri) setTimeout(birKezOku, 0);
    return k;
  };
  dinleyiciler.push(function () { kartlar.forEach(function (k) { if (document.body.contains(k)) kartCiz(k); }); });

  /* ---------------- AĞAÇ EKRANI ---------------- */
  var taslakDilek = '', duzenle = false;
  function benUid() { var b = hesapDurum(); return b && b.uid; }
  var ekran = null, durum = 'bak', secilen = -1, yer = null, sinifSec = 0, girisTakip = null, sonVurgu = null;

  function ekranAc() {
    stilKur();
    if (ekran) return;
    if (location.hash !== '#cam-agaci') history.pushState(null, '', '#cam-agaci');
    ekran = document.createElement('div');
    ekran.id = 'ca-ekran';
    ekran.setAttribute('role', 'dialog');
    ekran.setAttribute('aria-modal', 'true');
    ekran.setAttribute('aria-label', YIL + ' yılbaşı ağacı');
    ekran.innerHTML =
      '<div class="ca-ust"><h2>🎄 ' + YIL + ' Yılbaşı Ağacımız</h2><span class="ca-sayi"></span>' +
      '<button type="button" class="ca-kapat" aria-label="Kapat">✕</button></div>' +
      '<div class="ca-gok" aria-hidden="true">' + gokYildizlari() + '<div class="ca-ay"></div></div>' +
      '<div class="ca-tepeler" aria-hidden="true"><svg viewBox="0 0 1200 300" preserveAspectRatio="none"><path d="M0 300V150c140-60 260-70 400-30s250 40 380-10 280-60 420-10V300z" fill="#C9D6F2" opacity=".55"/><path d="M0 300V210c160-40 300-40 450-10s300 30 450-5 220-30 300-10V300z" fill="#EEF3FC"/></svg></div>' +
      '<div class="ca-orta"><div class="ca-ipucu" hidden></div></div>' +
      '<canvas id="ca-kar" aria-hidden="true"></canvas>' +
      '<div class="ca-alt"><div class="ca-alt-ic"></div></div>';
    document.body.appendChild(ekran);
    document.documentElement.style.overflow = 'hidden';
    requestAnimationFrame(function () { ekran.classList.add('acik'); });
    $('.ca-kapat', ekran).addEventListener('click', ekranKapat);
    document.addEventListener('keydown', escKapat);
    durum = 'bak'; secilen = -1; yer = null;
    agacCiz(); altCiz(); karBaslat();
    if (!veri) birKezOku();
    canliDinle();
    // Giriş penceresinden dönünce paneli yenile
    var oncekiGiris = !!hesapDurum();
    girisTakip = setInterval(function () { var g = !!hesapDurum(); if (g !== oncekiGiris) { oncekiGiris = g; durum = 'bak'; yer = null; agacCiz(); altCiz(); } }, 800);
  }
  function gokYildizlari() {
    var h = '';
    for (var i = 0; i < 70; i++) {
      var b = (Math.random() < .15 ? 3 : Math.random() < .5 ? 2 : 1.4);
      h += '<i style="left:' + (Math.random() * 100).toFixed(1) + '%;top:' + (Math.random() * 62).toFixed(1) + '%;width:' + b + 'px;height:' + b + 'px;animation-delay:' + (Math.random() * 3.2).toFixed(2) + 's"></i>';
    }
    return h;
  }
  var karDongu = null;
  function karBaslat() {
    var tv = ekran && $('#ca-kar', ekran); if (!tv) return;
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) { tv.remove(); return; }
    var c = tv.getContext('2d'), W, H, tane = [], oran = Math.min(window.devicePixelRatio || 1, 2);
    function boyut() {
      W = tv.clientWidth; H = tv.clientHeight; tv.width = W * oran; tv.height = H * oran; c.setTransform(oran, 0, 0, oran, 0, 0);
      var n = Math.round(Math.min(140, Math.max(50, W * H / 9000)));
      while (tane.length < n) tane.push(yeni(true)); tane.length = n;
    }
    function yeni(rast) { var r = .8 + Math.random() * 2.2; return { x: Math.random() * W, y: rast ? Math.random() * H : -6, r: r, v: .3 + r * .28, f: Math.random() * 6.3, g: .2 + Math.random() * .6, o: .45 + Math.random() * .5 }; }
    boyut(); window.addEventListener('resize', boyut);
    (function ciz() {
      if (!ekran) { window.removeEventListener('resize', boyut); return; }
      karDongu = requestAnimationFrame(ciz);
      c.clearRect(0, 0, W, H); c.fillStyle = '#fff';
      for (var i = 0; i < tane.length; i++) {
        var t = tane[i]; t.y += t.v; t.f += .015; t.x += Math.sin(t.f) * t.g;
        if (t.y > H + 4) { tane[i] = yeni(false); continue; }
        c.globalAlpha = t.o; c.beginPath(); c.arc(t.x, t.y, t.r, 0, 6.283); c.fill();
      }
      c.globalAlpha = 1;
    })();
  }
  function escKapat(e) { if (e.key === 'Escape' && !document.querySelector('.hs-ov.acik')) ekranKapat(); }
  function ekranKapat() {
    if (!ekran) return;
    clearInterval(girisTakip);
    document.removeEventListener('keydown', escKapat);
    canliBirak();
    if (karDongu) cancelAnimationFrame(karDongu);
    var e = ekran; ekran = null;
    e.classList.remove('acik');
    setTimeout(function () { e.remove(); }, 300);
    document.documentElement.style.overflow = '';
    if (location.hash === '#cam-agaci') history.replaceState(null, '', location.pathname + location.search);
  }
  window.addEventListener('popstate', function () { if (location.hash !== '#cam-agaci') ekranKapat(); else if (!ekran) ekranAc(); });

  function svgNokta(svg, cx, cy) {
    var r = svg.getBoundingClientRect(), vb = 800 / r.height;
    var olcek = Math.min(r.width / 600, r.height / 800), gw = 600 * olcek, gh = 800 * olcek;
    var ox = r.left + (r.width - gw) / 2, oy = r.top + (r.height - gh) / 2;
    return { x: (cx - ox) / olcek, y: (cy - oy) / olcek, ekranaX: function (x) { return ox + x * olcek - r.left; }, ekranaY: function (y) { return oy + y * olcek - r.top; } };
  }

  function agacCiz(yeniUid) {
    if (!ekran) return;
    var orta = $('.ca-orta', ekran), ben = hesapDurum();
    var eski = $('.ca-buyuk', orta); if (eski) eski.remove();
    var balon = $('.ca-balon', orta); if (balon) balon.remove();
    orta.insertAdjacentHTML('beforeend', agacSVG(veri, 'ca-buyuk', ben && ben.uid));
    var svg = $('.ca-buyuk', orta);
    if (yeniUid) { var g = svg.querySelector('.ca-sus[data-uid="' + yeniUid + '"]'); if (g) g.classList.add('ca-yeni'); }
    $('.ca-sayi', ekran).textContent = veri ? (susSayisi() + ' süs') : 'yükleniyor…';
    onizlemeCiz();
    svg.addEventListener('pointerdown', agacBasildi);
  }

  function balonGoster(uid) {
    var orta = $('.ca-orta', ekran), svg = $('.ca-buyuk', orta), o = veri && veri[uid];
    var b = $('.ca-balon', orta); if (b) b.remove();
    if (!o || sonVurgu === uid) { sonVurgu = null; return; }
    sonVurgu = uid;
    var tarih = new Date(zamanMs(o.z)), sr = svg.getBoundingClientRect(), or = orta.getBoundingClientRect();
    var olcek = Math.min(sr.width / 600, sr.height / 800);
    var x = sr.left - or.left + (sr.width - 600 * olcek) / 2 + o.x * olcek;
    var y = sr.top - or.top + (sr.height - 800 * olcek) / 2 + o.y * olcek;
    var el = document.createElement('div');
    el.className = 'ca-balon' + (o.d ? ' dilekli' : '');
    el.style.left = Math.max(90, Math.min(or.width - 90, x)) + 'px';
    el.style.top = y + 'px';
    el.innerHTML = '<b>' + esc(o.ad || 'Gizli Kaşif') + '</b>' + (o.s ? o.s + '. Sınıf · ' : '') + esc((SUSLER[o.t] || SUSLER[0]).ad) +
      (o.d ? '<q>' + esc(o.d) + '</q>' : '') +
      '<small>' + tarih.getDate() + ' ' + AYLAR[tarih.getMonth()] + '</small>';
    if (ACIK && uid === benUid() && !duzenle) {
      el.classList.add('benim');
      el.insertAdjacentHTML('beforeend', '<button type="button" class="ca-duzenle-btn">✏️ Süsümü düzenle</button>');
      el.querySelector('.ca-duzenle-btn').addEventListener('click', duzenlemeBasla);
    }
    orta.appendChild(el);
  }

  function duzenlemeBasla() {
    var u = benUid(), o = u && veri && veri[u]; if (!o || !ACIK) return;
    duzenle = true; secilen = o.t; sinifSec = o.s || 0; taslakDilek = o.d || '';
    yer = { x: o.x, y: o.y, gecerli: true }; durum = 'form'; sonVurgu = null;
    agacCiz(); altCiz();
    ipucu('Süsünü sürükleyerek taşıyabilir, adını ya da dileğini değiştirebilirsin', false, 4000);
  }
  function duzenlemeBitir() {
    duzenle = false; durum = 'bak'; yer = null; taslakDilek = '';
    agacCiz(); altCiz(); ipucu(null);
  }
  function vurgula(uid) {
    var o = veri && veri[uid], g = ekran && ekran.querySelector('.ca-buyuk .ca-susler'); if (!o || !g) return;
    var c = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    c.setAttribute('class', 'ca-vurgu'); c.setAttribute('cx', o.x); c.setAttribute('cy', o.y); c.setAttribute('r', 16);
    g.appendChild(c); setTimeout(function () { c.remove(); }, 3200);
  }
  function ipucu(metin, uyari, sure) {
    if (!ekran) return;
    var el = $('.ca-ipucu', ekran);
    if (!metin) { el.hidden = true; return; }
    el.hidden = false; el.textContent = metin; el.classList.toggle('uyari', !!uyari);
    clearTimeout(el._t);
    if (sure) el._t = setTimeout(function () { if (durum === 'yerSec') ipucu('Ağaçta bir dala dokun, süsün oraya gelsin'); else el.hidden = true; }, sure);
  }

  /* Ağaca dokunma: süs bilgisi / yer seçme / önizlemeyi sürükleme */
  var surukle = null;
  function agacBasildi(e) {
    var svg = e.currentTarget, sus = e.target.closest && e.target.closest('.ca-sus');
    var on = e.target.closest && e.target.closest('.ca-on');
    if (on && yer) {   // önizlemeyi sürükle
      e.preventDefault();
      surukle = { svg: svg, id: e.pointerId };
      svg.setPointerCapture(e.pointerId);
      svg.addEventListener('pointermove', onizlemeTasi);
      svg.addEventListener('pointerup', suruklemeBitti, { once: true });
      svg.addEventListener('pointercancel', suruklemeBitti, { once: true });
      return;
    }
    if (durum === 'yerSec' || durum === 'form') {
      var p = svgNokta(svg, e.clientX, e.clientY);
      yerDene(p.x, p.y);
      return;
    }
    if (sus) balonGoster(sus.getAttribute('data-uid'));
    else balonGoster(null);
  }
  function onizlemeTasi(e) {
    if (!surukle) return;
    var p = svgNokta(surukle.svg, e.clientX, e.clientY);
    yer = { x: Math.round(p.x), y: Math.round(p.y), gecerli: agactaMi(p.x, p.y) && !cokYakin(veri, p.x, p.y, benUid()) };
    onizlemeCiz();
  }
  function suruklemeBitti() {
    if (!surukle) return;
    surukle.svg.removeEventListener('pointermove', onizlemeTasi);
    surukle = null;
    if (yer && !yer.gecerli) { yerUyari(yer.x, yer.y); yer = null; durum = 'yerSec'; onizlemeCiz(); altCiz(); }
  }
  function yerUyari(x, y) {
    if (!agactaMi(x, y)) ipucu('Süsünü ağacın yeşil dallarına as 🙂', true, 2200);
    else ipucu('Orada başka bir süs var, biraz kaydır', true, 2200);
  }
  function yerDene(x, y) {
    if (!agactaMi(x, y) || cokYakin(veri, x, y, benUid())) { yerUyari(x, y); return false; }
    yer = { x: Math.round(x), y: Math.round(y), gecerli: true };
    sonVurgu = null; var bl = $('.ca-balon', ekran); if (bl) bl.remove();
    var ilk = durum !== 'form';
    durum = 'form'; onizlemeCiz();
    ipucu('Yerini beğenmediysen süsü sürükleyebilir ya da başka yere dokunabilirsin', false, 3500);
    if (ilk) altCiz();
    return true;
  }
  function onizlemeCiz() {
    if (!ekran) return;
    var g = ekran.querySelector('.ca-onizleme'); if (!g) return;
    if (!yer || secilen < 0) { g.innerHTML = ''; return; }
    g.innerHTML = '<g class="ca-on"><circle class="ca-on-halka" cx="' + yer.x + '" cy="' + yer.y + '" r="24"' + (yer.gecerli ? '' : ' style="stroke:#E63946"') + '/>' +
      susSVG(secilen, yer.x, yer.y, 1.08) + '</g>';
  }

  /* Şeritten ağaca sürükleyerek bırakma */
  function seritSurukle(e, t) {
    var bas = { x: e.clientX, y: e.clientY }, gezgin = null, btn = e.currentTarget;
    function hareket(ev) {
      if (!gezgin) {
        if (Math.abs(ev.clientY - bas.y) < 14 || Math.abs(ev.clientY - bas.y) < Math.abs(ev.clientX - bas.x)) return;
        gezgin = document.createElement('div');
        gezgin.className = 'ca-gezgin';
        gezgin.innerHTML = '<svg viewBox="-26 -26 52 52">' + (SUSLER[t].s) + '</svg>';
        document.body.appendChild(gezgin);
        susSec(t, true);
      }
      ev.preventDefault();
      gezgin.style.left = ev.clientX + 'px'; gezgin.style.top = (ev.clientY - 30) + 'px';
    }
    function birak(ev) {
      window.removeEventListener('pointermove', hareket);
      window.removeEventListener('pointerup', birak);
      window.removeEventListener('pointercancel', birak);
      if (!gezgin) return;
      gezgin.remove();
      var svg = ekran && $('.ca-buyuk', ekran); if (!svg) return;
      var r = svg.getBoundingClientRect(), y = ev.clientY - 30;
      if (ev.clientX < r.left || ev.clientX > r.right || y < r.top || y > r.bottom) return;
      var p = svgNokta(svg, ev.clientX, y);
      yerDene(p.x, p.y);
    }
    window.addEventListener('pointermove', hareket, { passive: false });
    window.addEventListener('pointerup', birak);
    window.addEventListener('pointercancel', birak);
  }
  function susSec(t, sessiz) {
    secilen = t;
    sonVurgu = null; var bl = $('.ca-balon', ekran); if (bl) bl.remove();
    ekran.querySelectorAll('.ca-serit button').forEach(function (b) { b.classList.toggle('secili', +b.dataset.t === t); });
    if (durum === 'form') { onizlemeCiz(); var k = $('.ca-sec-sus', ekran); if (k) k.innerHTML = '<svg viewBox="-26 -26 52 52">' + SUSLER[t].s + '</svg>'; return; }
    if (yer) { durum = 'form'; onizlemeCiz(); altCiz(); return; }
    durum = 'yerSec';
    if (!sessiz) ipucu('Şimdi ağaçta bir dala dokun, süsün oraya gelsin');
  }

  /* Alt panel */
  function altCiz() {
    if (!ekran) return;
    var ic = $('.ca-alt-ic', ekran), ben = hesapDurum(), benimki = ben && veri && veri[ben.uid];
    if (!ACIK) {
      ic.innerHTML = '<div class="ca-durum"><span class="ca-buyuk-yazi">🎉 ' + YIL + ' ağacımız tamamlandı!</span><span class="ca-not">Süslere dokunup kimin astığını görebilirsin.</span></div>';
      return;
    }
    if (!ben) {
      ic.innerHTML = '<div class="ca-durum"><span class="ca-buyuk-yazi">Süs asmak için giriş yap</span>' +
        '<button type="button" class="ca-giris">🔑 Giriş Yap / Üye Ol</button>' +
        '<span class="ca-not">Ağaca herkes bakabilir; her üye bir süs asabilir. Süslere dokunup kimin astığını görebilirsin.</span></div>';
      $('.ca-giris', ic).addEventListener('click', function () { if (window.Hesap) Hesap.ac(); });
      return;
    }
    if (benimki && !duzenle) {
      ic.innerHTML = '<div class="ca-durum"><span class="ca-buyuk-yazi">🎉 Senin süsün ağaçta, ' + esc(benimki.ad) + '!</span>' +
        '<button type="button" class="ca-goster">✨ Süsümü göster</button>' +
        '<button type="button" class="ca-goster ca-duzenle">✏️ Düzenle</button>' +
        '<span class="ca-not">Süsüne dokunup düzenleyebilir, başka süslere dokunup kimin astığını görebilirsin.</span></div>';
      $('.ca-goster', ic).addEventListener('click', function () { sonVurgu = null; balonGoster(ben.uid); vurgula(ben.uid); });
      $('.ca-duzenle', ic).addEventListener('click', duzenlemeBasla);
      return;
    }
    if (durum === 'form' && yer) {
      var onAd = duzenle && benimki ? benimki.ad : adDuzelt((ben.ad || '').split(' ')[0]);
      ic.innerHTML = '<div class="ca-form">' +
        '<div class="ca-sec-sus"><svg viewBox="-26 -26 52 52">' + SUSLER[secilen].s + '</svg></div>' +
        '<div class="ca-alanlar">' +
          '<label for="ca-ad">Adın <span class="ca-not">(sadece ilk adın)</span></label>' +
          '<input class="ca-girdi" id="ca-ad" maxlength="' + AD_UZUNLUK + '" autocomplete="off" value="' + esc(onAd) + '" placeholder="Örnek: Elif">' +
          '<div class="ca-siniflar" role="group" aria-label="Sınıfın">' + [1, 2, 3, 4].map(function (n) { return '<button type="button" data-s="' + n + '"' + (sinifSec === n ? ' class="secili"' : '') + '>' + n + '. Sınıf</button>'; }).join('') + '</div>' +
        '</div>' +
        '<div class="ca-alanlar ca-dilek-alan">' +
          '<label for="ca-dilek">🌟 Yeni yıl dileğin <span class="ca-not">(istersen yaz, süsüne dokunan okuyabilir)</span></label>' +
          '<textarea class="ca-girdi ca-dilek" id="ca-dilek" maxlength="' + DILEK_UZUNLUK + '" rows="2" placeholder="Örnek: Yeni yılda herkes mutlu ve sağlıklı olsun!"></textarea>' +
          '<span class="ca-not ca-dilek-say">0 / ' + DILEK_UZUNLUK + '</span>' +
        '</div>' +
        '<div class="ca-alanlar" style="min-width:200px;flex:0 1 auto">' +
          '<div class="ca-satir"><button type="button" class="ca-as">' + (duzenle ? '💾 Kaydet' : '🎄 Buraya As') + '</button><button type="button" class="ca-vazgec">Vazgeç</button></div>' +
          '<span class="ca-not">' + (duzenle ? 'Süsü ağaçta sürükleyerek taşıyabilir, kutusuna dokunup başka süs seçebilirsin.' : 'Her hesap bir süs asar; sonradan süsüne dokunup düzenleyebilirsin.') + '</span>' +
          '<span class="ca-hata" role="alert"></span>' +
        '</div></div>';
      $('.ca-siniflar', ic).addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        sinifSec = +b.dataset.s;
        ic.querySelectorAll('.ca-siniflar button').forEach(function (x) { x.classList.toggle('secili', x === b); });
      });
      var dg = $('#ca-dilek', ic); dg.value = taslakDilek; $('.ca-dilek-say', ic).textContent = dg.value.length + ' / ' + DILEK_UZUNLUK; dg.addEventListener('input', function () { taslakDilek = dg.value; $('.ca-dilek-say', ic).textContent = dg.value.length + ' / ' + DILEK_UZUNLUK; });
      $('.ca-sec-sus', ic).addEventListener('click', function () { durum = 'yerSec'; altCiz(); ipucu('Yeni süsünü seç', false, 2500); });
      $('.ca-vazgec', ic).addEventListener('click', function () { if (duzenle) { duzenlemeBitir(); return; } durum = 'yerSec'; yer = null; onizlemeCiz(); altCiz(); ipucu('Ağaçta bir dala dokun, süsün oraya gelsin'); });
      $('.ca-as', ic).addEventListener('click', asmaYap);
      return;
    }
    // süs seçme şeridi
    ic.innerHTML = (yer ? '<div class="ca-alt-baslik">Yeni süsünü seç <small>· yeri aynı kalır</small></div>' : '<div class="ca-alt-baslik">1. Bir süs seç <small>· sonra ağaçta bir dala dokun ya da süsü ağaca sürükle</small></div>') +
      '<div class="ca-serit-sar"><button type="button" class="ca-ok sol" aria-label="Sola kaydır">‹</button>' +
      '<div class="ca-serit" role="listbox" aria-label="Süsler">' + SUSLER.map(function (d, i) {
        return '<button type="button" role="option" data-t="' + i + '"' + (i === secilen ? ' class="secili"' : '') + ' title="' + d.ad + '"><svg viewBox="-26 -26 52 52">' + d.s + '</svg>' + d.ad + '</button>';
      }).join('') + '</div><button type="button" class="ca-ok sag" aria-label="Sağa kaydır">›</button></div>';
    var serit = $('.ca-serit', ic);
    serit.querySelectorAll('button').forEach(function (b) {
      b.addEventListener('click', function () { susSec(+b.dataset.t); });
      b.addEventListener('pointerdown', function (e) { if (e.pointerType !== 'mouse' || e.button === 0) seritSurukle(e, +b.dataset.t); });
    });
    $('.ca-ok.sol', ic).addEventListener('click', function () { serit.scrollBy({ left: -serit.clientWidth * 0.8, behavior: 'smooth' }); });
    $('.ca-ok.sag', ic).addEventListener('click', function () { serit.scrollBy({ left: serit.clientWidth * 0.8, behavior: 'smooth' }); });
    if (secilen >= 0) { var s = serit.querySelector('.secili'); if (s) s.scrollIntoView({ block: 'nearest', inline: 'center' }); }
  }

  function asmaYap() {
    var ic = $('.ca-alt-ic', ekran), girdi = $('#ca-ad', ic), hata = $('.ca-hata', ic), btn = $('.ca-as', ic);
    var ad = adDuzelt(girdi.value);
    girdi.value = ad;
    hata.textContent = '';
    if (ad.length < 2) { hata.textContent = 'Adını yaz (en az 2 harf).'; girdi.focus(); return; }
    if (kabaMi(ad)) { hata.textContent = 'Bu adı kullanamazsın. Kendi adını yaz.'; girdi.focus(); return; }
    var dGirdi = $('#ca-dilek', ic), dilek = dilekDuzelt(dGirdi.value);
    dGirdi.value = dilek;
    if (dilek && kabaMetinMi(dilek)) { hata.textContent = 'Dileğinde uygun olmayan bir söz var, lütfen düzelt.'; dGirdi.focus(); return; }
    if (!yer || !yer.gecerli || cokYakin(veri, yer.x, yer.y, benUid())) { hata.textContent = 'Bu yere başka bir süs asıldı, başka bir yer seç.'; return; }
    var duzenlemeydi = duzenle;
    btn.disabled = true; btn.textContent = duzenlemeydi ? 'Kaydediliyor…' : 'Asılıyor…';
    var sus = { t: secilen, x: yer.x, y: yer.y, ad: ad, s: sinifSec || 0, d: dilek };
    susKaydet(sus).then(function () {
      var ben = hesapDurum();
      duzenle = false; durum = 'bak'; yer = null; taslakDilek = '';
      veri = Object.assign({}, veri); veri[ben.uid] = Object.assign({ z: Date.now() }, sus); veriYay();
      agacCiz(duzenlemeydi ? null : ben.uid); altCiz(); setTimeout(function () { vurgula(ben.uid); }, duzenlemeydi ? 100 : 700);
      ipucu(duzenlemeydi ? '✅ Süsün güncellendi!' : '🎉 Süsün ağaca asıldı! Yeni yılın kutlu olsun!', false, 4000);
      if (!duzenlemeydi && typeof window.launchConfetti === 'function') window.launchConfetti(50);
    }).catch(function (e) {
      btn.disabled = false; btn.textContent = duzenlemeydi ? '💾 Kaydet' : '🎄 Buraya As';
      var kod = e && e.code;
      if (kod === 'giris-yok') hata.textContent = 'Oturumun kapanmış görünüyor. Tekrar giriş yap.';
      else if (kod === 'permission-denied') hata.textContent = 'Süs kaydedilemedi. Sayfayı yenileyip tekrar dene.';
      else hata.textContent = 'İnternet bağlantısını kontrol edip tekrar dene.';
    });
  }

  dinleyiciler.push(function () {
    if (!ekran) return;
    var ben = hesapDurum(), yeni = null;
    // önizleme yeri başkası tarafından doldurulduysa uyar
    if (yer && cokYakin(veri, yer.x, yer.y, benUid())) { yer.gecerli = false; onizlemeCiz(); }
    var sv = $('.ca-buyuk', ekran);
    var oncekiler = sv ? Array.prototype.map.call(sv.querySelectorAll('.ca-sus'), function (g) { return g.getAttribute('data-uid'); }) : [];
    Object.keys(veri || {}).some(function (u) { if (oncekiler.indexOf(u) === -1) { yeni = u; return true; } });
    agacCiz(oncekiler.length ? yeni : null);
    if (durum !== 'form') altCiz();
  });

  /* ---------------- BAŞLAT ---------------- */
  function basla() {
    if (location.hash === '#cam-agaci') { if (!veri) birKezOku(); ekranAc(); }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', basla); else basla();
  window.CamAgaci = { ac: ekranAc, kapat: ekranKapat };
})();
