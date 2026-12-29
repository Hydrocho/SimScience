/**
 * Application Controller & Event Handlers for Cell Division Simulator
 */

document.addEventListener('DOMContentLoaded', () => {
  const MEIOSIS_DIVISIONS = {
    first: {
      title: '감수 1분열',
      stageIndices: [0, 1, 2, 3, 4],
      labels: ['간기', '전기', '중기', '후기', '말기/세포질 분열'],
      englishLabels: ['Interphase', 'Prophase', 'Metaphase', 'Anaphase', 'Telophase / Cytokinesis']
    },
    second: {
      title: '감수 2분열',
      stageIndices: [5, 6, 7, 8],
      labels: ['전기', '중기', '후기', '말기/세포질 분열'],
      englishLabels: ['Prophase', 'Metaphase', 'Anaphase', 'Telophase / Cytokinesis']
    }
  };

  // Initialize Canvas Simulations
  const mitosisSim = new CellSimulation('mitosisCanvas', 'mitosis');
  const meiosisSim = new CellSimulation('meiosisCanvas', 'meiosis');

  // Application State
  let currentStep = 0; // 0 to 5 (Main stages: 간기, 전기, 중기, 후기, 말기, 세포질 분열)
  let selectedMeiosisDivision = 'first';
  let meiosisStagePosition = 0;
  let progressInStage = 0; // 0.0 to 1.0
  let isPlaying = false;
  let animSpeed = 1.0;
  let animationFrameId = null;
  let lastTime = performance.now();

  // DOM Elements
  const btnPlayPause = document.getElementById('btnPlayPause');
  const playIcon = document.getElementById('playIcon');
  const playText = document.getElementById('playText');
  const btnPrevStage = document.getElementById('btnPrevStage');
  const btnNextStage = document.getElementById('btnNextStage');
  const btnReset = document.getElementById('btnReset');
  const stageStepItems = document.querySelectorAll('.step-item');
  const stageScrubber = document.getElementById('stageScrubber');
  const scrubberStageText = document.getElementById('scrubberStageText');

  const speedSelect = document.getElementById('speedSelect');
  const chromoSelect = document.getElementById('chromoSelect');
  const chkSpindles = document.getElementById('chkSpindles');

  const simulationGrid = document.getElementById('simulationGrid');
  const modeBtns = document.querySelectorAll('.mode-btn');
  const meiosisDivisionButtons = document.querySelectorAll('.meiosis-division-btn');

  // Stage Info Cards
  const mitosisStageTitle = document.getElementById('mitosisStageTitle');
  const mitosisFormula = document.getElementById('mitosisFormula');
  const mitosisSummary = document.getElementById('mitosisSummary');
  const mitosisEventTags = document.getElementById('mitosisEventTags');

  const meiosisStageTitle = document.getElementById('meiosisStageTitle');
  const meiosisFormula = document.getElementById('meiosisFormula');
  const meiosisSummary = document.getElementById('meiosisSummary');
  const meiosisEventTags = document.getElementById('meiosisEventTags');

  // Quiz Modal Elements
  const btnOpenQuiz = document.getElementById('btnOpenQuiz');
  const btnCloseQuiz = document.getElementById('btnCloseQuiz');
  const quizModal = document.getElementById('quizModal');
  const quizNumText = document.getElementById('quizNumText');
  const quizQuestionText = document.getElementById('quizQuestionText');
  const quizOptionsContainer = document.getElementById('quizOptionsContainer');
  const quizFeedback = document.getElementById('feedbackBox') || document.getElementById('quizFeedback');
  const feedbackResult = document.getElementById('feedbackResult');
  const feedbackDesc = document.getElementById('feedbackDesc');
  const btnNextQuestion = document.getElementById('btnNextQuestion');
  const quizProgressFill = document.getElementById('quizProgressFill');
  const quizResultView = document.getElementById('quizResultView');
  const quizContent = document.getElementById('quizContent');
  const finalScoreText = document.getElementById('finalScoreText');
  const btnRestartQuiz = document.getElementById('btnRestartQuiz');

  let quizCurrentIndex = 0;
  let quizScore = 0;

  // --- INITIALIZATION ---
  updateUI();
  startRenderLoop();

  // Window Resize handling for Canvas
  window.addEventListener('resize', () => {
    mitosisSim.setupCanvas();
    meiosisSim.setupCanvas();
  });

  // --- PLAYBACK ENGINE ---
  function startRenderLoop() {
    function loop(now) {
      const dt = (now - lastTime) / 1000;
      lastTime = now;

      if (isPlaying) {
        progressInStage += dt * 0.4 * animSpeed;
        if (progressInStage >= 1.0) {
          progressInStage = 1;
          isPlaying = false;
          updatePlayButton();
        }
        updateScrubberUI();
      }

      // Sync simulation engines with state
      mitosisSim.setStageIndex(currentStep, progressInStage);

      meiosisSim.setStageIndex(getMeiosisStageIndex(), progressInStage);

      // Render frames
      mitosisSim.render();
      meiosisSim.render();

      animationFrameId = requestAnimationFrame(loop);
    }

    lastTime = performance.now();
    animationFrameId = requestAnimationFrame(loop);
  }

  // --- STEP & STAGE LOGIC ---
  function setStep(stepIndex, stageProgress = 0) {
    currentStep = Math.max(0, Math.min(5, stepIndex));
    meiosisStagePosition = Math.min(currentStep, getMeiosisDivision().stageIndices.length - 1);
    progressInStage = stageProgress;
    updateUI();
  }

  function getMeiosisDivision() {
    return MEIOSIS_DIVISIONS[selectedMeiosisDivision];
  }

  function getMeiosisStageIndex() {
    return getMeiosisDivision().stageIndices[meiosisStagePosition];
  }

  function updateUI() {
    // Update Stage Step Pills
    stageStepItems.forEach((item, idx) => {
      if (idx === currentStep) {
        item.classList.add('active');
      } else {
        item.classList.remove('active');
      }
    });

    // Update Mitosis Card Info
    const mData = STAGE_DATA.mitosis[currentStep];
    if (mData) {
      mitosisStageTitle.textContent = mData.name;
      mitosisFormula.textContent = mData.chromosomeFormula;
      mitosisSummary.textContent = mData.details;
      mitosisEventTags.innerHTML = mData.keyEvents.map(k => `<span class="tag">${k}</span>`).join('');
    }

    updateMeiosisStageControls();

    // Update Meiosis Card Info
    const meiosisDivision = getMeiosisDivision();
    const meiData = STAGE_DATA.meiosis[getMeiosisStageIndex()];
    if (meiData) {
      meiosisStageTitle.textContent = `${meiosisDivision.labels[meiosisStagePosition]} (${meiosisDivision.englishLabels[meiosisStagePosition]})`;
      meiosisFormula.textContent = meiData.chromosomeFormula;
      meiosisSummary.textContent = meiData.details;
      meiosisEventTags.innerHTML = meiData.keyEvents.map(k => `<span class="tag">${k}</span>`).join('');
    }

    updateScrubberUI();
  }

  function updateScrubberUI() {
    const totalProgress = (currentStep + progressInStage) / 6 * 100;
    stageScrubber.value = totalProgress;

    const mData = STAGE_DATA.mitosis[currentStep];
    if (mData) {
      const meiosisDivision = getMeiosisDivision();
      scrubberStageText.textContent = `체세포: ${mData.name} · ${meiosisDivision.title}: ${meiosisDivision.labels[meiosisStagePosition]} (${Math.round(progressInStage * 100)}%)`;
    }
  }

  function updateMeiosisStageControls() {
    meiosisDivisionButtons.forEach((button) => {
      button.classList.toggle('active', button.dataset.meiosisDivision === selectedMeiosisDivision);
    });
  }

  function updatePlayButton() {
    if (isPlaying) {
      playIcon.textContent = '⏸';
      playText.textContent = '일시정지';
      btnPlayPause.classList.add('active');
    } else {
      playIcon.textContent = '▶';
      playText.textContent = '재생';
      btnPlayPause.classList.remove('active');
    }
  }

  // --- EVENT LISTENERS ---

  // Play / Pause
  btnPlayPause.addEventListener('click', () => {
    if (!isPlaying) {
      setStep(currentStep < 5 ? currentStep + 1 : 0);
    }
    isPlaying = !isPlaying;
    updatePlayButton();
  });

  // Prev / Next Buttons
  btnPrevStage.addEventListener('click', () => {
    isPlaying = false;
    updatePlayButton();
    setStep(currentStep - 1);
  });

  btnNextStage.addEventListener('click', () => {
    isPlaying = false;
    updatePlayButton();
    setStep(currentStep + 1);
  });

  btnReset.addEventListener('click', () => {
    isPlaying = false;
    updatePlayButton();
    setStep(0);
  });

  // Click Step Pills
  stageStepItems.forEach((item) => {
    item.addEventListener('click', () => {
      const stageIdx = parseInt(item.getAttribute('data-stage'), 10);
      isPlaying = false;
      updatePlayButton();
      setStep(stageIdx, 1);
    });
  });

  // Scrubber Dragging
  stageScrubber.addEventListener('input', (e) => {
    isPlaying = false;
    updatePlayButton();

    const val = parseFloat(e.target.value); // 0 to 100
    const rawStep = (val / 100) * 6;
    currentStep = Math.min(5, Math.floor(rawStep));
    meiosisStagePosition = Math.min(currentStep, getMeiosisDivision().stageIndices.length - 1);
    progressInStage = rawStep - currentStep;
    updateUI();
  });

  meiosisDivisionButtons.forEach((button) => {
    button.addEventListener('click', () => {
      selectedMeiosisDivision = button.dataset.meiosisDivision;
      meiosisStagePosition = 0;
      currentStep = 0;
      progressInStage = 0;
      isPlaying = false;
      updatePlayButton();
      updateUI();
    });
  });

  // Speed Select
  speedSelect.addEventListener('change', (e) => {
    animSpeed = parseFloat(e.target.value);
  });

  // Chromosome Count Select
  chromoSelect.addEventListener('change', (e) => {
    const count = parseInt(e.target.value, 10);
    mitosisSim.setChromosomeCount(count);
    meiosisSim.setChromosomeCount(count);
  });

  // Spindle Toggle
  chkSpindles.addEventListener('change', (e) => {
    mitosisSim.showSpindles = e.target.checked;
    meiosisSim.showSpindles = e.target.checked;
  });

  // Mode View Selector
  modeBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      modeBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const mode = btn.getAttribute('data-mode');
      simulationGrid.className = `simulation-grid mode-${mode}`;

      setTimeout(() => {
        mitosisSim.setupCanvas();
        meiosisSim.setupCanvas();
      }, 50);
    });
  });

  // --- INTERACTIVE QUIZ LOGIC ---

  btnOpenQuiz.addEventListener('click', () => {
    quizCurrentIndex = 0;
    quizScore = 0;
    quizModal.classList.remove('hidden');
    quizResultView.classList.add('hidden');
    quizContent.classList.remove('hidden');
    loadQuizQuestion();
  });

  btnCloseQuiz.addEventListener('click', () => {
    quizModal.classList.add('hidden');
  });

  function loadQuizQuestion() {
    const q = QUIZ_QUESTIONS[quizCurrentIndex];
    quizNumText.textContent = `문제 ${quizCurrentIndex + 1} / ${QUIZ_QUESTIONS.length}`;
    quizQuestionText.textContent = q.question;

    const progressPct = ((quizCurrentIndex + 1) / QUIZ_QUESTIONS.length) * 100;
    quizProgressFill.style.width = `${progressPct}%`;

    quizFeedback.classList.add('hidden');
    btnNextQuestion.classList.add('hidden');

    // Build Option Buttons
    quizOptionsContainer.innerHTML = '';
    q.options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.className = 'quiz-opt-btn';
      btn.textContent = `${idx + 1}. ${opt}`;
      btn.addEventListener('click', () => handleQuizAnswer(idx, q));
      quizOptionsContainer.appendChild(btn);
    });
  }

  function handleQuizAnswer(selectedIndex, questionObj) {
    const optButtons = quizOptionsContainer.querySelectorAll('.quiz-opt-btn');

    // Disable all options after click
    optButtons.forEach((btn, idx) => {
      btn.disabled = true;
      if (idx === questionObj.answerIndex) {
        btn.classList.add('correct');
      } else if (idx === selectedIndex) {
        btn.classList.add('wrong');
      }
    });

    quizFeedback.classList.remove('hidden');

    if (selectedIndex === questionObj.answerIndex) {
      quizScore++;
      feedbackResult.textContent = '🎉 정답입니다!';
      feedbackResult.style.color = '#00e676';
    } else {
      feedbackResult.textContent = '❌ 아쉽네요!';
      feedbackResult.style.color = '#ff0844';
    }

    feedbackDesc.textContent = questionObj.explanation;
    btnNextQuestion.classList.remove('hidden');
  }

  btnNextQuestion.addEventListener('click', () => {
    quizCurrentIndex++;
    if (quizCurrentIndex < QUIZ_QUESTIONS.length) {
      loadQuizQuestion();
    } else {
      showQuizResults();
    }
  });

  function showQuizResults() {
    quizContent.classList.add('hidden');
    btnNextQuestion.classList.add('hidden');
    quizResultView.classList.remove('hidden');
    finalScoreText.textContent = `${quizScore} / ${QUIZ_QUESTIONS.length}`;
  }

  btnRestartQuiz.addEventListener('click', () => {
    quizCurrentIndex = 0;
    quizScore = 0;
    quizResultView.classList.add('hidden');
    quizContent.classList.remove('hidden');
    loadQuizQuestion();
  });
});
