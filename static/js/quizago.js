(function () {
  'use strict';

  var dataEl = document.getElementById('lowdit-quiz-bank-data');
  var root = document.getElementById('lowdit-quiz-app');
  if (!dataEl || !root) return;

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
      answered: document.getElementById('lowdit-quiz-stat-answered'),
      correct: document.getElementById('lowdit-quiz-stat-correct'),
      accuracy: document.getElementById('lowdit-quiz-stat-accuracy'),
      streak: document.getElementById('lowdit-quiz-stat-streak'),
      best: document.getElementById('lowdit-quiz-stat-best')
    },
    question: document.getElementById('lowdit-quiz-question'),
    empty: document.getElementById('lowdit-quiz-empty'),
    result: document.getElementById('lowdit-quiz-result'),
    title: document.getElementById('lowdit-quiz-q-title'),
    theme: document.getElementById('lowdit-quiz-q-theme'),
    index: document.getElementById('lowdit-quiz-q-index'),
    choices: document.getElementById('lowdit-quiz-choices'),
    check: document.getElementById('lowdit-quiz-check'),
    next: document.getElementById('lowdit-quiz-next'),
    resultTitle: document.getElementById('lowdit-quiz-result-title'),
    resultText: document.getElementById('lowdit-quiz-result-text')
  };

  function loadRun() {
    try {
      var raw = localStorage.getItem(storageKey);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (saved && typeof saved === 'object') {
        state.answered = saved.answered || 0;
        state.correct = saved.correct || 0;
        state.streak = saved.streak || 0;
        state.bestStreak = saved.bestStreak || 0;
        if (Array.isArray(saved.order) && saved.order.length === questions.length) {
          state.order = saved.order;
          state.cursor = Math.min(saved.cursor || 0, state.order.length);
        }
      }
    } catch (e) { /* ignore */ }
  }

  function saveRun() {
    try {
      localStorage.setItem(storageKey, JSON.stringify({
        order: state.order,
        cursor: state.cursor,
        answered: state.answered,
        correct: state.correct,
        streak: state.streak,
        bestStreak: state.bestStreak
      }));
    } catch (e) { /* ignore */ }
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
  function pickChoices(q) {
    var all = (q.choices || []).slice();
    var want = parseInt(q.pick != null ? q.pick : (bank.meta && bank.meta.pick), 10);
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

    var q = questions[state.order[state.cursor]];
    state.picked = null;
    state.locked = false;

    el.theme.textContent = q.theme || 'Général';
    el.index.textContent = String(state.cursor + 1) + ' / ' + String(questions.length);
    el.title.textContent = q.question;

    clearChoices();
    state.displayed = pickChoices(q);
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
  }

  function showResult(ok, q) {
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
    if (q.explanation) parts.push(q.explanation);
    var pickedChoice = state.displayed[state.picked];
    var rightChoice = null;
    state.displayed.forEach(function (choice) {
      if (choice.correct && !rightChoice) rightChoice = choice;
    });
    if (pickedChoice && pickedChoice.why) {
      parts.push('« ' + pickedChoice.label + ' » : ' + pickedChoice.why);
    }
    if (rightChoice && rightChoice !== pickedChoice && rightChoice.why) {
      parts.push('« ' + rightChoice.label + ' » : ' + rightChoice.why);
    }
    if (q.source) parts.push('Source : ' + q.source);
    el.resultText.textContent = parts.join(' ');
    el.resultTitle.focus();
  }

  el.check.addEventListener('click', function () {
    if (state.picked === null || state.locked) return;
    var q = questions[state.order[state.cursor]];
    var picked = state.displayed[state.picked];
    showResult(!!(picked && picked.correct), q);
  });

  el.next.addEventListener('click', function () {
    state.cursor += 1;
    renderQuestion();
    el.title.focus();
  });

  loadRun();
  renderStats();
  renderQuestion();
})();