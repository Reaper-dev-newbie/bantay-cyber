/* =========================================================
   Bantay Cyber Desk — awareness center
   ========================================================= */

(function () {
  "use strict";

  const B = window.Bantay;

  function lessonCard(lesson, index) {
    const user = B.currentUser();
    const completion = B.completionFor(lesson.id, user.id);
    return `<button class="lesson-card lesson-theme-${B.esc(lesson.theme)}" data-action="open-lesson" data-id="${B.esc(
      lesson.id
    )}">
      <span class="lesson-art">
        <span class="lesson-category">${B.esc(lesson.category)}</span>
        <span class="lesson-art-icon">${B.icon(lesson.icon, 22)}</span>
        <span class="lesson-index">${String(index + 1).padStart(2, "0")}</span>
      </span>
      <span class="lesson-body">
        <span class="lesson-title-row">
          <h3>${B.esc(lesson.title)}</h3>
          ${completion ? `<span class="lesson-complete-badge">${B.icon("check", 11)}</span>` : ""}
        </span>
        <span class="lesson-summary">${B.esc(lesson.short)}</span>
        <span class="lesson-meta-row">
          <span>${B.icon("clock", 11)} ${lesson.duration} min read</span>
          <span>${lesson.quiz.length} quiz ${B.plural(lesson.quiz.length, "question")}</span>
          ${completion ? `<span class="lesson-score">Best ${completion.score}%</span>` : ""}
        </span>
        <span class="lesson-action">
          ${completion ? "Review lesson" : "Start lesson"} ${B.icon("arrow-right", 11)}
        </span>
      </span>
    </button>`;
  }

  B.views.awareness = function awarenessView() {
    const user = B.currentUser();
    const progress = B.userTraining(user.id);
    const next = B.nextLessonFor(user.id);
    const team = B.trainingStats();
    const teamRows = [...B.state.users].sort(
      (a, b) => B.userTraining(b.id).pct - B.userTraining(a.id).pct
    );
    const avgScore = B.averageQuizScore();
    const allComplete = progress.completed >= progress.total;
    const nudgeLesson = allComplete ? B.LESSONS[0] : next;

    return `<div class="page">
      <div class="page-head">
        <div>
          <div class="eyebrow">
            <span>Protect</span><span class="dot-sep"></span><span>Learn</span>
            <span class="dot-sep"></span><span>Practice</span>
          </div>
          <h1 class="page-title">Awareness <span class="serif">center</span></h1>
          <p class="page-sub">
            Six short lessons that cover the situations a small shop actually meets:
            a strange email, a reused password, a lost phone, a locked file.
          </p>
        </div>
        <div class="head-actions">
          <button class="btn btn-primary" data-action="open-lesson" data-id="${B.esc(next.id)}">
            ${B.icon("play", 14)} ${progress.completed ? "Continue learning" : "Start learning"}
          </button>
        </div>
      </div>

      <section class="learning-hero">
        <div class="learning-hero-copy">
          <div class="eyebrow">${B.icon("sparkles", 12)} A team habit, not a poster</div>
          <h2>Security is what the team <em>does</em> on a normal Tuesday.</h2>
          <p>
            ${B.esc(user.name.split(" ")[0])}, you have completed ${progress.completed} of ${
      progress.total
    } lessons. Each one takes under seven minutes and ends with a short check for understanding.
          </p>
          <div class="learning-hero-actions">
            <button class="btn btn-lime" data-action="open-lesson" data-id="${B.esc(nudgeLesson.id)}">
              ${allComplete ? "Review a lesson" : "Pick up where you left off"} ${B.icon("arrow-right", 13)}
            </button>
            ${
              B.canManage()
                ? `<button class="quiet-link" data-action="navigate" data-route="reports">Open the team report</button>`
                : `<button class="quiet-link" data-action="navigate" data-route="controls">See my checklist</button>`
            }
          </div>
        </div>
        <div class="learning-progress">
          <div class="learning-ring" style="background:conic-gradient(var(--lime) ${progress.pct}%, rgba(255,255,255,.13) 0)">
            <div class="learning-ring-centre"><strong>${progress.pct}</strong><span>%</span></div>
          </div>
          <div class="learning-progress-copy">
            <div class="label">Your progress</div>
            <strong>${progress.completed} of ${progress.total} lessons</strong>
            <span>${allComplete ? "All lessons complete" : `${progress.total - progress.completed} left to finish`}</span>
          </div>
        </div>
      </section>

      <div class="awareness-section-head">
        <div>
          <h2>Short lessons</h2>
          <p>Read, check your understanding, and put one habit into practice this week.</p>
        </div>
        <span class="badge badge-lime-soft">${B.icon("graduation", 12)} ${team.pct}% team completion</span>
      </div>

      <div class="lesson-grid">${B.LESSONS.map(lessonCard).join("")}</div>

      <div class="awareness-section-head">
        <div>
          <h2>Team progress</h2>
          <p>Completion is visible so the owner can see where a short refresher is needed.</p>
        </div>
        <span class="badge badge-neutral">Average quiz ${avgScore}%</span>
      </div>

      <div class="training-bottom">
        <section class="card team-training">
          <div class="team-training-head">
            <div>
              <h3>Learning across the shop</h3>
              <p>${team.completed} of ${team.possible} lesson completions recorded.</p>
            </div>
            <span class="badge badge-lime-soft">${team.pct}%</span>
          </div>
          <div class="team-progress-list">
            ${teamRows
              .map((member) => {
                const item = B.userTraining(member.id);
                return `<div class="team-row ${member.id === user.id ? "is-current" : ""}">
                  ${B.avatar(member, "avatar-xs")}
                  <div class="team-row-name">
                    <strong>${B.esc(member.name)}${member.id === user.id ? " (you)" : ""}</strong>
                    <span>${B.esc(member.title)}</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill ${
                    item.pct === 100 ? "green" : ""
                  }" style="width:${item.pct}%"></div></div>
                  <div class="team-row-count">${item.completed}/${item.total}</div>
                </div>`;
              })
              .join("")}
          </div>
        </section>

        <section class="learning-nudge-card">
          <span class="tip-icon">${B.icon("sparkles", 15)}</span>
          <h3>${allComplete ? "Keep the habit fresh." : "One lesson. One small change."}</h3>
          <p>
            ${
              allComplete
                ? "Pick a lesson to review before your next team huddle, or use the incident desk to practice what you have learned."
                : `Start with “${B.esc(nudgeLesson.title)}”. It is ${nudgeLesson.duration} minutes and ends with a short quiz.`
            }
          </p>
          <a class="text-link" href="#/awareness" data-action="open-lesson" data-id="${B.esc(nudgeLesson.id)}">
            ${allComplete ? "Review this lesson" : "Open the lesson"} ${B.icon("arrow-right", 12)}
          </a>
        </section>
      </div>
    </div>`;
  };

  B.actions["open-next-lesson"] = function openNextLesson() {
    const user = B.currentUser();
    const next = B.nextLessonFor(user.id);
    if (typeof B.openLesson === "function") B.openLesson(next.id);
  };
})();
