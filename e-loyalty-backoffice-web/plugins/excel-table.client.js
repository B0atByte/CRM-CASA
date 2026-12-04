/* ============================================================
   Excel-like data tables — append to the app's global script.
   Adjust WRAP to the app's table wrapper selector.

   Columns are identified by HEADER TEXT, never by index: the user can
   reorder columns and a later release can insert one in the middle, either
   of which would silently reattach saved widths to the wrong column.
   ============================================================ */
(function () {
    'use strict';

    var WRAP = '.v-data-table';  // Vuetify data-table wrapper
    var WIDTH_KEY = 'tbl.width';
    var COLS_KEY = 'tbl.columns';
    var GRIP = 6;                      // px from a header's right edge that starts a drag
    var MIN_W = 48;

    function readStore(key) { try { return JSON.parse(localStorage.getItem(key) || '{}'); } catch (e) { return {}; } }
    function writeStore(key, v) { try { localStorage.setItem(key, JSON.stringify(v)); } catch (e) { /* private mode: works, just doesn't persist */ } }

    // Stable id from header text. Duplicates get a counter suffix.
    function colId(th) {
        return (th.textContent || '').trim().replace(/\s+/g, ' ') || 'column';
    }
    function colIds(table) {
        var seen = {};
        return Array.prototype.map.call(table.tHead.rows[0].cells, function (th) {
            var id = colId(th);
            if (seen[id]) { seen[id] += 1; id += ' #' + seen[id]; } else { seen[id] = 1; }
            return id;
        });
    }

    // The page's main table: the first visible one. Tabbed pages render only
    // the open tab, so this picks the right table automatically.
    function mainTable() {
        return Array.prototype.filter.call(document.querySelectorAll(WRAP + ' table'), function (t) {
            return t.offsetParent !== null && t.tHead && t.tHead.rows.length;
        })[0];
    }

    /* ---------------- column widths (drag the right edge of a header) ---------------- */

    function widthsForPage() { return readStore(WIDTH_KEY)[location.pathname] || {}; }

    function rememberWidth(tableIdx, key, px) {
        var all = readStore(WIDTH_KEY);
        var page = all[location.pathname] || (all[location.pathname] = {});
        if (px == null) { delete page[tableIdx + ':' + key]; } else { page[tableIdx + ':' + key] = Math.round(px); }
        if (!Object.keys(page).length) { delete all[location.pathname]; }
        writeStore(WIDTH_KEY, all);
    }

    function applyWidths() {
        var saved = widthsForPage();
        Array.prototype.forEach.call(document.querySelectorAll('table'), function (table, ti) {
            Array.prototype.forEach.call(table.querySelectorAll('thead th'), function (th) {
                var px = saved[ti + ':' + colId(th)];
                if (px) { th.style.width = px + 'px'; th.style.minWidth = px + 'px'; }
                else if (th.style.width) { th.style.width = ''; th.style.minWidth = ''; }
            });
        });
    }

    function headerCell(e) { return e.target && e.target.closest ? e.target.closest('thead th') : null; }
    function nearEdge(th, x) { return th.getBoundingClientRect().right - x <= GRIP; }
    function tableIndexOf(th) {
        return Array.prototype.indexOf.call(document.querySelectorAll('table'), th.closest('table'));
    }

    document.addEventListener('mousemove', function (e) {
        if (document.body.classList.contains('col-resizing')) { return; }
        var th = headerCell(e);
        document.body.classList.toggle('col-hint', !!th && nearEdge(th, e.clientX));
    });

    document.addEventListener('mousedown', function (e) {
        var th = headerCell(e);
        if (!th || e.button !== 0 || !nearEdge(th, e.clientX)) { return; }
        e.preventDefault();
        var ti = tableIndexOf(th), startX = e.clientX, startW = th.getBoundingClientRect().width;
        document.body.classList.add('col-resizing');

        function move(ev) {
            var w = Math.max(MIN_W, startW + ev.clientX - startX);
            th.style.width = w + 'px'; th.style.minWidth = w + 'px';
        }
        function up() {
            document.removeEventListener('mousemove', move);
            document.removeEventListener('mouseup', up);
            document.body.classList.remove('col-resizing');
            rememberWidth(ti, colId(th), parseFloat(th.style.width));
        }
        document.addEventListener('mousemove', move);
        document.addEventListener('mouseup', up);
    });

    document.addEventListener('dblclick', function (e) {      // reset one column
        var th = headerCell(e);
        if (!th || !nearEdge(th, e.clientX)) { return; }
        var ti = tableIndexOf(th);
        th.style.width = ''; th.style.minWidth = '';
        rememberWidth(ti, colId(th), null);
    });

    /* ---------------- visible columns, order, profiles ---------------- */

    function pageCols() { return readStore(COLS_KEY)[location.pathname] || { active: '', profiles: {} }; }

    function savePageCols(st) {
        var all = readStore(COLS_KEY);
        if (!st.active && !Object.keys(st.profiles).length) { delete all[location.pathname]; }
        else { all[location.pathname] = st; }
        writeStore(COLS_KEY, all);
    }

    function layout(table) {
        var ids = colIds(table), st = pageCols(), p = st.profiles[st.active];
        if (!p) { return { ids: ids, order: ids.slice(), hidden: [] }; }
        // Keep only columns that still exist, then append ones the profile
        // has never seen. Never discard the profile because of a schema change.
        var order = p.order.filter(function (x) { return ids.indexOf(x) >= 0; });
        ids.forEach(function (x) { if (order.indexOf(x) < 0) { order.push(x); } });
        return { ids: ids, order: order, hidden: (p.hidden || []).filter(function (x) { return ids.indexOf(x) >= 0; }) };
    }

    function applyCols() {
        var table = mainTable();
        if (!table) { return; }
        var L = layout(table);
        var target = L.order.map(function (id) { return L.ids.indexOf(id); });
        var hide = L.hidden.map(function (id) { return L.ids.indexOf(id); });
        var rows = Array.prototype.slice.call(table.tHead.rows)
            .concat(table.tBodies.length ? Array.prototype.slice.call(table.tBodies[0].rows) : []);

        // appendChild always moves to the end, so a partial reorder corrupts the
        // row. Either the order already matches (touch nothing) or move them all.
        var sameOrder = target.every(function (from, to) { return from === to; });

        rows.forEach(function (row) {
            if (row.cells.length !== L.ids.length) { return; }   // colspan row (empty state / totals)
            var cells = Array.prototype.slice.call(row.cells);
            if (!sameOrder) { target.forEach(function (from) { row.appendChild(cells[from]); }); }
            cells.forEach(function (c, i) { c.style.display = hide.indexOf(i) >= 0 ? 'none' : ''; });
        });
    }

    /* ---------------- settings panel (on <body>, outside the framework) ---------------- */

    var panel, btn;

    function ensureUi() {
        if (btn) { return; }
        btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'colmgr-btn noprint';
        // Icon, not a word: the button floats over the page, so keep it small.
        // An icon-only button still needs title + aria-label — there is no text to read.
        btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect width="18" height="18" x="3" y="3" rx="2"/><path d="M9 3v18"/><path d="M15 3v18"/></svg>';
        btn.title = 'Show / hide / reorder columns, save as a profile';
        btn.setAttribute('aria-label', 'Columns');
        btn.onclick = function () { if (panel.hidden) { openPanel(); } else { panel.hidden = true; } };
        document.body.appendChild(btn);

        panel = document.createElement('div');
        panel.className = 'colmgr noprint';
        panel.hidden = true;
        document.body.appendChild(panel);

        document.addEventListener('mousedown', function (e) {
            if (!panel.hidden && !panel.contains(e.target) && e.target !== btn) { panel.hidden = true; }
        });
    }

    function button(label, cls, onClick) {
        var b = document.createElement('button');
        b.type = 'button'; b.textContent = label; if (cls) { b.className = cls; }
        b.onclick = onClick;
        return b;
    }

    function openPanel() {
        var table = mainTable();
        if (!table) { return; }
        var L = layout(table), st = pageCols(), names = Object.keys(st.profiles);
        panel.innerHTML = '';

        var head = document.createElement('div');
        head.className = 'colmgr-head';
        head.innerHTML = '<b>Columns</b><span class="colmgr-hint">drag to reorder</span>';
        panel.appendChild(head);

        var prof = document.createElement('div');
        prof.className = 'colmgr-prof';
        var sel = document.createElement('select');
        sel.innerHTML = '<option value="">(default — all columns)</option>' + names.map(function (n) {
            return '<option' + (n === st.active ? ' selected' : '') + '>' + n + '</option>';
        }).join('');
        sel.onchange = function () { var s = pageCols(); s.active = sel.value; savePageCols(s); applyCols(); openPanel(); };
        prof.appendChild(sel);
        // two taps instead of window.confirm: browser dialogs ignore the app's font and theme
        var del = button('Delete', 'secondary', function () {
            var s = pageCols();
            if (!s.active) { return; }
            if (del.dataset.armed !== '1') {
                del.dataset.armed = '1'; del.textContent = 'Confirm delete'; del.className = 'danger';
                setTimeout(function () { del.dataset.armed = ''; del.textContent = 'Delete'; del.className = 'secondary'; }, 3000);
                return;
            }
            delete s.profiles[s.active]; s.active = '';
            savePageCols(s); applyCols(); openPanel();
        });
        del.disabled = !st.active;
        prof.appendChild(del);
        panel.appendChild(prof);

        var list = document.createElement('div');
        list.className = 'colmgr-list';
        L.order.forEach(function (id) {
            var item = document.createElement('label');
            item.className = 'colmgr-item';
            item.draggable = true;
            item.dataset.id = id;
            var cb = document.createElement('input');
            cb.type = 'checkbox';
            cb.checked = L.hidden.indexOf(id) < 0;
            var span = document.createElement('span');
            span.textContent = id;
            item.appendChild(cb); item.appendChild(span);
            item.addEventListener('dragstart', function () { item.classList.add('drag'); });
            item.addEventListener('dragend', function () { item.classList.remove('drag'); });
            item.addEventListener('dragover', function (ev) {
                ev.preventDefault();
                var src = list.querySelector('.drag');
                if (!src || src === item) { return; }
                var after = ev.clientY > item.getBoundingClientRect().top + item.offsetHeight / 2;
                list.insertBefore(src, after ? item.nextSibling : item);
            });
            list.appendChild(item);
        });
        panel.appendChild(list);

        function current() {
            var items = Array.prototype.slice.call(list.querySelectorAll('.colmgr-item'));
            return {
                order: items.map(function (i) { return i.dataset.id; }),
                hidden: items.filter(function (i) { return !i.querySelector('input').checked; })
                    .map(function (i) { return i.dataset.id; })
            };
        }

        var foot = document.createElement('div');
        foot.className = 'colmgr-foot';
        foot.appendChild(button('Apply', '', function () {
            var s = pageCols(), name = s.active || '(custom)';
            s.profiles[name] = current(); s.active = name;
            savePageCols(s); applyCols(); panel.hidden = true;
        }));
        // inline name field instead of window.prompt
        var nameRow = document.createElement('div');
        nameRow.className = 'colmgr-name';
        nameRow.hidden = true;
        var nameInput = document.createElement('input');
        nameInput.placeholder = 'Profile name';
        nameInput.value = st.active || '';
        nameInput.setAttribute('aria-label', 'Profile name');
        function saveProfile() {
            var name = nameInput.value.trim();
            if (!name) { nameInput.focus(); return; }
            var s = pageCols();
            s.profiles[name] = current(); s.active = name;
            savePageCols(s); applyCols(); openPanel();
        }
        nameInput.onkeydown = function (ev) { if (ev.key === 'Enter') { saveProfile(); } if (ev.key === 'Escape') { nameRow.hidden = true; } };
        nameRow.appendChild(nameInput);
        nameRow.appendChild(button('Save', '', saveProfile));
        foot.appendChild(button('Save as profile…', 'secondary', function () {
            nameRow.hidden = !nameRow.hidden;
            if (!nameRow.hidden) { nameInput.focus(); nameInput.select(); }
        }));
        foot.appendChild(button('Reset', 'secondary', function () {
            var s = pageCols(); s.active = ''; savePageCols(s); location.reload();
        }));
        panel.appendChild(foot);
        panel.appendChild(nameRow);

        panel.hidden = false;
    }

    /* ---------------- re-apply after the framework re-renders ---------------- */

    function refresh() {
        ensureUi();
        var has = !!mainTable();
        btn.style.display = has ? '' : 'none';
        if (!has) { panel.hidden = true; return; }
        applyCols();
        applyWidths();
    }

    // Observe childList only — observing attributes would let our own style
    // writes retrigger the observer forever.
    var pending = 0;
    new MutationObserver(function () {
        if (document.body.classList.contains('col-resizing')) { return; }   // mid-drag
        if (panel && !panel.hidden) { return; }                            // user is editing settings
        clearTimeout(pending);
        pending = setTimeout(refresh, 80);
    }).observe(document.body, { childList: true, subtree: true });

    document.addEventListener('DOMContentLoaded', refresh);
    refresh();
})();
