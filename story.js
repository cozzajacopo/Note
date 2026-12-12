(() => {
  const OWNER = "Jacopo"; // <-- Metti il tuo nome esatto di accesso
  const u = localStorage.getItem("u") || "";
  if (u.toLowerCase() !== OWNER.toLowerCase()) return;

  const style = document.createElement("style");
  style.textContent = `
    #msgs.pick-mode .row{cursor:pointer}
    .row.picked .bbl{box-shadow:0 0 0 2.5px #5b537c;transform:scale(1.01)}
    #story-bar{display:none;background:#ecebf5;padding:.75rem 1.2rem;border-top:1px solid #d4d0e6;justify-content:space-between;align-items:center;gap:.6rem}
    #story-bar span{font-size:.85rem;font-weight:600;color:#1e293b}
    #story-bar .sbtns{display:flex;gap:.5rem}
    #story-bar button{width:auto;padding:.55rem 1rem;font-size:.85rem;border-radius:10px}
    #story-canc{background:#fff;color:#64748b;border:1px solid #e5e4df}
    #story-modal{display:none;position:fixed;inset:0;background:rgba(15,23,42,.92);z-index:100;flex-direction:column;align-items:center;justify-content:center;padding:1.2rem;gap:1rem}
    #story-modal img{max-height:74dvh;max-width:92vw;border-radius:16px;box-shadow:0 12px 32px rgba(0,0,0,.4)}
    #story-modal .mbtns{display:flex;gap:.75rem;width:100%;max-width:340px}
    #story-dl{background:#5b537c;color:#fff;text-decoration:none;padding:.85rem 1.2rem;border-radius:12px;font-weight:600;text-align:center;flex:1;font-size:.95rem}
    #story-close{background:rgba(255,255,255,.15);color:#fff;width:auto;padding:.85rem 1.2rem;border-radius:12px}
  `;
  document.head.appendChild(style);

  const hbtns = document.querySelector(".hbtns");
  const stbtn = document.createElement("button");
  stbtn.className = "icon-btn";
  stbtn.type = "button";
  stbtn.textContent = "✨";
  stbtn.title = "Crea Storia";
  hbtns.prepend(stbtn);

  const bar = document.createElement("div");
  bar.id = "story-bar";
  bar.innerHTML = `<span id="story-cnt">Tocca i messaggi (0/5)</span><div class="sbtns"><button id="story-canc" type="button">Annulla</button><button id="story-gen" type="button">Crea Storia</button></div>`;
  const form = document.getElementById("form");
  form.parentNode.insertBefore(bar, form);

  const modal = document.createElement("div");
  modal.id = "story-modal";
  modal.innerHTML = `<img id="story-img" src=""><div class="mbtns"><a id="story-dl" download="storia-note.png" href="">Salva Immagine</a><button id="story-close" type="button">Chiudi</button></div>`;
  document.body.appendChild(modal);

  let pickMode = false, picked = [];
  const msgs = document.getElementById("msgs");

  const exitPick = () => {
    pickMode = false; picked = [];
    stbtn.style.background = "#ffffff"; stbtn.style.color = "#1e293b";
    msgs.classList.remove("pick-mode");
    bar.style.display = "none"; form.style.display = "flex";
    document.querySelectorAll(".row.picked").forEach(e => e.classList.remove("picked"));
  };

  stbtn.onclick = () => {
    if (pickMode) { exitPick(); return; }
    pickMode = true; picked = [];
    stbtn.style.background = "#5b537c"; stbtn.style.color = "#ffffff";
    msgs.classList.add("pick-mode");
    form.style.display = "none";
    document.getElementById("rprev").style.display = "none";
    document.getElementById("story-cnt").textContent = "Tocca i messaggi (0/5)";
    bar.style.display = "flex";
  };

  document.getElementById("story-canc").onclick = exitPick;
  document.getElementById("story-close").onclick = () => { modal.style.display = "none"; };

  msgs.addEventListener("click", e => {
    if (!pickMode) return;
    const row = e.target.closest(".row");
    if (!row || !row.dataset.txt) return;
    e.stopPropagation();
    const id = row.id;
    const idx = picked.findIndex(x => x.id === id);
    if (idx > -1) {
      picked.splice(idx, 1);
      row.classList.remove("picked");
    } else if (picked.length < 5) {
      const time = row.querySelector(".meta span")?.textContent || "";
      picked.push({ id, text: row.dataset.txt, mine: row.classList.contains("me"), time });
      row.classList.add("picked");
    }
    document.getElementById("story-cnt").textContent = `Tocca i messaggi (${picked.length}/5)`;
  }, true);

  function wrapLines(ctx, text, maxW) {
    const lines = [];
    text.split("\n").forEach(para => {
      const words = para.split(" "); let line = "";
      words.forEach(w => {
        const test = line ? line + " " + w : w;
        if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = w; }
        else { line = test; }
      });
      lines.push(line);
    });
    return lines;
  }

  function rrect(ctx, x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }

  document.getElementById("story-gen").onclick = () => {
    if (!picked.length) return;
    const cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1920;
    const ctx = cv.getContext("2d");
    const bg = ctx.createLinearGradient(0, 0, 1080, 1920);
    bg.addColorStop(0, "#faf9f6"); bg.addColorStop(1, "#eeece6");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, 1080, 1920);
    ctx.font = "500 34px -apple-system,BlinkMacSystemFont,sans-serif";
    const maxW = 680, padX = 42, padY = 34, lh = 48, gap = 36;
    const blocks = picked.map(item => {
      const lines = wrapLines(ctx, item.text, maxW);
      const w = Math.min(maxW + padX * 2, Math.max(...lines.map(l => ctx.measureText(l).width)) + padX * 2);
      const h = lines.length * lh + padY * 2 + 26;
      return { ...item, lines, w, h };
    });
    const totalH = blocks.reduce((a, b) => a + b.h, 0) + (blocks.length - 1) * gap;
    let y = Math.max(240, (1920 - totalH) / 2);
    blocks.forEach(b => {
      const x = b.mine ? (1080 - 90 - b.w) : 90;
      ctx.save(); ctx.shadowColor = "rgba(15,23,42,0.06)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
      rrect(ctx, x, y, b.w, b.h, 34); ctx.fillStyle = b.mine ? "#ecebf5" : "#ffffff"; ctx.fill(); ctx.restore();
      rrect(ctx, x, y, b.w, b.h, 34); ctx.strokeStyle = b.mine ? "#dcd9ef" : "#e5e4df"; ctx.lineWidth = 3; ctx.stroke();
      ctx.fillStyle = "#1e293b"; ctx.font = "500 34px -apple-system,BlinkMacSystemFont,sans-serif"; ctx.textBaseline = "top";
      b.lines.forEach((ln, idx) => ctx.fillText(ln, x + padX, y + padY + idx * lh));
      ctx.fillStyle = "#64748b"; ctx.font = "500 22px -apple-system,BlinkMacSystemFont,sans-serif";
      const tStr = b.time + (b.mine ? "  ✓✓" : "");
      ctx.fillText(tStr, x + b.w - padX - ctx.measureText(tStr).width, y + b.h - 34);
      y += b.h + gap;
    });
    ctx.fillStyle = "#94a3b8"; ctx.font = "600 24px -apple-system,BlinkMacSystemFont,sans-serif"; ctx.textAlign = "center";
    ctx.fillText("✦  NOTE", 540, 1810);
    const url = cv.toDataURL("image/png");
    document.getElementById("story-img").src = url;
    document.getElementById("story-dl").href = url;
    modal.style.display = "flex";
    exitPick();
  };
})();
