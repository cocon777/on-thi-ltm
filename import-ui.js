const WordImportUI = (() => {
  const letters = 'ABCD';

  function escape(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
    })[character]);
  }

  function today() {
    return new Intl.DateTimeFormat('sv-SE', { year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date());
  }

  function setup({ chapters, topics, onSave }) {
    const dialog = document.querySelector('#word-dialog');
    const content = dialog.querySelector('#word-dialog-content');
    const topicIds = new Set(topics.map(topic => topic.id));
    const topicGroups = chapters.map(chapter => ({ ...chapter, topics: topics.filter(topic => topic.chapter === chapter.id) }));
    let request;
    let draft;
    let index = 0;

    function valid(item) {
      return item.prompt.trim() && item.options.every(option => option.trim()) &&
        new Set(item.options.map(option => option.trim().toLowerCase())).size === 4 &&
        item.correct.length && topicIds.has(item.topic);
    }

    function showUpload() {
      content.innerHTML = `<form id="word-upload">
        <p>Chọn file .docx có 15 ảnh kết quả như file mẫu. Ảnh được đọc trên thiết bị này.</p>
        <div class="word-upload-fields">
          <label>Ngày của bộ câu hỏi<input name="date" type="date" value="${today()}" required></label>
          <label>File Word<input name="word" type="file" accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document" required></label>
        </div>
        <p class="import-message" role="status"></p>
        <button class="button primary" type="submit">Đọc file Word</button>
      </form>`;
    }

    function refreshReview() {
      const missing = draft.items.filter(item => !valid(item)).length;
      const status = content.querySelector('#word-review-status');
      status.textContent = missing ? `${missing} câu còn thiếu nội dung, đáp án hoặc chủ đề.` : 'Đủ dữ liệu cho 15 câu. Hãy đối chiếu chữ và đáp án với ảnh trước khi lưu.';
      status.classList.toggle('incorrect-text', missing > 0);
      content.querySelectorAll('.import-map [data-import-question]').forEach(button => {
        const ready = valid(draft.items[Number(button.dataset.importQuestion)]);
        button.classList.toggle('selected', ready);
        button.classList.toggle('unanswered', !ready);
        button.setAttribute('aria-label', `Câu ${Number(button.dataset.importQuestion) + 1}${ready ? '' : ', còn thiếu dữ liệu'}`);
      });
    }

    function showReview(focus) {
      const item = draft.items[index];
      const selected = id => id === item.topic ? 'selected' : '';
      content.innerHTML = `<form id="word-review">
        <div class="word-review-meta">
          <span class="import-file-label">${escape(draft.name)}</span>
          <label>Ngày của bộ câu hỏi<input name="review-date" type="date" value="${escape(draft.date)}" required></label>
        </div>
        <nav class="question-map import-map" aria-label="Câu trong bộ Word">
          ${draft.items.map((_, position) => `<button class="map-button" data-import-question="${position}" type="button"
            ${position === index ? 'aria-current="step"' : ''}>${position + 1}</button>`).join('')}
        </nav>
        <div class="word-review-grid ${item.preview ? 'with-preview' : ''}">
          <div class="word-review-fields">
            <label id="import-prompt-label" for="import-prompt">Câu ${index + 1}</label>
            <textarea name="prompt" id="import-prompt" rows="3">${escape(item.prompt)}</textarea>
            <fieldset class="import-options">
              <legend>Phương án và đáp án đúng</legend>
              ${item.options.map((option, position) => `<div class="import-option">
                <label for="import-option-${position}">${letters[position]}</label>
                <textarea name="option" id="import-option-${position}" data-option="${position}" rows="2">${escape(option)}</textarea>
                <label class="import-correct"><input type="checkbox" name="correct" value="${position}" ${item.correct.includes(position) ? 'checked' : ''}
                  aria-label="Đáp án ${letters[position]} đúng"><span>Đúng</span></label>
              </div>`).join('')}
            </fieldset>
            <label>Chương và chủ đề<select name="topic">
              <option value="">Chọn chủ đề</option>
              ${topicGroups.map(group => `<optgroup label="${escape(group.name)}">${group.topics.map(topic =>
                `<option value="${topic.id}" ${selected(topic.id)}>${escape(topic.name)}</option>`).join('')}</optgroup>`).join('')}
            </select></label>
          </div>
          ${item.preview ? `<figure class="word-preview"><figcaption>Ảnh gốc · Câu ${index + 1}</figcaption>
            <a href="${item.preview}" target="_blank" rel="noopener" title="Mở ảnh lớn"><img src="${item.preview}" alt="Ảnh câu ${index + 1} trích từ Word"></a>
            ${item.manual ? '<p>Chưa nhận diện được bố cục ảnh. Bạn có thể nhập câu và đáp án từ ảnh này.</p>' : '<p>Bấm ảnh để mở ở kích thước lớn.</p>'}
          </figure>` : item.manual ? '<p>Không mở được ảnh này trong trình duyệt. Hãy đối chiếu câu với file Word để điền nội dung.</p>' : ''}
        </div>
        <p class="import-message" id="word-review-status" role="status"></p>
        <p class="import-message incorrect-text" id="word-review-error" role="alert"></p>
        <div class="word-review-actions">
          <div class="action-group">
            <button class="button secondary" type="button" data-import-question="${index - 1}" ${index ? '' : 'disabled'}>Câu trước</button>
            <button class="button secondary" type="button" data-import-question="${index + 1}" ${index < draft.items.length - 1 ? '' : 'disabled'}>Câu tiếp</button>
          </div>
          <button class="button primary" type="submit">Lưu bộ 15 câu</button>
        </div>
      </form>`;
      refreshReview();
      if (focus) content.querySelector(focus)?.focus({ preventScroll: true });
    }

    function reset() {
      request?.abort();
      request = null;
      if (draft) draft.items.forEach(item => { if (item.preview) URL.revokeObjectURL(item.preview); });
      draft = null;
      index = 0;
      content.replaceChildren();
    }

    async function upload(form) {
      const input = new FormData(form);
      const date = input.get('date');
      const file = input.get('word');
      const message = form.querySelector('.import-message');
      if (!file.name.toLowerCase().endsWith('.docx')) {
        message.textContent = 'Hãy chọn file Word có phần mở rộng .docx.';
        return;
      }
      const active = new AbortController();
      request = active;
      form.querySelectorAll('input, button').forEach(element => { element.disabled = true; });
      message.classList.remove('incorrect-text');
      message.textContent = 'Đang mở file Word…';
      try {
        const result = await WordImport.read(file, text => { message.textContent = text; }, active.signal);
        if (active.signal.aborted || request !== active) return;
        draft = {
          name: file.name, date, hash: result.hash,
          items: result.questions.map(item => ({
            ...item, topic: WordImport.suggestTopic(item), preview: item.preview ? URL.createObjectURL(item.preview) : '',
          })),
        };
        showReview();
        content.querySelector('.import-map button').focus();
      } catch (error) {
        if (active.signal.aborted) return;
        message.classList.add('incorrect-text');
        message.textContent = error.message?.startsWith('Đã tìm thấy') || error.message?.startsWith('Không') || error.message?.includes('Word bị lỗi')
          ? error.message : 'Không đọc được file. Hãy thử lưu lại dưới dạng .docx rồi nhập lại.';
      } finally {
        if (request === active) request = null;
        form.querySelectorAll('input, button').forEach(element => { element.disabled = false; });
      }
    }

    document.querySelector('#open-import').addEventListener('click', () => {
      showUpload();
      dialog.showModal();
    });
    dialog.querySelector('#close-import').addEventListener('click', () => dialog.close());
    dialog.addEventListener('close', reset);

    content.addEventListener('click', event => {
      const button = event.target.closest('[data-import-question]');
      if (!button || button.disabled) return;
      index = Number(button.dataset.importQuestion);
      showReview('.import-map [aria-current="step"]');
    });
    content.addEventListener('input', event => {
      if (!draft) return;
      const input = event.target;
      const item = draft.items[index];
      if (input.name === 'prompt') item.prompt = input.value;
      if (input.name === 'option') item.options[Number(input.dataset.option)] = input.value;
      if (input.name === 'topic') item.topic = input.value;
      if (input.name === 'review-date') draft.date = input.value;
      if (input.name === 'correct') {
        item.correct = [...content.querySelectorAll('input[name="correct"]:checked')].map(option => Number(option.value));
      }
      content.querySelector('#word-review-error').textContent = '';
      refreshReview();
    });
    content.addEventListener('submit', event => {
      event.preventDefault();
      if (event.target.id === 'word-upload') {
        if (!request) upload(event.target);
        return;
      }
      const incomplete = draft.items.findIndex(item => !valid(item));
      if (incomplete !== -1) {
        index = incomplete;
        showReview('.import-map [aria-current="step"]');
        content.querySelector('#word-review-error').textContent = `Câu ${index + 1} cần câu hỏi, bốn phương án khác nhau, đáp án đúng và chủ đề.`;
        return;
      }
      try {
        onSave({ date: draft.date, hash: draft.hash, items: draft.items.map(item => ({
          prompt: item.prompt.trim(), options: item.options.map(option => option.trim()), correct: item.correct, topic: item.topic,
        })) });
        dialog.close();
      } catch (error) {
        content.querySelector('#word-review-error').textContent = error.message;
      }
    });
  }

  return { setup };
})();
