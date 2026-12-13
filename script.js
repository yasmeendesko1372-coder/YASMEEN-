const STORAGE_KEY = "cell_story_progress_v4";
const totalScenes = 8;
const totalQuestions = 10;
const totalClues = 5;

let currentScene = 0;
let score = 0;
let answeredCount = 0;
const visitedScenes = new Set([0]);
const collectedClues = new Set();
const quizAnswers = {};
const decisionSelections = {};

const DEFAULT_PEER_NOTES = `• بيانات المجرّب (النمط العملي/التطبيقي C وشمولي D): «أعجبني مدخل التحقيق وجمع الأدلة الخمسة والمقاطع القصيرة (10–18 ثانية)، لكنني لم أفهم في البداية كيف يرتبط موقف الماء المالح بوظيفة الغشاء البلازمي، كما تمنيت أن يُعلن سيف في النهاية هوية العينة الغامضة بوضوح، وأقترح إضافة تشبيه حياتي مبسط وإبراز أثر كل قرار في المشهد التالي.»
• التعديلات الثلاثة المنفذة مرتبة حسب الأثر:
1) الأثر الأول (التفاعل والقرارات): إضافة شريط أثر ديناميكي في بداية المشاهد يربط كل قرار بما بعده، وإعلان هوية العينة الغامضة صراحةً في الخاتمة (خلية نباتية حقيقية النوى من كائن عديد الخلايا).
2) الأثر الثاني (قوة الحكاية والحوار): دمج حوارات يومية بين سيف وسلمى ود. فريدة ومواقف من الحياة اليومية (تخمر العجين، ذبول نبتة البلكونة، والري بماء مالح).
3) الأثر الثالث (مراعاة أنماط هيرمان): إضافة طبقة اختيارية للتشبيه الحياتي العملي بجانب التفسير العلمي والخريطة الذهنية.`;

const clueTexts = {
  1: "الدليل 1: العينة مأخوذة من كائن عديد الخلايا لأن خلاياها تتجمع وتتخصص لأداء وظائف حيوية متكاملة.",
  2: "الدليل 2: الغشاء البلازمي ينظم دخول وخروج المواد، والنواة تقود الأنشطة وتحمل المادة الوراثية.",
  3: "الدليل 3: وجود الجدار الخلوي والبلاستيدات الخضراء يثبت أن العينة خلية نباتية ذاتية التغذية.",
  4: "الدليل 4: الفجوة العصارية في العينة كبيرة ومركزية (وهو ما يميز الخلية النباتية عن الحيوانية ذات الفجوات الصغيرة المتعددة).",
  5: "الدليل 5: العينة حقيقية النوى لأن مادتها الوراثية محاطة بغشاء نووي، بخلاف البكتيريا وحيدة الخلية بدائية النوى."
};

const decisionFeedback = {
  1: {
    retry: "سيف: «تأمل النسيج جيداً؛ تجمّع الخلايا وتخصصها يميز الكائنات عديدة الخلايا. جرّب اختيار فرضية أخرى!»",
    success: "سيف: «أحسنت! تم تسجيل الدليل (1/5): العينة تظهر خصائص الكائنات عديدة الخلايا المتكاملة.»"
  },
  2: {
    retry: "سيف: «راجع دور الغشاء البلازمي كمنظم لمرور المواد ودور النواة كمركز للتحكم والمادة الوراثية ثم أعد الاختيار.»",
    success: "سيف: «ممتاز! تم تسجيل الدليل (2/5): الغشاء البلازمي ينظم المرور والنواة تقود الأنشطة.»"
  },
  3: {
    retry: "سيف: «النواة والسيتوبلازم موجودان في النباتية والحيوانية؛ ابحث عما ينفرد به النبات لإنتاج غذائه ودعامته.»",
    success: "سيف: «دقيق جداً! تم تسجيل الدليل (3/5): الجدار الخلوي والبلاستيدات الخضراء دليل على الخلية النباتية.»"
  },
  4: {
    retry: "سيف: «قارن حجم الفجوة العصارية في النباتية بالحيوانية من بطاقة المقارنة وأعد المحاولة.»",
    success: "سيف: «رائع! تم تسجيل الدليل (4/5): الفجوة العصارية كبيرة ومركزية في النباتية وصغيرة ومتعددة في الحيوانية.»"
  },
  5: {
    retry: "سيف: «ارجع للخريطة الذهنية؛ البكتيريا خلية واحدة ولا تُحاط مادتها الوراثية بغشاء نووي.»",
    success: "سيف: «اكتملت الأدلة (5/5)! البكتيريا وحيدة الخلية بدائية النوى؛ هيا إلى التحدي النهائي لكشف ملف العينة بالكامل!»"
  }
};

const organelleData = {
  membrane: {
    title: "الغشاء البلازمي (حارس البوابة)",
    desc: "غشاء رقيق يحيط بالخلية من الخارج وينظم دخول المواد الغذائية والماء إلى الخلية وخروج الفضلات منها.",
    extra: "<strong>دليل الملاحظة:</strong> يحفظ اتزان البيئة الداخلية للخلية ويتحكم في مرور المواد.",
    video: "media/part3.mp4"
  },
  nucleus: {
    title: "النواة (مركز التحكم والقيادة)",
    desc: "تنظم جميع الأنشطة الحيوية داخل الخلية وتحتوي على المادة الوراثية المسؤولة عن الصفات وانقسام الخلية.",
    extra: "<strong>دليل الملاحظة:</strong> هي مركز القيادة داخل الخلية وتحتوي على المادة الوراثية.",
    video: "media/part4.mp4"
  },
  cytoplasm: {
    title: "السيتوبلازم (السائل الهلامي)",
    desc: "سائل هلامي يملأ فراغ الخلية وتسبح فيه العضيات المختلفة وتحدث فيه معظم العمليات الحيوية.",
    extra: "<strong>دليل الملاحظة:</strong> يوفّر الوسط الذي تسبح فيه العضيات وتتم فيه العمليات الحيوية.",
    video: "media/part5.mp4"
  }
};

function updateConsequenceBanners() {
  const s2 = document.getElementById("consequence-s2");
  if (s2) {
    if (collectedClues.has(1)) {
      s2.className = "story-consequence-banner";
      s2.textContent = "🔗 أثر القرار 1: بما أنك فتحت الدليل الأول (نسيج عديد الخلايا)، سنفحص الآن كيف تتنظم الخلايا من الداخل عبر الغشاء والنواة.";
    } else {
      s2.className = "story-consequence-banner pending";
      s2.textContent = "⚠️ تنبيه سيف: لم تفتح الدليل 1 بعد؛ يمكنك العودة للمشهد 1 لفتح الدليل الأول أو متابعة الفحص الداخلي.";
    }
  }

  const s4 = document.getElementById("consequence-s4");
  if (s4) {
    if (collectedClues.has(2)) {
      s4.className = "story-consequence-banner";
      s4.textContent = "🔗 أثر القرار 2: بعدما حددت دور الغشاء والنواة، سنقارن الآن التراكيب المميزة للخلية النباتية والحيوانية لكشف هوية العينة.";
    } else {
      s4.className = "story-consequence-banner pending";
      s4.textContent = "⚠️ تنبيه سيف: الدليل 2 لم يُفتح بعد؛ يُستحسن إتمام القرار 2 لربط التنظيم الداخلي بالفروق التركيبية.";
    }
  }

  const s5 = document.getElementById("consequence-s5");
  if (s5) {
    const has34 = collectedClues.has(3) && collectedClues.has(4);
    if (has34) {
      s5.className = "story-consequence-banner";
      s5.textContent = "🔗 أثر القرارين 3 و4: امتلكت الآن الفروق التركيبية للخلايا، والآن نثبت التصنيف العام عبر الخريطة الذهنية.";
    } else {
      s5.className = "story-consequence-banner pending";
      s5.textContent = "⚠️ تنبيه سيف: راجع القرارين 3 و4 لإكمال أدلة المقارنة قبل إغلاق ملف التصنيف.";
    }
  }
}

function saveStateToStorage() {
  try {
    const payload = {
      currentScene,
      score,
      answeredCount,
      visitedScenes: Array.from(visitedScenes),
      collectedClues: Array.from(collectedClues),
      quizAnswers,
      decisionSelections,
      studentName: document.getElementById("studentNameInput").value,
      peerNotes: document.getElementById("peerNotesInput").value
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
  } catch (e) {}
}

function applySavedQuizUI() {
  score = 0;
  answeredCount = 0;

  document.querySelectorAll(".quiz-item").forEach(item => {
    const qNum = Number(item.getAttribute("data-q"));
    const saved = quizAnswers[qNum];
    const btns = item.querySelectorAll(".quiz-options button");
    const feedback = item.querySelector(".feedback");
    const rationale = item.querySelector(".rationale");

    btns.forEach(b => {
      b.disabled = false;
      b.classList.remove("correct", "wrong");
    });
    feedback.textContent = "";
    if (rationale) rationale.style.display = "none";

    if (saved) {
      answeredCount += 1;
      if (saved.isCorrect) score += 1;
      btns.forEach(b => (b.disabled = true));
      const chosenBtn = btns[saved.choiceIndex];
      if (chosenBtn) {
        if (saved.isCorrect) {
          chosenBtn.classList.add("correct");
          feedback.textContent = "✅ أحسنت! إجابة صحيحة.";
          feedback.style.color = "#16a34a";
        } else {
          chosenBtn.classList.add("wrong");
          feedback.textContent = "❌ إجابة غير صحيحة، راجع التفسير العلمي بالأسفل.";
          feedback.style.color = "#dc2626";
        }
      }
      if (rationale) rationale.style.display = "block";
    }
  });
}

function applySavedDecisionsUI() {
  collectedClues.clear();
  [1, 2, 3, 4, 5].forEach(dId => {
    const buttons = document.querySelectorAll(`[id^="d${dId}-c"]`);
    const outcomeEl = document.getElementById(`d${dId}-outcome`);
    buttons.forEach(b => b.classList.remove("selected-correct", "selected-wrong"));
    if (outcomeEl) {
      outcomeEl.textContent = "";
      outcomeEl.className = "decision-outcome";
    }

    const saved = decisionSelections[dId];
    if (saved) {
      const btn = document.getElementById(`d${dId}-c${saved.choiceIndex}`);
      if (saved.isCorrect) {
        if (btn) btn.classList.add("selected-correct");
        collectedClues.add(dId);
        if (outcomeEl) {
          outcomeEl.textContent = decisionFeedback[dId].success;
          outcomeEl.className = "decision-outcome show-success";
        }
      } else {
        if (btn) btn.classList.add("selected-wrong");
        if (outcomeEl) {
          outcomeEl.textContent = decisionFeedback[dId].retry;
          outcomeEl.className = "decision-outcome show-retry";
        }
      }
    }
  });
  updateConsequenceBanners();
}

function loadStateFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    const data = JSON.parse(raw);

    if (typeof data.studentName === "string") {
      document.getElementById("studentNameInput").value = data.studentName;
    }
    if (typeof data.peerNotes === "string" && data.peerNotes.trim() !== "") {
      document.getElementById("peerNotesInput").value = data.peerNotes;
    }
    if (Array.isArray(data.visitedScenes)) {
      visitedScenes.clear();
      data.visitedScenes.forEach(s => visitedScenes.add(Number(s)));
    }
    if (data.decisionSelections && typeof data.decisionSelections === "object") {
      Object.assign(decisionSelections, data.decisionSelections);
    }
    if (data.quizAnswers && typeof data.quizAnswers === "object") {
      Object.assign(quizAnswers, data.quizAnswers);
    }
    if (typeof data.currentScene === "number" && data.currentScene >= 0 && data.currentScene < totalScenes) {
      currentScene = data.currentScene;
    }

    applySavedDecisionsUI();
    applySavedQuizUI();
  } catch (e) {}
}

function pauseAllMedia() {
  document.querySelectorAll("video, audio").forEach(el => el.pause());
}

function updateJourneyProgress(index) {
  const percent = Math.round(((index + 1) / totalScenes) * 100);
  document.getElementById("journeyProgressBar").style.width = `${percent}%`;
  document.getElementById("stepIndicator").textContent = `الخطوة ${index + 1} من ${totalScenes} • ${percent}%`;
  document.getElementById("cluesHud").textContent = `🔎 الأدلة: ${collectedClues.size} / ${totalClues}`;
}

function goToScene(index) {
  pauseAllMedia();
  currentScene = index;
  visitedScenes.add(index);

  document.querySelectorAll(".scene").forEach((scene, i) => {
    scene.classList.toggle("active", i === index);
  });

  document.querySelectorAll(".nav-btn").forEach((btn, i) => {
    btn.classList.toggle("active", i === index);
  });

  updateJourneyProgress(index);
  updateConsequenceBanners();
  updateMissionReport();
  saveStateToStorage();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function makeDecision(decisionId, choiceIndex, isCorrect) {
  decisionSelections[decisionId] = { choiceIndex, isCorrect };
  applySavedDecisionsUI();
  document.getElementById("cluesHud").textContent = `🔎 الأدلة: ${collectedClues.size} / ${totalClues}`;
  updateMissionReport();
  saveStateToStorage();
}

function showOrganelle(key, btn) {
  document.querySelectorAll(".org-btn").forEach(b => b.classList.remove("active"));
  btn.classList.add("active");

  const data = organelleData[key];
  document.getElementById("orgTitle").textContent = data.title;
  document.getElementById("orgDesc").textContent = data.desc;
  document.getElementById("orgExtra").innerHTML = data.extra;

  const video = document.getElementById("orgVideo");
  const source = document.getElementById("orgVideoSrc");
  video.pause();
  source.src = data.video;
  video.load();
}

function toggleAppliedNote() {
  document.getElementById("appliedNote").classList.toggle("open");
}

function openLightbox(src, alt) {
  document.getElementById("lightboxImg").src = src;
  document.getElementById("lightboxImg").alt = alt;
  document.getElementById("lightboxCaption").textContent = alt;
  document.getElementById("lightboxModal").classList.add("open");
}

function closeLightbox() {
  document.getElementById("lightboxModal").classList.remove("open");
}

function handleStudentNameChange() {
  updateMissionReport();
  saveStateToStorage();
}

function updateQuizSummary() {
  document.getElementById("scoreDisplay").textContent = `النتيجة: ${score} / ${totalQuestions}`;
  document.getElementById("answeredDisplay").textContent = `تمت الإجابة على: ${answeredCount} من ${totalQuestions} أسئلة`;
  updateStarBanner();
  updateMissionReport();
}

function updateStarBanner() {
  const banner = document.getElementById("postQuizStarBanner");
  const starIcon = document.getElementById("quizStarIcon");
  const starTitle = document.getElementById("quizStarTitle");
  const starDesc = document.getElementById("quizStarDesc");

  if (answeredCount < totalQuestions) {
    banner.classList.remove("visible");
    return;
  }

  const percentage = Math.round((score / totalQuestions) * 100);
  banner.classList.add("visible");

  if (percentage >= 70) {
    starIcon.classList.remove("locked");
    starTitle.textContent = `🌟 مبروك! حصلت على النجمة الذهبية (${percentage}%)`;
    starDesc.textContent = "تم كشف هوية العينة الغامضة بنجاح! انتقل إلى تقرير المهمة لقراءة الإعلان الختامي من سيف وسلمى.";
  } else {
    starIcon.classList.add("locked");
    starTitle.textContent = `⭐ نجمة التميز بانتظارك (${percentage}%)`;
    starDesc.textContent = "أنهيت الأسئلة العشرة؛ يمكنك مراجعة التفسير العلمي وإعادة الاختبار للوصول إلى 70% فأكثر.";
  }
}

function checkAnswer(btn, isCorrect, choiceIndex) {
  const item = btn.closest(".quiz-item");
  const qNum = Number(item.getAttribute("data-q"));
  quizAnswers[qNum] = { choiceIndex, isCorrect };

  applySavedQuizUI();
  updateQuizSummary();
  saveStateToStorage();
}

function resetQuiz() {
  Object.keys(quizAnswers).forEach(k => delete quizAnswers[k]);
  applySavedQuizUI();
  updateQuizSummary();
  saveStateToStorage();
}

function resetFullJourney() {
  Object.keys(quizAnswers).forEach(k => delete quizAnswers[k]);
  Object.keys(decisionSelections).forEach(k => delete decisionSelections[k]);
  collectedClues.clear();
  visitedScenes.clear();
  visitedScenes.add(0);

  document.getElementById("studentNameInput").value = "";
  document.getElementById("peerNotesInput").value = DEFAULT_PEER_NOTES;
  document.getElementById("appliedNote").classList.remove("open");

  applySavedDecisionsUI();
  applySavedQuizUI();
  updateQuizSummary();
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (e) {}
  goToScene(0);
}

function renderCluesNotebook() {
  const listEl = document.getElementById("cluesNotebookList");
  const sortedClues = Array.from(collectedClues).sort((a, b) => a - b);
  if (sortedClues.length === 0) {
    listEl.innerHTML = "<li>لم يتم فتح أي دليل بعد؛ ابدأ بقرارات القصة في المشاهد 1 إلى 4.</li>";
    return;
  }
  listEl.innerHTML = sortedClues.map(id => `<li>${clueTexts[id]}</li>`).join("");
}

function updateMissionReport() {
  const studentName = document.getElementById("studentNameInput").value.trim();
  const displayName = studentName || "مساعد المحقق";
  document.getElementById("reportStudentName").textContent =
    studentName ? `الطالب / الطالبة: ${studentName}` : "الطالب / الطالبة: غير محدد";

  const percentage = Math.round((score / totalQuestions) * 100);
  const quizDone = answeredCount === totalQuestions;
  const allCluesDone = collectedClues.size === totalClues;
  const passed = percentage >= 70 && quizDone && allCluesDone;

  renderCluesNotebook();

  const endingBox = document.getElementById("storyEndingBox");
  if (passed) {
    endingBox.innerHTML = `
      <p style="margin: 0 0 8px;"><span class="speaker-saif">سيف (إعلان حل اللغز):</span> «اكتمل التحقيق يا ${displayName}! العينة الغامضة هي <strong>خلية نباتية حقيقية النوى من نسيج ورقة نباتية (كائن عديد الخلايا)</strong>.»</p>
      <p style="margin: 0 0 8px;"><span class="speaker-salma">سلمى:</span> «وهي تختلف عن <strong>الخلية الحيوانية</strong> بوجود الجدار الخلوي والبلاستيدات الخضراء والفجوة العصارية الكبيرة المركزية، وتختلف عن <strong>البكتيريا</strong> في أنها عديدة الخلايا ومادتها الوراثية محاطة بغشاء نووي!»</p>
      <p style="margin: 0;"><span class="speaker-farida">د. فريدة:</span> «أغلقتما ملف القضية بأعلى درجة من الدقة العلمية، وأجبتما عن السؤال الكبير للرحلة بنجاح!»</p>
    `;
  } else if (quizDone || collectedClues.size > 0) {
    endingBox.innerHTML = `<span class="speaker-saif">سيف:</span> «نحن قريبون من إعلان هوية العينة الغامضة يا ${displayName}! راجع دفتر الأدلة المفتوحة وأكمل أي قرار أو سؤال متبقٍ للوصول إلى 5/5 أدلة و70% فأكثر.»`;
  } else {
    endingBox.innerHTML = `<span class="speaker-saif">سيف:</span> «ما زالت هوية العينة الغامضة قيد التحقيق؛ أكمل نقاط القرار الخمس وأجب عن التحدي النهائي لنعلن نتيجتها الكاملة!»`;
  }

  document.getElementById("reportScoreText").textContent =
    `الأدلة المجموعة: ${collectedClues.size} من 5 • درجة الاختبار: ${score} من 10 (${percentage}%) • الأسئلة المجابة: ${answeredCount} من 10`;

  document.getElementById("reportProgressBar").style.width = `${percentage}%`;

  const chip = document.getElementById("missionStatusChip");
  const reqBanner = document.getElementById("missionRequirementText");
  const reportStarIcon = document.getElementById("reportStarIcon");
  const reportStarHeading = document.getElementById("reportStarHeading");
  const reportStarCaption = document.getElementById("reportStarCaption");

  if (passed) {
    chip.textContent = "المهمة مكتملة";
    chip.className = "status-chip complete";
    reqBanner.textContent = "ممتاز! كشفت هوية العينة الغامضة وجمعت الأدلة الخمسة وحققت 70% فأكثر في الاختبار.";
    reportStarIcon.classList.remove("locked");
    reportStarHeading.textContent = "⭐ وسام النجمة الذهبية: مكتمل ومُفعّل";
    reportStarCaption.textContent = `أحسنت! جمعت ${collectedClues.size}/5 أدلة وحققت ${score}/${totalQuestions} (${percentage}%).`;
  } else {
    chip.textContent = "المهمة غير مكتملة";
    chip.className = "status-chip incomplete";
    reqBanner.textContent = "اجمع الأدلة الخمسة من قرارات القصة وأجب عن جميع الأسئلة العشرة وحقق 70% فأكثر.";
    reportStarIcon.classList.add("locked");
    if (quizDone) {
      reportStarHeading.textContent = `⭐ وسام النجمة الذهبية: بحاجة لإكمال المتطلبات (${percentage}%)`;
      reportStarCaption.textContent = "تأكد من جمع كل الأدلة (5/5) وتحقيق 70% فأكثر في الاختبار لتفعيل النجمة الذهبية.";
    } else {
      reportStarHeading.textContent = "⭐ وسام النجمة الذهبية: بانتظار إتمام التحدي";
      reportStarCaption.textContent = "أكمل قرارات القصة والأسئلة العشرة وحقق 70% فأكثر للحصول على النجمة الذهبية.";
    }
  }

  const st0 = document.getElementById("st-0");
  if (st0) {
    st0.textContent = visitedScenes.has(0) ? "مكتمل" : "لم يكتمل";
    st0.className = visitedScenes.has(0) ? "station-state done" : "station-state";
  }

  const st2 = document.getElementById("st-2");
  if (st2) {
    const done = collectedClues.has(1);
    st2.textContent = done ? "الدليل 1 مكتمل" : "بانتظار القرار 1";
    st2.className = done ? "station-state done" : "station-state";
  }

  const st3 = document.getElementById("st-3");
  if (st3) {
    const done = collectedClues.has(2);
    st3.textContent = done ? "الدليل 2 مكتمل" : "بانتظار القرار 2";
    st3.className = done ? "station-state done" : "station-state";
  }

  const st4 = document.getElementById("st-4");
  if (st4) {
    const c3 = collectedClues.has(3) ? 1 : 0;
    const c4 = collectedClues.has(4) ? 1 : 0;
    const sum = c3 + c4;
    st4.textContent = sum === 2 ? "الأدلة 3 و4 مكتملة" : `مكتمل (${sum}/2 قرار)`;
    st4.className = sum === 2 ? "station-state done" : "station-state";
  }

  const st5 = document.getElementById("st-5");
  if (st5) {
    const done = collectedClues.has(5);
    st5.textContent = done ? "الدليل 5 مكتمل" : "بانتظار القرار 5";
    st5.className = done ? "station-state done" : "station-state";
  }

  const quizStateEl = document.getElementById("st-6");
  if (quizStateEl) {
    if (quizDone) {
      quizStateEl.textContent = `مكتمل (${score}/${totalQuestions})`;
      quizStateEl.className = "station-state done";
    } else if (answeredCount > 0) {
      quizStateEl.textContent = `قيد الإنجاز (${answeredCount}/${totalQuestions})`;
      quizStateEl.className = "station-state";
    } else {
      quizStateEl.textContent = "لم يكتمل";
      quizStateEl.className = "station-state";
    }
  }
}

loadStateFromStorage();
goToScene(currentScene);
updateQuizSummary();