// Poster session evaluation form.
// The criteria, weights, scale, and questions below drive the web form, the exported PDF,
// and the printable paper form. Change them here only.
(function () {
    'use strict';

    const CRITERIA = [
        {
            key: 'poster', name: 'Poster design', weight: 30,
            hint: 'The message comes across from 2 m away, with a headline that states the main result, one central figure, little text, readable fonts, and a logical reading order. The original paper and its authors are cited.',
            short: 'headline with the result, one big figure, little text, paper cited'
        },
        {
            key: 'pitch', name: 'Pitch', weight: 30,
            hint: 'In about 30 seconds, the problem and the main result are clear. The student adapts to the visitor and talks with them instead of reading the poster.',
            short: 'problem and result in about 30 s, adapts to the visitor'
        },
        {
            key: 'understanding', name: 'Understanding of the paper', weight: 30,
            hint: 'Explains the idea, the method, and the evaluation (setup, baselines, metrics) in their own words. Answers questions correctly and can go beyond what is on the poster.',
            short: 'idea, method, evaluation in own words, correct answers'
        },
        {
            key: 'critical', name: 'Critical view', weight: 10,
            hint: 'Names the assumptions and limitations of the paper, relates it to other work, and has an own, argued opinion about it.',
            short: 'assumptions, limitations, related work, own opinion'
        }
    ];

    // Same scale as the seminar presentation sheet.
    const SCALE = [
        [1, 'Unsatisfactory'],
        [2, 'Needs improvement'],
        [3, 'Satisfactory'],
        [4, 'Good'],
        [5, 'Very good'],
        [6, 'Excellent (bonus)']
    ];

    const QUESTIONS = [
        'What problem does the paper solve, and who has this problem?',
        'Which result would you remember from this paper, and why?',
        'How did the authors test their idea, and what did they compare against?',
        'What is the weakest point of the paper? What would you do differently?'
    ];

    const DEFAULT_EVENT = 'Scientific Seminar, interactive poster session';
    const STORAGE_KEY = 'posterEvaluation.v1';
    const ASSETS = window.POSTER_EVAL_ASSETS || {};
    const DARK_RED = [135, 0, 0];

    const form = document.getElementById('evaluationForm');
    const list = document.getElementById('posterList');
    const template = document.getElementById('posterTemplate');

    // ------------------------------------------------------------------ state

    function today() {
        const d = new Date();
        const pad = n => String(n).padStart(2, '0');
        return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    }
    function uid() {
        return Math.random().toString(36).slice(2, 10);
    }
    function newPoster() {
        return { id: uid(), student: '', paper: '', ratings: {}, nominate: false, notes: '' };
    }
    function newState() {
        return { evaluator: '', date: today(), event: DEFAULT_EVENT, posters: [newPoster()] };
    }
    function normalize(data) {
        const s = newState();
        if (!data || typeof data !== 'object') return s;
        s.evaluator = String(data.evaluator || '');
        s.date = String(data.date || s.date);
        s.event = String(data.event || DEFAULT_EVENT);
        if (Array.isArray(data.posters) && data.posters.length) {
            s.posters = data.posters.map(p => {
                const ratings = {};
                CRITERIA.forEach(c => {
                    const v = Number(p && p.ratings && p.ratings[c.key]);
                    if (v >= 1 && v <= SCALE.length) ratings[c.key] = v;
                });
                return {
                    id: uid(),
                    student: String((p && p.student) || ''),
                    paper: String((p && p.paper) || ''),
                    ratings,
                    nominate: Boolean(p && p.nominate),
                    notes: String((p && p.notes) || '')
                };
            });
        }
        return s;
    }
    function load() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            return raw ? normalize(JSON.parse(raw)) : null;
        } catch (e) {
            return null;
        }
    }
    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) { /* private mode or full storage: the form still works */ }
    }

    let state = load() || newState();

    // ---------------------------------------------------------------- helpers

    function isComplete(p) {
        return CRITERIA.every(c => p.ratings[c.key]);
    }
    function isEmpty(p) {
        return !p.student.trim() && !p.paper.trim() && !p.notes.trim() && !p.nominate &&
            Object.keys(p.ratings).length === 0;
    }
    function weightedScore(p) {
        if (!isComplete(p)) return null;
        const total = CRITERIA.reduce((s, c) => s + c.weight, 0);
        return CRITERIA.reduce((s, c) => s + c.weight * p.ratings[c.key], 0) / total;
    }
    function scaleLabel(v) {
        const hit = SCALE.find(s => s[0] === v);
        return hit ? hit[1] : '';
    }
    function el(tag, attrs, text) {
        const e = document.createElement(tag);
        Object.entries(attrs || {}).forEach(([k, v]) => e.setAttribute(k, v));
        if (text !== undefined) e.textContent = text;
        return e;
    }
    function showNotification(message) {
        const n = document.getElementById('notification');
        n.textContent = message;
        n.style.display = 'block';
        clearTimeout(showNotification.timer);
        showNotification.timer = setTimeout(() => { n.style.display = 'none'; }, 3500);
    }
    function slug(s) {
        return (s || '').trim().replace(/[^A-Za-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'evaluator';
    }
    function autosize(t) {
        t.style.height = 'auto';
        t.style.height = t.scrollHeight + 4 + 'px';
    }

    // ----------------------------------------------------------------- guide

    function renderGuide() {
        const table = document.getElementById('guideCriteria');
        CRITERIA.forEach((c, i) => {
            const tr = el('tr');
            tr.appendChild(el('td', {}, `${i + 1}. ${c.name} (${c.weight}%)`));
            tr.appendChild(el('td', {}, c.hint));
            table.appendChild(tr);
        });
        const scale = document.getElementById('guideScale');
        SCALE.forEach(([v, label]) => scale.appendChild(el('span', {}, `${v}: ${label}`)));
        const qs = document.getElementById('guideQuestions');
        QUESTIONS.forEach(q => qs.appendChild(el('li', {}, q)));
    }

    // ----------------------------------------------------------------- cards

    function buildCriteria(container, poster) {
        CRITERIA.forEach((c, i) => {
            const row = el('div', { class: 'criterion', 'data-criterion': c.key });
            const text = el('div', { class: 'criterion-text' });
            text.appendChild(el('span', { class: 'criterion-name' }, `${i + 1}. ${c.name}`));
            text.appendChild(el('span', { class: 'criterion-weight' }, `${c.weight}%`));
            text.appendChild(el('div', { class: 'criterion-hint' }, c.hint));
            row.appendChild(text);

            const wrap = el('div', { class: 'rating-wrap' });
            const group = el('div', { class: 'rating', role: 'radiogroup', 'aria-label': c.name });
            SCALE.forEach(([v, label]) => {
                const lab = el('label', { title: `${v}: ${label}` });
                const input = el('input', { type: 'radio', name: `r_${poster.id}_${c.key}`, value: String(v), 'data-rating': c.key });
                if (poster.ratings[c.key] === v) input.checked = true;
                lab.appendChild(input);
                lab.appendChild(el('span', {}, String(v)));
                group.appendChild(lab);
            });
            wrap.appendChild(group);
            wrap.appendChild(el('span', { class: 'rating-label' }, scaleLabel(poster.ratings[c.key])));
            row.appendChild(wrap);
            container.appendChild(row);
        });
    }

    function renderCards() {
        list.textContent = '';
        state.posters.forEach((p, i) => {
            const card = template.content.firstElementChild.cloneNode(true);
            card.dataset.id = p.id;
            card.id = `poster_${p.id}`;
            card.querySelector('.poster-number').textContent = `Poster ${i + 1}`;
            card.querySelector('[data-field="student"]').value = p.student;
            card.querySelector('[data-field="paper"]').value = p.paper;
            card.querySelector('[data-field="nominate"]').checked = p.nominate;
            card.querySelector('[data-field="notes"]').value = p.notes;
            buildCriteria(card.querySelector('.criteria'), p);
            list.appendChild(card);
            updateScore(card, p);
            autosize(card.querySelector('textarea'));
        });
        renderSummary();
    }

    function updateScore(card, p) {
        const span = card.querySelector('.poster-score');
        const s = weightedScore(p);
        span.textContent = s === null ? 'not complete' : `Score ${s.toFixed(2)}`;
        span.classList.toggle('pending', s === null);
    }

    function renderSummary() {
        const table = document.getElementById('summaryTable');
        table.textContent = '';
        const head = el('tr');
        ['#', 'Student'].concat(CRITERIA.map(c => `${c.name.split(' ')[0]} (${c.weight}%)`), ['Score', 'Best poster'])
            .forEach(h => head.appendChild(el('th', {}, h)));
        table.appendChild(head);
        state.posters.forEach((p, i) => {
            if (isEmpty(p)) return;
            const tr = el('tr');
            tr.appendChild(el('td', {}, String(i + 1)));
            const nameCell = el('td');
            const a = el('a', {}, p.student.trim() || '(no name)');
            a.addEventListener('click', () => document.getElementById(`poster_${p.id}`).scrollIntoView({ behavior: 'smooth' }));
            nameCell.appendChild(a);
            tr.appendChild(nameCell);
            CRITERIA.forEach(c => tr.appendChild(el('td', {}, p.ratings[c.key] ? String(p.ratings[c.key]) : '')));
            const s = weightedScore(p);
            tr.appendChild(el('td', {}, s === null ? '' : s.toFixed(2)));
            tr.appendChild(el('td', {}, p.nominate ? 'yes' : ''));
            table.appendChild(tr);
        });
        document.getElementById('summaryBox').style.display = table.rows.length > 1 ? '' : 'none';
    }

    function renderGlobals() {
        form.querySelectorAll('[data-global]').forEach(inp => { inp.value = state[inp.dataset.global] || ''; });
    }

    function findPoster(target) {
        const card = target.closest('.poster-card');
        if (!card) return [null, null];
        return [card, state.posters.find(p => p.id === card.dataset.id)];
    }

    form.addEventListener('input', e => {
        const t = e.target;
        if (t.dataset.global) {
            state[t.dataset.global] = t.value;
            t.classList.remove('error-border');
            save();
            return;
        }
        const [card, p] = findPoster(t);
        if (!p) return;
        if (t.dataset.rating) {
            p.ratings[t.dataset.rating] = Number(t.value);
            const wrap = t.closest('.rating-wrap');
            wrap.querySelector('.rating-label').textContent = scaleLabel(Number(t.value));
            wrap.querySelector('.rating').classList.remove('error-border');
        } else if (t.dataset.field === 'nominate') {
            p.nominate = t.checked;
        } else if (t.dataset.field) {
            p[t.dataset.field] = t.value;
            t.classList.remove('error-border');
            if (t.tagName === 'TEXTAREA') autosize(t);
        }
        updateScore(card, p);
        renderSummary();
        save();
    });
    // Some browsers fire only "change" for radios and checkboxes.
    form.addEventListener('change', e => {
        const t = e.target;
        if (t.type !== 'radio' && t.type !== 'checkbox') return;
        const [card, p] = findPoster(t);
        if (!p) return;
        if (t.dataset.rating && t.checked) {
            p.ratings[t.dataset.rating] = Number(t.value);
            const wrap = t.closest('.rating-wrap');
            wrap.querySelector('.rating-label').textContent = scaleLabel(Number(t.value));
            wrap.querySelector('.rating').classList.remove('error-border');
        } else if (t.dataset.field === 'nominate') {
            p.nominate = t.checked;
        }
        updateScore(card, p);
        renderSummary();
        save();
    });

    list.addEventListener('click', e => {
        const btn = e.target.closest('.poster-remove');
        if (!btn) return;
        const [, p] = findPoster(btn);
        if (!p) return;
        if (!isEmpty(p) && !confirm(`Remove the evaluation of ${p.student.trim() || 'this poster'}?`)) return;
        state.posters = state.posters.filter(x => x !== p);
        if (!state.posters.length) state.posters.push(newPoster());
        renderCards();
        save();
    });

    document.getElementById('addPoster').addEventListener('click', () => {
        state.posters.push(newPoster());
        renderCards();
        save();
        const last = list.lastElementChild;
        last.scrollIntoView({ behavior: 'smooth', block: 'start' });
        last.querySelector('[data-field="student"]').focus({ preventScroll: true });
    });

    document.getElementById('resetForm').addEventListener('click', () => {
        if (!confirm('Delete all evaluations in this form? Use "Save Data" first if you want to keep them.')) return;
        const evaluator = state.evaluator;
        state = newState();
        state.evaluator = evaluator;
        renderGlobals();
        renderCards();
        save();
    });

    // ------------------------------------------------------- save and import

    document.getElementById('saveJson').addEventListener('click', () => {
        const data = {
            evaluator: state.evaluator, date: state.date, event: state.event,
            posters: state.posters.filter(p => !isEmpty(p)).map(p => ({
                student: p.student, paper: p.paper, ratings: p.ratings,
                score: weightedScore(p), nominate: p.nominate, notes: p.notes
            }))
        };
        const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
        deliver(blob, `poster_evaluation_${slug(state.evaluator)}.json`);
    });

    // Phones get the share sheet (Save to Files, Mail, ...), where plain downloads often fail.
    // Everything else, and any failed share, falls back to a normal download.
    async function deliver(blob, name) {
        const isPhone = window.matchMedia('(pointer: coarse)').matches;
        if (isPhone && navigator.canShare && typeof File === 'function') {
            const file = new File([blob], name, { type: blob.type });
            if (navigator.canShare({ files: [file] })) {
                try {
                    await navigator.share({ files: [file], title: name });
                    return;
                } catch (err) {
                    if (err && err.name === 'AbortError') return;
                }
            }
        }
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = name;
        document.body.appendChild(link);
        link.click();
        link.remove();
        setTimeout(() => URL.revokeObjectURL(link.href), 10000);
    }

    document.getElementById('importBtn').addEventListener('click', () => document.getElementById('importJSON').click());
    document.getElementById('importJSON').addEventListener('change', e => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = ev => {
            try {
                state = normalize(JSON.parse(ev.target.result));
                renderGlobals();
                renderCards();
                save();
                showNotification('Data imported.');
            } catch (err) {
                showNotification('This file could not be read.');
            }
        };
        reader.readAsText(file);
        e.target.value = '';
    });

    // ------------------------------------------------------------ validation

    function validate() {
        let ok = true;
        form.querySelectorAll('.error-border').forEach(x => x.classList.remove('error-border'));
        const evaluator = document.getElementById('evaluator');
        if (!state.evaluator.trim()) { evaluator.classList.add('error-border'); ok = false; }
        const filled = state.posters.filter(p => !isEmpty(p));
        if (!filled.length) {
            showNotification('Please evaluate at least one poster.');
            return false;
        }
        filled.forEach(p => {
            const card = document.getElementById(`poster_${p.id}`);
            if (!p.student.trim()) { card.querySelector('[data-field="student"]').classList.add('error-border'); ok = false; }
            CRITERIA.forEach(c => {
                if (!p.ratings[c.key]) {
                    card.querySelector(`[data-criterion="${c.key}"] .rating`).classList.add('error-border');
                    ok = false;
                }
            });
        });
        if (!ok) {
            showNotification('Please fill in the marked fields.');
            const first = form.querySelector('.error-border');
            if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
        return ok;
    }

    // ------------------------------------------------------------ PDF basics

    function loadScript(src) {
        return new Promise((resolve, reject) => {
            const s = document.createElement('script');
            s.src = src;
            s.onload = resolve;
            s.onerror = () => reject(new Error(`Could not load ${src}`));
            document.head.appendChild(s);
        });
    }

    let pdfReady = null;
    function ensurePdf() {
        if (!pdfReady) {
            pdfReady = (async () => {
                if (!window.jspdf) await loadScript(ASSETS.jspdf);
                // The thesis sheet script registers the Linux Libertine fonts with jsPDF.
                try { await loadScript(ASSETS.fonts); } catch (e) { /* fall back to Helvetica */ }
            })();
            pdfReady.catch(() => { pdfReady = null; });
        }
        return pdfReady;
    }

    let logoCache;
    function getLogo() {
        if (logoCache !== undefined) return Promise.resolve(logoCache);
        const img = document.getElementById('tumLogo');
        return new Promise(resolve => {
            const draw = () => {
                try {
                    const nw = img.naturalWidth || img.width || 100;
                    const nh = img.naturalHeight || img.height || 53;
                    const canvas = document.createElement('canvas');
                    canvas.width = 400;
                    canvas.height = Math.round(400 * nh / nw);
                    canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
                    logoCache = { data: canvas.toDataURL('image/png'), ratio: nw / nh };
                } catch (e) {
                    logoCache = null;
                }
                resolve(logoCache);
            };
            if (img.complete && img.naturalWidth) draw();
            else {
                img.addEventListener('load', draw, { once: true });
                img.addEventListener('error', () => { logoCache = null; resolve(null); }, { once: true });
            }
        });
    }

    // Small layout helper around jsPDF.
    function makeWriter() {
        const doc = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
        const fonts = doc.getFontList();
        const W = {
            doc,
            fam: fonts.LinuxLibertine ? 'LinuxLibertine' : 'helvetica',
            M: 18,
            pageW: doc.internal.pageSize.getWidth(),
            pageH: doc.internal.pageSize.getHeight(),
            y: 18
        };
        W.innerW = W.pageW - 2 * W.M;
        W.bottom = W.pageH - 16;
        W.font = (size, bold, gray) => {
            doc.setFont(W.fam, bold ? 'bold' : 'normal');
            doc.setFontSize(size);
            doc.setTextColor(gray === undefined ? 0 : gray);
        };
        W.lh = size => size * 0.3528 * 1.3; // line height in mm for a font size in pt
        W.lines = (text, width, size, bold) => {
            W.font(size, bold);
            return doc.splitTextToSize(String(text || ''), width);
        };
        W.ensure = h => {
            if (W.y + h > W.bottom) { doc.addPage(); W.y = W.M; return true; }
            return false;
        };
        // Writes wrapped text at x, moving W.y and breaking pages line by line.
        W.para = (text, x, width, size, bold, gray) => {
            const ls = W.lines(text, width, size, bold);
            ls.forEach(line => {
                W.ensure(W.lh(size));
                W.font(size, bold, gray);
                doc.text(line, x, W.y);
                W.y += W.lh(size);
            });
        };
        W.rule = (y, gray) => {
            doc.setDrawColor(gray === undefined ? 160 : gray);
            doc.setLineWidth(0.2);
            doc.line(W.M, y, W.pageW - W.M, y);
            doc.setDrawColor(0);
        };
        W.section = title => {
            W.ensure(14);
            W.y += 3;
            W.font(13, true);
            doc.text(title, W.M, W.y);
            W.y += 2;
            W.rule(W.y);
            W.y += 6;
        };
        return W;
    }

    async function pdfHeader(W, title, subtitle) {
        const logo = await getLogo();
        const { doc } = W;
        if (logo) {
            const w = 15;
            doc.addImage(logo.data, 'PNG', W.pageW - W.M - w, 8, w, w / logo.ratio);
        }
        W.font(19, true);
        doc.text(title, W.pageW / 2, 26, { align: 'center' });
        if (subtitle) {
            W.font(10.5, false, 70);
            doc.text(subtitle, W.pageW / 2, 32.5, { align: 'center' });
        }
        W.y = 42;
    }

    function scaleLegend() {
        return 'Scale: ' + SCALE.map(([v, l]) => `${v} ${l}`).join(', ');
    }

    function pdfFooters(W, withScale) {
        const { doc } = W;
        const n = doc.getNumberOfPages();
        for (let i = 1; i <= n; i++) {
            doc.setPage(i);
            W.font(7.5, false, 110);
            if (withScale) doc.text(scaleLegend(), W.M, W.pageH - 9);
            if (n > 1) doc.text(`Page ${i} of ${n}`, W.pageW - W.M, W.pageH - 9, { align: 'right' });
        }
    }

    function fitText(W, text, width, size, bold) {
        W.font(size, bold);
        let t = String(text || '');
        if (W.doc.getTextWidth(t) <= width) return t;
        while (t.length > 1 && W.doc.getTextWidth(t + '...') > width) t = t.slice(0, -1);
        return t.trimEnd() + '...';
    }

    // --------------------------------------------------------- filled PDF

    async function exportPdf() {
        if (!validate()) return;
        const btn = document.getElementById('exportPdf');
        btn.disabled = true;
        try {
            await ensurePdf();
            const W = makeWriter();
            const { doc } = W;
            const posters = state.posters.filter(p => !isEmpty(p));
            await pdfHeader(W, 'Poster Session Evaluation', state.event.trim());

            W.font(10.5, true);
            doc.text('Evaluator:', W.M, W.y);
            const ew = doc.getTextWidth('Evaluator: ');
            W.font(10.5);
            doc.text(state.evaluator.trim(), W.M + ew, W.y);
            W.font(10.5, true);
            const dateText = state.date || '';
            W.font(10.5);
            const dw = doc.getTextWidth(dateText);
            doc.text(dateText, W.pageW - W.M, W.y, { align: 'right' });
            W.font(10.5, true);
            doc.text('Date: ', W.pageW - W.M - dw, W.y, { align: 'right' });
            W.y += 6;

            // Summary table
            W.section('Summary');
            const critW = 22, scoreW = 17, bestW = 15, numW = 8;
            const nameW = W.innerW - numW - CRITERIA.length * critW - scoreW - bestW;
            const cols = [
                { w: numW, head: ['#'] },
                { w: nameW, head: ['Student'], left: true }
            ].concat(CRITERIA.map(c => ({ w: critW, head: [c.name.split(' ')[0], `(${c.weight}%)`] })),
                [{ w: scoreW, head: ['Score'] }, { w: bestW, head: ['Best', 'poster'] }]);
            const drawRow = (cells, h, bold, fill) => {
                let x = W.M;
                if (fill) { doc.setFillColor(242, 242, 242); doc.rect(W.M, W.y, W.innerW, h, 'F'); }
                cols.forEach((col, ci) => {
                    const cell = Array.isArray(cells[ci]) ? cells[ci] : [cells[ci]];
                    W.font(9.5, bold);
                    const startY = W.y + h / 2 - (cell.length - 1) * 1.8 + 1.2;
                    cell.forEach((line, li) => {
                        const t = col.left ? fitText(W, line, col.w - 3, 9.5, bold) : String(line);
                        W.font(9.5, bold);
                        if (col.left) doc.text(t, x + 1.5, startY + li * 3.6);
                        else doc.text(t, x + col.w / 2, startY + li * 3.6, { align: 'center' });
                    });
                    x += col.w;
                });
                W.y += h;
                doc.setDrawColor(200);
                doc.setLineWidth(0.2);
                doc.line(W.M, W.y, W.pageW - W.M, W.y);
                doc.setDrawColor(0);
            };
            const drawHead = () => drawRow(cols.map(c => c.head), 10, true, true);
            drawHead();
            posters.forEach((p, i) => {
                if (W.ensure(7)) drawHead();
                drawRow([String(i + 1), p.student.trim()]
                    .concat(CRITERIA.map(c => String(p.ratings[c.key])),
                        [weightedScore(p).toFixed(2), p.nominate ? 'yes' : '']), 7, false, false);
            });
            W.y += 4.5;
            const total = CRITERIA.reduce((s, c) => s + c.weight, 0);
            W.para(`Score: weighted mean of the four criteria (${CRITERIA.map(c => `${c.name} ${c.weight}%`).join(', ')}), on the 1 to 6 scale.`,
                W.M, W.innerW, 8.5, false, 90);
            if (total !== 100) W.para(`Weights add up to ${total}%; the score is normalized by this sum.`, W.M, W.innerW, 8.5, false, 90);

            // Details
            W.section('Details');
            posters.forEach((p, i) => {
                const noteLines = p.notes.trim() ? W.lines(p.notes.trim(), W.innerW, 10) : [];
                const paperLines = p.paper.trim() ? W.lines(`Paper: ${p.paper.trim()}`, W.innerW, 10) : [];
                const blockH = 8 + paperLines.length * W.lh(10) + 2 * 5.5 + (p.nominate ? 5 : 0) +
                    Math.min(noteLines.length, 4) * W.lh(10) + 6;
                W.ensure(blockH);
                W.font(11.5, true);
                doc.text(`${i + 1}. ${p.student.trim()}`, W.M, W.y);
                doc.setTextColor(...DARK_RED);
                doc.text(`Score ${weightedScore(p).toFixed(2)}`, W.pageW - W.M, W.y, { align: 'right' });
                doc.setTextColor(0);
                W.y += 5.5;
                if (paperLines.length) W.para(`Paper: ${p.paper.trim()}`, W.M, W.innerW, 10, false, 40);
                W.y += 1;
                const half = W.innerW / 2;
                CRITERIA.forEach((c, ci) => {
                    const x = W.M + (ci % 2) * half;
                    if (ci % 2 === 0) W.ensure(5.5);
                    const v = p.ratings[c.key];
                    W.font(10, true);
                    const label = `${c.name} (${c.weight}%):`;
                    doc.text(label, x, W.y);
                    const lw = doc.getTextWidth(label) + 1.5;
                    W.font(10);
                    doc.text(`${v}, ${scaleLabel(v)}`, x + lw, W.y);
                    if (ci % 2 === 1 || ci === CRITERIA.length - 1) W.y += 5.5;
                });
                if (p.nominate) {
                    W.font(10, true);
                    doc.setTextColor(...DARK_RED);
                    doc.text('Nominated for the best poster award.', W.M, W.y);
                    doc.setTextColor(0);
                    W.y += 5.5;
                }
                if (noteLines.length) {
                    W.y += 0.5;
                    W.para(p.notes.trim(), W.M, W.innerW, 10);
                }
                W.y += 2;
                if (i < posters.length - 1) W.rule(W.y, 210);
                W.y += 6;
            });

            pdfFooters(W, true);
            await deliver(doc.output('blob'), `poster_evaluation_${slug(state.evaluator)}_${state.date || today()}.pdf`);
        } catch (err) {
            console.error(err);
            showNotification('The PDF could not be created. Please check your connection and try again.');
        } finally {
            btn.disabled = false;
        }
    }

    // ---------------------------------------------------------- paper PDF

    function writeLine(W, label, x, y, x2, size) {
        const { doc } = W;
        W.font(size || 10.5, true);
        doc.text(label, x, y);
        const lx = x + doc.getTextWidth(label) + 2;
        doc.setDrawColor(120);
        doc.setLineWidth(0.25);
        doc.line(lx, y + 0.8, x2, y + 0.8);
        doc.setDrawColor(0);
    }

    function drawSheet(W, top, bottom) {
        const { doc } = W;
        const M = W.M;
        const right = W.pageW - M;
        let y = top + 6;

        writeLine(W, 'Student', M, y, right - 34);
        writeLine(W, 'Poster no.', right - 30, y, right);
        y += 9;
        writeLine(W, 'Paper', M, y, right);
        y += 9;

        // Rating grid header
        const box = 7, gap = 2.6;
        const gridW = SCALE.length * box + (SCALE.length - 1) * gap;
        const gx = right - gridW;
        W.font(8, true, 80);
        SCALE.forEach(([v], i) => doc.text(String(v), gx + i * (box + gap) + box / 2, y, { align: 'center' }));
        W.font(7, false, 120);
        doc.text('tick one box', gx - 3, y, { align: 'right' });
        y += 2;

        CRITERIA.forEach((c, i) => {
            const rowTop = y;
            W.font(10.5, true);
            doc.text(`${i + 1}. ${c.name}`, M, rowTop + 4.5);
            const nw = doc.getTextWidth(`${i + 1}. ${c.name}`);
            W.font(9, false, 90);
            doc.text(`(${c.weight}%)`, M + nw + 1.5, rowTop + 4.5);
            W.font(8, false, 100);
            doc.text(fitText(W, c.short, gx - M - 6, 8, false), M + 4, rowTop + 8.4);
            W.font(8, false, 100);
            doc.setDrawColor(40);
            doc.setLineWidth(0.35);
            SCALE.forEach((s, k) => doc.rect(gx + k * (box + gap), rowTop + 1.5, box, box));
            y += 11;
            doc.setDrawColor(215);
            doc.setLineWidth(0.15);
            doc.line(M, y, right, y);
        });
        y += 6;

        doc.setDrawColor(40);
        doc.setLineWidth(0.35);
        doc.rect(M, y - 3.6, 4.2, 4.2);
        W.font(10, false);
        doc.text('Nominate for the best poster award', M + 6.5, y);
        y += 8;

        W.font(10.5, true);
        doc.text('Notes and feedback for the student', M, y);
        y += 8;
        doc.setDrawColor(190);
        doc.setLineWidth(0.2);
        while (y <= bottom - 3) {
            doc.line(M, y, right, y);
            y += 7.5;
        }
        doc.setDrawColor(0);
    }

    async function blankPdf(e) {
        e.preventDefault();
        const link = document.getElementById('blankPdf');
        let count = parseInt(document.getElementById('sheetCount').value, 10);
        if (!(count >= 1)) count = 10;
        count = Math.min(40, count + (count % 2));
        link.style.pointerEvents = 'none';
        try {
            await ensurePdf();
            const W = makeWriter();
            const { doc } = W;
            const M = W.M;

            // Page 1: guide
            await pdfHeader(W, 'Poster Session Evaluation', (state.event || DEFAULT_EVENT).trim());
            writeLine(W, 'Evaluator', M, W.y, M + 105);
            writeLine(W, 'Date', M + 115, W.y, W.pageW - M);
            W.y += 9;
            W.para('Use one sheet per poster. Listen to the pitch, ask one or two of the questions below, ' +
                'and tick one box per criterion. Each student presents a paper written by other authors, so we grade ' +
                'how well they understood, explained, and judged that paper, not the research itself. ' +
                'Short notes help the student and help us agree on the final grade.', M, W.innerW, 10.5);

            W.section('Criteria');
            const nameCol = 58;
            CRITERIA.forEach((c, i) => {
                const hintLines = W.lines(c.hint, W.innerW - nameCol, 10);
                W.ensure(hintLines.length * W.lh(10) + 3);
                const y0 = W.y;
                W.font(10.5, true);
                doc.text(`${i + 1}. ${c.name}`, M, y0);
                W.font(9.5, false, 90);
                doc.text(`weight ${c.weight}%`, M + 4, y0 + W.lh(10));
                W.para(c.hint, M + nameCol, W.innerW - nameCol, 10);
                W.y = Math.max(W.y, y0 + 2 * W.lh(10)) + 3;
            });

            W.section('Scale');
            const colW = W.innerW / 3;
            SCALE.forEach(([v, l], i) => {
                const x = M + (i % 3) * colW;
                W.font(10.5, true);
                doc.text(String(v), x, W.y);
                W.font(10.5);
                doc.text(l, x + 5, W.y);
                if (i % 3 === 2) W.y += 6;
            });
            W.y += 2;

            W.section('Questions to ask at the poster');
            QUESTIONS.forEach((q, i) => {
                W.font(10.5, true);
                doc.text(`${i + 1}.`, M, W.y);
                W.para(q, M + 6, W.innerW - 6, 10.5);
                W.y += 1.5;
            });

            W.y += 3;
            W.para('The score of a poster is the weighted mean of the four ratings. We compute it from your sheets.',
                M, W.innerW, 9.5, false, 90);

            // Poster sheets, two per page
            const usable = W.pageH - 2 * 12 - 8;
            const half = usable / 2;
            for (let i = 0; i < count; i += 2) {
                doc.addPage();
                const top1 = 10;
                drawSheet(W, top1, top1 + half);
                const cut = top1 + half + 4;
                doc.setDrawColor(170);
                doc.setLineWidth(0.2);
                doc.setLineDashPattern([1.5, 1.5], 0);
                doc.line(8, cut, W.pageW - 8, cut);
                doc.setLineDashPattern([], 0);
                drawSheet(W, cut + 2, cut + 2 + half);
            }

            pdfFooters(W, false);
            // Scale reminder at the bottom of each sheet page
            for (let p = 2; p <= doc.getNumberOfPages(); p++) {
                doc.setPage(p);
                W.font(7.5, false, 110);
                doc.text(scaleLegend(), M, W.pageH - 9);
            }
            await deliver(doc.output('blob'), 'poster_evaluation_paper_form.pdf');
        } catch (err) {
            console.error(err);
            showNotification('The PDF could not be created. Please check your connection and try again.');
        } finally {
            link.style.pointerEvents = '';
        }
    }

    document.getElementById('exportPdf').addEventListener('click', exportPdf);
    document.getElementById('blankPdf').addEventListener('click', blankPdf);

    // ----------------------------------------------------------------- start

    renderGuide();
    renderGlobals();
    renderCards();
    // On wide screens, show the guide to new evaluators. On phones it would push the cards far down.
    if (!state.evaluator && window.matchMedia('(min-width: 601px)').matches) {
        document.getElementById('guide').open = true;
    }
    // Load the PDF library early, so that the export runs right after the tap. Phones only allow
    // the share sheet shortly after a tap.
    const preload = () => { ensurePdf().catch(() => {}); };
    form.addEventListener('focusin', preload, { once: true });
    form.addEventListener('pointerdown', preload, { once: true });
})();
