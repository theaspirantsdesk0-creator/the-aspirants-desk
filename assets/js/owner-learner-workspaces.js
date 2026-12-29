(function () {
  "use strict";
  const esc = value => String(value == null ? "" : value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  }[ch]));
  let busy = false;

  function readableValue(value, key) {
    if (value === null || value === undefined || value === '') return '<span class="muted">Not provided</span>';
    if (typeof value === 'boolean') return value ? 'Yes' : 'No';
    if (typeof value === 'number') return esc(value);
    if (typeof value === 'string') {
      const s = value.trim();
      if ((s.startsWith('{') && s.endsWith('}')) || (s.startsWith('[') && s.endsWith(']'))) { try { return readableValue(JSON.parse(s), key); } catch (_) {} }
      if (/(created_at|updated_at|attempted_at|completed_at|date)$/i.test(key || '') && !Number.isNaN(Date.parse(value))) return esc(new Date(value).toLocaleString());
      return esc(value).replace(/\\n/g, '<br>');
    }
    if (Array.isArray(value)) return value.length ? '<ol class="owner-workspace-list">' + value.map(v => '<li>' + readableValue(v, '') + '</li>').join('') + '</ol>' : '<span class="muted">None recorded</span>';
    if (typeof value === 'object') {
      const entries = Object.entries(value);
      return entries.length ? '<dl class="owner-workspace-fields">' + entries.map(([k, v]) => '<div><dt>' + esc(k.replace(/([a-z])([A-Z])/g, '$1 $2').replace(/[_-]/g, ' ')) + '</dt><dd>' + readableValue(v, k) + '</dd></div>').join('') + '</dl>' : '<span class="muted">No details saved</span>';
    }
    return esc(value);
  }

  function ensurePanel() {
    const admin = document.getElementById("admin");
    if (!admin || document.getElementById("ownerLearnerWorkspace")) return;
    const panel = document.createElement("div");
    panel.className = "card";
    panel.id = "ownerLearnerWorkspace";
    panel.style.marginTop = "1rem";
    panel.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap"><div><span class="pill bad">OWNER ONLY · PRIVATE DATA</span><h3 style="margin:.45rem 0">Learner workspaces</h3><p class="muted">Read-only access to each account’s saved optional subject, study state, test history, paper attempts and Anbuu learning records. Learners and mentors cannot access this owner view.</p></div><button type="button" class="btn" id="ownerLearnerRefresh">Refresh data</button></div><div id="ownerLearnerWorkspaceStatus" class="muted" role="status">Waiting for owner sign-in…</div><div class="owner-directory-controls"><label for="ownerLearnerSearch">Search accounts</label><input id="ownerLearnerSearch" type="search" placeholder="Search name, exam, subject or role" autocomplete="off"><label for="ownerLearnerRoleFilter">Role</label><select id="ownerLearnerRoleFilter"><option value="all">All roles</option><option value="learner">Learners</option><option value="mentor">Mentors</option><option value="admin">Admins</option></select><span id="ownerLearnerFilterStatus" class="muted" aria-live="polite">Showing all accounts</span></div><div class="table-wrap"><table><thead><tr><th>Account</th><th>Role</th><th>Optional subject</th><th>Language / level</th><th>Test / paper activity</th><th>Last saved</th><th>Private workspace</th></tr></thead><tbody id="ownerLearnerWorkspaceRows"></tbody></table></div>';
    const overview = document.createElement("section");
    overview.className = "owner-overview card";
    overview.id = "ownerStudioOverview";
    overview.innerHTML = '<div class="owner-overview-head"><div><span class="pill">OWNER STUDIO · LIVE SNAPSHOT</span><h3>Platform overview</h3><p class="muted">Counts are read from the current Supabase workspace. Refresh to update this snapshot.</p></div><span class="owner-live-mark"><i></i> Owner view</span></div><div class="owner-overview-grid"><article><span>Registered accounts</span><strong id="ownerMetricAccounts">—</strong><small>All account roles</small></article><article><span>Active learners</span><strong id="ownerMetricLearners">—</strong><small>Accounts with learner role</small></article><article><span>Approved mentors</span><strong id="ownerMetricMentors">—</strong><small>Mentor role accounts</small></article><article><span>Test submissions</span><strong id="ownerMetricTests">—</strong><small>Recent records loaded</small></article><article><span>Lesson records</span><strong id="ownerMetricLessons">—</strong><small>Anbuu learning history</small></article><article><span>Published courses</span><strong id="ownerMetricPublished">—</strong><small>Currently published</small></article></div><div class="owner-activity"><div><h4>Recent course activity</h4><p class="muted">Latest course updates visible to the owner.</p></div><div id="ownerRecentCourseActivity" class="owner-activity-list" aria-live="polite">Waiting for owner data…</div></div>';
    admin.insertBefore(overview, admin.firstChild);
    admin.appendChild(panel);
    document.getElementById("ownerLearnerRefresh").addEventListener("click", load);
    document.getElementById("ownerLearnerSearch").addEventListener("input", filterRows);
    document.getElementById("ownerLearnerRoleFilter").addEventListener("change", filterRows);
  }

  function filterRows() {
    const panel = document.getElementById("ownerLearnerWorkspace");
    if (!panel) return;
    const query = (document.getElementById("ownerLearnerSearch")?.value || "").trim().toLocaleLowerCase();
    const role = document.getElementById("ownerLearnerRoleFilter")?.value || "all";
    const rows = Array.from(panel.querySelectorAll("#ownerLearnerWorkspaceRows tr"));
    let visible = 0;
    rows.forEach(row => {
      const matchesText = !query || row.textContent.toLocaleLowerCase().includes(query);
      const matchesRole = role === "all" || row.dataset.role === role;
      row.hidden = !(matchesText && matchesRole);
      if (!row.hidden) visible += 1;
    });
    const summary = document.getElementById("ownerLearnerFilterStatus");
    if (summary) summary.textContent = "Showing " + visible + " of " + rows.length + " account(s)";
  }

  async function load() {
    ensurePanel();
    const context = window.DESK_AUTH_CONTEXT;
    const panel = document.getElementById("ownerLearnerWorkspace");
    if (!panel) return;
    if (!context || !context.user || !context.profile || context.profile.role !== "admin" || !context.supabase) {
      panel.hidden = true;
      const rows = document.getElementById("ownerLearnerWorkspaceRows");
      const status = document.getElementById("ownerLearnerWorkspaceStatus");
      if (rows) rows.innerHTML = "";
      if (status) status.textContent = "Owner access required. Private learner records are not available in this session.";
      return;
    }
    panel.hidden = false;
    if (busy) return;
    busy = true;
    const status = document.getElementById("ownerLearnerWorkspaceStatus");
    const rows = document.getElementById("ownerLearnerWorkspaceRows");
    status.textContent = "Loading private learner workspaces…";
    try {
      const db = context.supabase;
      const [profilesResult, dataResult, progressResult, testsResult, attemptsResult, lessonsResult, mentorResult, coursesResult] = await Promise.all([
        db.from("profiles").select("id,display_name,role,created_at").order("display_name"),
        db.from("user_data").select("user_id,payload,updated_at").order("updated_at", { ascending: false }),
        db.from("progress").select("user_id,summary,updated_at"),
        db.from("test_results").select("user_id,exam,test_name,score,max_score,correct_count,wrong_count,skipped_count,created_at").order("created_at", { ascending: false }).limit(500),
        db.from("pyq_attempts").select("user_id,question_id,selected_option,answer_text,is_correct,marks_awarded,feedback,attempted_at").order("attempted_at", { ascending: false }).limit(500),
        db.from("anbuu_lesson_history").select("user_id,track,subject,topic,level,status,updated_at,checkpoint_completed").order("updated_at", { ascending: false }).limit(500),
        db.from("anbuu_mentor_state").select("user_id,active_study_plan,doubt_log,pending_tasks,updated_at"),
        db.from("courses").select("id,title,status,updated_at,created_by").order("updated_at", { ascending: false }).limit(8)
      ]);
      for (const result of [profilesResult, dataResult, progressResult, testsResult, attemptsResult, lessonsResult, mentorResult, coursesResult]) {
        if (result.error) throw result.error;
      }
      const byUser = result => {
        const map = new Map();
        (result.data || []).forEach(item => {
          if (!map.has(item.user_id)) map.set(item.user_id, []);
          map.get(item.user_id).push(item);
        });
        return map;
      };
      const payloadByUser = new Map((dataResult.data || []).map(item => [item.user_id, item]));
      const progressByUser = new Map((progressResult.data || []).map(item => [item.user_id, item]));
      const testsByUser = byUser(testsResult);
      const attemptsByUser = byUser(attemptsResult);
      const lessonsByUser = byUser(lessonsResult);
      const mentorByUser = new Map((mentorResult.data || []).map(item => [item.user_id, item]));
      const profiles = profilesResult.data || [];
      const courses = coursesResult.data || [];
      const metric = (id, value) => {
        const node = document.getElementById(id);
        if (node) node.textContent = Number(value || 0).toLocaleString();
      };
      metric("ownerMetricAccounts", profiles.length);
      metric("ownerMetricLearners", profiles.filter(item => (item.role || "learner") === "learner").length);
      metric("ownerMetricMentors", profiles.filter(item => item.role === "mentor").length);
      metric("ownerMetricTests", (testsResult.data || []).length);
      metric("ownerMetricLessons", (lessonsResult.data || []).length);
      metric("ownerMetricPublished", courses.filter(item => item.status === "published").length);
      const activity = document.getElementById("ownerRecentCourseActivity");
      if (activity) activity.innerHTML = courses.length ? courses.slice(0, 6).map(course =>
        '<article><span class="owner-activity-dot status-' + esc(course.status || "unknown") + '"></span><div><b>' + esc(course.title || "Untitled course") + '</b><small>' + esc(course.status || "Unknown status") + ' · ' + esc(course.updated_at ? new Date(course.updated_at).toLocaleString() : "Date unavailable") + '</small></div></article>'
      ).join("") : '<p class="muted">No course records found.</p>';
      rows.innerHTML = profiles.map(profile => {
        const record = payloadByUser.get(profile.id);
        const payload = record && record.payload && typeof record.payload === "object" ? record.payload : {};
        const progressRecord = progressByUser.get(profile.id);
        const progressSummary = progressRecord && progressRecord.summary && typeof progressRecord.summary === "object" ? progressRecord.summary : {};
        const optional = payload.optionalPrep || {};
        const examPreference = payload.examPreference && typeof payload.examPreference === "object" ? payload.examPreference : {};
        const selectedExam = profile.target_exam || payload.targetExam || payload.target_exam || examPreference.exam || payload.exam || "Exam not set";
        const tests = testsByUser.get(profile.id) || [];
        const attempts = attemptsByUser.get(profile.id) || [];
        const lessons = lessonsByUser.get(profile.id) || [];
        const mentor = mentorByUser.get(profile.id) || null;
        const workspace = {
          savedAccountPayload: payload,
          testResults: tests,
          paperAndPYQAttempts: attempts,
          AnbuuLessonHistory: lessons,
          AnbuuMentorState: mentor
        };
        const details = record || tests.length || attempts.length || lessons.length || mentor
          ? readableValue(workspace, 'workspace')
          : '<p class="muted">No cloud workspace records have been saved for this account yet.</p>';
        const lastSaved = [record && record.updated_at, tests[0] && tests[0].created_at, attempts[0] && attempts[0].attempted_at, lessons[0] && lessons[0].updated_at, mentor && mentor.updated_at].filter(Boolean).sort().reverse()[0];
        return '<tr data-role="' + esc(profile.role || "learner") + '"><td><b>' + esc(profile.display_name || "Learner") + '</b><br><small>' + esc(selectedExam) + '</small></td>' +
          '<td>' + esc(profile.role || "learner") + '</td>' +
          '<td>' + esc(optional.subject || "Not selected") + '</td>' +
          '<td>' + esc([optional.language, optional.level].filter(Boolean).join(" · ") || "—") + '</td>' +
          '<td>' + tests.length + ' tests · ' + attempts.length + ' PYQ attempts · ' + lessons.length + ' lessons</td>' +
          '<td>' + esc(lastSaved ? new Date(lastSaved).toLocaleString() : "Not synced") + '</td>' +
          '<td><details class="owner-workspace-details"><summary>View saved workspace</summary><div class="owner-workspace-content">' + details + '</div></details></td></tr>';
      }).join("") || '<tr><td colspan="7">No learner accounts found.</td></tr>';
      filterRows();
      status.textContent = profiles.length + " account(s) · owner-only read view · recent activity capped at 500 rows per activity table.";
    } catch (error) {
      status.textContent = "Could not load learner workspaces: " + esc(error && error.message ? error.message : "Unknown error");
      rows.innerHTML = "";
    } finally {
      busy = false;
    }
  }

  window.addEventListener("tad:authStateChanged", load);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", ensurePanel);
  else ensurePanel();
  if (window.DESK_AUTH_CONTEXT) load();
})();