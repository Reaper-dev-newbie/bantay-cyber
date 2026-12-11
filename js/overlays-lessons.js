/* =========================================================
   Bantay Cyber Desk — lessons & knowledge checks
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;
  if (!B) return;

  const PASS_MARK = 60;

  B.openLesson = function openLesson(lessonId) {
    const lesson = B.lessonById(lessonId);
    if (!lesson) {
      B.toast("That lesson could not be found.", "error");
      return;
    }
    B.ui.quiz = null;
    B.openOverlay("lesson", { id: lesson.id });
  };

  B.actions["open-lesson"] = function openLessonAction(el) {
    B.openLesson(el.getAttribute("data-id"));
  };

  B.changes["quiz-answer"] = function quizAnswer(el) {
    const option = el.closest(".quiz-option");
    if (!option) return;
    const group = option.parentElement;
    group.querySelectorAll(".quiz-option").forEach((node) => node.classList.remove("is-selected"));
    if (el.checked) option.classList.add("is-selected");
  };

  B.actions["retake-quiz"] = function retakeQuiz() {
    B.ui.quiz = null;
    B.renderOverlay();
    const body = document.querySelector(".lesson-modal-body");
    if (body) body.scrollTop = 0;
  };

  B.overlayRenderers.lesson = function lessonOverlay(payload) {
    const lesson = payload && payload.id ? B.lessonById(payload.id) : null;
    if (!lesson) return "";
    const user = B.currentUser();
    const completion = B.completionFor(lesson.id, user.id);
    const bestScore = completion ? Number(completion.score) : null;
    const quiz = B.ui.quiz && B.ui.quiz.lessonId === lesson.id ? B.ui.quiz : null;
    const submitted = Boolean(quiz && quiz.submitted);
    const answers = quiz && Array.isArray(quiz.answers) ? quiz.answers : [];
    const score = submitted ? Number(quiz.score) : null;
    const passed = submitted && score >= PASS_MARK;
    const correctCount = submitted
      ? answers.filter((answer, index) => Number(answer) === Number(lesson.quiz[index].answer)).length
      : 0;

    const sectionRows = lesson.sections
      .map(
        (section, index) => `<div class="lesson-read-block">
          <div class="lesson-block-number">${String(index + 1).padStart(2, "0")}</div>
          <h3>${B.esc(section.title)}</h3>
          <p>${B.esc(section.body)}</p>
        </div>`
      )
      .join("");

    const questionRows = lesson.quiz
      .map((question, questionIndex) => {
        const options = question.options
          .map((text, optionIndex) => {
            const selected = Number(answers[questionIndex]) === optionIndex;
            let className = "";
            if (submitted) {
              if (optionIndex === Number(question.answer)) className = "is-correct";
              else if (selected) className = "is-incorrect";
            } else if (selected) {
              className = "is-selected";
            }
            return `<label class="quiz-option ${className}">
              <input type="radio" name="q${questionIndex}" value="${optionIndex}"
                data-change="quiz-answer" ${selected ? "checked" : ""} ${submitted ? "disabled" : ""}>
              <span>${B.esc(text)}</span>
            </label>`;
          })
          .join("");
        return `<div class="quiz-question">
          <div class="quiz-question-title">
            <span class="question-num">${questionIndex + 1}</span>
            <span>${B.esc(question.question)}</span>
          </div>
          <div class="quiz-options">${options}</div>
          ${
            submitted
              ? `<div class="quiz-explanation">${B.icon("info", 11)} ${B.esc(question.why)}</div>`
              : ""
          }
        </div>`;
      })
      .join("");

    let result = "";
    if (submitted) {
      const resultCopy = passed
        ? `You answered ${correctCount} of ${lesson.quiz.length} correctly. The lesson is recorded${
            bestScore != null ? ` with a best score of ${bestScore}%` : ""
          }.`
        : bestScore != null
        ? `You answered ${correctCount} of ${lesson.quiz.length}. Your best recorded score is ${bestScore}% — review the notes and try again.`
        : `You answered ${correctCount} of ${lesson.quiz.length}. A score of ${PASS_MARK}% is needed to record the lesson. Review the notes and try again.`;
      result = `<div class="quiz-result">
        <span class="result-icon">${B.icon(passed ? "check-circle" : "alert-circle", 16)}</span>
        <div class="quiz-result-copy">
          <strong>${passed ? "Lesson recorded" : "Not quite yet"}</strong>
          <span>${B.esc(resultCopy)}</span>
        </div>
        <strong class="score">${score}%</strong>
      </div>`;
    }

    return `<div class="modal-scrim" data-action="close-overlay"></div>
    <div class="lesson-modal-wrap">
      <form class="lesson-modal lesson-theme-${B.esc(lesson.theme)}" data-form="lesson-quiz"
        data-lesson-id="${B.esc(lesson.id)}">
        <div class="lesson-modal-top">
          <div class="lesson-modal-topline">
            <span class="lesson-category">${B.esc(lesson.category)}</span>
            <button type="button" class="modal-close" data-action="close-overlay" aria-label="Close">${B.icon(
              "x",
              15
            )}</button>
          </div>
          <h1 class="lesson-modal-title">${B.esc(lesson.title)}</h1>
          <div class="lesson-modal-meta">
            <span>${B.icon("clock", 12)} ${lesson.duration} min read</span>
            <span>${B.icon("clipboard-check", 12)} ${lesson.quiz.length} quiz ${B.plural(
      lesson.quiz.length,
      "question"
    )}</span>
            ${bestScore != null ? `<span>${B.icon("check-circle", 12)} Best ${bestScore}%</span>` : ""}
          </div>
          <span class="lesson-modal-bigicon">${B.icon(lesson.icon, 34)}</span>
        </div>

        <div class="lesson-modal-body">
          <p class="lesson-read-intro">${B.esc(lesson.intro)}</p>

          <div class="lesson-content-grid">${sectionRows}</div>

          <div class="lesson-tips">
            <div class="lesson-tips-head">${B.icon("sparkles", 13)} Put one habit into practice</div>
            <ul>${lesson.tips.map((tip) => `<li>${B.esc(tip)}</li>`).join("")}</ul>
          </div>

          <div class="quiz-section">
            <div class="quiz-heading">
              <div>
                <h3>Check your understanding</h3>
                <p>${
                  submitted
                    ? "The correct answers and short explanations are shown below."
                    : "Choose the best answer for each situation. You can try again after checking."
                }</p>
              </div>
              ${bestScore != null ? `<span class="quiz-best-score">Best ${bestScore}%</span>` : ""}
            </div>
            <div class="form-error" data-quiz-error></div>
            ${questionRows}
            ${result}
          </div>

          <div class="lesson-modal-foot">
            <span class="completion-note ${completion ? "" : "missing"}">
              ${
                completion
                  ? `${B.icon("check-circle", 13)} Lesson recorded · best ${bestScore}%`
                  : `${B.icon("info", 13)} Complete the check to record this lesson`
              }
            </span>
            <div class="lesson-modal-foot-actions">
              ${
                submitted
                  ? `<button type="button" class="btn btn-secondary btn-sm" data-action="retake-quiz">${B.icon(
                      "refresh",
                      13
                    )} Try again</button>
                    <button type="button" class="btn btn-primary btn-sm" data-action="close-overlay">Done</button>`
                  : `<button type="submit" class="btn btn-primary btn-sm">Check answers ${B.icon(
                      "arrow-right",
                      13
                    )}</button>`
              }
            </div>
          </div>
        </div>
      </form>
    </div>`;
  };

  B.forms["lesson-quiz"] = function submitQuiz(form) {
    const lesson = B.lessonById(form.getAttribute("data-lesson-id"));
    if (!lesson) return;
    const user = B.currentUser();
    const answers = lesson.quiz.map((question, index) => {
      const field = form.elements.namedItem(`q${index}`);
      if (!field || field.value === "") return -1;
      return Number(field.value);
    });
    const firstMissing = answers.findIndex((answer) => answer < 0);
    if (firstMissing >= 0) {
      const error = form.querySelector("[data-quiz-error]");
      if (error) error.textContent = `Please answer question ${firstMissing + 1} before checking.`;
      const question = form.querySelectorAll(".quiz-question")[firstMissing];
      if (question) question.scrollIntoView({ behavior: "smooth", block: "center" });
      B.toast("Answer every question before checking your understanding.", "error");
      return;
    }
    const correct = answers.filter(
      (answer, index) => answer === Number(lesson.quiz[index].answer)
    ).length;
    const score = Math.round((correct / lesson.quiz.length) * 100);
    const passed = score >= PASS_MARK;
    B.ui.quiz = {
      lessonId: lesson.id,
      answers,
      submitted: true,
      score,
      passed,
    };
    if (passed) {
      const existing = B.completionFor(lesson.id, user.id);
      if (existing) {
        if (score > Number(existing.score || 0)) {
          existing.score = score;
          existing.completedAt = new Date().toISOString();
        }
      } else {
        B.state.completions.push({
          id: B.uid("cp"),
          userId: user.id,
          lessonId: lesson.id,
          score,
          completedAt: new Date().toISOString(),
        });
      }
      B.log("training", "Completed a lesson", `${lesson.title} · ${score}%`, "Training");
      B.commit();
      B.toast(`Lesson recorded with ${score}%.`);
    } else {
      B.commit();
      B.toast(`You scored ${score}%. Review the explanations and try again.`);
    }
  };
})();
