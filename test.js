(function () {
  var GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  var TR = { N: "A", B: "F", R: "K", Q: "V", K: "Ş" };
  var FILES = "abcdefgh";
  var LOSS_LIMIT = 150;   // santipiyon: bundan fazla kaybettiren hamle hata sayılır
  var STILL_WINNING = 400; // bu kadar öndeysen hamle kabul edilir
  var THINK_MS = 900;

  var $ = function (id) { return document.getElementById(id); };
  var boardEl = $("board");

  function trSan(s) { return s.replace(/[NBRQK]/g, function (c) { return TR[c]; }); }
  function strip(s) { return s.replace(/[+#?!]/g, ""); }
  function label(ply, san) {
    var n = Math.floor(ply / 2) + 1;
    return (ply % 2 === 0 ? n + ". " : n + "... ") + trSan(san);
  }
  function uciOf(m) { return m.from + m.to + (m.promotion || ""); }
  function fromUci(u) { return { from: u.slice(0, 2), to: u.slice(2, 4), promotion: u[4] }; }

  // ---------- Stockfish ----------
  var engine = null;
  function Engine() {
    var self = this;
    this.handler = null;
    this.queue = Promise.resolve();
    this.w = new Worker("lib/stockfish/stockfish.js");
    this.ready = new Promise(function (res) {
      var t = setInterval(function () { self.w.postMessage("isready"); }, 400);
      self.w.onmessage = function (e) {
        var line = typeof e.data === "string" ? e.data : String(e.data);
        if (line === "readyok" && t) { clearInterval(t); t = null; res(); }
        if (self.handler) self.handler(line);
      };
      self.w.postMessage("uci");
    });
  }
  Engine.prototype.analyze = function (fen, ms) {
    var self = this;
    var job = this.queue.then(function () { return self.ready; }).then(function () {
      return new Promise(function (res) {
        var score = 0, mate = null;
        self.handler = function (line) {
          var m = line.match(/ score (cp|mate) (-?\d+)/);
          if (m && line.indexOf("info") === 0) {
            if (m[1] === "cp") { score = +m[2]; mate = null; }
            else { mate = +m[2]; score = mate > 0 ? 100000 - mate * 100 : -100000 - mate * 100; }
          }
          if (line.indexOf("bestmove") === 0) {
            self.handler = null;
            res({ best: line.split(" ")[1], score: score, mate: mate });
          }
        };
        self.w.postMessage("position fen " + fen);
        self.w.postMessage("go movetime " + ms);
      });
    });
    this.queue = job.catch(function () {});
    return job;
  };
  function getEngine() { if (!engine) engine = new Engine(); return engine; }

  // ---------- Durum ----------
  var S = {};
  var params = new URLSearchParams(location.search);
  var mode = params.get("mode") === "defense" ? "defense" : "attack";
  var trapIndex = Math.max(0, TRAPS.findIndex(function (t) { return t.id === params.get("trap"); }));

  function line() { return S.trap.moves.split(/\s+/); }
  function hist() { return S.game.history(); }
  function onLine() {
    var h = hist(), l = line();
    for (var i = 0; i < h.length; i++) if (strip(h[i]) !== strip(l[i])) return false;
    return true;
  }
  function lastMove() { var h = S.game.history({ verbose: true }); return h[h.length - 1] || null; }

  function setStatus(kind, html) { var s = $("status"); s.className = "status " + kind; s.innerHTML = html; }
  function showNote(ply) {
    var n = S.trap.notes[ply];
    $("note").hidden = !n;
    if (n) $("note").textContent = label(ply, line()[ply]) + " — " + n;
  }
  function renderStats() {
    $("stats").textContent = "Yanlış hamle: " + S.mistakes + " · İpucu: " + S.hints;
  }
  function renderMoves() {
    var h = hist(), ol = $("moves");
    ol.innerHTML = "";
    for (var i = 0; i < h.length; i += 2) {
      var li = document.createElement("li");
      li.textContent = trSan(h[i]) + (h[i + 1] ? "  " + trSan(h[i + 1]) : "");
      ol.appendChild(li);
    }
    ol.scrollTop = ol.scrollHeight;
  }

  // ---------- Tahta ----------
  function render() {
    var g = S.game, b = g.board(), flip = S.userColor === "b";
    var last = lastMove();
    var targets = [];
    if (S.selected) targets = g.moves({ square: S.selected, verbose: true }).map(function (m) { return m.to; });
    var checkSq = null;
    if (g.in_check()) {
      for (var r0 = 0; r0 < 8; r0++) for (var c0 = 0; c0 < 8; c0++) {
        var p0 = b[r0][c0];
        if (p0 && p0.type === "k" && p0.color === g.turn()) checkSq = FILES[c0] + (8 - r0);
      }
    }
    boardEl.innerHTML = "";
    boardEl.classList.toggle("locked", !canInteract());
    for (var i = 0; i < 8; i++) {
      for (var j = 0; j < 8; j++) {
        var r = flip ? 7 - i : i, c = flip ? 7 - j : j;
        var sq = FILES[c] + (8 - r);
        var d = document.createElement("div");
        var cls = "sq " + ((r + c) % 2 ? "dark" : "light");
        if (last && (sq === last.from || sq === last.to)) cls += " hl";
        if (sq === S.selected) cls += " sel";
        if (S.hint && (sq === S.hint.from || sq === S.hint.to)) cls += " hint";
        if (sq === S.wrong) cls += " wrong";
        if (sq === checkSq) cls += g.in_checkmate() ? " mate" : " check";
        var p = b[r][c];
        if (targets.indexOf(sq) >= 0) cls += p ? " target cap" : " target";
        d.className = cls;
        d.dataset.sq = sq;
        if (p) {
          var s = document.createElement("span");
          s.className = "pc " + p.color;
          s.textContent = GLYPH[p.type] + "︎";
          d.appendChild(s);
        }
        if (j === 0) d.insertAdjacentHTML("beforeend", '<i class="rk">' + (8 - r) + "</i>");
        if (i === 7) d.insertAdjacentHTML("beforeend", '<i class="fl">' + FILES[c] + "</i>");
        boardEl.appendChild(d);
      }
    }
  }

  function canInteract() {
    return S.game && !S.busy && !S.done && S.game.turn() === S.userColor;
  }

  boardEl.addEventListener("click", function (e) {
    var el = e.target.closest(".sq");
    if (!el || !canInteract()) return;
    var sq = el.dataset.sq, g = S.game;
    if (S.selected) {
      var ms = g.moves({ square: S.selected, verbose: true }).filter(function (m) { return m.to === sq; });
      if (ms.length) {
        var from = S.selected;
        S.selected = null;
        if (ms.some(function (m) { return m.promotion; })) {
          askPromotion().then(function (pr) { userMove(from, sq, pr); });
        } else {
          userMove(from, sq);
        }
        return;
      }
    }
    var p = g.get(sq);
    S.selected = p && p.color === S.userColor && sq !== S.selected ? sq : null;
    render();
  });

  function askPromotion() {
    return new Promise(function (res) {
      var box = $("promo-choices");
      box.innerHTML = "";
      [["q", "Vezir"], ["r", "Kale"], ["b", "Fil"], ["n", "At"]].forEach(function (o) {
        var b = document.createElement("button");
        b.innerHTML = '<span class="pc ' + S.userColor + '">' + GLYPH[o[0]] + "︎</span>" + o[1];
        b.onclick = function () { $("promo").hidden = true; res(o[0]); };
        box.appendChild(b);
      });
      $("promo").hidden = false;
    });
  }

  function userMove(from, to, pr) {
    if (mode === "attack") attackUser(from, to, pr);
    else defenseUser(from, to, pr);
  }

  // Yanlış hamleyi kısa süre göster, sonra geri al
  function rejectMove(m, html) {
    S.mistakes++;
    S.busy = true;
    S.wrong = m.to;
    render();
    renderStats();
    setStatus("bad", html);
    var gen = S.gen;
    setTimeout(function () {
      if (gen !== S.gen) return;
      S.game.undo();
      S.wrong = null;
      S.busy = false;
      render();
    }, 900);
  }

  // ---------- Saldırı modu ----------
  function attackUser(from, to, pr) {
    var ply = hist().length, expected = line()[ply];
    var m = S.game.move({ from: from, to: to, promotion: pr || "q" });
    if (!m) return render();
    if (strip(m.san) === strip(expected)) {
      S.hint = null;
      S.hintLevel = 0;
      renderMoves();
      showNote(ply);
      setStatus("ok", "<b>Doğru!</b> " + label(ply, m.san));
      render();
      attackStep();
    } else {
      rejectMove(m, "<b>" + label(ply, m.san) + "</b> tuzağın hamlesi değil. Hamle geri alındı, tekrar dene.");
    }
  }

  function attackStep() {
    var l = line(), ply = hist().length;
    if (ply >= l.length) return finish(true);
    if (S.game.turn() !== S.userColor) {
      S.busy = true;
      render();
      var gen = S.gen;
      setTimeout(function () {
        if (gen !== S.gen) return;
        var m = S.game.move(l[ply]);
        S.busy = false;
        renderMoves();
        showNote(ply);
        if (ply === S.trap.blunder) {
          setStatus("bad", "Rakip hata yaptı: <b>" + label(ply, m.san) + "??</b> Şimdi cezalandır!");
        } else {
          setStatus("info", "Rakip oynadı: <b>" + label(ply, m.san) + "</b>. Sıra sende: tuzağın sıradaki hamlesini bul.");
        }
        render();
        attackStep();
      }, 650);
    }
  }

  function attackHint() {
    if (!canInteract()) return;
    var g = new Chess(S.game.fen());
    var m = g.move(line()[hist().length]);
    S.hintLevel++;
    S.hints++;
    if (S.hintLevel === 1) {
      S.hint = { from: m.from };
      setStatus("info", "İpucu: yeşil karedeki taşla oyna.");
    } else {
      S.hint = { from: m.from, to: m.to };
      setStatus("info", "Doğru hamle: <b>" + trSan(m.san) + "</b>");
    }
    renderStats();
    render();
  }

  // ---------- Savunma modu ----------
  function defenseStep() {
    var l = line(), h = hist();
    if (h.length >= l.length) return finish(true);
    if (S.game.game_over()) return finish(!S.game.in_checkmate() || S.game.turn() !== S.userColor);
    var gen = S.gen;
    if (S.game.turn() !== S.userColor) {
      S.busy = true;
      render();
      var after = function () {
        if (gen !== S.gen) return;
        S.busy = false;
        renderMoves();
        render();
        defenseStep();
      };
      if (onLine()) {
        setTimeout(function () {
          if (gen !== S.gen) return;
          S.game.move(l[h.length]);
          setStatus("info", "Rakip tuzak hattını oynuyor. Dikkatli ol!");
          after();
        }, 650);
      } else {
        setStatus("info", "Stockfish düşünüyor…");
        getEngine().analyze(S.game.fen(), THINK_MS).then(function (res) {
          if (gen !== S.gen) return;
          if (res.best && res.best !== "(none)") S.game.move(fromUci(res.best));
          setStatus("info", "Stockfish oynadı. Sıra sende.");
          after();
        });
      }
    } else {
      S.pre = getEngine().analyze(S.game.fen(), THINK_MS);
      if (h.length === 0) setStatus("info", "Sıra sende. Tuzağa düşmeden " + l.length + " yarım hamleyi tamamla.");
    }
  }

  function defenseUser(from, to, pr) {
    var gen = S.gen, ply = hist().length, wasOnLine = onLine(), l = line();
    var m = S.game.move({ from: from, to: to, promotion: pr || "q" });
    if (!m) return render();
    S.busy = true;
    S.hint = null;
    render();

    if (wasOnLine && strip(m.san) === strip(l[ply])) {
      if (ply < S.trap.blunder) return defenseAccept(m, ply, true);
      if (ply === S.trap.blunder) {
        return rejectMove(m, "<b>" + label(ply, m.san) + "??</b> Tam da tuzağın beklediği hata! Hamle geri alındı, başka bir hamle bul.");
      }
    }

    setStatus("info", "Stockfish hamleni kontrol ediyor…");
    var pre;
    S.pre.then(function (p) {
      pre = p;
      if (gen !== S.gen) return null;
      if (uciOf(m) === pre.best || S.game.in_checkmate()) return "ok";
      if (S.game.game_over()) return { score: 0, mate: null };
      return getEngine().analyze(S.game.fen(), THINK_MS);
    }).then(function (post) {
      if (gen !== S.gen || post === null) return;
      if (post === "ok") return defenseAccept(m, ply, false);
      var after = -post.score;
      var loss = pre.score - after;
      if (after >= STILL_WINNING || loss <= LOSS_LIMIT) return defenseAccept(m, ply, false);
      var why = post.mate && post.mate > 0
        ? "Bu hamleden sonra rakip " + post.mate + " hamlede mat ediyor."
        : "Stockfish'e göre bu hamle yaklaşık " + (loss / 100).toFixed(1) + " piyon kaybettiriyor.";
      rejectMove(m, "<b>" + label(ply, m.san) + "</b> hata. " + why + " Hamle geri alındı, daha iyisini bul.");
    });
  }

  function defenseAccept(m, ply, setup) {
    S.busy = false;
    renderMoves();
    render();
    setStatus("ok", setup
      ? "<b>" + label(ply, m.san) + "</b> — tuzak hattında devam ediyorsun."
      : "<b>" + label(ply, m.san) + "</b> — iyi hamle!");
    if (setup) showNote(ply); else $("note").hidden = true;
    defenseStep();
  }

  function defenseHint() {
    if (!canInteract() || !S.pre) return;
    var gen = S.gen;
    setStatus("info", "Stockfish öneri arıyor…");
    S.pre.then(function (pre) {
      if (gen !== S.gen || !canInteract()) return;
      var mv = fromUci(pre.best);
      var g = new Chess(S.game.fen());
      var m = g.move(mv);
      S.hints++;
      S.hint = { from: mv.from, to: mv.to };
      setStatus("info", "Stockfish önerisi: <b>" + trSan(m.san) + "</b>");
      renderStats();
      render();
    });
  }

  // ---------- Genel ----------
  function finish(success) {
    S.done = true;
    S.busy = false;
    render();
    var n = line().length;
    if (mode === "attack") {
      setStatus("ok", "<b>Tuzak tamamlandı!</b> " + (S.mistakes === 0 && S.hints === 0
        ? "Hiç hata yapmadan buldun."
        : S.mistakes + " yanlış hamle, " + S.hints + " ipucu ile buldun."));
    } else if (success) {
      setStatus("ok", "<b>Tebrikler, tuzaktan kurtuldun!</b> " + n + " yarım hamle boyunca " +
        (S.mistakes === 0 && S.hints === 0 ? "kusursuz savundun." : S.mistakes + " yanlış deneme ve " + S.hints + " ipucu ile savundun."));
    } else {
      setStatus("bad", "Oyun bitti.");
    }
    var les = $("lesson");
    les.hidden = false;
    les.innerHTML = "<strong>Ders:</strong> " + S.trap.lesson +
      ' <a href="index.html#' + S.trap.id + '">Tahtalarda incele →</a>';
  }

  function start() {
    S = {
      trap: TRAPS[trapIndex],
      game: new Chess(),
      gen: (S.gen || 0) + 1,
      mistakes: 0, hints: 0, hintLevel: 0,
      busy: false, done: false, selected: null, hint: null, wrong: null, pre: null
    };
    var trapColor = S.trap.side === "white" ? "w" : "b";
    S.userColor = mode === "attack" ? trapColor : (trapColor === "w" ? "b" : "w");
    var you = S.userColor === "w" ? "Beyaz" : "Siyah";

    document.querySelectorAll("[data-mode]").forEach(function (b) {
      b.classList.toggle("active", b.dataset.mode === mode);
    });
    $("trap").value = String(trapIndex);
    $("mode-desc").innerHTML = mode === "attack"
      ? "<b>" + you + "</b> ile tuzağı sen kuruyorsun. Rakip tuzağa düşen hamleleri oynar; sen tuzağın doğru hamlelerini bul. Yanlış hamle geri alınır."
      : "<b>" + you + "</b> ile savunuyorsun. Rakip tuzağı kurmaya çalışır, hattan çıkarsan Stockfish oynar. Hata yaparsan hamle geri alınır; " +
        "tuzak hattının sonuna kadar kusursuz savunursan kazanırsın.";
    $("note").hidden = true;
    $("lesson").hidden = true;
    $("hint").textContent = mode === "attack" ? "İpucu" : "Stockfish önerisi";
    history.replaceState(null, "", "?trap=" + S.trap.id + "&mode=" + mode);
    renderMoves();
    renderStats();
    render();

    if (mode === "attack") {
      setStatus("info", S.game.turn() === S.userColor
        ? "Sıra sende: tuzağın ilk hamlesini oyna."
        : "Rakip başlıyor…");
      attackStep();
    } else {
      if (!engine) setStatus("info", "Stockfish yükleniyor…");
      getEngine().ready.then(function () { if (S.game.history().length === 0 && S.game.turn() !== S.userColor) setStatus("info", "Rakip başlıyor…"); });
      defenseStep();
    }
  }

  // Seçim kutusu
  var sel = $("trap");
  TRAPS.forEach(function (t, i) {
    var o = document.createElement("option");
    o.value = String(i);
    o.textContent = (i + 1) + ". " + t.name + " (" + (t.side === "white" ? "Beyaz" : "Siyah") + " kurar)";
    sel.appendChild(o);
  });
  sel.onchange = function () { trapIndex = +sel.value; start(); };
  document.querySelectorAll("[data-mode]").forEach(function (b) {
    b.onclick = function () { mode = b.dataset.mode; start(); };
  });
  $("restart").onclick = start;
  $("next").onclick = function () { trapIndex = (trapIndex + 1) % TRAPS.length; start(); };
  $("hint").onclick = function () { mode === "attack" ? attackHint() : defenseHint(); };

  start();
})();
