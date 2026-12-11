(() => {
  const api = window.MURO_SHAPEWEAR_EXAM_API;
  const $ = id => document.getElementById(id);
  const openForm = $('open-form');
  const examForm = $('exam-form');
  const result = $('result');
  const questions = $('questions');
  const topics = { 0: '述品骨架', 1: '塑身是怎麼做到修飾的？', 2: '品質觀察與示範', R: '合規紅線' };
  let attempt = null;

  function create(tag, value) {
    const node = document.createElement(tag);
    node.textContent = value;
    return node;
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
    $('result-details').textContent = attempt.name + '｜第 ' + attempt.exam + ' 次';
    $('score').textContent = payload.score + ' / 100';
    $('compliance').textContent = '合規紅線答對 ' + payload.compliance + ' / 3 題';
    openForm.hidden = true;
    examForm.hidden = true;
    result.hidden = false;
    questions.replaceChildren();
    $('result-heading').focus();
  }

  function updateProgress() {
    $('progress').textContent = '已作答 ' + questions.querySelectorAll(':checked').length + ' / 10 題';
  }

  function showExam(payload) {
    $('exam-heading').textContent = '第 ' + attempt.exam + ' 次塑身測驗';
    $('exam-details').textContent = attempt.name + '｜單選，每題 10 分';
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
    $('submit-status').textContent = '';
    $('open-status').textContent = '';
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
    $('open-status').textContent = '';
    try {
      const key = savedKey(name, exam);
      const token = localStorage.getItem(key) || crypto.randomUUID();
      localStorage.setItem(key, token);
      const payload = await request({ action: 'open', name, exam, password, token });
      attempt = { name, exam, token, key, draft: JSON.parse(localStorage.getItem(key + ':draft') || '[]') };
      openForm.elements.password.value = '';
      if ('score' in payload) showResult(payload);
      else showExam(payload);
    } catch (error) {
      $('open-status').textContent = error instanceof TypeError ? '無法連線，請確認網路後再試。' : error.message;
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
      $('submit-status').textContent = '瀏覽器暫時無法儲存草稿，請在本頁完成交卷。';
    }
    updateProgress();
  });

  examForm.addEventListener('submit', async event => {
    event.preventDefault();
    const submit = examForm.querySelector('[type=submit]');
    const leave = $('leave');
    const { name, exam, token, key } = attempt;
    const form = new FormData(examForm);
    const answers = Array.from({ length: 10 }, (_, index) => form.get('q' + index));
    if (answers.includes(null)) {
      $('submit-status').textContent = '請答完 10 題後再交卷。';
      return;
    }
    submit.disabled = true;
    leave.disabled = true;
    $('submit-status').textContent = '';
    try {
      const payload = await request({ action: 'submit', name, exam, token, answers: answers.map(Number) });
      showResult(payload);
      try { localStorage.removeItem(key + ':draft'); } catch { /* The score is already recorded. */ }
    } catch (error) {
      $('submit-status').textContent = error instanceof TypeError ? '無法連線，請確認網路後再按一次交卷。' : error.message;
    } finally {
      submit.disabled = false;
      leave.disabled = false;
    }
  });

  $('leave').addEventListener('click', back);
  $('restart').addEventListener('click', back);
  if (!api) {
    openForm.querySelector('[type=submit]').disabled = true;
    $('open-status').textContent = '測驗尚未開放，請等主管通知。';
  }
})();
