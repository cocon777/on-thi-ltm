(() => {
  'use strict';

  const { chapters, topics, questions: originalQuestions, sampleSets, sources, letters } = StudyBank;
  const byId = new Map();
  const byTopic = new Map(topics.map(topic => [topic.id, topic]));
  const topicIds = topics.map(topic => topic.id);
  const dayThreeTopics = new Set(['socket-topic-4', 'concurrency-topic-4']);
  const addedTopicIds = new Set(['socket-topic-3', 'transport-topic-3', 'distributed-topic-3']);
  const storageKey = 'ltm-study-v1';
  const wordSetsKey = 'ltm-word-sets-v1';
  const sampleQuestionIds = new Set(sampleSets.flatMap(set => set.ids));
  const sampleDates = new Map(sampleSets.flatMap(set => set.ids.map(id => [id, set.date])));
  const knowledgeView = { chapter: 'all', query: '', sampled: false };
  let wordSets = readWordSets();
  let questions;
  let publishedSets;
  let byChapter;
  let scopeIds;
  const main = document.querySelector('#main-content');
  const dialog = document.querySelector('#confirm-dialog');
  refreshBank();
  const state = loadState();
  let pendingConfirmation;
  let topicPickerOpen = false;

  function readWordSets() {
    try {
      const sets = JSON.parse(localStorage.getItem(wordSetsKey));
      return Array.isArray(sets) ? sets : [];
    } catch {
      return [];
    }
  }

  function refreshBank() {
    // Keep the existing imported set and its question IDs if it was saved before a built-in copy shipped.
    publishedSets = sampleSets.filter(set => set.id === 'daily' || !wordSets.some(word => word.date === set.date && word.hash === set.hash));
    const replacedSets = sampleSets.filter(set => !publishedSets.includes(set));
    const hiddenIds = new Set(replacedSets.flatMap(set => set.ids));
    const imported = wordSets.flatMap(word => {
      const matched = replacedSets.find(set => set.date === word.date && set.hash === word.hash);
      if (!matched) return word.questions;
      return word.questions.map((question, index) => {
        const topic = topics.find(item => item.ids.includes(matched.ids[index]));
        return topic ? { ...question, chapter: topic.chapter, topic: topic.id } : question;
      });
    });
    questions = [...originalQuestions.filter(question => !hiddenIds.has(question.id)), ...imported];
    byId.clear();
    questions.forEach(question => byId.set(question.id, question));
    byChapter = Object.fromEntries(chapters.map(chapter => [
      chapter.id, questions.filter(question => question.chapter === chapter.id).map(question => question.id),
    ]));
    scopeIds = {
      ...Object.fromEntries(publishedSets.map(set => [set.id, set.ids])),
      all: questions.map(question => question.id),
      ...byChapter,
      ...Object.fromEntries(topics.map(topic => [topic.id, [
        ...topic.ids.filter(id => byId.has(id)), ...questions.filter(question => question.topic === topic.id).map(question => question.id),
      ]])),
      ...Object.fromEntries(wordSets.map(set => [set.id, set.questions.map(question => question.id)])),
    };
  }

  function displayDate(date) {
    return date.split('-').reverse().join('/');
  }

  function dailyName(set) {
    return `DB-Lab · ${displayDate(set.date)}${set.number > 1 ? ` · Bộ ${set.number}` : ''}`;
  }

  function archive() {
    return [
      ...publishedSets.map(set => ({ ...set, name: dailyName(set), original: true, number: 1 })),
      ...wordSets.map(set => ({ ...set, name: dailyName(set) +
        (set.number === 1 && publishedSets.some(sample => sample.date === set.date) ? ' · Word' : '') })),
    ].sort((a, b) => b.date.localeCompare(a.date) || b.number - a.number);
  }

  function fingerprint(question) {
    const normalize = text => text.normalize('NFKC').toLowerCase().replace(/\s+/g, ' ').trim();
    return JSON.stringify([normalize(question.prompt), question.options.map(normalize).sort()]);
  }

  function setFingerprint(items) {
    return JSON.stringify(items.map(question => [fingerprint(question), question.correct.map(index => question.options[index].trim().toLowerCase()).sort()]).sort());
  }

  function addWordSet({ date, hash, items }) {
    const saved = readWordSets();
    const sameDate = saved.filter(set => set.date === date);
    for (const set of sampleSets.filter(sample => sample.date === date)) {
      sameDate.push({ hash: set.hash, number: 1, questions: set.ids.map(id => originalQuestions.find(question => question.id === id)) });
    }
    const signature = setFingerprint(items);
    if (sameDate.some(set => (hash && set.hash === hash) || setFingerprint(set.questions) === signature)) {
      throw new Error(`Bộ câu hỏi này đã có trong ngày ${displayDate(date)}.`);
    }
    const number = Math.max(0, ...sameDate.map(set => set.number)) + 1;
    const id = `word-${date}-${number}`;
    const importedQuestions = items.map((item, index) => ({
      id: `${id}-q${index + 1}`, chapter: byTopic.get(item.topic).chapter, topic: item.topic,
      prompt: item.prompt, options: item.options, correct: item.correct, importedDate: date,
      explanation: '',
    }));
    const next = [...saved, { id, date, number, hash, questions: importedQuestions }];
    try {
      localStorage.setItem(wordSetsKey, JSON.stringify(next));
    } catch {
      throw new Error('Trình duyệt không lưu được bộ mới. Hãy kiểm tra dung lượng hoặc quyền lưu dữ liệu của trang.');
    }
    wordSets = next;
    refreshBank();
    state.scope = id;
    state.mode = 'practice';
    save();
    render('page-title');
  }

  function loadState() {
    const defaults = {
      mode: 'practice', scope: 'daily', mastery: {}, practice: {}, exam: null,
      bankSchema: 3,
      config: { count: 45, minutes: 18, topics: [...topicIds], topicSchema: 3, mix: 'balanced' },
    };
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (!saved) return defaults;
      const config = saved.config;
      const selected = config?.topics;
      const migrateFullSelection = (config?.topicSchema ?? 1) < 3 && Array.isArray(selected) &&
        topicIds.filter(id => !dayThreeTopics.has(id) && (config.topicSchema === 2 || !addedTopicIds.has(id))).every(id => selected.includes(id));
      return {
        mode: ['practice', 'exam', 'knowledge'].includes(saved.mode) ? saved.mode : defaults.mode,
        scope: Object.hasOwn(scopeIds, saved.scope) ? saved.scope : 'daily',
        mastery: saved.mastery ?? {},
        practice: saved.bankSchema === 3 ? saved.practice ?? {} : migratePracticePositions(saved.practice ?? {}, saved.bankSchema ?? 1),
        exam: saved.exam?.ids?.length && saved.exam.ids.every(id => byId.has(id)) ? saved.exam : null,
        bankSchema: defaults.bankSchema,
        config: {
          count: boundedNumber(config?.count, 40, 50, 45),
          minutes: boundedNumber(config?.minutes, 15, 20, 18),
          topics: Array.isArray(selected) && !migrateFullSelection ? topicIds.filter(id => selected.includes(id)) : defaults.config.topics,
          topicSchema: defaults.config.topicSchema,
          mix: config?.mix === 'db-first' ? 'db-first' : 'balanced',
        },
      };
    } catch {
      return defaults;
    }
  }

  function migratePracticePositions(practice, version) {
    const newIds = new Set(sampleSets.slice(version).flatMap(set => set.ids));
    const oldImported = wordSets.flatMap(set => version === 2 && set.hash === sampleSets[1].hash && set.date === sampleSets[1].date
      ? set.questions.map(item => byId.get(item.id)) : set.questions);
    const oldBank = [...originalQuestions.filter(question => byId.has(question.id) && !newIds.has(question.id)), ...oldImported];
    for (const [scope, session] of Object.entries(practice)) {
      const topic = byTopic.get(scope);
      let oldIds;
      if (scope === 'all') oldIds = oldBank.map(question => question.id);
      else if (Object.hasOwn(byChapter, scope)) oldIds = oldBank.filter(question => question.chapter === scope).map(question => question.id);
      else if (topic) oldIds = [...topic.ids.filter(id => byId.has(id) && !newIds.has(id)), ...oldImported.filter(question => question.topic === scope).map(question => question.id)];
      if (!oldIds) continue;
      const index = scopeIds[scope].indexOf(oldIds[session.index]);
      session.index = index >= 0 ? index : 0;
    }
    return practice;
  }

  function boundedNumber(value, min, max, fallback) {
    return Number.isInteger(value) && value >= min && value <= max ? value : fallback;
  }

  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {
      // The quiz still works in memory when storage is unavailable.
    }
  }

  function escape(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
  }

  function shuffle(items) {
    const result = [...items];
    for (let index = result.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [result[index], result[other]] = [result[other], result[index]];
    }
    return result;
  }

  function exactAnswer(question, picks) {
    return picks.length === question.correct.length && question.correct.every(index => picks.includes(index));
  }

  function updateMastery(id, isCorrect) {
    if (isCorrect || state.mastery[id] !== 'correct') state.mastery[id] = isCorrect ? 'correct' : 'incorrect';
  }

  function countMastered(ids) {
    return ids.filter(id => state.mastery[id] === 'correct').length;
  }

  function practiceSession() {
    return state.practice[state.scope] ??= { index: 0, answers: {} };
  }

  function currentId() {
    if (state.mode === 'exam') return state.exam?.ids[state.exam.index];
    return scopeIds[state.scope][practiceSession().index];
  }

  function practiceStatus(answer) {
    if (answer?.checked) return answer.correct ? 'correct' : 'incorrect';
    return answer?.picks.length ? 'selected' : 'unanswered';
  }

  function examStatus(id) {
    const picks = state.exam.answers[id] ?? [];
    if (!picks.length) return 'unanswered';
    if (!state.exam.submittedAt) return 'selected';
    return exactAnswer(byId.get(id), picks) ? 'correct' : 'incorrect';
  }

  function totals(ids, statusOf) {
    const result = { correct: 0, incorrect: 0, selected: 0, unanswered: 0 };
    ids.forEach(id => result[statusOf(id)]++);
    return result;
  }

  const statusNames = {
    unanswered: 'Chưa trả lời', selected: 'Đã chọn', correct: 'Đúng', incorrect: 'Sai',
  };

  function progress(value, total, label) {
    return `<progress class="progress" value="${value}" max="${total}" aria-label="${escape(label)}">${value}/${total}</progress>`;
  }

  function questionMap(ids, current, statusOf, states) {
    return `<section class="panel navigator" aria-label="Điều hướng câu hỏi">
      <div class="section-head"><h2>Danh sách câu</h2><span>${ids.length} câu</span></div>
      <div class="question-map">${ids.map((id, index) => {
        const status = statusOf(id);
        return `<button type="button" class="map-button ${status}" data-jump="${index}"
          aria-label="Câu ${index + 1}, ${statusNames[status]}" ${index === current ? 'aria-current="step"' : ''}>${index + 1}</button>`;
      }).join('')}</div>
      <ul class="legend">${states.map(status => `<li><span class="legend-swatch ${status}" aria-hidden="true"></span>${statusNames[status]}</li>`).join('')}</ul>
    </section>`;
  }

  function bankProgress() {
    const correct = countMastered(scopeIds.all);
    return `<section class="bank-progress">
      <div class="section-head"><h2>Tiến độ ngân hàng</h2><strong>${correct}/${questions.length}</strong></div>
      ${progress(correct, questions.length, 'Số câu từng làm đúng')}
      <p>Số câu bạn đã làm đúng ít nhất một lần.</p>
    </section>`;
  }

  function scopeButton(id, name, subtitle) {
    const ids = scopeIds[id];
    return `<button type="button" class="scope-button" data-scope="${id}" aria-pressed="${id === state.scope}">
      <span class="scope-text"><strong>${escape(name)}</strong>${subtitle ? `<small>${escape(subtitle)}</small>` : ''}</span>
      <span class="scope-count" aria-label="${countMastered(ids)} trên ${ids.length} câu đúng">${countMastered(ids)}/${ids.length}</span>
    </button>`;
  }

  function topicsOf(chapterId) {
    return topics.filter(topic => topic.chapter === chapterId);
  }

  function topicOf(question) {
    return question.topic ? byTopic.get(question.topic) : topics.find(topic => topic.ids.includes(question.id));
  }

  function practiceNavigation() {
    return `<aside class="panel library" aria-label="Chọn bộ câu hỏi">
      ${bankProgress()}
      <div class="library-group">
        <h2>Bộ câu hỏi</h2>
        <div class="archive-list">${archive().map(set => scopeButton(set.id, set.name,
          set.original ? `${displayDate(set.date)} · 15 câu gốc` : '15 câu từ Word')).join('')}</div>
        ${scopeButton('all', 'Toàn bộ ngân hàng', '')}
      </div>
      <div class="library-group">
        <h2>Ôn theo chương</h2>
        ${chapters.map(chapter => {
          const chapterTopics = topicsOf(chapter.id);
          const expanded = chapter.id === state.scope || chapterTopics.some(topic => topic.id === state.scope);
          return `${scopeButton(chapter.id, chapter.name, chapter.topics)}${expanded
            ? `<div class="library-topics">${chapterTopics.map(topic => scopeButton(topic.id, topic.name, '')).join('')}</div>` : ''}`;
        }).join('')}
      </div>
    </aside>`;
  }

  function pageHeading(title, description, aside = '') {
    return `<div class="page-heading"><div><h1 id="page-title" tabindex="-1">${escape(title)}</h1>
      <p>${escape(description)}</p></div>${aside}</div>`;
  }

  function searchText(value) {
    return value.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/đ/g, 'd');
  }

  function sampleCount(topic) {
    return topic.ids.filter(id => sampleQuestionIds.has(id)).length;
  }

  function knowledgeCard(topic) {
    const note = KnowledgeNotes[topic.id];
    const count = sampleCount(topic);
    const references = (note.refs ?? []).map(id => {
      const [title, url] = sources[id];
      return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${escape(title)}</a>`;
    }).join('');
    return `<article class="panel knowledge-card" id="${topic.id}" aria-labelledby="title-${topic.id}" tabindex="-1">
      <div class="knowledge-card-head">
        <h3 id="title-${topic.id}">${escape(topic.name)}</h3>
        ${count ? `<span class="sample-count">${count} câu mẫu</span>` : ''}
      </div>
      <p class="knowledge-summary">${escape(note.summary)}</p>
      <ul class="knowledge-points">${note.points.map(point => `<li>${escape(point)}</li>`).join('')}</ul>
      <div class="knowledge-example"><strong>Cách đề hỏi</strong><p>${escape(note.exam)}</p></div>
      <div class="knowledge-card-footer">
        <div class="knowledge-sources">${note.slides ? `<span>${note.slides.map(escape).join(' · ')}</span>` : '<span>Kiến thức mở rộng từ đề mẫu</span>'}${references}</div>
        <button class="button secondary" type="button" data-scope="${topic.id}" ${scopeIds[topic.id].length ? '' : 'disabled'}>Luyện ${scopeIds[topic.id].length} câu</button>
      </div>
    </article>`;
  }

  function knowledgeResults() {
    const terms = searchText(knowledgeView.query).trim().split(/\s+/).filter(Boolean);
    const chapterGroups = chapters.filter(chapter => knowledgeView.chapter === 'all' || chapter.id === knowledgeView.chapter)
      .map(chapter => ({ chapter, topics: topicsOf(chapter.id).filter(topic => {
        if (knowledgeView.sampled && !sampleCount(topic)) return false;
        if (!terms.length) return true;
        const note = KnowledgeNotes[topic.id];
        const searchable = searchText([chapter.name, topic.name, note.summary, ...note.points, note.exam, ...(note.slides ?? [])].join(' '));
        return terms.every(term => searchable.includes(term));
      }) })).filter(group => group.topics.length);
    const count = chapterGroups.reduce((total, group) => total + group.topics.length, 0);
    return `<p class="knowledge-result-count" role="status">${count} chủ đề</p>${count
      ? chapterGroups.map(({ chapter, topics: matches }) => `<section class="knowledge-group" aria-labelledby="group-${chapter.id}">
          <h2 id="group-${chapter.id}">${escape(chapter.name)}</h2>
          ${matches.map(knowledgeCard).join('')}
        </section>`).join('')
      : '<div class="panel knowledge-empty">Không tìm thấy chủ đề phù hợp. <button type="button" class="button text-button" data-knowledge-reset>Xóa bộ lọc</button></div>'}`;
  }

  function sampleOverview() {
    const samples = originalQuestions.filter(q => sampleQuestionIds.has(q.id));
    const single = samples.filter(q => q.correct.length === 1).length;
    const rows = chapters.map(chapter => {
      const group = samples.filter(q => q.chapter === chapter.id);
      const counts = sampleSets.map(set => group.filter(q => set.ids.includes(q.id)).length);
      return { chapter, counts, total: group.length };
    }).sort((a, b) => b.total - a.total);
    return `<details class="panel knowledge-overview">
      <summary>Phân tích ${samples.length} câu DB-Lab · ${single} câu chọn một, ${samples.length - single} câu chọn nhiều</summary>
      <p>${rows.filter(row => row.counts.every(n => n > 0)).map(row => escape(row.chapter.name)).join(', ')} xuất hiện ở cả ${sampleSets.length} bộ. Số liệu chỉ phản ánh đề mẫu đã có.</p>
      <div class="sample-table"><table>
        <thead><tr><th>Chương</th>${sampleSets.map(set => `<th>${displayDate(set.date).slice(0, 5)}</th>`).join('')}<th>Tổng</th></tr></thead>
        <tbody>${rows.map(({chapter, counts, total}) => `<tr><th scope="row">${escape(chapter.name)}</th>${counts.map(n => `<td>${n}</td>`).join('')}<td><strong>${total}</strong></td></tr>`).join('')}</tbody>
      </table></div>
      <ul>
        <li><strong>Nhận diện cơ chế.</strong> QUIC được hỏi từ giới hạn gửi đến loại stream và cách trình duyệt xử lý khi UDP 443 bị chặn.</li>
        <li><strong>Đọc số liệu.</strong> Với TCP, tách các pha tăng và giảm cwnd. Với worker pool, đổi mili giây sang giây trước khi chia số luồng cho thời gian giữ luồng.</li>
        <li><strong>Xét từng điều kiện.</strong> Ngày 3 có 4 câu RMI và CORBA. Ôn hợp đồng, ngoại lệ và trạng thái dùng chung. Với câu nhiều đáp án, cách duyệt an toàn vẫn có thể tốn chi phí khi ghi.</li>
      </ul>
    </details>`;
  }

  function renderKnowledge() {
    const banks = archive();
    const latest = banks.find(set => set.date === sampleSets.at(-1).date && set.hash === sampleSets.at(-1).hash);
    return `${pageHeading('Ôn kiến thức', 'Tra cứu theo chương, xem cách đề hỏi và làm ngay các câu theo chủ đề.',
      latest ? `<button class="button secondary" type="button" data-scope="${latest.id}">Làm bộ DB-Lab ${displayDate(latest.date)}</button>` : '')}
      ${sampleOverview()}
      <div class="knowledge-layout">
        <aside class="panel knowledge-sidebar" aria-label="Lọc chương ôn tập">
          <h2>Chương</h2>
          <div class="knowledge-chapters">${[{ id: 'all', name: 'Tất cả chương' }, ...chapters].map(chapter =>
            `<button type="button" class="scope-button" data-knowledge-chapter="${chapter.id}" aria-pressed="${knowledgeView.chapter === chapter.id}">${escape(chapter.name)}</button>`).join('')}</div>
          <label class="knowledge-mobile-chapters">Chọn chương<select name="knowledge-chapter">
            ${[{ id: 'all', name: 'Tất cả chương' }, ...chapters].map(chapter => `<option value="${chapter.id}" ${knowledgeView.chapter === chapter.id ? 'selected' : ''}>${escape(chapter.name)}</option>`).join('')}
          </select></label>
        </aside>
        <div class="knowledge-main">
          <div class="panel knowledge-filters">
            <label>Tìm kiến thức<input type="search" name="knowledge-query" value="${escape(knowledgeView.query)}" placeholder="Ví dụ: cwnd, TTL, connection pool"></label>
            <label class="knowledge-checkbox"><input type="checkbox" name="knowledge-sampled" ${knowledgeView.sampled ? 'checked' : ''}>Chỉ chủ đề có câu trong các bộ DB-Lab có sẵn</label>
          </div>
          <div id="knowledge-results">${knowledgeResults()}</div>
        </div>
      </div>`;
  }

  function answerSummary(question, order, className, heading) {
    const correctLabels = order.map((optionIndex, position) => question.correct.includes(optionIndex) ? letters[position] : '').filter(Boolean);
    const source = sources[question.source];
    const topic = topicOf(question);
    return `<div class="feedback ${className}" id="answer-feedback" role="status" tabindex="-1">
      <div class="feedback-title"><strong>${heading}</strong><span>Đáp án ${correctLabels.join(', ')}</span></div>
      ${question.explanation ? `<p>${escape(question.explanation)}</p>` : ''}
      ${source ? `<a href="${escape(source[1])}" target="_blank" rel="noopener noreferrer">${escape(source[0])}</a>` : ''}
      ${topic ? `<button class="button text-button study-link" type="button" data-study-topic="${topic.id}">Ôn kiến thức chủ đề này</button>` : ''}
    </div>`;
  }

  function questionCard({ ids, index, picks, graded, mode, order, scoreStatus }) {
    const question = byId.get(ids[index]);
    const chapter = chapters.find(item => item.id === question.chapter);
    const multiple = question.correct.length > 1;
    const hasNext = index < ids.length - 1;
    const date = sampleDates.get(question.id) ?? question.importedDate;
    const sourceLabel = date ? `DB-Lab · ${displayDate(date)}` : 'Câu luyện thêm';
    const gradeLabels = { correct: 'Trả lời đúng', incorrect: 'Trả lời sai', unanswered: 'Bạn chưa trả lời câu này' };
    return `<article class="panel quiz-card" aria-labelledby="question-title">
      <div class="quiz-meta">
        <span class="question-index">Câu ${index + 1} / ${ids.length}</span>
        <span>${escape(chapter.name)}</span>
        ${mode === 'exam' ? `<strong class="inline-timer" role="timer" aria-label="Thời gian còn lại">${timeLabel(remainingTime(state.exam))}</strong>` : ''}
      </div>
      <h2 class="question-title" id="question-title" tabindex="-1">${escape(question.prompt)}</h2>
      <div class="question-type" id="question-instruction">
        <span class="type-label">${multiple ? 'Nhiều đáp án' : 'Một đáp án'}</span>
        <span>Chọn ${question.correct.length} đáp án đúng</span>
      </div>
      <fieldset class="options" aria-labelledby="question-title" aria-describedby="question-instruction">
        ${order.map((optionIndex, position) => {
          const selected = picks.includes(optionIndex);
          const correct = graded && question.correct.includes(optionIndex);
          const incorrect = graded && selected && !correct;
          return `<label class="option ${correct ? 'correct-option' : ''} ${incorrect ? 'incorrect-option' : ''}">
            <input type="${multiple ? 'checkbox' : 'radio'}" name="answer" value="${optionIndex}" ${selected ? 'checked' : ''} ${graded ? 'disabled' : ''}>
            <span class="option-letter">${letters[position]}</span>
            <span class="option-text">${escape(question.options[optionIndex])}</span>
            ${correct || incorrect ? `<span class="option-status">${correct ? 'Đúng' : 'Sai'}</span>` : ''}
          </label>`;
        }).join('')}
      </fieldset>
      ${graded ? answerSummary(question, order, scoreStatus, gradeLabels[scoreStatus]) : ''}
      <div class="quiz-actions">
        <div class="action-group">
          <button type="button" class="button secondary" data-jump="${index - 1}" ${index ? '' : 'disabled'}>Câu trước</button>
          ${mode === 'practice' && graded && scoreStatus === 'incorrect' ? '<button type="button" class="button text-button" data-action="retry">Thử lại</button>' : ''}
        </div>
        <div class="action-group">
          ${mode === 'practice' && !graded ? `<button type="button" class="button primary" data-action="check" ${picks.length ? '' : 'disabled'}>Kiểm tra</button>` : ''}
          ${hasNext ? `<button type="button" class="button ${mode === 'practice' && !graded ? 'secondary' : 'primary'}" data-jump="${index + 1}">Câu tiếp theo</button>` : ''}
          ${mode === 'exam' && !hasNext ? '<button type="button" class="button primary" data-action="submit">Nộp bài</button>' : ''}
        </div>
      </div>
      <div class="quiz-source">${sourceLabel}</div>
    </article>`;
  }

  function renderPractice() {
    const ids = scopeIds[state.scope];
    const session = practiceSession();
    session.index = Math.min(session.index, ids.length - 1);
    const current = session.answers[ids[session.index]];
    const statusOf = id => practiceStatus(session.answers[id]);
    const counts = totals(ids, statusOf);
    const checked = counts.correct + counts.incorrect;
    const finished = checked === ids.length;
    const dailySets = archive();
    const currentSet = dailySets.find(set => set.id === state.scope);
    const title = currentSet ? currentSet.name : state.scope === 'all'
      ? 'Toàn bộ ngân hàng' : (byTopic.get(state.scope) ?? chapters.find(chapter => chapter.id === state.scope)).name;
    const description = currentSet ? `Bộ ${ids.length} câu ngày ${displayDate(currentSet.date)}`
      : `${ids.length} câu · Kiểm tra và xem giải thích sau mỗi câu`;
    const selected = id => id === state.scope ? 'selected' : '';
    const mobilePicker = `<label class="mobile-scope">Bộ câu hỏi<select name="scope">
      ${dailySets.map(set => `<option value="${set.id}" ${selected(set.id)}>${escape(set.name)}</option>`).join('')}
      <option value="all" ${selected('all')}>Toàn bộ ngân hàng</option>
      ${chapters.map(chapter => `<optgroup label="${escape(chapter.name)}">
        <option value="${chapter.id}" ${selected(chapter.id)}>Cả chương</option>
        ${topicsOf(chapter.id).map(topic => `<option value="${topic.id}" ${selected(topic.id)}>${escape(topic.name)}</option>`).join('')}
      </optgroup>`).join('')}
    </select></label>`;

    const examButtonLabel = state.exam ? (state.exam.submittedAt ? 'Xem kết quả thi thử' : 'Tiếp tục thi thử') : 'Tạo đề thi thử';
    return `${pageHeading(title, description, `<button class="button secondary" type="button" data-action="start-config">${examButtonLabel}</button>`)}
      ${mobilePicker}
      <div class="practice-layout">
        ${practiceNavigation()}
        <div class="quiz-column">
          ${finished ? `<div class="finish-banner" role="status"><strong>Đã kiểm tra hết bộ câu hỏi</strong><span>${counts.correct}/${ids.length} câu đúng</span></div>` : ''}
          ${questionCard({ ids, index: session.index, picks: current?.picks ?? [], graded: current?.checked ?? false,
            mode: 'practice', order: [0, 1, 2, 3], scoreStatus: statusOf(ids[session.index]) })}
        </div>
        <aside class="right-column" aria-label="Tiến độ bộ câu hỏi">
          <section class="panel progress-panel">
            <div class="section-head"><h2>Tiến độ bộ này</h2><strong>${checked}/${ids.length}</strong></div>
            ${progress(checked, ids.length, 'Số câu đã kiểm tra trong bộ này')}
            <div class="score-line"><span class="correct-text">${counts.correct} đúng</span><span class="incorrect-text">${counts.incorrect} sai</span></div>
          </section>
          ${questionMap(ids, session.index, statusOf, ['unanswered', 'selected', 'correct', 'incorrect'])}
          <button class="button secondary rail-action" type="button" data-action="reset-practice" ${Object.keys(session.answers).length ? '' : 'disabled'}>Làm lại bộ câu này</button>
        </aside>
      </div>`;
  }

  function examPool() {
    const unique = new Map();
    for (const id of state.config.topics.flatMap(topicId => scopeIds[topicId])) {
      const question = byId.get(id);
      const key = fingerprint(question);
      if (!unique.has(key)) unique.set(key, question);
    }
    return [...unique.values()];
  }

  function rangeOptions(min, max, selected, unit) {
    return Array.from({ length: max - min + 1 }, (_, index) => {
      const value = min + index;
      return `<option value="${value}" ${value === selected ? 'selected' : ''}>${value} ${unit}</option>`;
    }).join('');
  }

  function builtInExamIds() {
    const sets = archive();
    return sampleSets.flatMap(sample => {
      const set = sets.find(entry => entry.hash === sample.hash && entry.date === sample.date);
      return scopeIds[set.id];
    });
  }

  function renderExamSetup() {
    const config = state.config;
    const available = examPool().length;
    const canStart = available >= config.count;
    const allSelected = config.topics.length === topics.length;
    const selectedTopics = new Set(config.topics);
    const selectedChapters = new Set(config.topics.map(id => byTopic.get(id).chapter)).size;
    return `${pageHeading('Tạo đề thi thử', 'Trộn câu từ các chương và chủ đề bạn chọn rồi làm bài theo thời gian thi.')}
      <div class="exam-layout">
        <form class="panel setup-card" id="exam-setup">
          <div class="sample-exam">
            <div><strong>Trọn bộ DB-Lab · ${builtInExamIds().length} câu</strong>
            <p>Trộn cả 3 ngày, đảo câu và đáp án. Dùng thời gian bên dưới, bỏ qua bộ lọc chủ đề.</p></div>
            <button type="button" class="button secondary" data-action="sample-exam">Thi ngay · ${config.minutes} phút</button>
          </div>
          <h2>Cấu hình đề</h2>
          <div class="config-fields">
            <label>Số câu<select name="count">${rangeOptions(40, 50, config.count, 'câu')}</select></label>
            <label>Thời gian<select name="minutes">${rangeOptions(15, 20, config.minutes, 'phút')}</select></label>
            <label>Cách trộn<select name="mix"><option value="balanced">Cân bằng theo chương</option><option value="db-first" ${config.mix === 'db-first' ? 'selected' : ''}>Ưu tiên câu DB-Lab</option></select></label>
          </div>
          <div class="chapter-picker-head"><h3 id="exam-chapter-label">Chương đưa vào đề</h3>
            <button type="button" class="button text-button" data-action="toggle-chapters">${allSelected ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}</button>
          </div>
          <fieldset class="chapter-picker" aria-labelledby="exam-chapter-label">
            ${chapters.map(chapter => {
              const chapterTopics = topicsOf(chapter.id);
              const selectedCount = chapterTopics.filter(topic => selectedTopics.has(topic.id)).length;
              return `<label class="chapter-choice">
              <input type="checkbox" name="chapter" value="${chapter.id}"
                ${selectedCount === chapterTopics.length ? 'checked' : ''} ${selectedCount > 0 && selectedCount < chapterTopics.length ? 'data-partial' : ''}>
              <span><strong>${escape(chapter.name)}</strong><small>${escape(chapter.topics)}</small></span>
              <small>${byChapter[chapter.id].length} câu</small>
            </label>`;
            }).join('')}
          </fieldset>
          <details id="topic-picker" class="topic-picker" ${topicPickerOpen ? 'open' : ''}>
            <summary>Chọn chi tiết theo chủ đề</summary>
            <div class="topic-picker-grid">${chapters.map(chapter => `<fieldset>
              <legend>${escape(chapter.name)}</legend>
              ${topicsOf(chapter.id).map(topic => `<label class="topic-choice">
                <input type="checkbox" name="topic" value="${topic.id}" ${selectedTopics.has(topic.id) ? 'checked' : ''}>
                <span>${escape(topic.name)}</span><small>${scopeIds[topic.id].length}</small>
              </label>`).join('')}
            </fieldset>`).join('')}</div>
          </details>
          <div class="setup-actions">
            <p class="setup-status ${canStart ? '' : 'incorrect-text'}" role="status">${canStart ? `${available} câu khả dụng` : `Có ${available}/${config.count} câu. Chọn thêm chủ đề hoặc giảm số câu.`}</p>
            <button type="submit" class="button primary" ${canStart ? '' : 'disabled'}>Bắt đầu thi thử</button>
          </div>
        </form>
        <aside class="panel exam-rules">
          <h2>Đề thi của bạn</h2>
          <dl><div><dt>Số câu</dt><dd>${config.count}</dd></div><div><dt>Thời gian</dt><dd>${config.minutes} phút</dd></div>
          <div><dt>Chương được chọn</dt><dd>${selectedChapters}/${chapters.length}</dd></div></dl>
          <ul><li>Câu hỏi và phương án được xáo trộn.</li><li>Có thể đổi đáp án cho tới lúc nộp bài.</li>
          <li>Câu nhiều đáp án chỉ tính đúng khi chọn đủ và không chọn sai.</li><li>Hết giờ, bài được tự động nộp.</li></ul>
        </aside>
      </div>`;
  }

  function timeLabel(seconds) {
    return [Math.floor(seconds / 60), seconds % 60].map(number => String(number).padStart(2, '0')).join(':');
  }

  function remainingTime(exam) {
    return Math.max(0, Math.ceil((exam.deadline - Date.now()) / 1000));
  }

  function renderExam() {
    const exam = state.exam;
    if (!exam) return renderExamSetup();
    if (exam.submittedAt) return renderResult(exam);

    const { ids, index } = exam;
    const id = ids[index];
    const answered = totals(ids, examStatus).selected;
    return `${pageHeading('Đang thi thử', `${ids.length} câu · ${exam.minutes} phút`,
      '<button type="button" class="button primary" data-action="submit">Nộp bài</button>')}
      <div class="exam-layout">
        ${questionCard({ ids, index, picks: exam.answers[id] ?? [], graded: false, mode: 'exam', order: exam.order[id] })}
        <aside class="right-column" aria-label="Tiến độ bài thi">
          <section class="panel timer-card">
            <span>Thời gian còn lại</span><strong id="timer" role="timer" aria-label="Thời gian còn lại">${timeLabel(remainingTime(exam))}</strong>
            <div class="section-head"><h2>Đã chọn đáp án</h2><strong id="exam-answered">${answered}/${ids.length}</strong></div>
            <progress id="exam-progress" class="progress" value="${answered}" max="${ids.length}" aria-label="Số câu đã chọn đáp án"></progress>
          </section>
          ${questionMap(ids, index, examStatus, ['unanswered', 'selected'])}
        </aside>
      </div>`;
  }

  function renderResult(exam) {
    const { ids, index } = exam;
    const id = ids[index];
    const counts = totals(ids, examStatus);
    const score = (10 * counts.correct / ids.length).toLocaleString('vi-VN', { maximumFractionDigits: 2 });
    const elapsed = Math.min(exam.minutes * 60, Math.max(0, Math.round((exam.submittedAt - exam.startedAt) / 1000)));
    const firstMiss = ids.findIndex(questionId => examStatus(questionId) !== 'correct');
    const chapterStats = chapters.map(chapter => ({
      ...chapter, assigned: ids.filter(questionId => byId.get(questionId).chapter === chapter.id),
    })).filter(chapter => chapter.assigned.length).map(chapter => {
      const right = chapter.assigned.filter(questionId => examStatus(questionId) === 'correct').length;
      const first = ids.findIndex(questionId => chapter.assigned.includes(questionId) && examStatus(questionId) !== 'correct');
      return `<li><span>${escape(chapter.name)}</span>${first >= 0
        ? `<button type="button" class="result-link" data-jump="${first}" aria-label="Xem câu chưa đúng đầu tiên ở ${escape(chapter.name)}">${right}/${chapter.assigned.length}</button>`
        : `<strong>${right}/${chapter.assigned.length}</strong>`}</li>`;
    }).join('');

    return `${pageHeading('Kết quả thi thử', `${exam.expired ? 'Hết giờ · Bài đã tự nộp' : 'Bài đã nộp'} · Thời gian làm ${timeLabel(elapsed)}`,
      '<button type="button" class="button primary" data-action="new-exam">Tạo đề mới</button>')}
      <div class="panel result-summary">
        <div><span>Điểm</span><strong>${score}<small>/10</small></strong></div>
        <div><span>Đúng</span><strong class="correct-text">${counts.correct}/${ids.length}</strong></div>
        <div><span>Sai</span><strong class="incorrect-text">${counts.incorrect}</strong></div>
        <div><span>Bỏ trống</span><strong>${counts.unanswered}</strong></div>
        ${firstMiss >= 0 ? `<button type="button" class="button secondary review-button" data-jump="${firstMiss}">Xem câu chưa đúng</button>` : ''}
      </div>
      <div class="exam-layout">
        ${questionCard({ ids, index, picks: exam.answers[id] ?? [], graded: true, mode: 'review', order: exam.order[id], scoreStatus: examStatus(id) })}
        <aside class="right-column" aria-label="Kết quả theo câu và chương">
          ${questionMap(ids, index, examStatus, ['unanswered', 'correct', 'incorrect'])}
          <section class="panel chapter-results"><h2>Kết quả theo chương</h2><ul>${chapterStats}</ul></section>
        </aside>
      </div>`;
  }

  function render(focus) {
    document.querySelectorAll('[data-mode]').forEach(button => {
      if (button.dataset.mode === state.mode) button.setAttribute('aria-current', 'page');
      else button.removeAttribute('aria-current');
    });
    main.innerHTML = state.mode === 'knowledge' ? renderKnowledge() : state.mode === 'practice' ? renderPractice() : renderExam();
    main.querySelectorAll('input[data-partial]').forEach(input => { input.indeterminate = true; });
    tick();
    if (focus) document.getElementById(focus)?.focus();
  }

  function tick() {
    const exam = state.exam;
    if (!exam || exam.submittedAt) return;
    const remaining = remainingTime(exam);
    if (!remaining) {
      finishExam(true);
      return;
    }
    main.querySelectorAll('[role="timer"]').forEach(timer => {
      timer.textContent = timeLabel(remaining);
      timer.classList.toggle('low-time', remaining <= 60);
    });
    document.querySelector('#exam-tab').textContent = state.mode !== 'exam' ? `Thi thử · ${timeLabel(remaining)}` : 'Thi thử';
  }

  function startExam() {
    const { config } = state;
    const pool = examPool();
    if (pool.length < config.count) return;
    const chosen = [];
    const isSample = question => sampleQuestionIds.has(question.id) || Boolean(question.importedDate);
    const groups = config.mix === 'db-first' ? [pool.filter(isSample), pool.filter(question => !isSample(question))] : [pool];
    for (const group of groups) {
      const limit = Math.min(config.count, chosen.length + group.length);
      const queues = shuffle(chapters.map(chapter => shuffle(group.filter(question => question.chapter === chapter.id)
        .map(question => question.id))).filter(ids => ids.length));
      while (chosen.length < limit) {
        for (const queue of queues) {
          if (queue.length && chosen.length < limit) chosen.push(queue.pop());
        }
      }
    }
    beginExam(chosen);
  }

  function beginExam(chosen) {
    const { config } = state;
    const ids = shuffle(chosen);
    const startedAt = Date.now();
    state.exam = {
      ids, index: 0, minutes: config.minutes, startedAt, deadline: startedAt + config.minutes * 60_000,
      answers: {}, order: Object.fromEntries(ids.map(id => [id, shuffle([0, 1, 2, 3])])),
    };
    save();
    render('question-title');
  }

  function finishExam(expired) {
    if (!state.exam || state.exam.submittedAt) return;
    const exam = state.exam;
    exam.submittedAt = expired ? exam.deadline : Date.now();
    exam.expired = expired;
    exam.ids.forEach(id => {
      const status = examStatus(id);
      if (status !== 'unanswered') updateMastery(id, status === 'correct');
    });
    save();
    if (dialog.open && pendingConfirmation === submitExam) dialog.close('cancel');
    document.querySelector('#exam-tab').textContent = 'Thi thử';
    render(state.mode === 'exam' ? 'page-title' : undefined);
  }

  function confirmAction(title, message, label, action) {
    dialog.querySelector('#confirm-title').textContent = title;
    dialog.querySelector('#confirm-text').textContent = message;
    dialog.querySelector('#confirm-action').textContent = label;
    pendingConfirmation = action;
    dialog.returnValue = '';
    dialog.showModal();
  }

  function submitExam() {
    finishExam(remainingTime(state.exam) === 0);
  }

  function jump(index) {
    const session = state.mode === 'exam' ? state.exam : practiceSession();
    const ids = state.mode === 'exam' ? session.ids : scopeIds[state.scope];
    if (index < 0 || index >= ids.length) return;
    session.index = index;
    save();
    render('question-title');
  }

  function recordPicks() {
    const id = currentId();
    if (!id) return;
    const picks = [...main.querySelectorAll('input[name="answer"]:checked')].map(input => Number(input.value));
    if (state.mode === 'practice') {
      const session = practiceSession();
      if (session.answers[id]?.checked) return;
      if (picks.length) session.answers[id] = { picks };
      else delete session.answers[id];
      main.querySelector('[data-action="check"]').disabled = !picks.length;
      main.querySelector('[data-action="reset-practice"]').disabled = !Object.keys(session.answers).length;
      refreshMapButton(session.index, picks.length ? 'selected' : 'unanswered');
    } else {
      if (state.exam.submittedAt) return;
      if (!remainingTime(state.exam)) {
        finishExam(true);
        return;
      }
      if (picks.length) state.exam.answers[id] = picks;
      else delete state.exam.answers[id];
      const answered = Object.keys(state.exam.answers).length;
      document.querySelector('#exam-answered').textContent = `${answered}/${state.exam.ids.length}`;
      document.querySelector('#exam-progress').value = answered;
      refreshMapButton(state.exam.index, picks.length ? 'selected' : 'unanswered');
    }
    save();
  }

  function refreshMapButton(index, status) {
    const mapButton = main.querySelector(`.map-button[data-jump="${index}"]`);
    mapButton.className = `map-button ${status}`;
    mapButton.setAttribute('aria-label', `Câu ${index + 1}, ${statusNames[status]}`);
  }

  function changeMode(mode, focus = 'page-title') {
    state.mode = mode;
    save();
    render(focus);
  }

  const actions = {
    'sample-exam': () => beginExam(builtInExamIds()),
    'start-config': () => changeMode('exam'),
    'reset-practice': () => confirmAction('Làm lại bộ câu hỏi?', 'Lựa chọn trong bộ này sẽ được xóa. Tiến độ đúng của ngân hàng vẫn được lưu.', 'Làm lại', () => {
      delete state.practice[state.scope];
      save();
      render('question-title');
    }),
    check: () => {
      const id = currentId();
      const answer = practiceSession().answers[id];
      if (!answer?.picks.length || answer.checked) return;
      answer.checked = true;
      answer.correct = exactAnswer(byId.get(id), answer.picks);
      updateMastery(id, answer.correct);
      save();
      render('answer-feedback');
    },
    retry: () => {
      delete practiceSession().answers[currentId()];
      save();
      render('question-title');
    },
    'toggle-chapters': () => {
      topicPickerOpen = main.querySelector('#topic-picker').open;
      state.config.topics = state.config.topics.length === topics.length ? [] : [...topicIds];
      save();
      render();
      main.querySelector('[data-action="toggle-chapters"]').focus();
    },
    submit: () => {
      const unanswered = state.exam.ids.length - Object.keys(state.exam.answers).length;
      const message = unanswered ? `Còn ${unanswered} câu chưa trả lời. Bạn muốn nộp bài?` : 'Bạn đã chọn đáp án cho tất cả các câu.';
      confirmAction('Nộp bài thi?', message, 'Nộp bài', submitExam);
    },
    'new-exam': () => {
      state.exam = null;
      save();
      render('page-title');
    },
  };

  document.addEventListener('click', event => {
    const button = event.target.closest('button');
    if (!button || button.disabled) return;
    if (button.dataset.mode) changeMode(button.dataset.mode);
    if (button.dataset.scope) {
      state.scope = button.dataset.scope;
      changeMode('practice', 'question-title');
    }
    if (button.dataset.studyTopic) {
      const topic = byTopic.get(button.dataset.studyTopic);
      Object.assign(knowledgeView, { chapter: topic.chapter, query: '', sampled: false });
      changeMode('knowledge', topic.id);
    }
    if (button.dataset.knowledgeChapter) {
      knowledgeView.chapter = button.dataset.knowledgeChapter;
      render();
      main.querySelector(`[data-knowledge-chapter="${knowledgeView.chapter}"]`).focus({ preventScroll: true });
    }
    if (button.hasAttribute('data-knowledge-reset')) {
      Object.assign(knowledgeView, { chapter: 'all', query: '', sampled: false });
      render();
      main.querySelector('[name="knowledge-query"]').focus();
    }
    if (button.dataset.jump !== undefined) jump(Number(button.dataset.jump));
    if (button.dataset.action) actions[button.dataset.action]?.();
  });

  main.addEventListener('change', event => {
    const input = event.target;
    if (input.name === 'knowledge-sampled') {
      knowledgeView.sampled = input.checked;
      main.querySelector('#knowledge-results').innerHTML = knowledgeResults();
      return;
    }
    if (input.name === 'knowledge-chapter') {
      knowledgeView.chapter = input.value;
      render();
      main.querySelector('[name="knowledge-chapter"]').focus({ preventScroll: true });
      return;
    }
    if (input.name === 'answer') {
      recordPicks();
      return;
    }
    if (input.name === 'scope') {
      state.scope = input.value;
      save();
      render('question-title');
      return;
    }
    const form = input.closest('#exam-setup');
    if (!form) return;
    topicPickerOpen = form.querySelector('#topic-picker').open;
    if (input.name === 'chapter' || input.name === 'topic') {
      const changed = input.name === 'chapter' ? topicsOf(input.value).map(topic => topic.id) : [input.value];
      state.config.topics = topicIds.filter(id => changed.includes(id) ? input.checked : state.config.topics.includes(id));
    } else {
      state.config[input.name] = input.name === 'mix' ? input.value : Number(input.value);
    }
    save();
    render();
    const selector = input.tagName === 'INPUT' ? `input[name="${input.name}"][value="${input.value}"]` : `select[name="${input.name}"]`;
    main.querySelector(selector)?.focus({ preventScroll: true });
  });

  main.addEventListener('input', event => {
    if (event.target.name !== 'knowledge-query') return;
    knowledgeView.query = event.target.value;
    main.querySelector('#knowledge-results').innerHTML = knowledgeResults();
  });

  main.addEventListener('submit', event => {
    if (event.target.id !== 'exam-setup') return;
    event.preventDefault();
    startExam();
  });

  dialog.addEventListener('close', () => {
    const action = pendingConfirmation;
    pendingConfirmation = undefined;
    if (dialog.returnValue === 'confirm') action?.();
  });

  WordImportUI.setup({ chapters, topics, onSave: addWordSet });
  window.addEventListener('storage', event => {
    if (event.key !== wordSetsKey) return;
    wordSets = readWordSets();
    refreshBank();
    if (!Object.hasOwn(scopeIds, state.scope)) state.scope = 'daily';
    render();
  });

  render();
  setInterval(tick, 250);
  document.addEventListener('visibilitychange', tick);
})();
