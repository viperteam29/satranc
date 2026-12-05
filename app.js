(function () {
  var GLYPH = { k: "♚", q: "♛", r: "♜", b: "♝", n: "♞", p: "♟" };
  var TR = { N: "A", B: "F", R: "K", Q: "V", K: "Ş" };
  var FILES = "abcdefgh";

  function trSan(san) {
    return san.replace(/[NBRQK]/g, function (c) { return TR[c]; });
  }

  function label(ply, san) {
    var n = Math.floor(ply / 2) + 1;
    return (ply % 2 === 0 ? n + ". " : n + "... ") + trSan(san);
  }

  // Her yarım hamleden sonraki konumu hesapla
  function buildPositions(trap) {
    var g = new Chess();
    return trap.moves.split(/\s+/).map(function (san, i) {
      var m = g.move(san);
      if (!m) throw new Error(trap.id + ": geçersiz hamle " + san);
      var checkSq = null;
      if (g.in_check()) {
        var b = g.board();
        for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
          var p = b[r][c];
          if (p && p.type === "k" && p.color === g.turn()) checkSq = FILES[c] + (8 - r);
        }
      }
      return {
        ply: i, san: m.san, board: g.board(), from: m.from, to: m.to,
        check: checkSq, mate: g.in_checkmate()
      };
    });
  }

  function renderBoard(pos) {
    var el = document.createElement("div");
    el.className = "board";
    for (var r = 0; r < 8; r++) {
      for (var c = 0; c < 8; c++) {
        var sq = FILES[c] + (8 - r);
        var d = document.createElement("div");
        d.className = "sq " + ((r + c) % 2 ? "dark" : "light");
        if (sq === pos.from || sq === pos.to) d.className += " hl";
        if (sq === pos.check) d.className += pos.mate ? " mate" : " check";
        var p = pos.board[r][c];
        if (p) {
          var s = document.createElement("span");
          s.className = "pc " + (p.color === "w" ? "w" : "b");
          s.textContent = GLYPH[p.type] + "︎";
          d.appendChild(s);
        }
        if (c === 0) d.insertAdjacentHTML("beforeend", '<i class="rk">' + (8 - r) + "</i>");
        if (r === 7) d.insertAdjacentHTML("beforeend", '<i class="fl">' + FILES[c] + "</i>");
        el.appendChild(d);
      }
    }
    return el;
  }

  function kind(trap, pos, total) {
    if (pos.ply === trap.blunder) return "blunder";
    if (pos.ply === total - 1) return "final";
    return "";
  }

  var root = document.getElementById("traps");
  var toc = document.getElementById("toc");
  var data = [];

  TRAPS.forEach(function (trap, ti) {
    var positions = buildPositions(trap);
    data.push({ trap: trap, positions: positions });

    var a = document.createElement("a");
    a.href = "#" + trap.id;
    a.textContent = trap.name;
    a.dataset.side = trap.side;
    toc.appendChild(a);

    var sec = document.createElement("section");
    sec.className = "trap";
    sec.id = trap.id;
    sec.dataset.side = trap.side;
    sec.innerHTML =
      '<div class="trap-head">' +
        '<div class="meta"><span class="tag ' + trap.side + '">' +
          (trap.side === "white" ? "Beyazın tuzağı" : "Siyahın tuzağı") +
        '</span><span class="tag">' + trap.opening + '</span><span class="tag">' + trap.level + "</span></div>" +
        "<h2>" + (ti + 1) + ". " + trap.name + "</h2>" +
        '<p class="summary">' + trap.summary + "</p>" +
        '<div class="test-links">' +
          '<a class="btn primary" href="test.html?trap=' + trap.id + '&mode=attack">Saldırı testi</a>' +
          '<a class="btn" href="test.html?trap=' + trap.id + '&mode=defense">Savunma testi (Stockfish)</a>' +
        "</div>" +
        '<p class="line">' + positions.map(function (p) {
          var cls = kind(trap, p, positions.length);
          return '<span class="' + cls + '">' + label(p.ply, p.san) + "</span>";
        }).join(" ") + "</p>" +
      "</div>";

    var grid = document.createElement("div");
    grid.className = "grid";
    positions.forEach(function (pos) {
      var card = document.createElement("figure");
      var k = kind(trap, pos, positions.length);
      card.className = "move " + k + (pos.ply % 2 ? " by-black" : " by-white");
      card.tabIndex = 0;
      card.setAttribute("role", "button");
      card.setAttribute("aria-label", label(pos.ply, pos.san) + " tahtasını büyüt");
      var cap = document.createElement("figcaption");
      cap.innerHTML = '<span class="mv">' + label(pos.ply, pos.san) +
        (k === "blunder" ? ' <b class="badge bad">??</b>' : "") +
        (k === "final" ? ' <b class="badge good">' + (pos.mate ? "MAT" : "!") + "</b>" : "") +
        "</span>";
      card.appendChild(cap);
      card.appendChild(renderBoard(pos));
      var note = trap.notes[pos.ply];
      if (note) {
        var p = document.createElement("p");
        p.className = "note";
        p.textContent = note;
        card.appendChild(p);
      }
      card.addEventListener("click", function () { openModal(ti, pos.ply); });
      card.addEventListener("keydown", function (e) {
        if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openModal(ti, pos.ply); }
      });
      grid.appendChild(card);
    });
    sec.appendChild(grid);

    var lesson = document.createElement("div");
    lesson.className = "lesson";
    lesson.innerHTML = "<strong>Ders:</strong> " + trap.lesson;
    sec.appendChild(lesson);
    root.appendChild(sec);
  });

  // Filtre
  document.querySelectorAll(".chip").forEach(function (btn) {
    btn.addEventListener("click", function () {
      document.querySelectorAll(".chip").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var f = btn.dataset.filter;
      document.querySelectorAll(".trap, .toc a").forEach(function (el) {
        el.hidden = f !== "all" && el.dataset.side !== f;
      });
    });
  });

  // Büyük tahta görünümü
  var modal = document.getElementById("modal");
  var cur = { t: 0, p: 0 };
  function showModal() {
    var d = data[cur.t], pos = d.positions[cur.p];
    var k = kind(d.trap, pos, d.positions.length);
    document.getElementById("m-trap").textContent = d.trap.name;
    var title = document.getElementById("m-title");
    title.textContent = label(pos.ply, pos.san);
    title.className = "m-title " + k;
    var mb = document.getElementById("m-board");
    mb.innerHTML = "";
    mb.className = "m-board " + k;
    mb.appendChild(renderBoard(pos));
    document.getElementById("m-note").textContent = d.trap.notes[pos.ply] || "";
    document.getElementById("m-count").textContent = (cur.p + 1) + " / " + d.positions.length;
    document.getElementById("m-prev").disabled = cur.p === 0;
    document.getElementById("m-next").disabled = cur.p === d.positions.length - 1;
  }
  function openModal(t, p) {
    cur = { t: t, p: p };
    modal.hidden = false;
    document.body.style.overflow = "hidden";
    showModal();
    document.getElementById("m-next").focus();
  }
  function closeModal() {
    modal.hidden = true;
    document.body.style.overflow = "";
  }
  function step(dir) {
    var n = cur.p + dir;
    if (n >= 0 && n < data[cur.t].positions.length) { cur.p = n; showModal(); }
  }
  document.getElementById("m-prev").onclick = function () { step(-1); };
  document.getElementById("m-next").onclick = function () { step(1); };
  document.getElementById("m-close").onclick = closeModal;
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); });
  document.addEventListener("keydown", function (e) {
    if (modal.hidden) return;
    if (e.key === "Escape") closeModal();
    if (e.key === "ArrowLeft") step(-1);
    if (e.key === "ArrowRight") step(1);
  });
})();
