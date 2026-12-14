/* sourceport.net — site.js
   1. Code blocks: filename captions and copy buttons
   2. Scrollable tables
   3. Permalink anchors on h2/h3
   4. littlefoot footnotes (only on pages that have footnotes; see _includes/head.html)
   With JS off, everything still reads fine: plain code blocks, plain
   headings and a normal footnote list at the end of the post. */

(function () {
  "use strict";

  var LANG_NAMES = {
    python: "Python", py: "Python", go: "Go", ruby: "Ruby", rb: "Ruby",
    console: "Terminal", "shell-session": "Terminal",
    shell: "Shell", sh: "Shell", bash: "Bash", zsh: "Zsh",
    yaml: "YAML", yml: "YAML", json: "JSON", toml: "TOML", ini: "INI",
    html: "HTML", xml: "XML", css: "CSS", javascript: "JavaScript", js: "JavaScript",
    sql: "SQL", diff: "Diff", dockerfile: "Dockerfile", docker: "Dockerfile",
    hcl: "HCL", terraform: "Terraform", nginx: "nginx", c: "C", objc: "Objective-C",
    plaintext: "", text: ""
  };

  function ready(fn) {
    if (document.readyState !== "loading") fn();
    else document.addEventListener("DOMContentLoaded", fn);
  }

  function langOf(el) {
    var m = (el.className || "").match(/language-([\w-]+)/);
    return m ? m[1] : "";
  }

  /* 1. Code blocks ------------------------------------------------------- */
  function enhanceCode() {
    document.querySelectorAll(".prose pre").forEach(function (pre) {
      // Rouge:   <div class="language-x highlighter-rouge" data-file="…"><div class="highlight"><pre>
      // Liquid:  <figure class="highlight"><pre><code class="language-x">
      // By hand: <figure class="code"><figcaption>…</figcaption><pre>
      var host = pre.closest(".highlighter-rouge, figure.highlight, figure.code");
      if (!host) {
        host = document.createElement("div");
        host.className = "codeblock";
        pre.parentNode.insertBefore(host, pre);
        host.appendChild(pre);
      }
      if (host.querySelector(".copy-btn")) return;

      var code = pre.querySelector("code") || pre;
      var lang = langOf(host) || langOf(code);

      // Caption bar when the block has a filename:
      //   ```python
      //   …
      //   ```
      //   {: data-file="pam5_toy.py"}
      var file = host.getAttribute("data-file");
      if (file && !host.matches("figure.code")) {
        var cap = document.createElement("div");
        cap.className = "code-caption";
        var f = document.createElement("span");
        f.className = "file";
        f.textContent = file;
        cap.appendChild(f);
        var name = LANG_NAMES.hasOwnProperty(lang) ? LANG_NAMES[lang] : lang;
        if (name) {
          var l = document.createElement("span");
          l.className = "lang";
          l.textContent = name;
          cap.appendChild(l);
        }
        host.insertBefore(cap, host.firstChild);
        host.classList.add("has-caption");
      }

      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Copy";
      btn.setAttribute("aria-label", "Copy code to clipboard");
      btn.addEventListener("click", function () {
        var text = copyText(code, lang);
        var done = function (label) {
          btn.textContent = label;
          btn.classList.add("is-done");
          setTimeout(function () {
            btn.textContent = "Copy";
            btn.classList.remove("is-done");
          }, 1600);
        };
        if (navigator.clipboard && window.isSecureContext) {
          navigator.clipboard.writeText(text).then(
            function () { done("Copied"); },
            function () { selectNode(code); done("Selected"); }
          );
        } else {
          selectNode(code);
          done("Selected");
        }
      });
      host.appendChild(btn);
    });
  }

  /* In ```console blocks, copy only the commands: lines that start with a
     prompt, with the prompt removed. Everything else copies as-is. */
  function copyText(code, lang) {
    var raw = code.innerText.replace(/\n$/, "");
    if (lang === "console" || lang === "shell-session") {
      var cmds = raw.split("\n")
        .filter(function (line) { return /^\s*[$#%]\s/.test(line); })
        .map(function (line) { return line.replace(/^\s*[$#%]\s/, ""); });
      if (cmds.length) return cmds.join("\n");
    }
    return raw;
  }

  function selectNode(node) {
    var range = document.createRange();
    range.selectNodeContents(node);
    var sel = window.getSelection();
    sel.removeAllRanges();
    sel.addRange(range);
  }

  /* 2. Tables: wrap so wide ones scroll sideways instead of breaking the page */
  function wrapTables() {
    document.querySelectorAll(".prose > table").forEach(function (t) {
      var w = document.createElement("div");
      w.className = "table-wrap" + (t.classList.contains("wide") ? " wide" : "");
      t.parentNode.insertBefore(w, t);
      w.appendChild(t);
    });
  }

  /* 3. Heading anchors (kramdown already gives headings ids) */
  function addHeadingAnchors() {
    document.querySelectorAll(".prose h2[id], .prose h3[id]").forEach(function (h) {
      if (h.querySelector(".heading-anchor") || h.closest(".post-list")) return;
      var a = document.createElement("a");
      a.className = "heading-anchor";
      a.href = "#" + h.id;
      a.textContent = "#";
      a.setAttribute("aria-label", "Link to this section");
      h.insertBefore(a, h.firstChild);
    });
  }

  /* 4. littlefoot ------------------------------------------------------- */
  function initFootnotes() {
    var lf = window.littlefoot;
    if (!lf) return;
    var init = lf.littlefoot || lf.default || lf;
    if (typeof init !== "function") return;

    init({
      activateOnHover: false,      // click/tap to open
      dismissOnDocumentTouch: true,
      activateDelay: 0,     // was 100 ms
      dismissDelay: 150,    // was 500 ms
      allowMultiple: false,
      // A numbered pill instead of littlefoot's default ellipsis
      buttonTemplate:
        '<button aria-label="Footnote <% number %>" class="littlefoot__button"' +
        ' id="<% reference %>" title="See footnote <% number %>"><% number %></button>'
    });

    // littlefoot hides each footnote <li>; hide the now-empty list too,
    // so the rule above it doesn't hang there. (It still prints.)
    document.querySelectorAll(".footnotes").forEach(function (box) {
      var items = box.querySelectorAll("li");
      var allHidden = items.length && Array.prototype.every.call(items, function (li) {
        return li.classList.contains("littlefoot--print");
      });
      if (allHidden) box.classList.add("littlefoot--print");
    });
  }

  ready(function () {
    addHeadingAnchors();
    enhanceCode();
    wrapTables();
    initFootnotes();
  });
})();
