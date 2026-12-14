(() => {
  const api = window.MURO_SHAPEWEAR_EXAM_API;
  const $ = id => document.getElementById(id);
  const openForm = $('open-form');
  const examForm = $('exam-form');
  const result = $('result');
  const questions = $('questions');
  const topics = {
    0: '述品骨架', 1: '塑身是怎麼做到修飾的？', 2: '品質觀察與示範',
    3: '壓力等級怎麼講', 4: '她的困擾 → 對應哪個結構', 5: '尺寸怎麼帶',
    6: '穿著不適怎麼提醒', 7: '從塑身搭到外穿', 8: '保養與穿著習慣', R: '合規紅線',
  };
  const title = document.title;
  const languageButtons = [...document.querySelectorAll('[data-language]')];
  const languageKey = 'muroshapelang';
  const traditional = '來個側儲內兩則動務勢勻協員問啟單嘗圍團場壓實寬將對層幾強彈彎從復悅憑應捲撐擇數斷時暫曉會條構檢沒測湊滌瀏為無狀現環當疊矯確碼稱範紅級紹組結綜維網線縫縮績織繼續纖脫與著處規覽觀訊試該認語說調請諾講證識變讓貼資賣質軟較輕輪輸轉這連進過選邊鐘長開間隊際隨雙雜離頁項順頭題顯飾驗鬆麼點屬於後錯號階討還劃區擬擾帶註機適養習慣覺達據週剛醫療標圍緊彈級纖攤陰掛輕顯駝脹圍晾裡擇';
  const simplified = '来个侧储内两则动务势匀协员问启单尝围团场压实宽将对层几强弹弯从复悦凭应卷撑择数断时暂晓会条构检没测凑涤浏为无状现环当叠矫确码称范红级绍组结综维网线缝缩绩织继续纤脱与着处规览观讯试该认语说调请诺讲证识变让贴资卖质软较轻轮输转这连进过选边钟长开间队际随双杂离页项顺头题显饰验松么点属于后错号阶讨还划区拟扰带注机适养习惯觉达据周刚医疗标围紧弹级纤摊阴挂轻显驼胀围晾里择';
  const simplifiedCharacters = new Map([...traditional].map((char, index) => [char, simplified[index]]));
  let language = 'hant';
  let attempt = null;

  function translate(value) {
    if (language === 'hant') return value;
    // Translate Taiwan-specific expressions before converting individual characters.
    const phrasing = value.replaceAll('回覆', '回复').replaceAll('回復', '恢复');
    return [...phrasing].map(char => simplifiedCharacters.get(char) ?? char).join('');
  }

  function setText(node, value) {
    node.dataset.traditional = value;
    node.textContent = translate(value);
  }

  function setLanguage(value) {
    language = value === 'hans' ? 'hans' : 'hant';
    document.documentElement.lang = language === 'hans' ? 'zh-Hans' : 'zh-Hant';
    document.title = translate(title);
    document.querySelectorAll('[data-traditional]').forEach(node => {
      node.textContent = translate(node.dataset.traditional);
    });
    languageButtons.forEach(button => {
      button.setAttribute('aria-pressed', String(button.dataset.language === language));
    });
    try { localStorage.setItem(languageKey, language); } catch { /* Language still works in this tab. */ }
  }

  function create(tag, value) {
    const node = document.createElement(tag);
    setText(node, value);
    return node;
  }

  function showStages(stages) {
    if (!Array.isArray(stages)) return;
    const field = openForm.elements.exam;
    stages.forEach(({ exam, open }) => {
      setText($('stage-status-' + exam), open ? '開放中' : '尚未開放');
      const option = field.querySelector('[value="' + exam + '"]');
      if (option) option.disabled = !open;
    });
    if (field.selectedOptions[0]?.disabled) {
      field.value = [...field.options].find(option => !option.disabled)?.value ?? '';
    }
  }

  async function request(data) {
    const response = await fetch(api, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
      body: JSON.stringify(data),
    });
    if (!response.ok) throw new Error('測驗服務暫時無法連線，請稍後重試。');
    const payload = await response.json();
    if (payload.error) throw new Error(payload.error);
    return payload;
  }

  function savedKey(name, exam) {
    return 'muro-shapewear-exam-2026-12-11:' + exam + ':' + name;
  }

  function showResult(payload) {
    setText($('result-details'), attempt.name + '｜第 ' + attempt.exam + ' 次');
    $('score').textContent = payload.score + ' / 100';
    const complianceTotal = attempt.exam === 3 ? 6 : 3;
    setText($('compliance'), '合規紅線答對 ' + payload.compliance + ' / ' + complianceTotal + ' 題');
    const review = payload.review || [];
    const wrong = $('wrong-questions');
    wrong.hidden = !review.some(question => question.wrong !== null);
    const numbers = review.flatMap((question, index) => question.wrong ? [index + 1] : []);
    setText(wrong, numbers.length ? '答錯題號：第 ' + numbers.join('、') + ' 題'
      : review.some(question => question.exempt) ? '沒有扣分題' : '全部答對');
    $('review').hidden = !review.length;
    $('review-items').replaceChildren(...review.map((question, index) => {
      const item = document.createElement('div');
      item.className = 'review-item';
      item.append(create('h4', (index + 1) + '．' + question.prompt));
      if (question.selected !== null) {
        const status = question.exempt ? '免扣分' : question.wrong ? '答錯' : '答對';
        const selected = create('p', status + '｜你選：' + question.selected);
        if (question.wrong) selected.className = 'review-wrong';
        item.append(selected);
      }
      item.append(create('p', '正確答案：' + question.correct));
      return item;
    }));
    openForm.hidden = true;
    examForm.hidden = true;
    result.hidden = false;
    questions.replaceChildren();
    $('result-heading').focus();
  }

  function updateProgress() {
    setText($('progress'), '已作答 ' + questions.querySelectorAll(':checked').length + ' / ' + attempt.total + ' 題');
  }

  function showExam(payload) {
    setText($('exam-heading'), '第 ' + attempt.exam + ' 次塑身測驗');
    attempt.total = payload.questions.length;
    setText($('exam-details'), attempt.name + '｜單選，每題 ' + (100 / attempt.total) + ' 分');
    questions.replaceChildren(...payload.questions.flatMap((question, index) => {
      const group = document.createElement('fieldset');
      group.append(create('legend', (index + 1) + '．' + question.prompt));
      question.options.forEach((option, position) => {
        const label = document.createElement('label');
        label.className = 'option';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'q' + index;
        input.value = position;
        input.required = true;
        input.checked = attempt.draft[index] === position;
        label.append(input, create('span', 'ABCD'[position] + '．' + option));
        group.append(label);
      });
      if (payload.questions[index - 1]?.chapter === question.chapter) return [group];
      const topic = create('h3', topics[question.chapter]);
      topic.className = 'topic';
      return [topic, group];
    }));
    openForm.hidden = true;
    examForm.hidden = false;
    updateProgress();
    $('exam-heading').focus();
  }

  function back() {
    attempt = null;
    questions.replaceChildren();
    examForm.hidden = true;
    result.hidden = true;
    setText($('submit-status'), '');
    setText($('open-status'), '');
    openForm.hidden = false;
    openForm.elements.name.focus();
  }

  openForm.addEventListener('submit', async event => {
    event.preventDefault();
    if (!api) return;
    const button = openForm.querySelector('[type=submit]');
    const name = openForm.elements.name.value;
    const exam = Number(openForm.elements.exam.value);
    const password = openForm.elements.password.value;
    button.disabled = true;
    setText($('open-status'), '');
    try {
      const key = savedKey(name, exam);
      const token = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, token);
      const payload = await request({ action: 'open', name, exam, password, token });
      const draftKey = key + ':draft';
      const versionKey = key + ':paper';
      const draft = JSON.parse(localStorage.getItem(draftKey) || '[]');
      if (exam === 1 && payload.paperVersion && localStorage.getItem(versionKey) !== payload.paperVersion) {
        draft[1] = null;
        localStorage.setItem(draftKey, JSON.stringify(draft));
      }
      if (payload.paperVersion) localStorage.setItem(versionKey, payload.paperVersion);
      attempt = { name, exam, token, key, draft, paperVersion: payload.paperVersion };
      openForm.elements.password.value = '';
      if ('score' in payload) showResult(payload);
      else showExam(payload);
    } catch (error) {
      setText($('open-status'), error instanceof TypeError ? '無法連線，請確認網路後再試。' : error.message);
    } finally {
      button.disabled = false;
    }
  });

  examForm.addEventListener('change', event => {
    const { name, value } = event.target;
    if (!/^q\d+$/.test(name)) return;
    attempt.draft[Number(name.slice(1))] = Number(value);
    try {
      localStorage.setItem(attempt.key + ':draft', JSON.stringify(attempt.draft));
    } catch {
      setText($('submit-status'), '瀏覽器暫時無法儲存草稿，請在本頁完成交卷。');
    }
    updateProgress();
  });

  examForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = examForm.querySelector('[type=submit]');
    const leave = $('leave');
    const { name, exam, token, key, paperVersion, total } = attempt;
    const form = new FormData(examForm);
    const answers = Array.from({ length: total }, (_, index) => form.get('q' + index));
    if (answers.includes(null)) {
      setText($('submit-status'), '請答完 ' + total + ' 題後再交卷。');
      return;
    }
    submit.disabled = true;
    leave.disabled = true;
    setText($('submit-status'), '');
    try {
      const payload = await request({ action: 'submit', name, exam, token, paperVersion, answers: answers.map(Number) });
      showResult(payload);
      try { localStorage.removeItem(key + ':draft'); } catch { /* The score is already recorded. */ }
    } catch (error) {
      setText($('submit-status'), error instanceof TypeError ? '無法連線，請確認網路後再按一次交卷。' : error.message);
    } finally {
      submit.disabled = false;
      leave.disabled = false;
    }
  });

  $('leave').addEventListener('click', back);
  $('restart').addEventListener('click', back);
  document.querySelectorAll('[data-i18n]').forEach(node => setText(node, node.textContent.trim()));
  languageButtons.forEach(button => {
    button.addEventListener('click', () => setLanguage(button.dataset.language));
  });
  try { language = localStorage.getItem(languageKey) ?? language; } catch { /* Use Traditional Chinese by default. */ }
  setLanguage(language);
  if (!api) {
    openForm.querySelector('[type=submit]').disabled = true;
    setText($('open-status'), '測驗尚未開放，請等主管通知。');
  } else {
    request({ action: 'stages' }).then(payload => showStages(payload.stages)).catch(() => {
      // Keep the default first-stage entry usable if the status check fails.
    });
  }
})();
