(function(){
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  /* ---------- Signatur: neuronales Netz im Hintergrund ----------
     Knoten (Punkte & Striche aus dem Logo) treiben durch den Raum, nahe Knoten
     verbinden sich. Signale laufen als Lichtpunkte über die Kanten und lassen
     die Zielknoten aufleuchten; von dort feuern sie mit etwas Glück weiter.
     Die Maus ist selbst ein Knoten: Linien zum Zeiger, Knoten weichen sanft aus,
     ein Klick ins Leere löst eine Signalwelle aus. */
  var fcv = document.getElementById('field'), fx = fcv.getContext('2d');
  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var fW = 0, fH = 0, marks = [], N = 0, TAU = Math.PI * 2, visible = true;
  var mx = -1, my = -1, maus = false, fInt = .9, fIntTgt = .9, pulse = [], nextSpawn = 0, nachbarn = [];
  var LINK = 150, MAUS_R = 190, MAX_PULSE = 46;
  function dunkel(){ return document.documentElement.getAttribute('data-theme') === 'dark'; }
  /* Leucht-Sprites einmal vorzeichnen statt Verläufe und Schatten in jedem Bild */
  function sprite(rgb){
    var c = document.createElement('canvas'), g = c.getContext('2d'); c.width = c.height = 64;
    var gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(.25, 'rgba(' + rgb + ',.55)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return c;
  }
  var GLOW_ROT = sprite('255,51,85'), GLOW_SENF = sprite('226,166,74');
  function fieldSize(){
    fW = fcv.width = Math.round(window.innerWidth * DPR); fH = fcv.height = Math.round(window.innerHeight * DPR);
    fcv.style.width = window.innerWidth + 'px'; fcv.style.height = window.innerHeight + 'px';
    N = Math.max(28, Math.min(86, Math.round(window.innerWidth * window.innerHeight / 21000)));
    marks = []; pulse = [];
    for(var i = 0; i < N; i++){
      var w = Math.random() * TAU, v = (Math.random() * .3 + .22) * DPR;
      marks.push({ x: Math.random() * fW, y: Math.random() * fH, vx: Math.cos(w) * v, vy: Math.sin(w) * v,
        r: (Math.random() * 1.6 + 1.1) * DPR, z: Math.random() * .7 + .3, dash: Math.random() < .3,
        ph: Math.random() * TAU, f: 0 });
    }
  }
  function bewege(t){
    var mR = MAUS_R * DPR, px = mx * DPR, py = my * DPR;
    for(var i = 0; i < N; i++){
      var n = marks[i];
      n.x += n.vx + Math.sin(t * .0006 + n.ph) * .12 * DPR;
      n.y += n.vy + Math.cos(t * .0005 + n.ph) * .12 * DPR;
      if(maus){
        var dx = n.x - px, dy = n.y - py, d2 = dx * dx + dy * dy;
        if(d2 < mR * mR * .45 && d2 > 1){ var d = Math.sqrt(d2), k = (1 - d / (mR * .67)) * .9 * DPR; n.x += dx / d * k; n.y += dy / d * k; }
      }
      if(n.x < -30) n.x = fW + 30; else if(n.x > fW + 30) n.x = -30;
      if(n.y < -30) n.y = fH + 30; else if(n.y > fH + 30) n.y = -30;
      n.f *= .955;
    }
  }
  function kanten(){
    var link = LINK * DPR, l2 = link * link, i, j;
    nachbarn = [];
    for(i = 0; i < N; i++) nachbarn.push([]);
    for(i = 0; i < N; i++){
      var a = marks[i];
      for(j = i + 1; j < N; j++){
        var b = marks[j], dx = a.x - b.x, dy = a.y - b.y, d2 = dx * dx + dy * dy;
        if(d2 < l2){ var t = 1 - Math.sqrt(d2) / link; nachbarn[i].push([j, t]); nachbarn[j].push([i, t]); }
      }
    }
  }
  function feuere(i, tiefe){
    var nb = nachbarn[i]; if(!nb || !nb.length) return;
    marks[i].f = 1;
    var anzahl = tiefe === 0 ? nb.length : 1 + (Math.random() < .35 ? 1 : 0);
    for(var k = 0; k < anzahl && pulse.length < MAX_PULSE; k++){
      var z = tiefe === 0 ? nb[k][0] : nb[(Math.random() * nb.length) | 0][0];
      pulse.push({ a: i, b: z, t: 0, v: .012 + Math.random() * .014, tiefe: tiefe, senf: Math.random() < .25 });
    }
  }
  function zeichneFeld(t, move){
    fx.clearRect(0, 0, fW, fH);
    if(move) bewege(t);
    kanten();
    var dk = dunkel(), basis = dk ? '200,195,186' : '91,88,82', i, k;
    fx.lineWidth = DPR;
    for(i = 0; i < N; i++){
      var a = marks[i];
      for(k = 0; k < nachbarn[i].length; k++){
        var e = nachbarn[i][k], j = e[0]; if(j < i) continue;
        var b = marks[j], glut = Math.max(a.f, b.f);
        fx.strokeStyle = glut > .05
          ? 'rgba(228,0,43,' + ((e[1] * .45 * glut + e[1] * .14) * fInt).toFixed(3) + ')'
          : 'rgba(' + basis + ',' + (e[1] * (dk ? .2 : .17) * fInt).toFixed(3) + ')';
        fx.beginPath(); fx.moveTo(a.x, a.y); fx.lineTo(b.x, b.y); fx.stroke();
      }
    }
    if(maus){
      var mR = MAUS_R * DPR, px = mx * DPR, py = my * DPR;
      for(i = 0; i < N; i++){
        var m = marks[i], dx = m.x - px, dy = m.y - py, d = Math.sqrt(dx * dx + dy * dy);
        if(d < mR){ fx.strokeStyle = 'rgba(228,0,43,' + ((1 - d / mR) * .35 * fInt).toFixed(3) + ')'; fx.beginPath(); fx.moveTo(px, py); fx.lineTo(m.x, m.y); fx.stroke(); }
      }
    }
    /* Signale */
    if(move){
      if(t > nextSpawn && pulse.length < MAX_PULSE * .6){ nextSpawn = t + 420 + Math.random() * 520; feuere((Math.random() * N) | 0, 1); }
      for(i = pulse.length - 1; i >= 0; i--){
        var p = pulse[i]; p.t += p.v;
        if(p.t >= 1){
          pulse.splice(i, 1);
          marks[p.b].f = 1;
          if(p.tiefe < 5 && Math.random() < .62) feuere(p.b, p.tiefe + 1);
        }
      }
    }
    fx.save();
    if(dk) fx.globalCompositeOperation = 'lighter';
    for(i = 0; i < pulse.length; i++){
      var q = pulse[i], A = marks[q.a], B = marks[q.b];
      var x = A.x + (B.x - A.x) * q.t, y = A.y + (B.y - A.y) * q.t;
      var x0 = A.x + (B.x - A.x) * Math.max(0, q.t - .22), y0 = A.y + (B.y - A.y) * Math.max(0, q.t - .22);
      var farbe = q.senf ? '226,166,74' : '255,51,85';
      fx.globalAlpha = .45 * fInt;
      fx.strokeStyle = 'rgb(' + farbe + ')'; fx.lineWidth = 2 * DPR; fx.beginPath(); fx.moveTo(x0, y0); fx.lineTo(x, y); fx.stroke();
      fx.globalAlpha = .9 * fInt;
      var gs = 18 * DPR; fx.drawImage(q.senf ? GLOW_SENF : GLOW_ROT, x - gs / 2, y - gs / 2, gs, gs);
      fx.globalAlpha = 1;
    }
    fx.restore();
    /* Knoten */
    for(i = 0; i < N; i++){
      var n = marks[i], puls = .5 + .5 * Math.sin(t * .002 + n.ph), al = ((.5 * n.z + .2) * fInt);
      if(n.f > .05){
        var hs = n.r * 18; fx.globalAlpha = .38 * n.f * fInt;
        fx.drawImage(GLOW_ROT, n.x - hs / 2, n.y - hs / 2, hs, hs); fx.globalAlpha = 1;
      }
      fx.fillStyle = 'rgba(228,0,43,' + Math.min(1, al + n.f * .5).toFixed(3) + ')';
      var rr = n.r * (1 + n.f * .8 + puls * .12);
      if(n.dash){ fx.save(); fx.translate(n.x, n.y); fx.rotate(-.5); fx.fillRect(-rr * 2.2, -rr * .5, rr * 4.4, rr); fx.restore(); }
      else { fx.beginPath(); fx.arc(n.x, n.y, rr, 0, TAU); fx.fill(); }
    }
  }
  function fieldFrame(t){
    requestAnimationFrame(fieldFrame);
    if(!visible) return;
    /* oben im Hero kräftiger, beim Scrollen zu den Karten dezenter */
    fIntTgt = window.scrollY < window.innerHeight * .5 ? 1 : .55;
    fInt += (fIntTgt - fInt) * .04;
    zeichneFeld(t, true);
  }
  window.addEventListener('mousemove', function(e){ mx = e.clientX; my = e.clientY; maus = true; }, {passive:true});
  document.addEventListener('mouseleave', function(){ maus = false; });
  window.addEventListener('pointerdown', function(e){
    if(reduce || e.target.closest('a,button,input,label,.card,.g-n,dialog')) return;
    var best = -1, bd = 1e12, px = e.clientX * DPR, py = e.clientY * DPR;
    for(var i = 0; i < N; i++){ var dx = marks[i].x - px, dy = marks[i].y - py, d = dx * dx + dy * dy; if(d < bd){ bd = d; best = i; } }
    if(best >= 0) feuere(best, 0);
  });
  window.addEventListener('resize', function(){ fieldSize(); if(reduce) zeichneFeld(0, false); });
  document.addEventListener('visibilitychange', function(){ visible = !document.hidden; });
  fieldSize();
  if(reduce){ fInt = .5; zeichneFeld(0, false); } else requestAnimationFrame(fieldFrame);
})();
