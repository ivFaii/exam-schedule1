/* وضع المشرف: دخول بكلمة السر + تعديل النصوص مباشرة + حفظ ونشر عبر GitHub */
(function () {
  // SHA-256 لكلمة السر (لا تُخزَّن بنصها الصريح)
  var HASH = "7c946f3abc2ed00f33ce257ab5efbb209e1fa0e1ed48e4ad5cc2e00657a652f6";
  var FILE = document.body.getAttribute("data-file") || "index.html";
  var EDITABLE = ".dy b,.dy small,.pd small,.pd .pr,.c b,.c small,.c .q,.hh b,.hh i,.hc,.nm,.lgd .pr,.lgd div span:last-child,.sub,.ft";
  var isHome = FILE === "index.html";
  var $ = function (s, r) { return (r || document).querySelector(s); };

  // ---------- تنسيق ----------
  var st = document.createElement("style");
  st.textContent =
    "#lk{position:fixed;left:12px;bottom:max(12px,env(safe-area-inset-bottom,0px));z-index:50;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.22);color:#fff;font-size:17px;cursor:pointer}" +
    "#adb{position:fixed;inset-inline:0;bottom:0;z-index:60;display:flex;gap:8px;justify-content:center;flex-wrap:wrap;padding:10px 10px max(10px,env(safe-area-inset-bottom,0px));background:rgba(15,58,107,.96);font-family:inherit}" +
    "#adb button,.mb button{font:inherit;font-weight:800;font-size:14px;border:0;border-radius:999px;padding:8px 16px;cursor:pointer;background:#fff;color:#2a5bc4}" +
    "#adb button.on{background:#ffe27a;color:#0f3a6b}#adb button.sv{background:#2f8f46;color:#fff}#adb button:disabled{opacity:.6}" +
    ".edm [contenteditable]{outline:1.5px dashed #e0b400;outline-offset:2px;border-radius:6px;cursor:text}" +
    ".mb{position:fixed;inset:0;z-index:100;background:rgba(0,0,0,.5);display:grid;place-items:center;padding:16px;font-family:inherit}" +
    ".mb>div{background:#fff;border-radius:22px;padding:22px 20px;width:min(380px,100%);color:#0f3a6b;display:grid;gap:10px}" +
    ".mb h3{font-size:18px;font-weight:800}.mb p{font-size:13px;color:#4a6a8c;line-height:1.6}" +
    ".mb input{font:inherit;border:2px solid #dbe6fa;border-radius:12px;padding:9px 12px;width:100%;direction:ltr;text-align:left}" +
    ".mb .r{display:flex;gap:8px;justify-content:flex-end}.mb .x{background:#e8eef9!important}" +
    ".mb .er{color:#c0392b;font-weight:700;font-size:13px;min-height:1em}" +
    "#toast{position:fixed;left:50%;transform:translateX(-50%);bottom:84px;z-index:120;background:#0f3a6b;color:#fff;font-weight:700;padding:10px 18px;border-radius:999px;font-size:14px;max-width:92vw;text-align:center}" +
    "@media print{#lk,#adb,#toast{display:none!important}}";
  document.head.appendChild(st);

  function toast(t, ms) {
    var o = $("#toast"); if (o) o.remove();
    var d = document.createElement("div"); d.id = "toast"; d.textContent = t; document.body.appendChild(d);
    if (ms !== 0) setTimeout(function () { d.remove(); }, ms || 3500);
  }

  // نافذة إدخال بسيطة
  function ask(title, note, fields, okText) {
    return new Promise(function (res) {
      var m = document.createElement("div"); m.className = "mb";
      var h = "<div><h3>" + title + "</h3>" + (note ? "<p>" + note + "</p>" : "");
      fields.forEach(function (f, i) { h += '<input id="f' + i + '" type="' + (f.type || "text") + '" placeholder="' + f.ph + '" value="' + (f.val || "") + '" autocomplete="off">'; });
      h += '<div class="er"></div><div class="r"><button class="x" type="button">إلغاء</button><button class="ok" type="button">' + (okText || "موافق") + "</button></div></div>";
      m.innerHTML = h; document.body.appendChild(m);
      var first = $("input", m); if (first) first.focus();
      function done(v) { m.remove(); res(v); }
      $(".x", m).onclick = function () { done(null); };
      $(".ok", m).onclick = function () {
        done(fields.map(function (_, i) { return $("#f" + i, m).value.trim(); }));
      };
      m.addEventListener("keydown", function (e) { if (e.key === "Enter") $(".ok", m).click(); if (e.key === "Escape") done(null); });
    });
  }

  async function sha(s) {
    var b = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s));
    return Array.from(new Uint8Array(b)).map(function (x) { return x.toString(16).padStart(2, "0"); }).join("");
  }

  // ---------- زر القفل ----------
  var lk = document.createElement("button");
  lk.id = "lk"; lk.type = "button"; lk.title = "دخول المشرف"; lk.textContent = "🔒";
  document.body.appendChild(lk);

  lk.onclick = async function () {
    if (sessionStorage.getItem("adm") === "1") return showBar();
    var tries = 0;
    while (tries < 3) {
      var v = await ask("دخول المشرف", "", [{ ph: "كلمة السر", type: "password" }], "دخول");
      if (!v) return;
      var ok = false;
      try { ok = (await sha(v[0])) === HASH; } catch (e) { toast("المتصفح لا يدعم التحقق، افتح الموقع عبر https"); return; }
      if (ok) { sessionStorage.setItem("adm", "1"); return showBar(); }
      tries++; toast("كلمة السر غير صحيحة");
    }
  };

  // ---------- شريط المشرف ----------
  var editing = false;
  function showBar() {
    if ($("#adb")) return;
    lk.style.display = "none";
    var b = document.createElement("div"); b.id = "adb";
    b.innerHTML = (isHome ? "" : '<button id="ed" type="button">✏️ وضع التعديل</button><button id="sv" class="sv" type="button">💾 حفظ ونشر</button>') +
      '<button id="tk" type="button">🔑 ربط GitHub</button><button id="lo" type="button">خروج</button>';
    document.body.appendChild(b);
    if (isHome) toast("تم الدخول — افتح أحد الجدولين للتعديل");
    if (!isHome) {
      $("#ed").onclick = function () { setEdit(!editing); };
      $("#sv").onclick = save;
    }
    $("#tk").onclick = function () { getCfg(true); };
    $("#lo").onclick = function () {
      if (editing && !confirm("توجد تعديلات غير محفوظة قد تضيع. هل تريد الخروج؟")) return;
      sessionStorage.removeItem("adm"); location.reload();
    };
  }

  function setEdit(on) {
    editing = on;
    document.body.classList.toggle("edm", on);
    var e = $("#ed"); if (e) { e.classList.toggle("on", on); e.textContent = on ? "✔ إنهاء التعديل" : "✏️ وضع التعديل"; }
    document.querySelectorAll(EDITABLE).forEach(function (el) {
      if (on) {
        el.setAttribute("contenteditable", "plaintext-only");
        if (el.contentEditable !== "plaintext-only") el.setAttribute("contenteditable", "true");
        el.setAttribute("spellcheck", "false");
      } else { el.removeAttribute("contenteditable"); el.removeAttribute("spellcheck"); }
    });
    if (on) toast("اضغط على أي نص لتعديله، ثم اضغط «حفظ ونشر»", 4500);
  }

  // ---------- GitHub ----------
  function detectRepo() {
    var h = location.hostname, p = location.pathname.split("/")[1] || "";
    if (/\.github\.io$/.test(h)) {
      var o = h.split(".")[0];
      return o + "/" + (p && !/\.html?$/.test(p) ? p : o + ".github.io");
    }
    return "";
  }
  async function getCfg(force) {
    var tok = localStorage.getItem("ghtok"), repo = localStorage.getItem("ghrepo") || detectRepo();
    if (tok && repo && !force) return { tok: tok, repo: repo };
    var v = await ask("ربط GitHub",
      "للنشر أنشئ Fine-grained token على نفس المستودع بصلاحية Contents: Read and write. يُحفظ في هذا الجهاز فقط.",
      [{ ph: "owner/repo  مثال: fadi/exams", val: repo }, { ph: "GitHub token", type: "password", val: "" }], "حفظ");
    if (!v || !v[0] || (!v[1] && !tok)) return null;
    localStorage.setItem("ghrepo", v[0]); if (v[1]) localStorage.setItem("ghtok", v[1]);
    toast("تم حفظ الربط على هذا الجهاز");
    return { tok: v[1] || tok, repo: v[0] };
  }
  function b64enc(s) { return btoa(unescape(encodeURIComponent(s))); }
  function b64dec(s) { return decodeURIComponent(escape(atob(s.replace(/\s/g, "")))); }

  function serialize() {
    var parts = [];
    ["tb", "lgd"].forEach(function (c) {
      var n = $("." + c).cloneNode(true);
      n.querySelectorAll("[contenteditable]").forEach(function (e) { e.removeAttribute("contenteditable"); e.removeAttribute("spellcheck"); });
      n.querySelectorAll(".on,.mine").forEach(function (e) { e.classList.remove("on", "mine"); });
      n.querySelectorAll("[class='']").forEach(function (e) { e.removeAttribute("class"); });
      parts.push(n.outerHTML);
    });
    return parts.join("\n  ");
  }

  async function save() {
    var cfg = await getCfg(false); if (!cfg) return;
    var sel = $("#who"); if (sel && sel.value) { sel.value = ""; sel.onchange && sel.onchange(); }
    var d = new Date().toLocaleDateString("ar-SA-u-nu-arab-ca-gregory", { day: "numeric", month: "long", year: "numeric" });
    var ft = $(".ft"); if (ft) ft.textContent = "آخر تحديث: " + d;
    var body = serialize();
    var btn = $("#sv"); btn.disabled = true; btn.textContent = "جارٍ النشر…";
    var api = "https://api.github.com/repos/" + cfg.repo + "/contents/" + FILE;
    var H = { Authorization: "Bearer " + cfg.tok, Accept: "application/vnd.github+json" };
    try {
      var r = await fetch(api + "?t=" + Date.now(), { headers: H, cache: "no-store" });
      if (r.status === 401 || r.status === 403) throw new Error("التوكن غير صالح أو بلا صلاحية. اضغط «ربط GitHub» وأعد إدخاله.");
      if (r.status === 404) throw new Error("لم أجد الملف في المستودع " + cfg.repo + ". تحقق من الاسم.");
      if (!r.ok) throw new Error("تعذّر قراءة الملف (" + r.status + ")");
      var j = await r.json(), txt = b64dec(j.content);
      var a = txt.indexOf("<!--TB-->"), z = txt.indexOf("<!--/TB-->");
      if (a < 0 || z < a) throw new Error("علامات الجدول مفقودة في الملف.");
      txt = txt.slice(0, a + 9) + body + txt.slice(z);
      txt = txt.replace(/(<div class="ft">آخر تحديث: )[^<]*/, "$1" + d);
      var p = await fetch(api, {
        method: "PUT", headers: H,
        body: JSON.stringify({ message: "تحديث " + FILE + " من وضع المشرف", content: b64enc(txt), sha: j.sha })
      });
      if (p.status === 409 || p.status === 422) throw new Error("الملف تغيّر في GitHub. حدّث الصفحة وأعد المحاولة.");
      if (!p.ok) throw new Error("فشل الحفظ (" + p.status + ")");
      setEdit(false);
      toast("تم الحفظ ✓ — يظهر للجميع خلال دقيقة تقريباً", 6000);
    } catch (e) { toast(e.message || "حدث خطأ أثناء الحفظ", 7000); }
    btn.disabled = false; btn.textContent = "💾 حفظ ونشر";
  }

  if (sessionStorage.getItem("adm") === "1") showBar();
})();
