(function () {
  'use strict';

  var RUN_VERSION = 2;

  /**
   * Un drill = une racine .lowdit-quiz-app, autonome : plusieurs drills
   * peuvent coexister sur une page, chacun avec sa banque et son storageKey.
   */
  function initDrill(root) {
    // Une seule initialisation par racine, même si le script est chargé plusieurs fois.
    if (!root || root.dataset.quizInit === '1') return;
    root.dataset.quizInit = '1';

    function q(name) {
      return root.querySelector('[data-quiz="' + name + '"]');
    }

    var dataEl = root.querySelector('script[data-quiz-bank]');
    if (!dataEl) return;

    var bank;
    try {
      bank = JSON.parse(dataEl.textContent);
      if (typeof bank === 'string') bank = JSON.parse(bank);
    } catch (err) {
      return;
    }

    var questions = (bank && bank.questions) || [];
    var storageKey = root.dataset.storageKey || 'quizago-run-v1';

    var state = {
      order: [],
      cursor: 0,
      answered: 0,
      correct: 0,
      streak: 0,
      bestStreak: 0,
      picked: null,
      locked: false,
      displayed: []
    };

    var el = {
      stats: {
        answered: q('answered'),
        correct: q('correct'),
        accuracy: q('accuracy'),
        streak: q('streak'),
        best: q('best')
      },
      question: q('question'),
      empty: q('empty'),
      result: q('result'),
      title: q('title'),
      theme: q('theme'),
      index: q('index'),
      choices: q('choices'),
      check: q('check'),
      next: q('next'),
      reset: q('reset'),
      resultTitle: q('result-title'),
      resultText: q('result-text')
    };

    /** Identité de la banque : si son contenu change, la session repart de zéro. */
    function bankFingerprint() {
      var lines = [];
      for (var i = 0; i < questions.length; i++) {
        lines.push((questions[i].id || '') + '|' + (questions[i].question || ''));
      }
      return lines.join('\n');
    }

    function loadRun() {
      try {
        var raw = localStorage.getItem(storageKey);
        if (!raw) return;
        var saved = JSON.parse(raw);
        // Pas de cliquet : une ancienne version ou une autre banque = nouvelle session.
        if (!saved || typeof saved !== 'object' || saved.v !== RUN_VERSION || saved.bank !== bankFingerprint()) return;
        state.answered = saved.answered || 0;
        state.correct = saved.correct || 0;
        state.bestStreak = saved.bestStreak || 0;
        // La série en cours est une affaire de session : elle ne survit pas au rechargement.
        if (Array.isArray(saved.order) && saved.order.length === questions.length) {
          state.order = saved.order;
          state.cursor = Math.max(0, Math.min(saved.cursor || 0, state.order.length));
        }
      } catch (e) { /* ignore */ }
    }

    function saveRun() {
      try {
        localStorage.setItem(storageKey, JSON.stringify({
          v: RUN_VERSION,
          bank: bankFingerprint(),
          order: state.order,
          cursor: state.cursor,
          answered: state.answered,
          correct: state.correct,
          bestStreak: state.bestStreak
        }));
      } catch (e) { /* ignore */ }
    }

    function resetRun() {
      try { localStorage.removeItem(storageKey); } catch (e) { /* ignore */ }
      state.order = [];
      state.cursor = 0;
      state.answered = 0;
      state.correct = 0;
      state.streak = 0;
      state.bestStreak = 0;
      renderStats();
      renderQuestion();
      el.title.focus();
    }

    function shuffle(arr) {
      var a = arr.slice();
      for (var i = a.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = a[i];
        a[i] = a[j];
        a[j] = tmp;
      }
      return a;
    }

    /**
     * Choix affichés : toutes les bonnes réponses, complétées par des leurres
     * tirés au sort. `pick` (question ou meta) fixe le nombre d'options ;
     * sans lui, tous les choix s'affichent comme avant.
     */
    function pickChoices(qq) {
      var all = (qq.choices || []).slice();
      var want = parseInt(qq.pick != null ? qq.pick : (bank.meta && bank.meta.pick), 10);
      if (isNaN(want)) want = parseInt(bank.meta && bank.meta.pick, 10);
      if (!want || want <= 0 || all.length <= want) return all;
      var right = [];
      var wrong = [];
      all.forEach(function (choice) {
        if (choice.correct) right.push(choice);
        else wrong.push(choice);
      });
      var shown = right.slice();
      // Au moins un leurre quand il en existe : avec autant de bonnes réponses
      // que `pick`, la question deviendrait impossible à rater.
      var fill = Math.max(1, want - shown.length);
      shown = shown.concat(shuffle(wrong).slice(0, fill));
      return shuffle(shown);
    }

    function ensureOrder() {
      if (state.order.length !== questions.length) {
        state.order = shuffle(questions.map(function (_, i) { return i; }));
        state.cursor = 0;
      }
    }

    function renderStats() {
      el.stats.answered.textContent = String(state.answered);
      el.stats.correct.textContent = String(state.correct);
      el.stats.streak.textContent = String(state.streak);
      el.stats.best.textContent = String(state.bestStreak);
      el.stats.accuracy.textContent = state.answered
        ? Math.round((state.correct / state.answered) * 100) + ' %'
        : '—';
    }

    function clearChoices() {
      while (el.choices.firstChild) el.choices.removeChild(el.choices.firstChild);
    }

    function renderQuestion() {
      if (!questions.length) {
        el.empty.hidden = false;
        el.question.hidden = true;
        return;
      }

      ensureOrder();
      el.empty.hidden = true;
      el.result.hidden = true;
      el.question.hidden = false;
      el.next.hidden = true;
      el.check.hidden = false;
      el.check.disabled = true;

      if (state.cursor >= state.order.length) {
        state.order = shuffle(questions.map(function (_, i) { return i; }));
        state.cursor = 0;
      }

      var current = questions[state.order[state.cursor]];
      state.picked = null;
      state.locked = false;

      el.theme.textContent = current.theme || 'Général';
      el.index.textContent = String(state.cursor + 1) + ' / ' + String(questions.length);
      el.title.textContent = current.question;

      clearChoices();
      state.displayed = pickChoices(current);
      state.displayed.forEach(function (choice, idx) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'lowdit-quiz-choice';
        btn.setAttribute('aria-pressed', 'false');
        btn.textContent = choice.label || '';
        btn.addEventListener('click', function () {
          if (state.locked) return;
          state.picked = idx;
          el.choices.querySelectorAll('.lowdit-quiz-choice').forEach(function (node, i) {
            node.setAttribute('aria-pressed', i === idx ? 'true' : 'false');
          });
          el.check.disabled = false;
          btn.focus();
        });
        el.choices.appendChild(btn);
      });
      saveRun();
    }

    function showResult(ok, current) {
      state.locked = true;
      state.answered += 1;
      if (ok) {
        state.correct += 1;
        state.streak += 1;
        if (state.streak > state.bestStreak) state.bestStreak = state.streak;
      } else {
        state.streak = 0;
      }
      renderStats();
      saveRun();

      var choiceNodes = el.choices.querySelectorAll('.lowdit-quiz-choice');
      choiceNodes.forEach(function (node, i) {
        node.disabled = true;
        if (state.displayed[i] && state.displayed[i].correct) node.classList.add('is-correct');
        if (i === state.picked && !ok) node.classList.add('is-wrong');
      });

      el.check.hidden = true;
      el.next.hidden = false;

      el.result.hidden = false;
      el.resultTitle.textContent = ok ? 'Correct' : 'Pas tout à fait';
      var parts = [];
      if (current.explanation) parts.push(current.explanation);
      var pickedChoice = state.displayed[state.picked];
      if (pickedChoice && pickedChoice.why) {
        parts.push('« ' + pickedChoice.label + ' » : ' + pickedChoice.why);
      }
      state.displayed.forEach(function (choice) {
        if (!choice.correct || choice === pickedChoice || !choice.why) return;
        parts.push('« ' + choice.label + ' » : ' + choice.why);
      });
      if (current.source) parts.push('Source : ' + current.source);
      el.resultText.textContent = parts.join(' ');
      el.resultTitle.focus();
    }

    el.check.addEventListener('click', function () {
      if (state.picked === null || state.locked) return;
      var current = questions[state.order[state.cursor]];
      var picked = state.displayed[state.picked];
      showResult(!!(picked && picked.correct), current);
    });

    el.next.addEventListener('click', function () {
      state.cursor += 1;
      renderQuestion();
      el.title.focus();
    });

    if (el.reset) el.reset.addEventListener('click', resetRun);

    loadRun();
    renderStats();
    renderQuestion();
  }

  Array.prototype.forEach.call(document.querySelectorAll('.lowdit-quiz-app'), initDrill);
})();
