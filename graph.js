/* =============================================================================
   Themengraph · Darstellung und Bewegung
   -----------------------------------------------------------------------------
   Fach > Ast > (Gruppe) > Lernsituation, aufgebaut aus daten.js.
   Breite Fenster: Fach in der Mitte, Äste links und rechts. Schmale Fenster:
   eingerückte Liste. Jeder Knoten hängt mit einer Feder an seinem Elternknoten,
   überlappende Knoten schieben sich weg.
   ============================================================================= */
(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function esc(s){ return String(s).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function plural(n, a, b){ return n + ' ' + (n === 1 ? a : b); }
  function movePill(sg){
    var b = sg.querySelector('[aria-pressed="true"]'), pill = sg.querySelector('.pill');
    if(!b || sg.hidden) return;
    pill.style.width = b.offsetWidth + 'px';
    pill.style.transform = 'translateX(' + (b.offsetLeft - 4) + 'px)';
  }
  function druecke(sg, wert){
    sg.querySelectorAll('button').forEach(function(x){ x.setAttribute('aria-pressed', x.dataset.f === wert); });
  }

  var stage = document.getElementById('g-stage'), segG = document.getElementById('seg-graph');
  var alleBtn = document.getElementById('g-alle');
  var NS = 'http://www.w3.org/2000/svg', offen = {}, akt = null, G = null, raf = 0, zug = null, merk = null;
  var ordBtn = document.getElementById('g-ordnen');
  segG.insertAdjacentHTML('beforeend', FAECHER.map(function(x){
    return '<button type="button" data-f="' + esc(x.kuerzel) + '" aria-pressed="false" title="' + esc(x.name) + '">' + esc(x.kuerzel) + '</button>'; }).join(''));

  function klasse(t){ return t === 'Klassifikation' ? ' klass' : t === 'Regression' ? ' regr' : ''; }
  function tagHtml(t, auch){ return '<span class="g-tag' + klasse(t) + (auch ? ' auch' : '') + '">' + (auch ? 'auch ' : '') + esc(t) + '</span>'; }

  /* Baum eines Faches; Karten ohne passenden Ast landen unter „Weitere“ */
  function baue(k){
    var x = FAECHER.filter(function(y){ return y.kuerzel === k; })[0];
    var root = { typ: 'root', id: k, kinder: [], tiefe: 0 }, aeste = {}, knoten = [root];
    function neuerAst(a, eltern){
      var n = { typ: a.in ? 'gruppe' : 'ast', id: k + '/' + a.id, name: a.name, seite: a.in ? eltern.seite : (a.seite || 'rechts'), eltern: eltern, kinder: [], tiefe: eltern.tiefe + 1 };
      aeste[a.id] = n; return n;
    }
    /* Plan des Faches: dunkler Knoten oben in der Mitte */
    if(x.plan) root.kinder.push({ typ: 'blatt', plan: true, l: x.plan, name: x.plan.kurz, eltern: root, seite: 'oben', tiefe: 1 });
    (x.aeste || []).forEach(function(a){ if(!a.in) root.kinder.push(neuerAst(a, root)); });
    var gruppen = (x.aeste || []).filter(function(a){ return a.in && aeste[a.in]; }).map(function(a){ return neuerAst(a, aeste[a.in]); });
    LERNSITUATIONEN.forEach(function(l){
      if(l.fach !== k) return;
      var ziele = [].concat(l.ast || []).filter(function(a){ return aeste[a]; });
      if(l.direkt || !(x.aeste || []).length){ root.kinder.push({ typ: 'blatt', l: l, name: l.kurz || l.title, eltern: root, seite: l.direkt || (root.kinder.filter(function(n){ return !n.plan; }).length % 2 ? 'links' : 'rechts'), tiefe: 1 }); return; }
      if(!ziele.length){ if(!aeste._w) root.kinder.push(neuerAst({ id: '_w', name: 'Weitere', seite: 'links' }, root)); ziele = ['_w']; }
      ziele.forEach(function(a){ aeste[a].kinder.push({ typ: 'blatt', l: l, name: l.kurz || l.title, eltern: aeste[a], seite: aeste[a].seite, tiefe: aeste[a].tiefe + 1 }); });
    });
    gruppen.forEach(function(g){ g.eltern.kinder.push(g); });
    root.spalte = root.kinder.some(function(n){ return n.typ === 'ast'; });
    (function sammle(n){ n.kinder.forEach(function(c){ knoten.push(c); if(c.kinder) sammle(c); }); })(root);
    return { k: k, fach: x, root: root, knoten: knoten };
  }
  function blaetter(n){ return n.kinder.reduce(function(s, c){ return s + (c.typ === 'blatt' ? 1 : blaetter(c)); }, 0); }
  function istOffen(n){ return n.typ === 'root' || !!offen[n.id]; }
  function sichtbar(n){ for(var e = n.eltern; e; e = e.eltern) if(!istOffen(e)) return false; return true; }

  function zeige(k){
    akt = k; G = baue(k); cancelAnimationFrame(raf); raf = 0; zug = null;
    druecke(segG, k); movePill(segG);
    document.getElementById('g-titel').textContent = G.fach.name;
    document.getElementById('g-jahr').textContent = G.fach.jahr + '. Schuljahr';
    ordBtn.hidden = true; stage.innerHTML = ''; stage.classList.remove('fokus');
    var svg = document.createElementNS(NS, 'svg'); svg.setAttribute('class', 'g-linien'); svg.setAttribute('aria-hidden', 'true'); stage.appendChild(svg);
    G.knoten.forEach(function(n){
      var el;
      if(n.typ === 'root'){ el = document.createElement('div'); el.textContent = k; }
      else if(n.typ === 'blatt'){
        el = document.createElement('div');
        el.innerHTML = '<span class="icon" aria-hidden="true">' + (n.l.bild ? '<img src="' + esc(n.l.bild) + '" alt="" draggable="false">' : '<svg viewBox="0 0 64 64">' + (ICONS[n.l.icon] || ICONS.buch) + '</svg>') + '</span><span class="g-txt">' + (n.l.bald ? '<span>' + esc(n.name) + '</span><span class="g-tags"><span class="g-tag">In Vorbereitung</span></span>' :
          '<a href="' + esc(n.l.url) + '" target="_blank" rel="noopener" title="' + esc(n.l.title) + '" draggable="false">' + esc(n.name) + '</a>') +
          (n.l.aufgabe ? '<span class="g-tags">' + n.l.aufgabe.map(function(t){ return tagHtml(t); }).join('') + (n.l.auch ? tagHtml(n.l.auch, true) : '') + '</span>' : '') + '</span>';
        el.addEventListener('mouseenter', function(){ fokus(n); }); el.addEventListener('focusin', function(){ fokus(n); });
        el.addEventListener('mouseleave', function(){ fokus(null); }); el.addEventListener('focusout', function(){ fokus(null); });
      } else {
        el = document.createElement('button'); el.type = 'button';
        el.innerHTML = '<span>' + esc(n.name) + '</span><span class="g-zahl"></span>';
        el.addEventListener('click', function(){
          offen[n.id] = !offen[n.id];
          if(offen[n.id]){ el.classList.remove('puls'); void el.offsetWidth; el.classList.add('puls'); }
          ordne(true);
        });
      }
      el.className = 'g-n g-' + n.typ + (n.typ === 'blatt' && n.tiefe === 1 ? ' g-direkt' : '') + (n.plan ? ' g-plan' : '') + (n.tiefe > 2 ? ' g-tief' : ''); n.el = el; el.draggable = false; stage.appendChild(el); greifbar(n);
      n.dx = n.dy = n.vx = n.vy = 0;
      if(n.eltern){ n.linie = document.createElementNS(NS, 'path'); n.linie.setAttribute('class', 'ast'); svg.appendChild(n.linie);
        n.strom = document.createElementNS(NS, 'path'); n.strom.setAttribute('class', 'strom'); svg.appendChild(n.strom); }
    });
    /* Querverbindungen: verwandt nennt kurz-Namen oder Namen einer Gruppe */
    G.quer = [];
    G.knoten.forEach(function(a){
      ((a.l && a.l.verwandt) || []).forEach(function(z){
        var b = G.knoten.filter(function(n){ return n.typ === 'blatt' && n.name === z; })[0];
        if(!b) return;
        var p = document.createElementNS(NS, 'path'); p.setAttribute('class', 'quer'); svg.insertBefore(p, svg.firstChild);
        G.quer.push({ a: a, b: b, el: p });
      });
    });
    /* Hinweis an jedem Blatt mit Querverbindungen; Klick klappt die verwandten Themen auf */
    merk = null;
    G.knoten.forEach(function(n){
      n.verw = G.quer.filter(function(q){ return q.a === n || q.b === n; }).map(function(q){ return q.a === n ? q.b : q.a; });
      if(!n.verw.length) return;
      var h = n.hinweis = document.createElement('button'); h.type = 'button'; h.className = 'g-hinweis';
      var namen = n.verw.map(function(v){ return v.name; }).join(', ');
      h.title = 'Verwandt: ' + namen;
      h.addEventListener('click', function(){
        var zu = n.verw.filter(function(v){ return !v.vis; });
        zu.forEach(function(v){ for(var e = v.eltern; e && e.typ !== 'root'; e = e.eltern) offen[e.id] = true; });
        merk = zu.length || merk !== n ? n : null;
        if(zu.length) ordne(true);
        fokus(null);
        if(G.schmal && merk){
          var z = zu[0] || n.verw[0];
          window.scrollTo({ top: stage.getBoundingClientRect().top + window.scrollY + z.hy - window.innerHeight / 2, behavior: reduce ? 'instant' : 'smooth' });
        }
      });
      n.el.appendChild(h);
    });
    ordne(false);
  }

  /* nur erklären, was gerade zu sehen ist */
  function legende(){
    var alle = {}, auch = false;
    G.knoten.forEach(function(n){ if(n.vis && n.l){ (n.l.aufgabe || []).forEach(function(t){ alle[t] = 1; }); if(n.l.auch) auch = true; } });
    return (alle.Klassifikation ? '<span class="p">' + tagHtml('Klassifikation') + ' Klasse vorhersagen</span>' : '') +
      (alle.Regression ? '<span class="p">' + tagHtml('Regression') + ' Zahl vorhersagen</span>' : '') +
      (auch ? '<span class="p">' + tagHtml('Regression', true) + ' Verfahren kann beides, die Lernsituation zeigt Klassifikation</span>' : '');
  }

  function ordne(animiert){
    if(!G || !stage.clientWidth) return;
    var W = stage.clientWidth, schmal = W < 1060, H;
    G.schmal = schmal;
    var lw = W < 1240 ? Math.max(244, W * .235) : 290, bw = W < 1240 ? 184 : 208, rb = 128;
    stage.classList.toggle('eng', !schmal && W < 1240);
    var alleOffen = true;
    G.knoten.forEach(function(n){
      n.vis = sichtbar(n);
      if(n.typ === 'ast' || n.typ === 'gruppe'){
        var o = istOffen(n); if(!o) alleOffen = false;
        n.el.setAttribute('aria-expanded', o);
        n.el.lastChild.textContent = (o ? '− ' : '+ ') + blaetter(n);
        n.el.setAttribute('aria-label', n.name + ', ' + plural(blaetter(n), 'Lernsituation', 'Lernsituationen'));
      }
      n.w = n.typ === 'root' ? rb : n.plan ? (W < 1240 && !schmal ? 172 : 194) : schmal ? W - (n.tiefe - 1) * 26 - 30 : n.typ === 'ast' || (n.tiefe === 1 && G.root.spalte) ? bw : lw - Math.max(0, n.tiefe - 2) * 26;
      n.el.style.width = n.w + 'px';
    });
    G.knoten.forEach(function(n){
      n.h = n.el.offsetHeight;
      if(!n.hinweis) return;
      var zu = n.verw.filter(function(v){ return !v.vis; }).length;
      n.hinweis.textContent = zu ? '+ ' + zu + ' verwandt' : n.verw.length + ' verwandt';
      n.hinweis.classList.toggle('zu', zu > 0);
      n.hinweis.setAttribute('aria-label', n.hinweis.title + (zu ? '. ' + zu + ' davon zugeklappt, jetzt aufklappen' : '. Hervorheben'));
    });
    function reihen(n){ var r = []; if(istOffen(n)) n.kinder.forEach(function(c){ if(c.plan) return; r.push(c); if(c.kinder) r = r.concat(reihen(c)); }); return r; }
    var plan = G.root.kinder.filter(function(n){ return n.plan; })[0];
    if(schmal){
      G.root.tx = 0; G.root.ty = plan ? plan.h + 34 : 0; var y = G.root.ty + rb + 22;
      if(plan){ plan.tx = Math.max(0, (W - plan.w) / 2); plan.ty = 0; }
      reihen(G.root).forEach(function(n){ n.tx = 30 + (n.tiefe - 1) * 26; n.ty = y; y += n.h + 12; });
      H = y + 8;
    } else {
      var seiten = ['links', 'rechts'].map(function(s){
        var bl = G.root.kinder.filter(function(n){ return n.seite === s; }).map(function(n){
          var r = reihen(n), hr = r.reduce(function(a, c){ return a + c.h + 12; }, -12);
          return { n: n, r: r, hr: Math.max(0, hr), h: Math.max(n.h, hr) };
        });
        return { s: s, bl: bl, h: bl.reduce(function(a, b){ return a + b.h; }, 0) + Math.max(0, bl.length - 1) * 64 };
      });
      H = Math.max(plan ? 2 * (rb / 2 + 112 + plan.h) : 420, Math.min(760, window.innerHeight - 330), seiten[0].h + 20, seiten[1].h + 20);
      G.root.tx = (W - rb) / 2; G.root.ty = (H - rb) / 2;
      if(plan){ plan.tx = (W - plan.w) / 2; plan.ty = G.root.ty - 112 - plan.h; }
      seiten.forEach(function(s){
        var yy = (H - s.h) / 2, rechts = s.s === 'rechts', mitte = (W / 2 - rb / 2 - lw - bw) / 2;
        s.bl.forEach(function(b){
          b.n.tx = !G.root.spalte ? (rechts ? W / 2 + rb / 2 + 110 : W / 2 - rb / 2 - 110 - b.n.w) : rechts ? W - lw - mitte - bw : lw + mitte; b.n.ty = yy + (b.h - b.n.h) / 2;
          var y2 = yy + (b.h - b.hr) / 2;
          b.r.forEach(function(c){ c.tx = rechts ? W - c.w : 0; c.ty = y2; y2 += c.h + 12; });
          yy += b.h + 64;
        });
      });
      if(plan){
        /* Plan bleibt frei: über jeden Knoten 1. Ordnung rücken, der auf gleicher Höhe dicht daneben liegt */
        G.root.kinder.filter(function(n){ return !n.plan && n.tx < plan.tx + plan.w + 24 && plan.tx < n.tx + n.w + 24; })
          .sort(function(a, b){ return b.ty - a.ty; })
          .forEach(function(n){ if(n.ty < plan.ty + plan.h + 14 && plan.ty < n.ty + n.h + 14) plan.ty = n.ty - plan.h - 24; });
        if(plan.ty < 0){ var dazu = -plan.ty; G.knoten.forEach(function(n){ n.ty += dazu; }); H += dazu; }
      }
    }
    G.W = W; G.H = H;
    G.knoten.forEach(function(n, i){
      n.hx = n.tx; n.hy = n.ty; n.to = n.vis ? 1 : 0;
      if(n.vis){
        n.el.style.visibility = 'visible';
        if(!n.warVis && n.eltern) n.warte = n.eltern.kinder.indexOf(n) * .04;
      } else n.warte = 0;
      n.warVis = n.vis;
    });
    alleBtn.textContent = alleOffen ? 'Alles einklappen' : 'Alles aufklappen'; alleBtn.dataset.auf = alleOffen ? '' : '1';
    alleBtn.hidden = !G.knoten.some(function(n){ return n.typ === 'ast'; });
    var querDa = !schmal && G.quer.some(function(q){ return q.a.vis && q.b.vis; });
    document.getElementById('g-legende').innerHTML = legende() +
      (querDa ? '<span class="p"><i class="l" aria-hidden="true"></i> verwandte Themen</span>' : '') +
      (G.knoten.some(function(n){ return n.vis && n.hinweis && n.hinweis.classList.contains('zu'); }) ? '<span class="p"><span class="g-hinweis zu">+ 2 verwandt</span> verwandte Themen sind noch zugeklappt, Klick öffnet sie</span>' : '');

    G.knoten.forEach(function(n){ n.el.classList.toggle('schmal', schmal); });
    if(!animiert || reduce) setze(); else wecke();
  }

  /* ---------- Bewegung ---------- */
  function klemm(v, a, b){ return Math.max(a, Math.min(Math.max(a, b), v)); }
  /* Ruhelage: Platz relativ zum Elternknoten, plus eigene Verschiebung durch Ziehen */
  function ziel(n){
    var e = n.eltern, x, y;
    if(!n.vis){ while(!e.vis) e = e.eltern; return { x: e.x + (e.w - n.w) / 2, y: e.y + (e.h - n.h) / 2 }; }
    if(e){ x = e.x + n.hx - e.hx + n.dx; y = e.y + n.hy - e.hy + n.dy; } else { x = n.hx + n.dx; y = n.hy + n.dy; }
    /* gezogenes Kind zieht den Elternknoten ein Stück mit */
    if(zug && zug.aktiv && zug.n.eltern === n){ x += klemm((zug.n.x - zug.x0) * .16, -60, 60); y += klemm((zug.n.y - zug.y0) * .16, -60, 60); }
    return { x: klemm(x, 0, G.W - n.w), y: Math.max(0, y) };
  }
  function setze(){
    G.knoten.forEach(function(n){ if(zug && zug.aktiv && zug.n === n) return; var z = ziel(n); n.x = z.x; n.y = z.y; n.vx = n.vy = 0; n.o = n.to; n.warte = 0; });
    for(var i = 0; i < 60; i++) if(!trenne(1)) break;
    male();
  }
  /* überlappende Knoten entlang der kürzeren Richtung auseinanderschieben */
  function trenne(kraft){
    var k = G.knoten.filter(function(n){ return n.vis && n.o > .85; }), i, j, bewegt = false, LUFT = 8, plaetze = k.map(ziel);
    for(i = 0; i < k.length; i++) for(j = i + 1; j < k.length; j++){
      var a = k[i], b = k[j];
      var ux = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) + LUFT, uy = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) + LUFT;
      if(ux <= .5 || uy <= .5) continue;
      var fa = fest(a), fb = fest(b); if(fa + fb === 0) continue;
      var ga = fa / (fa + fb), gb = 1 - ga, r;
      /* Haben beide getrennte Plätze, dann in deren Richtung schieben, sonst verkeilen sie sich */
      var za = plaetze[i], zb = plaetze[j], tx = Math.min(za.x + a.w, zb.x + b.w) - Math.max(za.x, zb.x), ty = Math.min(za.y + a.h, zb.y + b.h) - Math.max(za.y, zb.y);
      if(fa && fb && (tx <= 0 || ty <= 0)){
        if(ty <= 0){ r = za.y < zb.y ? 1 : -1; uy = r > 0 ? a.y + a.h + LUFT - b.y : b.y + b.h + LUFT - a.y; a.y -= r * uy * ga * kraft; b.y += r * uy * gb * kraft; }
        else { r = za.x < zb.x ? 1 : -1; ux = r > 0 ? a.x + a.w + LUFT - b.x : b.x + b.w + LUFT - a.x; a.x -= r * ux * ga * kraft; b.x += r * ux * gb * kraft; }
        bewegt = true; continue;
      }
      if(ux < uy){ r = a.x + a.w / 2 < b.x + b.w / 2 ? 1 : -1; a.x -= r * ux * ga * kraft; b.x += r * ux * gb * kraft; if(ga) a.vx *= .6; if(gb) b.vx *= .6; }
      else { r = a.y + a.h / 2 < b.y + b.h / 2 ? 1 : -1; a.y -= r * uy * ga * kraft; b.y += r * uy * gb * kraft; if(ga) a.vy *= .6; if(gb) b.vy *= .6; }
      bewegt = true;
    }
    k.forEach(function(n){ if(fest(n)){ n.x = klemm(n.x, 0, G.W - n.w); n.y = Math.max(0, n.y); } });
    return bewegt;
  }
  /* Beweglichkeit: gezogener Knoten 0, Fach schwer, selbst abgelegte Knoten halten ihren Platz eher */
  function fest(n){ return zug && zug.aktiv && zug.n === n ? 0 : n.typ === 'root' ? .15 : n.dx || n.dy ? .08 : 1; }

  function wecke(){
    if(raf || !G) return;
    if(reduce) return setze();
    var letzte = null, ruhig = 0;
    raf = requestAnimationFrame(function lauf(t){
      var dt = letzte === null ? .016 : Math.min(.032, (t - letzte) / 1000), max = 0; letzte = t;
      G.knoten.forEach(function(n){ n.ax = n.x; n.ay = n.y; });
      for(var s = 0; s < 2; s++) G.knoten.forEach(function(n){
        if(zug && zug.aktiv && zug.n === n) return;
        if(n.warte > 0){ n.warte -= dt / 2; n.x = n.eltern.x + (n.eltern.w - n.w) / 2; n.y = n.eltern.y + (n.eltern.h - n.h) / 2; max = 1; return; }
        var z = ziel(n), h = dt / 2, K = n.typ === 'blatt' ? 150 : 190, D = n.vis ? 16 : 26;
        n.vx += ((z.x - n.x) * K - n.vx * D) * h; n.vy += ((z.y - n.y) * K - n.vy * D) * h;
        n.x += n.vx * h; n.y += n.vy * h;
      });
      for(var q = 0; q < 5; q++) if(!trenne(.4)) break;
      G.knoten.forEach(function(n){
        if(!(n.warte > 0)){ var d = n.to - n.o; n.o = Math.abs(d) < .01 ? n.to : n.o + d * Math.min(1, dt * 11); }
        max = Math.max(max, Math.abs(n.x - n.ax), Math.abs(n.y - n.ay), Math.abs(n.to - n.o));
      });
      male();
      ruhig = max < .06 ? ruhig + 1 : 0;
      raf = ruhig > 12 && !(zug && zug.aktiv) ? 0 : requestAnimationFrame(lauf);
    });
  }

  function male(){
    var unten = G.H;
    G.knoten.forEach(function(n){
      var hebt = zug && zug.aktiv && zug.n === n;
      n.el.style.transform = 'translate(' + n.x.toFixed(1) + 'px,' + n.y.toFixed(1) + 'px) scale(' + (hebt ? 1.05 : .45 + .55 * n.o).toFixed(3) + ')';
      n.el.style.opacity = n.o.toFixed(3); n.el.style.zIndex = hebt ? 5 : n.typ === 'blatt' ? 1 : 2;
      if(!n.vis && n.o === 0) n.el.style.visibility = 'hidden';
      if(n.vis) unten = Math.max(unten, n.y + n.h + 10);
    });
    if(Math.abs((G.hoch || 0) - unten) > .5){ G.hoch = unten; stage.style.height = Math.ceil(unten) + 'px'; }
    G.knoten.forEach(function(n){
      if(!n.linie) return;
      var d = astPfad(n.eltern, n), an = n.typ === 'blatt' ? n.eltern.typ !== 'root' : istOffen(n);
      n.linie.setAttribute('d', d); n.strom.setAttribute('d', d);
      n.linie.style.opacity = n.o * (an ? .7 : .45); n.linie.classList.toggle('aktiv', an);
      n.strom.style.display = an && n.vis ? '' : 'none'; n.strom.style.opacity = n.o;
    });
    G.quer.forEach(function(q){
      var da = !G.schmal && q.a.vis && q.b.vis && q.a.o > .8 && q.b.o > .8;
      q.el.style.display = da ? '' : 'none';
      if(da) q.el.setAttribute('d', querPfad(q.a, q.b));
    });
  }

  /* Linien laufen von Kante zu Kante und folgen jeder Lage der Knoten */
  function f1(v){ return v.toFixed(1); }
  function waag(x1, y1, x2, y2){ var m = (x1 + x2) / 2; return 'M' + f1(x1) + ' ' + f1(y1) + 'C' + f1(m) + ' ' + f1(y1) + ' ' + f1(m) + ' ' + f1(y2) + ' ' + f1(x2) + ' ' + f1(y2); }
  function senk(x1, y1, x2, y2){ var m = (y1 + y2) / 2; return 'M' + f1(x1) + ' ' + f1(y1) + 'C' + f1(x1) + ' ' + f1(m) + ' ' + f1(x2) + ' ' + f1(m) + ' ' + f1(x2) + ' ' + f1(y2); }
  function astPfad(e, n){
    var ex = e.x + e.w / 2, ey = e.y + e.h / 2, nx = n.x + n.w / 2, ny = n.y + n.h / 2;
    if(n.x >= e.x + e.w) return waag(e.x + e.w - 2, ey, n.x + 1, ny);
    if(n.x + n.w <= e.x) return waag(e.x + 2, ey, n.x + n.w - 1, ny);
    if(n.o > .5 && n.y > e.y + e.h){
      /* eingerücktes Kind: Winkel an der Innenkante */
      var g = nx > ex ? e.x + 13 : e.x + e.w - 13, r = nx > ex ? 1 : -1, k = nx > ex ? n.x : n.x + n.w;
      if((k - g) * r > 9) return 'M' + f1(g) + ' ' + f1(ey) + 'V' + f1(ny - 9) + 'Q' + f1(g) + ' ' + f1(ny) + ' ' + f1(g + 9 * r) + ' ' + f1(ny) + 'H' + f1(k);
    }
    return ny > ey ? senk(ex, e.y + e.h - 2, nx, n.y + 1) : senk(ex, e.y + 2, nx, n.y + n.h - 1);
  }
  function querPfad(a, b){
    /* liegt das Fach genau dazwischen: im Bogen unten herum statt dahinter */
    var ro = G.root, am = a.y + a.h / 2, bm = b.y + b.h / 2, li = a.x < b.x ? a : b, re = li === a ? b : a;
    if(li.x + li.w < ro.x + 1 && re.x > ro.x + ro.w - 1 && Math.min(am, bm) > ro.y && Math.max(am, bm) < ro.y + ro.h){
      var tief = ro.y + ro.h + 60;
      return 'M' + f1(a.x + a.w / 2) + ' ' + f1(a.y + a.h) + 'C' + f1(a.x + a.w / 2) + ' ' + f1(tief) + ' ' + f1(b.x + b.w / 2) + ' ' + f1(tief) + ' ' + f1(b.x + b.w / 2) + ' ' + f1(b.y + b.h);
    }
    if(b.x >= a.x + a.w) return waag(a.x + a.w, a.y + a.h / 2, b.x, b.y + b.h / 2);
    if(b.x + b.w <= a.x) return waag(a.x, a.y + a.h / 2, b.x + b.w, b.y + b.h / 2);
    var r = (a.x + a.w / 2 < G.root.x + G.root.w / 2 ? 1 : -1) * (a.eltern === G.root && b.eltern === G.root ? -1 : 1), x1 = r > 0 ? a.x + a.w : a.x, x2 = r > 0 ? b.x + b.w : b.x, y1 = a.y + a.h / 2, y2 = b.y + b.h / 2;
    var w = r * Math.min(70, 26 + Math.abs(y1 - y2) * .12);
    return 'M' + f1(x1) + ' ' + f1(y1) + 'C' + f1(x1 + w) + ' ' + f1(y1) + ' ' + f1(x2 + w) + ' ' + f1(y2) + ' ' + f1(x2) + ' ' + f1(y2);
  }

  /* ---------- Ziehen (Maus sofort, Finger nach kurzem Halten) ---------- */
  function greifbar(n){
    var el = n.el, gezogen = false;
    el.addEventListener('dragstart', function(e){ e.preventDefault(); });
    el.addEventListener('contextmenu', function(e){ if(zug && zug.finger) e.preventDefault(); });
    el.addEventListener('click', function(e){ if(gezogen){ e.preventDefault(); e.stopImmediatePropagation(); gezogen = false; } }, true);
    el.addEventListener('pointerdown', function(e){
      if(e.button || zug) return;
      gezogen = false;
      var z = zug = { n: n, id: e.pointerId, px: e.clientX, py: e.pageY, finger: e.pointerType === 'touch', aktiv: false };
      function start(){
        z.aktiv = gezogen = true; z.gx = z.px - n.x; z.gy = z.py - n.y; z.x0 = n.x; z.y0 = n.y;
        el.classList.add('zieht'); if(n.typ === 'blatt') fokus(null);
        try { el.setPointerCapture(z.id); } catch(_){}
        wecke();
      }
      var halten = z.finger ? setTimeout(start, 280) : 0;
      function move(ev){
        if(ev.pointerId !== z.id) return;
        var weit = Math.abs(ev.clientX - z.px) + Math.abs(ev.pageY - z.py);
        if(!z.aktiv){ if(weit < 6) return; if(z.finger) return ende(ev); start(); }
        n.x = klemm(ev.clientX - z.gx, 0, G.W - n.w); n.y = klemm(ev.pageY - z.gy, 0, Math.max(G.H, G.hoch || 0) + 40 - n.h); n.vx = n.vy = 0;
        if(!G.schmal && n.typ === 'ast') seiteWechseln(n);
        if(reduce) setze(); else wecke();
      }
      function ende(ev){
        if(ev.pointerId !== z.id) return;
        clearTimeout(halten);
        window.removeEventListener('pointermove', move); window.removeEventListener('pointerup', ende); window.removeEventListener('pointercancel', ende);
        var war = z.aktiv; zug = null; el.classList.remove('zieht');
        if(!war) return;
        /* neue Ruhelage dort, wo losgelassen wurde; der Elternknoten federt zurück */
        var e = n.eltern, r = e ? ziel(e) : null;
        n.dx = n.x - (e ? r.x + n.hx - e.hx : n.hx); n.dy = n.y - (e ? r.y + n.hy - e.hy : n.hy);
        ordBtn.hidden = false;
        setTimeout(function(){ gezogen = false; }, 0);
        if(reduce) setze(); else wecke();
      }
      window.addEventListener('pointermove', move); window.addEventListener('pointerup', ende); window.addEventListener('pointercancel', ende);
    });
  }
  stage.addEventListener('touchmove', function(e){ if(zug && zug.aktiv) e.preventDefault(); }, { passive: false });
  /* Ast über die Mitte gezogen: seine Lernsituationen klappen auf die andere Seite */
  function seiteWechseln(n){
    var ab = n.x + n.w / 2 - (G.root.x + G.root.w / 2), s = ab > 0 ? 'rechts' : 'links';
    if(s === n.seite || Math.abs(ab) < 40) return;
    (function setzeSeite(k){ k.seite = s; (k.kinder || []).forEach(setzeSeite); })(n);
    ordne(true);
  }
  ordBtn.addEventListener('click', function(){
    var alt = {}; baue(akt).knoten.forEach(function(n, i){ alt[i] = n.seite; });
    G.knoten.forEach(function(n, i){ n.dx = n.dy = 0; n.seite = alt[i]; });
    ordBtn.hidden = true; ordne(true);
  });

  /* merk: über den Hinweis festgehaltenes Blatt, bleibt hervorgehoben bis zum nächsten Klick */
  document.addEventListener('click', function(e){ if(merk && !e.target.closest('.g-hinweis')){ merk = null; fokus(null); } });
  function fokus(n){
    n = n || (merk && merk.vis ? merk : null);
    var treffer = n ? G.quer.filter(function(q){ return q.a === n || q.b === n; }) : [];
    G.knoten.forEach(function(k){ k.el.classList.remove('rel'); });
    G.quer.forEach(function(q){ q.el.classList.toggle('an', treffer.indexOf(q) !== -1); });
    treffer.forEach(function(q){ q.a.el.classList.add('rel'); q.b.el.classList.add('rel'); });
    stage.classList.toggle('fokus', treffer.length > 0);
  }

  /* Adresse …/#koki öffnet das Fach direkt, praktisch für QR-Code oder Link im Unterricht */
  function kennung(k){ return k.toLowerCase().replace(/[\u00b5\u03bc]/g, 'u'); }
  function ausAdresse(){
    var h = location.hash.slice(1).toLowerCase(), t = FAECHER.filter(function(x){ return kennung(x.kuerzel) === h; })[0];
    return t ? t.kuerzel : null;
  }
  window.addEventListener('hashchange', function(){ var k = ausAdresse(); if(k && k !== akt) zeige(k); });
  segG.addEventListener('click', function(e){ var b = e.target.closest('button'); if(b){ zeige(b.dataset.f); history.replaceState(null, '', '#' + kennung(b.dataset.f)); } });
  alleBtn.addEventListener('click', function(){
    var auf = !!alleBtn.dataset.auf;
    G.knoten.forEach(function(n){ if(n.typ === 'ast' || n.typ === 'gruppe') offen[n.id] = auf; }); ordne(true);
  });
  var letzteBreite = 0;
  function neu(){ if(stage.clientWidth && stage.clientWidth !== letzteBreite){ letzteBreite = stage.clientWidth; movePill(segG);
    if(G){ G.knoten.forEach(function(n){ n.dx = n.dy = 0; }); ordBtn.hidden = true; } ordne(false); } }
  if('ResizeObserver' in window) new ResizeObserver(neu).observe(stage); else window.addEventListener('resize', neu);
  if(document.fonts && document.fonts.ready) document.fonts.ready.then(function(){ if(G){ movePill(segG); ordne(false); } });
  zeige(ausAdresse() || FAECHER[0].kuerzel);
})();
