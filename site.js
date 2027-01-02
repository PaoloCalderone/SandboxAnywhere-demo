/* SandboxAnywhere: download choice and the moving simulation. No requests leave this page. */
(function () {
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.querySelectorAll("[data-ticker]").forEach(function (track) {
    var names = track.getAttribute("data-ticker").split(",");
    for (var n = 0; n < 6; n++) names.forEach(function (name) {
      var span = document.createElement("span"); span.textContent = name;
      track.append(span, document.createElement("i"));
    });
  });

  /* Download: suggest the right file, keep every other one visible --------- */
  var agent = navigator.userAgent, touch = navigator.maxTouchPoints > 1;
  var os = /iPhone|iPad|Android/.test(agent) || (/Macintosh/.test(agent) && touch) ? "phone" : /Windows/.test(agent) ? "windows" : /Macintosh/.test(agent) ? "mac" : /Linux/.test(agent) ? "linux" : "";
  var mine = document.querySelector('#files li[data-os="' + os + '"]');
  var label = document.querySelector("[data-download-label]"), note = document.querySelector("[data-download-note]"), button = document.querySelector("[data-download]");
  if (mine) {
    var link = mine.querySelector("a");
    mine.classList.add("is-yours");
    button.href = link.href;
    label.textContent = "Download for " + { mac: "Mac", windows: "Windows", linux: "Linux" }[os];
    note.textContent = "Version 0.9.2, " + link.querySelector("[data-size]").textContent + (os === "mac" ? ". Apple silicon only" : "");
    document.querySelectorAll('[data-os-note="' + os + '"]').forEach(function (el) { el.classList.add("is-yours"); });
  } else if (os === "phone") {
    label.textContent = "See downloads";
    note.textContent = "Open this page on a Mac, Windows or Linux computer";
  }

  /* Moving simulation ------------------------------------------------------ */
  var net = document.getElementById("net");
  if (!net) return;
  var status = document.getElementById("net-status"), wire = document.getElementById("wire"), packet = document.getElementById("packet");
  var nodes = Array.prototype.slice.call(net.querySelectorAll(".node"));
  var start = [
    { name: "Website", agent: "Claude Code", node: "laptop" },
    { name: "Research", agent: "OpenCode", node: "laptop" },
    { name: "Data pipeline", agent: "Codex", node: "server" }
  ];
  var boxes, selected = null, busy = false, dragged = false, run = 0;
  var byId = function (id) { return nodes.find(function (node) { return node.dataset.node === id; }); };
  var title = function (node) { return node.querySelector("h3").textContent; };

  function render() {
    nodes.forEach(function (node) {
      var list = node.querySelector("ul"); list.replaceChildren();
      boxes.filter(function (box) { return box.node === node.dataset.node; }).forEach(function (box) {
        var item = document.createElement("li"), el = document.createElement("button"), dot = document.createElement("i"), name = document.createElement("strong"), text = document.createElement("small");
        el.type = "button"; el.className = "box" + (box.stopped ? " is-stopped" : ""); name.textContent = box.name; text.textContent = box.stopped ? "Original, stopped" : box.agent;
        el.append(dot, name, text);
        if (box.stopped) el.disabled = true;
        else { el.setAttribute("aria-pressed", String(selected === box)); box.el = el; arm(el, box); }
        item.append(el); list.append(item);
      });
      node.querySelector(".node__here").hidden = busy || !selected || selected.node === node.dataset.node;
    });
  }
  function select(box) { if (busy) return; selected = selected === box ? null : box; status.textContent = selected ? box.name + " is selected. Choose a computer." : "Three computers, one list of sandboxes."; render(); if (box.el) box.el.focus({ preventScroll: true }); }

  function arm(el, box) {
    el.addEventListener("click", function () { if (dragged) { dragged = false; return; } select(box); });
    el.addEventListener("pointerdown", function (event) {
      // Stacked computers scroll with the finger, so touch uses select and Move here.
      if (busy || event.button || (event.pointerType === "touch" && window.matchMedia("(max-width: 900px)").matches)) return;
      dragged = false;
      var x = event.clientX, y = event.clientY, rect = el.getBoundingClientRect(), ghost = null;
      function over(e) { return nodes.find(function (node) { var r = node.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }); }
      function move(e) {
        if (!ghost) {
          if (Math.hypot(e.clientX - x, e.clientY - y) < 7) return;
          dragged = true; ghost = el.cloneNode(true); ghost.classList.add("is-ghost"); ghost.style.width = rect.width + "px"; ghost.setAttribute("aria-hidden", "true"); document.body.append(ghost); el.classList.add("is-lifted");
        }
        ghost.style.transform = "translate(" + (rect.left + e.clientX - x) + "px," + (rect.top + e.clientY - y) + "px) rotate(1.5deg)";
        var target = over(e); nodes.forEach(function (node) { node.classList.toggle("is-over", node === target && node.dataset.node !== box.node); });
      }
      function end(e) {
        window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", end); window.removeEventListener("pointercancel", end);
        nodes.forEach(function (node) { node.classList.remove("is-over"); }); el.classList.remove("is-lifted");
        if (!ghost) return;
        ghost.remove(); setTimeout(function () { dragged = false; }, 0);
        var target = e.type === "pointerup" && over(e);
        if (target && target.dataset.node !== box.node) go(box, target);
      }
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", end); window.addEventListener("pointercancel", end);
    });
  }

  function go(box, target) {
    var from = byId(box.node), same = from.dataset.chip === target.dataset.chip, area = net.getBoundingClientRect(), id = ++run;
    var a = box.el.getBoundingClientRect(), b = target.querySelector("ul").getBoundingClientRect();
    var x1 = a.left + a.width / 2 - area.left, y1 = a.top + a.height / 2 - area.top, x2 = b.left + b.width / 2 - area.left, y2 = b.top + 40 - area.top, lift = Math.abs(x2 - x1) > 40 ? 70 : 0;
    busy = true; selected = null; render(); wire.setAttribute("d", "M" + x1 + " " + y1 + " C" + x1 + " " + (y1 + lift) + " " + x2 + " " + (y2 + lift) + " " + x2 + " " + y2); net.classList.add("is-moving");
    status.textContent = "Moving " + box.name + " to " + title(target) + ": " + (same ? "the whole disk." : "files and settings, then its programs are installed again for the other processor.");
    var began = performance.now(), length = wire.getTotalLength(), time = reduce ? 1 : 1700;
    (function frame(now) {
      if (id !== run) return;
      var p = Math.min(1, Math.max(0, now - began) / time), eased = p < .5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2, point = wire.getPointAtLength(length * eased);
      packet.setAttribute("cx", point.x); packet.setAttribute("cy", point.y);
      if (p < 1) return requestAnimationFrame(frame);
      net.classList.remove("is-moving"); busy = false;
      // Like the app: the original is kept, stopped, on the computer it came from.
      var copy = { name: box.name, agent: box.agent, node: target.dataset.node };
      boxes = boxes.filter(function (item) { return !(item.stopped && item.name === box.name); }); box.stopped = true; boxes.push(copy); render(); copy.el.focus({ preventScroll: true });
      status.textContent = box.name + " now runs on " + title(target) + (same ? ". " : ", with its programs installed again. ") + "The original stays on " + title(from) + ", stopped, until you delete it.";
    })(began);
  }

  nodes.forEach(function (node) { node.querySelector(".node__here").addEventListener("click", function () { if (selected && !busy) go(selected, node); }); });
  function reset() { run++; busy = false; selected = null; net.classList.remove("is-moving"); boxes = start.map(function (box) { return Object.assign({}, box); }); status.textContent = "Three computers, one list of sandboxes."; render(); }
  document.getElementById("net-reset").addEventListener("click", reset);
  reset();
})();

/* The page cursor cannot follow the pointer into the app window: hide it there. */
(function () {
  var frame = document.querySelector(".live iframe"), cursor = document.querySelector(".cursor");
  if (!frame || !cursor) return;
  frame.addEventListener("mouseenter", function () { cursor.classList.add("is-away"); });
  frame.addEventListener("mouseleave", function () { cursor.classList.remove("is-away"); });
})();
