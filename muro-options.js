/* Shared selectors for the calendar, attendance and shipping pages. */
window.MuroOptions = (function () {
  var defaults = {
    person: ['思維','秋悅','曉慧','Naby','諾諾','番茄','安琪','Neveah'],
    event: ['休假','事假','病假','活動日-禁休','蝦皮活動'],
    shipping: ['思維','秋悅','曉慧']
  };
  var marker = '選單設定';
  var headings = {person:'人員', event:'事項', shipping:'出貨人員'};
  var reserved = {shift:[], person:['全體','全部'], event:[], shipping:['全體','全部']};

  function escape(text) {
    return String(text).replace(/[&<>"']/g, function (c) {
      return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];
    });
  }

  function fromCSV(text) {
    var rows = [], row = [], value = '', quoted = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if (c === '"' && quoted && text[i + 1] === '"') {
        value += '"';
        i++;
      } else if (c === '"') {
        quoted = !quoted;
      } else if (!quoted && c === ',') {
        row.push(value.trim());
        value = '';
      } else if (!quoted && (c === '\n' || c === '\r')) {
        if (row.length || value) rows.push(row.concat(value.trim()));
        row = [];
        value = '';
      } else {
        value += c;
      }
    }
    if (row.length || value) rows.push(row.concat(value.trim()));
    return rows;
  }

  function makeLists(rows, options) {
    // Google 的 CSV 會把日期欄中部分文字標記留空，內容欄仍會保留「成員」。
    var names = rows.filter(function (r) { return r[0] === '人員' || (!r[0] && r[2] === '成員'); }).map(function (r) { return r[1]; });
    var types = [];
    var optionNames = [];
    if (options.length && options[0][0] === '事項' && options[0][1] === '人員') {
      types = options.slice(1).map(function (r) { return r[0]; }).filter(Boolean);
      optionNames = options.slice(1).map(function (r) { return r[1]; }).filter(Boolean);
    }
    names = names.filter(function (n) { return n && reserved.person.indexOf(n) < 0; });
    if (!names.length) names = optionNames.filter(function (n) { return reserved.person.indexOf(n) < 0; });
    var initial = {
      person: names.length ? names : defaults.person,
      event: types.length ? types.concat('蝦皮活動') : defaults.event,
      shipping: defaults.shipping
    };
    var lists = {};
    Object.keys(initial).forEach(function (group) {
      lists[group] = new Map(initial[group].map(function (id) { return [id, id]; }));
    });
    lists.shift = new Map([['06:00','早班1・06:00'],['09:00','早班2・09:00'],['14:00','晚班1・14:00'],['15:00','下午・15:00'],['20:00','晚班2・20:00']]);
    var applied = new Set();
    var inactive = {shift:new Set(), person:new Set(), event:new Set(), shipping:new Set()};
    rows.forEach(function (r) {
      if ((r[0] && r[0] !== marker) || !/^muro-[\da-f-]{36}$/.test(r[1]) ||
          !Object.hasOwn(lists, r[2]) || applied.has(r[1])) return;
      try {
        var change = JSON.parse(r[3]);
        if (typeof change.id !== 'string' || typeof change.label !== 'string') return;
        lists[r[2]].set(change.id, change.label);
        if (change.inactive === true) inactive[r[2]].add(change.id);
        if (change.inactive === false) inactive[r[2]].delete(change.id);
        applied.add(r[1]);
      } catch (error) {
        // An incomplete or unrelated spreadsheet row is not a saved option.
      }
    });
    return {lists:lists, inactive:inactive, applied:applied};
  }

  function readCSV(url) {
    return fetch(url + '&t=' + Date.now(), {cache:'no-store'}).then(function (response) {
      if (!response.ok) throw new Error('試算表暫時無法讀取');
      return response.text();
    }).then(fromCSV);
  }

  function connect(config) {
    var state = makeLists([], []);
    var options = [];
    var loading;
    var ready = false;
    var notices = [];
    var optionsURL = config.csv + '&sheet=' + encodeURIComponent('選項');
    var loadLegacyOptions = readCSV(optionsURL).then(function (rows) { options = rows; }).catch(function () {});
    var dialog = document.createElement('dialog');
    dialog.className = 'muro-options-dialog';
    document.body.appendChild(dialog);
    var css = document.createElement('style');
    css.textContent = '.muro-options-link{border:0;border-radius:8px;background:#f0e8e3;color:#60394d;padding:6px 10px;font:inherit;font-size:13px;font-weight:700;cursor:pointer;margin:0 0 6px 8px}.muro-options-dialog{box-sizing:border-box;width:min(440px,calc(100% - 24px));max-height:80vh;max-height:80dvh;overflow:auto;border:0;border-radius:16px;padding:20px;background:#fffaf6;color:#33252b;font:inherit}.muro-options-dialog::backdrop{background:#26182688}.muro-options-dialog h2{font-size:18px;margin:0 0 10px}.muro-options-dialog form label{display:block;font-size:13px;font-weight:700;margin:10px 0 4px}.muro-options-row{display:flex;align-items:center;gap:8px;margin:6px 0}.muro-options-row span,.muro-options-row input{flex:1;min-width:0;overflow-wrap:anywhere}.muro-options-row input{box-sizing:border-box;border:1px solid #d6c8ce;border-radius:8px;padding:8px;font:inherit}.muro-options-dialog button{border:0;border-radius:8px;background:#eee5e8;color:#60394d;padding:8px 12px;font:inherit;font-weight:700;cursor:pointer;flex-shrink:0}.muro-options-dialog button[type=submit]{background:#633e50;color:white}.muro-options-dialog button:disabled{opacity:.55;cursor:default}.muro-options-status{min-height:1.5em;margin:8px 0;font-size:13px}';
    document.head.appendChild(css);

    function ids(group, includeInactive) {
      return Array.from(state.lists[group].keys()).filter(function (id) { return includeInactive || !state.inactive[group].has(id); });
    }
    function label(group, id) { return state.lists[group].get(id) || id; }

    function refresh() {
      if (!loading) {
        loading = Promise.all([readCSV(config.csv), loadLegacyOptions]).then(function (result) {
          var rows = result[0];
          if (!rows[0] || rows[0][0] !== '日期') throw new Error('讀不到選單設定');
          var next = makeLists(rows, options);
          var changed = Object.keys(next.lists).some(function (group) {
            return JSON.stringify(Array.from(next.lists[group])) !== JSON.stringify(Array.from(state.lists[group])) ||
              JSON.stringify(Array.from(next.inactive[group])) !== JSON.stringify(Array.from(state.inactive[group]));
          });
          state = next;
          ready = true;
          if (changed) notices.forEach(function (notify) { notify(); });
        }).finally(function () { loading = null; });
      }
      return loading;
    }

    async function save(group, id, name, inactive) {
      await refresh();
      var list = state.lists[group];
      var folded = name.toLocaleLowerCase();
      if (reserved[group].indexOf(name) >= 0 || Array.from(list).some(function (entry) {
        return entry[0] !== id && entry.some(function (value) { return value.toLocaleLowerCase() === folded; });
      })) throw new Error('已有這個名稱，請使用其他名稱。');
      if (!name || name.length > 40 || /^[=+\-@]/.test(name)) throw new Error('請輸入 1 到 40 個字，開頭請使用文字或數字。');
      if (id && list.get(id) === name && (inactive === undefined || state.inactive[group].has(id) === inactive)) return;
      var requestID = 'muro-' + crypto.randomUUID();
      await fetch(config.script, {
        method:'POST', mode:'no-cors', headers:{'Content-Type':'text/plain'},
        body:JSON.stringify({token:config.token, action:'add', date:marker, name:requestID,
          what:group, note:JSON.stringify({id:id || name, label:name, inactive:inactive})}),
        signal:AbortSignal.timeout(15000)
      });
      for (var delay of [0, 700, 1500, 3000, 5000]) {
        if (delay) await new Promise(function (resolve) { setTimeout(resolve, delay); });
        await refresh().catch(function () {});
        if (state.applied.has(requestID)) return;
      }
      throw new Error('還沒確認到儲存結果。請重新開啟選單確認，再試一次。');
    }

    function attach(buttonID, group) {
      var button = document.getElementById(buttonID);
      button.classList.add('muro-options-link');
      button.addEventListener('click', function () {
        var caption = headings[group];
        var editing = null;
        var busy = false;
        dialog.innerHTML = '<h2 id="muro-options-title">管理' + caption + '</h2><div data-options></div>' +
          '<form><label for="muro-option-name"></label><div class="muro-options-row">' +
          '<input id="muro-option-name" maxlength="40" required><button type="submit">新增</button>' +
          '<button type="button" data-reset hidden>取消編輯</button></div></form>' +
          '<p class="muro-options-status" role="status"></p><button type="button" data-close>關閉</button>';
        dialog.setAttribute('aria-labelledby','muro-options-title');
        var container = dialog.querySelector('[data-options]');
        var input = dialog.querySelector('input');
        var submit = dialog.querySelector('[type=submit]');
        var reset = dialog.querySelector('[data-reset]');
        var closing = dialog.querySelector('[data-close]');
        var status = dialog.querySelector('[role=status]');
        function showForm() {
          dialog.querySelector('label').textContent = editing ? '修改' + caption + '名稱' : '新增' + caption;
          submit.textContent = editing ? '儲存' : '新增';
          reset.hidden = !editing;
          input.value = editing ? label(group, editing) : '';
        }
        function draw() {
          container.replaceChildren();
          ids(group, true).forEach(function (id) {
            var row = document.createElement('div');
            row.className = 'muro-options-row';
            var name = document.createElement('span');
            var inactive = state.inactive[group].has(id);
            name.textContent = label(group, id) + (inactive ? '（已停用）' : '');
            var edit = document.createElement('button');
            edit.type = 'button';
            edit.textContent = '編輯';
            edit.setAttribute('aria-label','編輯' + label(group, id));
            edit.onclick = function () { editing = id; showForm(); input.focus(); };
            row.append(name, edit);
            if (group === 'person') {
              var toggle = document.createElement('button');
              toggle.type = 'button';
              toggle.textContent = inactive ? '恢復' : '停用';
              toggle.onclick = function () {
                if (!inactive && !window.confirm('從打卡與行事曆選單停用「' + label(group, id) + '」？歷史紀錄會保留。')) return;
                apply(id, label(group, id), !inactive);
              };
              row.append(toggle);
            }
            container.appendChild(row);
          });
        }
        function setBusy(value) {
          busy = value;
          dialog.querySelectorAll('button,input').forEach(function (el) {
            el.disabled = el === closing ? value : value || !ready;
          });
        }
        reset.onclick = function () { editing = null; showForm(); input.focus(); };
        closing.onclick = function () { dialog.close(); };
        dialog.oncancel = function (event) { if (busy) event.preventDefault(); };
        async function apply(id, name, inactive) {
          if (busy || !ready) return;
          status.textContent = '儲存中…';
          setBusy(true);
          try {
            await save(group, id, name, inactive);
            editing = null;
            draw();
            showForm();
            status.textContent = '已儲存，團隊共用選單已更新。';
          } catch (error) {
            status.textContent = error.message || '儲存失敗，請稍後再試。';
          } finally {
            setBusy(false);
          }
        }
        dialog.querySelector('form').onsubmit = function (event) {
          event.preventDefault();
          apply(editing, input.value.trim());
        };
        showForm();
        draw();
        setBusy(false);
        dialog.showModal();
        status.textContent = '更新選單中…';
        refresh().then(function () {
          if (!dialog.open || !status.isConnected || busy) return;
          draw();
          setBusy(false);
          status.textContent = '';
        }).catch(function () {
          if (!status.isConnected) return;
          status.textContent = '暫時讀不到共用選單。請關閉後再開啟一次。';
        });
      });
    }

    function sync() { refresh().catch(function () {}); }
    setInterval(sync, 60000);
    window.addEventListener('focus', sync);
    function saveShift(time, caption, remove) {
      if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(time)) throw new Error('請輸入有效的上班時間。');
      return save('shift', time, remove ? label('shift',time) : (caption ? caption+'・' : '')+time, remove);
    }
    return {saveShift:saveShift, load:refresh, ids:ids, label:label, attach:attach, refresh:sync, onChange:function (callback) { notices.push(callback); }};
  }

  return {connect:connect, escape:escape};
})();
