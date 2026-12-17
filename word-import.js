const WordImport = (() => {
  const wordNS = 'http://schemas.openxmlformats.org/wordprocessingml/2006/main';
  const drawingNS = 'http://schemas.openxmlformats.org/drawingml/2006/main';
  const relationNS = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  const letters = 'ABCD';
  const scripts = new Map();

  function loadScript(path) {
    if (!scripts.has(path)) {
      scripts.set(path, new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = path;
        script.onload = resolve;
        script.onerror = () => {
          scripts.delete(path);
          script.remove();
          reject(new Error(`Không thể tải ${path}. Hãy mở trang từ thư mục dự án có đầy đủ các file.`));
        };
        document.head.append(script);
      }));
    }
    return scripts.get(path);
  }

  async function newOcrWorker() {
    await Promise.all([loadScript('vendor/tesseract.min.js'), loadScript('vendor/ocr-payload.js')]);
    const payload = globalThis.StudyOcrPayload;
    const models = Object.fromEntries(payload.languages.map(({ code, gzip }) => [`https://study-ocr.invalid/${code}.traineddata.gz`, gzip]));
    const loadModels = `const models = ${JSON.stringify(models)};
      self.fetch = async url => {
        const content = models[String(url)];
        if (!content) return new Response(null, { status: 404 });
        return new Response(Uint8Array.from(atob(content), character => character.charCodeAt(0)));
      };
    `;
    const workerUrl = URL.createObjectURL(new Blob([loadModels, payload.worker], { type: 'text/javascript' }));
    let timeout;
    const startup = Tesseract.createWorker('vie+eng', 1, {
      workerPath: workerUrl, workerBlobURL: false, langPath: 'https://study-ocr.invalid', cacheMethod: 'none', errorHandler: () => {},
    });
    try {
      const worker = await Promise.race([startup, new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error('Không khởi động được công cụ đọc ảnh. Hãy thử lại bằng Chrome hoặc Edge.')), 30_000);
      })]);
      await worker.setParameters({ tessedit_pageseg_mode: Tesseract.PSM.SINGLE_BLOCK });
      return worker;
    } catch (error) {
      startup.then(worker => worker.terminate(), () => {});
      throw error;
    } finally {
      clearTimeout(timeout);
      URL.revokeObjectURL(workerUrl);
    }
  }

  async function readXml(zip, path) {
    const file = zip.file(path);
    if (!file) throw new Error('Không tìm thấy nội dung Word trong file đã chọn.');
    const result = new DOMParser().parseFromString(await file.async('string'), 'application/xml');
    if (result.getElementsByTagName('parsererror').length) throw new Error('Nội dung Word bị lỗi.');
    return result;
  }

  function parseText(word) {
    const lines = [...word.getElementsByTagNameNS(wordNS, 'p')].flatMap(paragraph =>
      [...paragraph.getElementsByTagNameNS(wordNS, 'r')].map(run => [...run.childNodes].map(node => {
        if (node.localName === 'br') return '\n';
        if (node.localName === 'tab') return ' ';
        return node.localName === 't' ? node.textContent : '';
      }).join('')).join('').split('\n')).map(line => line.trim()).filter(Boolean);
    const result = [];
    const questionLine = /^(?:câu(?: hỏi)?\s*\d+[.):\s]*|\d+[.)]\s+)(.*)$/iu;
    const optionLine = /^([A-D])[.):\-]\s*(.+)$/u;
    let item;
    let activeOption = -1;
    for (const line of lines) {
      const question = line.match(questionLine);
      const option = line.match(optionLine);
      const key = line.match(/^(?:đáp án(?: đúng)?|đúng)\s*[:\-]\s*(.*)$/iu);
      if (question) {
        item = { prompt: question[1].trim(), options: ['', '', '', ''], correct: [] };
        result.push(item);
        activeOption = -1;
      } else if (item && key) {
        item.correct = [...new Set((key[1].toUpperCase().match(/\b[A-D]\b|^[A-D]+$/g) ?? []).join(''))].map(letter => letters.indexOf(letter));
        activeOption = -1;
      } else if (item && option) {
        activeOption = letters.indexOf(option[1]);
        item.options[activeOption] = option[2].trim();
      } else if (item && activeOption >= 0) {
        item.options[activeOption] += ` ${line}`;
      } else if (item && !item.options.some(Boolean)) {
        item.prompt = `${item.prompt} ${line}`.trim();
      }
    }
    return result.filter(question => question.prompt || question.options.some(Boolean));
  }

  async function findImages(zip, word) {
    const drawings = [...word.getElementsByTagNameNS(drawingNS, 'blip')];
    if (!drawings.length) return [];
    const rels = await readXml(zip, 'word/_rels/document.xml.rels');
    const targets = new Map();
    for (const relation of rels.getElementsByTagNameNS('*', 'Relationship')) {
      if (!relation.getAttribute('Type')?.endsWith('/image') || relation.getAttribute('TargetMode') === 'External') continue;
      const url = new URL(relation.getAttribute('Target'), 'https://docx.local/word/document.xml');
      if (url.origin === 'https://docx.local') targets.set(relation.getAttribute('Id'), decodeURIComponent(url.pathname.slice(1)));
    }
    return drawings.map(drawing => zip.file(targets.get(drawing.getAttributeNS(relationNS, 'embed')) ?? '')).filter(Boolean);
  }

  function canvas(width, height) {
    const result = document.createElement('canvas');
    result.width = Math.ceil(width);
    result.height = Math.ceil(height);
    return result;
  }

  function borderTone(pixels, offset) {
    const red = pixels[offset];
    const green = pixels[offset + 1];
    const blue = pixels[offset + 2];
    if (green >= 140 && green - red >= 28 && green - blue >= 10) return 'green';
    if (red > 245 && green > 175 && green < 247 && green - blue > 28) return 'amber';
    if (red >= 218 && red <= 245 && green >= red && green - red <= 8 && blue >= red && blue - red <= 23) return 'neutral';
    return '';
  }

  function answerRows(image) {
    const { width, height, data } = image;
    const centers = [.52, .61, .4].map(ratio => Math.round(width * ratio));
    const edges = [];
    for (let y = 0; y < height; y++) {
      for (const x of centers) {
        const offset = y * width * 4;
        const tone = borderTone(data, offset + x * 4);
        if (!tone) continue;
        let left = x;
        let right = x;
        while (left > 0 && borderTone(data, offset + (left - 1) * 4) === tone) left--;
        while (right < width - 1 && borderTone(data, offset + (right + 1) * 4) === tone) right++;
        if (right - left < width * .36) continue;
        const previous = edges.at(-1);
        if (previous?.tone === tone && y - previous.end <= 2) {
          previous.end = y;
          previous.left = Math.min(previous.left, left);
          previous.right = Math.max(previous.right, right);
        } else {
          edges.push({ top: y, end: y, left, right, tone });
        }
        break;
      }
    }

    const borders = edges.filter(edge => edge.end - edge.top <= Math.max(4, Math.round(width * .003)));
    for (let start = 0; start <= borders.length - 8; start++) {
      const group = borders.slice(start, start + 8);
      const rows = [];
      for (let index = 0; index < group.length; index += 2) {
        const [top, bottom] = [group[index], group[index + 1]];
        const align = width * .035;
        const distance = bottom.top - top.end;
        const gap = rows.length ? top.top - rows.at(-1).bottom : 0;
        if (top.tone !== bottom.tone || distance < width * .019 || distance > width * .17 ||
            Math.abs(top.left - group[0].left) > align || Math.abs(bottom.left - group[0].left) > align ||
            Math.abs(top.right - group[0].right) > align || Math.abs(bottom.right - group[0].right) > align ||
            (rows.length && (gap < 2 || gap > distance * .43))) break;
        rows.push({ top: top.end + 2, bottom: bottom.top - 2, correct: top.tone === 'green' });
      }
      if (rows.length !== 4) continue;
      const typicalHeight = Math.min(...rows.map(row => row.bottom - row.top));
      return {
        rows, typicalHeight,
        left: Math.max(0, Math.min(...group.map(edge => edge.left)) - Math.round(typicalHeight * .28)),
        right: Math.min(width, Math.max(...group.map(edge => edge.right)) + Math.round(typicalHeight * .28)),
      };
    }
    return null;
  }

  function ocrCanvas(input, regions) {
    const scale = 2;
    const padding = 14;
    const output = canvas(Math.max(...regions.map(region => region.width)) * scale + 2 * padding,
      regions.reduce((height, region) => height + region.height * scale + padding, padding));
    const context = output.getContext('2d');
    context.fillStyle = '#fff';
    context.fillRect(0, 0, output.width, output.height);
    let y = padding;
    for (const region of regions) {
      context.drawImage(input, region.x, region.y, region.width, region.height, padding, y, region.width * scale, region.height * scale);
      region.from = y - padding / 2;
      y += region.height * scale + padding;
      region.to = y - padding / 2;
    }
    const pixels = context.getImageData(0, 0, output.width, output.height);
    for (let offset = 0; offset < pixels.data.length; offset += 4) {
      const luminance = (pixels.data[offset] * 3 + pixels.data[offset + 1] * 6 + pixels.data[offset + 2]) / 10;
      const value = Math.min(255, Math.max(0, (luminance - 34) * 1.45));
      pixels.data[offset] = pixels.data[offset + 1] = pixels.data[offset + 2] = value;
    }
    context.putImageData(pixels, 0, 0);
    return output;
  }

  function visibleTextLines(image, left, right, top, bottom) {
    const lines = [];
    for (let y = top; y < bottom; y++) {
      let dark = 0;
      for (let x = left; x < right; x++) {
        const position = (y * image.width + x) * 4;
        if (image.data[position] + image.data[position + 1] + image.data[position + 2] < 450) dark++;
        if (dark >= 3) break;
      }
      if (dark < 3) continue;
      const line = lines.at(-1);
      if (line && y - line.bottom <= 4) line.bottom = y;
      else lines.push({ top: y, bottom: y });
    }
    return lines.filter(line => line.bottom - line.top >= 4);
  }

  function removeSelectionHighlight(image, left, right, top, bottom) {
    const { width, data } = image;
    let changed = false;
    for (let y = top; y < bottom; y++) {
      let first = -1;
      let last = -1;
      let bluePixels = 0;
      for (let x = left; x < right; x++) {
        const offset = (y * width + x) * 4;
        const [red, green, blue] = [data[offset], data[offset + 1], data[offset + 2]];
        if (red > 115 || blue - red < 80 || blue - green < 55) continue;
        if (first < 0) first = x;
        last = x;
        bluePixels++;
      }
      if (bluePixels < 14 || bluePixels / (last - first + 1) < .20) continue;
      changed = true;
      for (let x = first; x <= last; x++) {
        const offset = (y * width + x) * 4;
        const value = Math.max(0, Math.min(255, (255 - data[offset]) * 1.25));
        data[offset] = data[offset + 1] = data[offset + 2] = value;
      }
    }
    return changed;
  }

  function linesFromOcr(data, regions) {
    const lines = (data.blocks ?? []).flatMap(block => block.paragraphs.flatMap(paragraph => paragraph.lines));
    return regions.map((region, index) => lines.filter(line => {
      const center = (line.bbox.y0 + line.bbox.y1) / 2;
      return center >= region.from && center < region.to;
    }).sort((a, b) => a.bbox.y0 - b.bbox.y0 || a.bbox.x0 - b.bbox.x0)
      .map(line => line.text.trim()).filter(line => index !== 0 || !/trắc nghiệm (?:một|nhiều) đáp án|^chọn \d đáp án đúng/i.test(line))
      .join(' ').replace(/\s+/g, ' ').normalize('NFC').trim());
  }

  async function recognizeImage(worker, image) {
    const blob = await image.async('blob');
    const manual = { prompt: '', options: ['', '', '', ''], correct: [], manual: true };
    let bitmap;
    try {
      bitmap = await createImageBitmap(blob);
    } catch {
      return manual;
    }
    const scale = Math.min(1, 2000 / bitmap.width);
    const input = canvas(bitmap.width * scale, bitmap.height * scale);
    const context = input.getContext('2d', { willReadFrequently: true });
    context.drawImage(bitmap, 0, 0, input.width, input.height);
    bitmap.close();
    const pixels = context.getImageData(0, 0, input.width, input.height);
    const geometry = answerRows(pixels);
    if (!geometry) return { ...manual, preview: await new Promise(resolve => input.toBlob(resolve, 'image/png')) };

    const { left, right, rows, typicalHeight: unit } = geometry;
    const searchTop = Math.max(0, Math.round(rows[0].top - unit * 2));
    const searchBottom = Math.round(rows[0].top - unit * .12);
    const removedHighlight = removeSelectionHighlight(pixels, left, right, searchTop, searchBottom);
    const promptLines = visibleTextLines(pixels, left, right, searchTop, searchBottom);
    let firstLine = promptLines.length - 1;
    while (firstLine > 0 && promptLines[firstLine].top - promptLines[firstLine - 1].bottom < unit * .36) firstLine--;
    const promptTop = Math.max(searchTop, (promptLines[firstLine]?.top ?? searchTop) - 5);
    const promptBottom = Math.min(searchBottom, (promptLines.at(-1)?.bottom ?? searchBottom) + 5);
    const regions = [{ x: left, y: promptTop, width: right - left, height: promptBottom - promptTop }];
    const optionLeft = left + Math.round(unit * 1.55);
    const optionRight = right - Math.round(unit * .64);
    for (const row of rows) {
      const lines = visibleTextLines(pixels, optionLeft, optionRight, row.top, row.bottom);
      const top = Math.max(row.top, (lines[0]?.top ?? row.top) - 5);
      const bottom = Math.min(row.bottom, (lines.at(-1)?.bottom ?? row.bottom) + 5);
      regions.push({ x: optionLeft, y: top, width: optionRight - optionLeft, height: bottom - top });
    }
    const previewTop = Math.max(0, promptTop - 4);
    const preview = canvas(right - left + 8, rows.at(-1).bottom - previewTop + 8);
    preview.getContext('2d').drawImage(input, left - 4, previewTop, preview.width, preview.height, 0, 0, preview.width, preview.height);
    if (removedHighlight) context.putImageData(pixels, 0, 0);
    const prepared = ocrCanvas(input, regions);
    const { data } = await worker.recognize(prepared, {}, { text: true, blocks: true });
    const [prompt, ...options] = linesFromOcr(data, regions);
    return {
      prompt, options, correct: rows.flatMap((row, index) => row.correct ? [index] : []),
      preview: await new Promise(resolve => preview.toBlob(resolve, 'image/png')),
    };
  }

  async function read(file, progress, signal) {
    await loadScript('vendor/jszip.min.js');
    signal.throwIfAborted();
    const bytes = await file.arrayBuffer();
    const hash = crypto.subtle ? [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))]
      .map(value => value.toString(16).padStart(2, '0')).join('') : '';
    const zip = await JSZip.loadAsync(bytes);
    const word = await readXml(zip, 'word/document.xml');
    const text = parseText(word);
    const completeText = text.length === 15 && text.every(item => item.prompt && item.options.every(Boolean));
    const images = completeText ? [] : await findImages(zip, word);
    const size = images.length || text.length;
    if (size !== 15) throw new Error(`Đã tìm thấy ${size} ${images.length ? 'ảnh' : 'câu dạng văn bản'}. File cần có 15 câu, mỗi câu một ảnh chụp như file mẫu hoặc một câu Word có phương án A–D.`);
    if (!images.length) return { hash, questions: text };

    signal.throwIfAborted();
    progress('Đang khởi động công cụ đọc ảnh…');
    const worker = await newOcrWorker();
    try {
      const questions = [];
      for (const image of images) {
        signal.throwIfAborted();
        progress(`Đang đọc ảnh ${questions.length + 1}/${images.length}…`);
        questions.push(await recognizeImage(worker, image));
      }
      return { hash, questions };
    } finally {
      await worker.terminate();
    }
  }

  const topicRules = [
    ['socket-topic-1', /\bdns\b|datagram|udp socket|serversocket|accept\s*\(|inetaddress|subnet|cổng đích|mô hình osi/gu],
    ['socket-topic-2', /framing|length prefix|so_timeout|readline|tcp client|read\(\)|socket tcp|ranh giới thông điệp/gu],
    ['socket-topic-3', /\bicmp\b|time exceeded|cap_net_raw|sock_raw|raw socket|ghép mảnh|\bdf\b/gu],
    ['concurrency-topic-1', /serializable|bufferedwriter|inputstream|outputstream|thread|synchronized|notifyall|runnable|busy.spin|\bspin\b|futex|shared memory|\butf-8\b/gu],
    ['concurrency-topic-2', /asyncio|event loop|overload|quá tải|load shedding|backpressure|hàng đợi ưu tiên|requests\.get|throttling|coalescing|dashboard/gu],
    ['concurrency-topic-3', /io[_\s-]?uring|\bsqe\b|\bcqe\b|user_data|netty/gu],
    ['transport-topic-1', /quic|anti-amplification|chống khuếch đại|initial packet/gu],
    ['transport-topic-2', /\bcubic\b|hystart|\bcwnd\b|reno|\brtt\b|slow start|tắc nghẽn|receive window/gu],
    ['transport-topic-3', /\btls\b|forward secrecy|\bdhe\b|\becdhe\b|khóa phiên/gu],
    ['multicast-topic-1', /multicast|join\s*group|\bn(i|l)c\b|networkinterface|multicastsocket|\b224\.0\.0\.0|thẻ mạng/gu],
    ['multicast-topic-2', /\bssm\b|\basm\b|232\.\d|rendezvous|msdp|source.specific|any.source/gu],
    ['load-topic-1', /health check|active check|probe|\bfall\b|\brise\b|kiểm tra sức khỏe/gu],
    ['load-topic-2', /benchmark|round.robin|least connections|\bp2c\b|tail latency|cân bằng tải|\bp99\b|weighted round/gu],
    ['distributed-topic-1', /\brmi\b|\brpc\b|remoteexception|remote interface|rmiregistry|\bregistry\b|\bstub\b/gu],
    ['distributed-topic-2', /\bchord\b|\bdht\b|successor list|finger table/gu],
    ['distributed-topic-3', /consistent hash|\bvnode\b|murmurhash|xxhash|ceilingentry/gu],
    ['protocols-topic-1', /\bhttp(?:s|\/\d)?\b|content.length|http status|cache.control|http header/gu],
    ['protocols-topic-2', /\bsmtp\b|\bftp\b|\bimap\b|\bpop3\b|rcpt to|passive mode|java.?mail|\bbcc\b/gu],
    ['service-topic-1', /\bsoap\b|\bwsdl\b|\buddi\b|\bsoa\b|jax.ws|ws.security|usernametoken|web service/gu],
    ['service-topic-2', /\bmvc\b|\bmvvm\b|\bswing\b|controller|viewmodel/gu],
    ['jdbc-topic-1', /\bjdbc\b|resultset|preparedstatement|transaction|\bcommit\b|rollback|truy vấn|auto.commit/gu],
    ['jdbc-topic-2', /hikaricp|failover|maxlifetime|connectiontimeout|connection pool|nhóm kết nối|validation|database pool|warm.up|trả kết nối/gu],
  ];

  function suggestTopic(question) {
    const prompt = question.prompt.toLowerCase();
    const selected = question.correct.map(index => question.options[index]).join(' ').toLowerCase();
    const candidates = topicRules.map(([topic, rule]) => ({
      topic, score: new Set(prompt.match(rule)).size * 5 + new Set(selected.match(rule)).size * 2,
    })).sort((a, b) => b.score - a.score);
    if (/\buds\b|so_peercred|unix domain socket/.test(prompt)) return 'socket-topic-4';
    if (/little.s law|worker thread|copyonwrite|concurrenthashmap|chat server broadcast/.test(prompt)) return 'concurrency-topic-4';
    if (/remote object|corba|remote interface/.test(prompt)) return 'distributed-topic-1';
    if (/udp 443/.test(prompt)) return 'transport-topic-1';
    if (/igmp snooping/.test(prompt)) return 'multicast-topic-1';
    if (/panic threshold|envoy/.test(prompt)) return 'load-topic-1';
    if (/ws.reliablemessaging/.test(prompt)) return 'service-topic-1';
    if (/data trùng lặp/.test(prompt)) return 'socket-topic-1';
    // Protocol-specific vocabulary outranks its parent topic when both appear.
    if (/\bssm\b|\basm\b|232\.\d|source.specific/i.test(prompt)) return 'multicast-topic-2';
    if (/\bbenchmark\b|round.robin|least connections|\bp2c\b/i.test(prompt)) return 'load-topic-2';
    if (/\bquic\b/i.test(prompt)) return 'transport-topic-1';
    if (/\brmi\b/i.test(prompt)) return 'distributed-topic-1';
    if (/\bchord\b/i.test(prompt)) return 'distributed-topic-2';
    if (/failover|maxlifetime|hikaricp|trả kết nối/i.test(prompt)) return 'jdbc-topic-2';
    if (candidates[0].score >= 4 && candidates[0].score > candidates[1].score) return candidates[0].topic;
    return '';
  }

  return { read, suggestTopic };
})();
