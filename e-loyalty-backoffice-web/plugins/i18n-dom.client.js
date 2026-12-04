// Whole-app bilingual layer (TH <-> EN) via a single dictionary, no per-file edits.
// Translates exact text nodes on language switch and re-applies after Vue re-renders.
// Limitation: only strings present in configs/i18n-dict.js; DB/content text stays as entered.
import DICT from "~/configs/i18n-dict";

export default ({ app, store }, inject) => {
  if (typeof window === "undefined") return;

  var toEN = {}; // th -> en
  var toTH = {}; // en -> th
  DICT.forEach(function (p) {
    if (p.th && p.en) {
      if (!(p.th in toEN)) toEN[p.th] = p.en;
      if (!(p.en in toTH)) toTH[p.en] = p.th;
    }
  });

  var lang = "th";
  try { lang = localStorage.getItem("ui-lang") || "th"; } catch (e) {}

  function map() { return lang === "en" ? toEN : toTH; }

  var applying = false;
  function translate(root) {
    var m = map();
    applying = true;
    try {
      var walker = document.createTreeWalker(root || document.body, NodeFilter.SHOW_TEXT, null, false);
      var node;
      while ((node = walker.nextNode())) {
        var raw = node.nodeValue;
        if (!raw) continue;
        var key = raw.trim();
        if (!key) continue;
        if (Object.prototype.hasOwnProperty.call(m, key)) {
          var lead = raw.match(/^\s*/)[0];
          var tail = raw.match(/\s*$/)[0];
          node.nodeValue = lead + m[key] + tail;
        }
      }
    } finally { applying = false; }
  }

  function setLang(next) {
    if (next === lang) return;
    lang = next;
    try { localStorage.setItem("ui-lang", lang); } catch (e) {}
    // translate in place with the new direction; both maps are present, so
    // text already switched the other way switches back cleanly. No reload.
    translate(document.body);
  }

  // expose to the header switcher
  inject("uiLang", { get: function () { return lang; }, set: setLang });
  window.__setUiLang = setLang;

  // Translate the moment new content is inserted — synchronously, before the
  // browser paints — so a new page never flashes its source language first.
  function run() { if (!applying) translate(document.body); }
  new MutationObserver(function (records) {
    if (applying) return;
    for (var i = 0; i < records.length; i++) {
      var added = records[i].addedNodes;
      for (var j = 0; j < added.length; j++) {
        var n = added[j];
        if (n.nodeType === 1) translate(n);            // element subtree
        else if (n.nodeType === 3) {                    // bare text node
          var m = map(), k = (n.nodeValue || "").trim();
          if (k && Object.prototype.hasOwnProperty.call(m, k)) {
            var lead = n.nodeValue.match(/^\s*/)[0], tail = n.nodeValue.match(/\s*$/)[0];
            applying = true; n.nodeValue = lead + m[k] + tail; applying = false;
          }
        }
      }
    }
  }).observe(document.body, { childList: true, subtree: true });

  if (document.readyState !== "loading") run();
  document.addEventListener("DOMContentLoaded", run);
};
