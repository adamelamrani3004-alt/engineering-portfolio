// ==========================================
// STUDENT HUB - MAIN SCRIPT
// ==========================================

const emptyStudentData = {
    courses: [],
    assignments: [],
    timetable: [],
    exams: [],
    studySessions: [],
    notes: []
};
function hubIconSvg(name) {
    const paths = {
        sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.9 4.9l1.5 1.5m11.2 11.2 1.5 1.5M2 12h2m16 0h2M4.9 19.1l1.5-1.5M17.6 6.4l1.5-1.5"/>',
        moon: '<path d="M20.5 14.2A8.5 8.5 0 0 1 9.8 3.5 8.7 8.7 0 1 0 20.5 14.2Z"/>',
        arrow: '<path d="M7 17 17 7M7 7h10v10"/>',
        clock: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
        check: '<path d="m5 12.5 4.2 4.2L19 7"/>',
        list: '<path d="M9 6h11M9 12h11M9 18h11M3.5 6l1 1 2-2M3.5 12l1 1 2-2M3.5 18l1 1 2-2"/>',
        calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M7.5 3v4M16.5 3v4M3.5 9.5h17"/>',
        alert: '<circle cx="12" cy="12" r="9"/><path d="M12 7v6m0 4h.01"/>',
        sparkle: '<path d="m12 3 1.8 6.2L20 11l-6.2 1.8L12 19l-1.8-6.2L4 11l6.2-1.8L12 3Z"/>',
        coffee: '<path d="M5 8h12v7a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V8Zm12 2h2a2 2 0 1 1 0 4h-2M8 3c-1 1 1 2 0 3m5-3c-1 1 1 2 0 3"/>',
        book: '<path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22z"/><path d="M4 5.5v13A2.5 2.5 0 0 1 6.5 16H20M8 7h8m-8 4h6"/>',
        diamond: '<path d="m12 3 9 9-9 9-9-9 9-9Z"/>',
        bell: '<path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/>',
        search: '<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/>',
        clipboard: '<rect x="5" y="4.5" width="14" height="17" rx="2"/><path d="M9 4.5V3h6v1.5M8.5 10h7M8.5 14h7"/>',
        star: '<path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z"/>',
        target: '<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.5"/>',
        sliders: '<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2"/><circle cx="15" cy="12" r="2"/><circle cx="7" cy="18" r="2"/>',
        leaf: '<path d="M20 4c-9 0-15 4-15 11a5 5 0 0 0 5 5c7 0 11-6 10-16Z"/><path d="M4 21c3-5 7-8 12-11"/>',
        chart: '<path d="M4 20V4M4 20h17"/><path d="m7 15 4-4 3 2 5-7"/>'
    };
    return '<svg class="hub-icon-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + (paths[name] || paths.check) + '</svg>';
}


const defaultNotificationPreferences = {
    email_enabled: false,
    browser_enabled: true,
    sms_enabled: false,
    whatsapp_enabled: false,
    reminder_days: [7, 3, 1, 0],
    timezone: "Africa/Casablanca"
};

// Academic records are loaded from Supabase after the authenticated user is verified.
// Do not hydrate this shared-origin page from an unscoped localStorage cache.
let studentData = {
    ...emptyStudentData,
    courses: [],
    assignments: [],
    timetable: [],
    exams: [],
    studySessions: [],
    notes: []
};
let academicPeriods = [];

// ==========================================
// SUPABASE
// ==========================================

function getSupabaseClient() {
    if (typeof supabaseClient !== "undefined") {
        return supabaseClient;
    }

    return null;
}

async function getCurrentUser() {
    const client = getSupabaseClient();

    if (!client) {
        throw new Error("Supabase client is not available.");
    }

    const { data, error } = await client.auth.getUser();

    if (error) throw error;

    if (!data.user) {
        throw new Error("You must be logged in.");
    }

    return data.user;
}

// ==========================================
// GENERAL HELPERS
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, character => {
        const entities = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return entities[character];
    });
}

function dateKeyToDayNumber(value) {
    const match = String(value ?? "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
    if (!match) return null;

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const timestamp = Date.UTC(year, month - 1, day);
    const date = new Date(timestamp);

    if (
        date.getUTCFullYear() !== year ||
        date.getUTCMonth() !== month - 1 ||
        date.getUTCDate() !== day
    ) {
        return null;
    }

    return Math.floor(timestamp / 86400000);
}

function formatDateOnly(value) {
    if (!value) return "No date";

    const dateKey = String(value).slice(0, 10);
    if (dateKeyToDayNumber(dateKey) === null) return "Invalid date";

    const [year, month, day] = dateKey.split("-").map(Number);
    const date = new Date(year, month - 1, day, 12);

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function formatDate(dateString) {
    if (!dateString) return "No date";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric"
    });
}

function formatDateTime(dateString) {
    if (!dateString) return "Date unavailable";

    const date = new Date(dateString);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleString("en-US", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    });
}

function showMessage(element, message, type = "success") {
    if (!element) return;

    element.textContent = message;
    element.className = `form-message ${type}`;
}

// ==========================================
// CURRENT DATE
// ==========================================

function displayCurrentDate() {
    const element = document.getElementById("current-date");

    if (!element) return;

    element.textContent = new Date().toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// ==========================================
// DASHBOARD STATISTICS
// ==========================================

function renderDashboardMomentum() {
    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };
    const setBar = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.style.width = Math.max(0, Math.min(100, value)) + "%";
    };
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(today);
    weekStart.setDate(today.getDate() - ((today.getDay() + 6) % 7));
    const weekEnd = new Date(weekStart);
    weekEnd.setDate(weekStart.getDate() + 7);
    const inThisWeek = value => {
        if (!value) return false;
        const date = new Date(value + (String(value).length === 10 ? "T00:00:00" : ""));
        return Number.isFinite(date.getTime()) && date >= weekStart && date < weekEnd;
    };

    const sessions = (studySessions || []).filter(session =>
        session.is_completed === true && inThisWeek(session.study_date)
    );
    const minutes = sessions.reduce((total, session) => {
        const duration = Number(session.duration_minutes);
        if (Number.isFinite(duration) && duration > 0) return total + duration;
        if (!session.start_time || !session.end_time) return total;
        const start = session.start_time.split(":").map(Number);
        const end = session.end_time.split(":").map(Number);
        const difference = end[0] * 60 + end[1] - start[0] * 60 - start[1];
        return total + Math.max(0, difference);
    }, 0);
    const studyGoal = 10 * 60;
    const studyHours = minutes / 60;
    setText("dashboard-week-sessions", sessions.length);
    setText("dashboard-week-study-detail",
        (Number.isInteger(studyHours) ? studyHours : studyHours.toFixed(1)) +
        " study hours completed · 10h reference goal");
    setBar("dashboard-week-study-bar", minutes / studyGoal * 100);

    const assignments = studentData.assignments || [];
    const completedAssignments = assignments.filter(item => item.completed === true).length;
    const assignmentRate = assignments.length
        ? Math.round(completedAssignments / assignments.length * 100) : 0;
    setText("dashboard-week-assignments", assignments.length ? assignmentRate + "%" : "—");
    setText("dashboard-week-assignments-detail", assignments.length
        ? completedAssignments + " of " + assignments.length + " assignments completed"
        : "Add assignments to track progress");
    setBar("dashboard-week-assignments-bar", assignmentRate);

    const tasks = todoItems || [];
    const completedTasks = tasks.filter(item => item.is_completed === true).length;
    const taskRate = tasks.length ? Math.round(completedTasks / tasks.length * 100) : 0;
    setText("dashboard-week-tasks", tasks.length ? taskRate + "%" : "—");
    setText("dashboard-week-tasks-detail", tasks.length
        ? completedTasks + " of " + tasks.length + " personal tasks completed"
        : "Add tasks to track progress");
    setBar("dashboard-week-tasks-bar", taskRate);
}

function updateStatistics() {
    const coursesCount = document.getElementById("courses-count");
    const assignmentsCount = document.getElementById("assignments-count");
    const examsCount = document.getElementById("exams-count");
    const studyHours = document.getElementById("study-hours");
    const coursesDetail = document.getElementById("courses-detail");
    const assignmentsDetail = document.getElementById("assignments-detail");
    const examsDetail = document.getElementById("exams-detail");
    const studyHoursDetail = document.getElementById("study-hours-detail");

    const today = new Date();
    const todayKey = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
    const currentPeriod = academicPeriods.find(period =>
        todayKey >= period.start_date && todayKey <= period.end_date
    );

    const activeCourses = (studentData.courses || []).filter(course => {
        if (!course.academic_period_id) return true;
        if (!currentPeriod) return true;
        return String(course.academic_period_id) === String(currentPeriod.id);
    });

    if (coursesCount) coursesCount.textContent = activeCourses.length;
    if (coursesDetail) {
        coursesDetail.textContent = currentPeriod
            ? "In " + currentPeriod.period_name
            : "All courses · no active period";
    }

    const pendingAssignments = (studentData.assignments || []).filter(
        assignment => assignment.completed !== true
    );
    const overdueAssignments = pendingAssignments.filter(assignment => {
        if (!assignment.due_date) return false;
        const dueDate = new Date(assignment.due_date);
        return !Number.isNaN(dueDate.getTime()) && dueDate < today;
    });

    if (assignmentsCount) assignmentsCount.textContent = pendingAssignments.length;
    if (assignmentsDetail) {
        assignmentsDetail.textContent = overdueAssignments.length
            ? overdueAssignments.length + " overdue"
            : "No overdue assignments";
        assignmentsDetail.classList.toggle("is-overdue", overdueAssignments.length > 0);
    }

    const upcomingExams = (studentData.exams || [])
        .map(exam => ({ ...exam, dateKey: calendarDateKey(exam.exam_date) }))
        .filter(exam => exam.dateKey && exam.dateKey >= todayKey)
        .sort((a, b) => a.dateKey.localeCompare(b.dateKey));

    if (examsCount) examsCount.textContent = upcomingExams.length;
    if (examsDetail) {
        if (!upcomingExams.length) {
            examsDetail.textContent = "No upcoming exams";
        } else {
            const nextExam = upcomingExams[0];
            const daysRemaining = Math.round(
                (new Date(nextExam.dateKey + "T00:00:00") - new Date(todayKey + "T00:00:00")) / 86400000
            );
            const timing = daysRemaining === 0 ? "Today" : daysRemaining === 1 ? "Tomorrow" : "In " + daysRemaining + " days";
            examsDetail.textContent = (nextExam.title || "Next exam") + " · " + timing;
        }
    }

    const completedSessions = (studySessions || []).filter(session => {
        if (session.is_completed !== true) return false;
        if (!currentPeriod) return true;
        return session.study_date >= currentPeriod.start_date &&
            session.study_date <= currentPeriod.end_date;
    });

    const totalMinutes = completedSessions.reduce((total, session) => {
        const storedDuration = Number(session.duration_minutes);
        if (Number.isFinite(storedDuration) && storedDuration > 0) return total + storedDuration;
        if (!session.start_time || !session.end_time) return total;
        const [startHour, startMinute] = session.start_time.split(":").map(Number);
        const [endHour, endMinute] = session.end_time.split(":").map(Number);
        const duration = endHour * 60 + endMinute - startHour * 60 - startMinute;
        return total + (duration > 0 ? duration : 0);
    }, 0);

    const hours = totalMinutes / 60;
    if (studyHours) {
        studyHours.textContent = Number.isInteger(hours)
            ? hours + "h"
            : hours.toFixed(1) + "h";
    }
    if (studyHoursDetail) {
        studyHoursDetail.textContent = currentPeriod
            ? "Completed in " + currentPeriod.period_name
            : "Total completed study time";
    }
}

// ==========================================
// TODAY'S SCHEDULE
// ==========================================

let todayScheduleRefreshInterval = null;

function displayTodaySchedule() {
    const container = document.getElementById("today-schedule");
    const summary = document.getElementById("today-schedule-summary");
    if (!container) return;
    container.classList.remove("empty-state");

    const now = new Date();
    const today = now.toLocaleDateString("en-US", { weekday: "long" });
    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const todayKey = [
        now.getFullYear(),
        String(now.getMonth() + 1).padStart(2, "0"),
        String(now.getDate()).padStart(2, "0")
    ].join("-");
    const readableDate = now.toLocaleDateString([], {
        weekday: "long", month: "long", day: "numeric"
    });

    const coursesById = new Map(
        (studentData.courses || []).map(course => [String(course.id), course])
    );
    const periodsById = new Map(
        (academicPeriods || []).map(period => [String(period.id), period])
    );
    const classes = (studentData.timetable || [])
        .filter(entry => {
            if (entry.day_of_week !== today) return false;
            if (!entry.course_id) return true;
            const course = coursesById.get(String(entry.course_id));
            if (!course || !course.academic_period_id) return true;
            const period = periodsById.get(String(course.academic_period_id));
            if (!period) return false;
            return todayKey >= period.start_date && todayKey <= period.end_date;
        })
        .sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)));

    if (todayScheduleRefreshInterval) {
        clearInterval(todayScheduleRefreshInterval);
        todayScheduleRefreshInterval = null;
    }

    const getMinutes = value => {
        if (!value) return null;
        const parts = String(value).slice(0, 5).split(":").map(Number);
        if (parts.length !== 2 || parts.some(part => !Number.isInteger(part))) return null;
        if (parts[0] < 0 || parts[0] > 23 || parts[1] < 0 || parts[1] > 59) return null;
        return parts[0] * 60 + parts[1];
    };

    if (classes.length === 0) {
        if (summary) summary.textContent = readableDate + " · A day to focus on your own priorities";
        container.innerHTML = `
            <div class="today-schedule-empty">
                <div class="today-schedule-empty-icon" aria-hidden="true">${hubIconSvg("sun")}</div>
                <div><strong>Your schedule is clear today</strong>
                <p>No classes are planned. Use the extra time for assignments, revision or a well-earned break.</p>
                <a href="#timetable-management">Open your timetable <span aria-hidden="true">${hubIconSvg("arrow")}</span></a></div>
            </div>
        `;
        return;
    }

    const timedClasses = classes.map(entry => ({
        entry,
        start: getMinutes(entry.start_time),
        end: getMinutes(entry.end_time)
    }));
    const activeIndex = timedClasses.findIndex(item =>
        item.start !== null && item.end !== null &&
        item.end > item.start &&
        currentMinutes >= item.start && currentMinutes < item.end
    );
    const nextIndex = activeIndex === -1
        ? timedClasses.findIndex(item => item.start !== null && item.start >= currentMinutes)
        : -1;
    const validDurations = timedClasses
        .filter(item => item.start !== null && item.end !== null && item.end > item.start)
        .map(item => item.end - item.start);
    const totalMinutes = validDurations.reduce((sum, duration) => sum + duration, 0);
    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;
    const durationLabel = hours ? hours + "h" + (minutes ? " " + minutes + "m" : "") : minutes + " min";
    const completedCount = timedClasses.filter(item =>
        item.start !== null &&
        item.end !== null &&
        item.end > item.start &&
        item.end <= currentMinutes
    ).length;
    const remainingCount = Math.max(0, timedClasses.length - completedCount);
    const nextClass = activeIndex >= 0
        ? timedClasses[activeIndex].entry
        : nextIndex >= 0 ? timedClasses[nextIndex].entry : null;

    if (summary) {
        summary.textContent = readableDate + " · " + classes.length +
            (classes.length === 1 ? " class" : " classes") + " · " + durationLabel + " scheduled" +
            (activeIndex >= 0 ? " · In progress: " + nextClass.title
                : nextClass ? " · Up next: " + nextClass.title : " · All classes finished");
    }

    let previousEnd = null;
    const scheduleCards = timedClasses.map((item, index) => {
        const { entry, start, end } = item;
        let statusClass = "time-unavailable";
        let statusLabel = "Time unavailable";
        let timingLabel = "Check class time";

        if (start !== null && end !== null && end > start) {
            statusClass = "completed";
            statusLabel = "Completed";
            timingLabel = "Finished";
            if (index === activeIndex) {
                statusClass = "in-progress";
                statusLabel = "In progress";
                const remaining = Math.max(0, end - currentMinutes);
                timingLabel = remaining <= 1 ? "Ends in less than 1 min" : "Ends in " + remaining + " min";
            } else if (index === nextIndex) {
                statusClass = "next";
                statusLabel = "Next class";
                const remaining = Math.max(0, start - currentMinutes);
                timingLabel = remaining < 1 ? "Starting now" : remaining < 60
                    ? "Starts in " + remaining + " min"
                    : "Starts at " + escapeHTML(formatTime(entry.start_time));
            } else if (start > currentMinutes) {
                statusClass = "later";
                statusLabel = "Later today";
                timingLabel = "At " + escapeHTML(formatTime(entry.start_time));
            }
        }

        const progress = statusClass === "in-progress"
            ? Math.min(100, Math.max(0, ((currentMinutes - start) / (end - start)) * 100))
            : 0;
        const gap = previousEnd !== null && start !== null ? start - previousEnd : 0;
        previousEnd = end;
        const breakMarkup = gap >= 15
            ? '<div class="today-schedule-break"><span aria-hidden="true">' + hubIconSvg("coffee") + '</span><span>' +
                gap + ' min break between classes</span></div>'
            : "";

        const card = `
            <article class="today-class-item today-class-${statusClass}">
                <div class="today-class-time">
                    <strong>${escapeHTML(formatTime(entry.start_time))}</strong>
                    <span>${escapeHTML(formatTime(entry.end_time))}</span>
                </div>
                <div class="today-class-details">
                    <div class="today-class-title-row">
                        <h4>${escapeHTML(entry.title)}</h4>
                        <span class="today-class-status ${statusClass}">${statusLabel}</span>
                    </div>
                    <p>${escapeHTML(getCourseName(entry.course_id))}</p>
                    ${entry.room ? `<span class="today-class-room">⌖ ${escapeHTML(entry.room)}</span>` : ""}
                    ${statusClass === "in-progress" ? `
                        <div class="today-class-progress" role="progressbar" aria-label="Class progress" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(progress)}">
                            <span style="width: ${progress}%"></span>
                        </div>
                    ` : ""}
                    <span class="today-class-timing">${timingLabel}</span>
                </div>
            </article>
        `;
        return breakMarkup + card;
    }).join("");

    const progressPercent = classes.length ? Math.round((completedCount / classes.length) * 100) : 0;
    container.innerHTML = `
        <div class="today-schedule-overview">
            <div class="today-schedule-stat"><span>Scheduled time</span><strong>${durationLabel}</strong></div>
            <div class="today-schedule-stat"><span>Classes left</span><strong>${remainingCount}</strong></div>
            <div class="today-schedule-stat"><span>Completed</span><strong>${completedCount} / ${classes.length}</strong></div>
        </div>
        <div class="today-schedule-progress" role="progressbar" aria-label="Today's classes completed" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${progressPercent}">
            <span style="width: ${progressPercent}%"></span>
        </div>
        <div class="today-schedule-list">${scheduleCards}</div>
        <a class="today-schedule-footer-link" href="#timetable-management">View and manage full timetable <span aria-hidden="true">${hubIconSvg("arrow")}</span></a>
    `;

    todayScheduleRefreshInterval = setInterval(displayTodaySchedule, 60000);
}

function formatTime(timeValue) {
    if (!timeValue) return "";
    const [hours, minutes] = String(timeValue).slice(0, 5).split(":").map(Number);
    const date = new Date();
    date.setHours(hours, minutes, 0, 0);
    return date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}



// ==========================================
// ACADEMIC PERIODS
// ==========================================

function getAcademicPeriodCount(type) {
    return type === "semester" ? 2 : type === "trimester" ? 3 : 1;
}

function renderAcademicPeriodFields(type, existingPeriods = []) {
    const container = document.getElementById("academic-period-fields");
    if (!container) return;
    const count = getAcademicPeriodCount(type);
    container.innerHTML = Array.from({ length: count }, (_, index) => {
        const number = index + 1;
        const period = existingPeriods.find(item => Number(item.period_number) === number) || {};
        const label = type === "semester" ? "Semester" : type === "trimester" ? "Trimester" : "Academic year";
        return `<article class="academic-period-field">
            <h3>${label} ${count > 1 ? number : ""}</h3>
            <div class="academic-period-dates">
                <label>Start date<input type="date" name="period-start-${number}" value="${escapeHTML(period.start_date || "")}" required></label>
                <label>End date<input type="date" name="period-end-${number}" value="${escapeHTML(period.end_date || "")}" required></label>
            </div>
        </article>`;
    }).join("");
}

function renderAcademicPeriods() {
    const select = document.getElementById("academic-period-type");
    const summary = document.getElementById("academic-period-summary");
    if (!select) return;

    const type = academicPeriods[0]?.period_type || select.value || "semester";
    select.value = type;
    renderAcademicPeriodFields(type, academicPeriods);

    const periods = [...academicPeriods].sort((a, b) =>
        String(a.start_date).localeCompare(String(b.start_date))
    );
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const parseDate = value => {
        if (!value) return null;
        const parts = value.split("-").map(Number);
        if (parts.length !== 3 || parts.some(Number.isNaN)) return null;
        return new Date(parts[0], parts[1] - 1, parts[2]);
    };
    const current = periods.find(period => {
        const start = parseDate(period.start_date);
        const end = parseDate(period.end_date);
        return start && end && today >= start && today <= end;
    });
    const first = periods.length ? parseDate(periods[0].start_date) : null;
    const last = periods.length ? parseDate(periods[periods.length - 1].end_date) : null;
    let progress = null;
    if (first && last && last >= first) {
        const total = Math.max(1, last - first);
        progress = Math.max(0, Math.min(100, Math.round(((today - first) / total) * 100)));
    }

    const setText = (id, value) => {
        const node = document.getElementById(id);
        if (node) node.textContent = value;
    };
    setText("academic-period-count", periods.length);
    setText("academic-current-period", current?.period_name || (periods.length ? "Between periods" : "Not set"));
    setText("academic-current-dates", current
        ? formatDateOnly(current.start_date) + " – " + formatDateOnly(current.end_date)
        : periods.length ? "No period is active today" : "Add dates to get started");
    setText("academic-year-progress", progress === null ? "—" : progress + "%");
    setText("academic-year-progress-detail", progress === null
        ? "Based on your configured dates"
        : today < first ? "Your academic year has not started"
        : today > last ? "Your configured academic year has ended"
        : "Progress across your configured date range");

    const timeline = document.getElementById("academic-period-timeline");
    if (timeline) {
        timeline.innerHTML = periods.length ? periods.map((period, index) => {
            const start = parseDate(period.start_date);
            const end = parseDate(period.end_date);
            const state = !start || !end ? "upcoming"
                : today < start ? "upcoming"
                : today > end ? "completed" : "current";
            const stateLabel = state === "current" ? "In progress"
                : state === "completed" ? "Completed" : "Upcoming";
            const duration = start && end
                ? Math.max(1, Math.round((end - start) / 86400000) + 1)
                : 0;
            return `<article class="academic-timeline-period is-${state}">
                <div class="academic-timeline-rail"><span>${index + 1}</span></div>
                <div class="academic-timeline-copy">
                    <div class="academic-timeline-top"><strong>${escapeHTML(period.period_name)}</strong><span class="academic-timeline-status">${stateLabel}</span></div>
                    <p>${escapeHTML(formatDateOnly(period.start_date))} – ${escapeHTML(formatDateOnly(period.end_date))}</p>
                    <small>${duration ? duration + " days" : "Dates not available"}</small>
                </div>
            </article>`;
        }).join("") : `<div class="academic-timeline-empty"><span>${hubIconSvg("calendar")}</span><strong>Your academic timeline is waiting</strong><p>Choose your academic structure and add the start and end dates above. Your periods will appear here.</p></div>`;
    }
    if (summary) {
        summary.textContent = periods.length
            ? periods.length + " period" + (periods.length === 1 ? "" : "s") + " configured · " +
              periods.map(period => period.period_name + ": " + formatDateOnly(period.start_date) + " – " + formatDateOnly(period.end_date)).join(" · ")
            : "Your academic periods have not been configured yet.";
    }
}

async function loadAcademicPeriods() {
    const client = getSupabaseClient();
    if (!client) return;
    try {
        const user = await getCurrentUser();
        const { data, error } = await client.from("academic_periods").select("*")
            .eq("user_id", user.id).order("period_number", { ascending: true });
        if (error) throw error;
        academicPeriods = data || [];
        renderAcademicPeriods();
    } catch (error) {
        console.error("Error loading academic periods:", error);
        showMessage(document.getElementById("academic-period-message"), "Unable to load academic periods: " + error.message, "error");
    }
}

async function saveAcademicPeriods(event) {
    event.preventDefault();
    const form = document.getElementById("academic-period-form");
    const type = document.getElementById("academic-period-type").value;
    const message = document.getElementById("academic-period-message");
    const button = document.getElementById("save-academic-periods");
    const count = getAcademicPeriodCount(type);
    const periods = Array.from({ length: count }, (_, index) => {
        const number = index + 1;
        return {
            period_type: type,
            period_number: number,
            period_name: type === "annual" ? "Academic Year" : (type === "semester" ? "Semester " : "Trimester ") + number,
            start_date: form.elements["period-start-" + number].value,
            end_date: form.elements["period-end-" + number].value
        };
    });

    for (const period of periods) {
        if (!period.start_date || !period.end_date || period.end_date < period.start_date) {
            showMessage(message, "Please enter valid start and end dates for every period.", "error");
            return;
        }
    }
    const ordered = [...periods].sort((a, b) => a.start_date.localeCompare(b.start_date));
    for (let i = 1; i < ordered.length; i++) {
        if (ordered[i].start_date <= ordered[i - 1].end_date) {
            showMessage(message, "Academic periods cannot overlap. Please adjust their dates.", "error");
            return;
        }
    }

    if (button) { button.disabled = true; button.textContent = "Saving..."; }
    try {
        const client = getSupabaseClient();
        const user = await getCurrentUser();
        const rows = periods.map(period => ({ ...period, user_id: user.id }));
        const { error } = await client.from("academic_periods")
            .upsert(rows, { onConflict: "user_id,period_number" });
        if (error) throw error;

        const keepNumbers = periods.map(period => period.period_number);
        const { error: cleanupError } = await client.from("academic_periods")
            .delete().eq("user_id", user.id)
            .not("period_number", "in", "(" + keepNumbers.join(",") + ")");
        if (cleanupError) throw cleanupError;

        await loadAcademicPeriods();
        showMessage(message, "Academic periods saved successfully.");
        await renderCalendar();
    } catch (error) {
        console.error("Error saving academic periods:", error);
        showMessage(message, error.message || "Unable to save academic periods.", "error");
    } finally {
        if (button) { button.disabled = false; button.textContent = "Save Academic Periods"; }
    }
}

function initializeAcademicPeriods() {
    const form = document.getElementById("academic-period-form");
    const select = document.getElementById("academic-period-type");
    if (!form || !select) return;
    select.addEventListener("change", () => renderAcademicPeriodFields(select.value, []));
    form.addEventListener("submit", saveAcademicPeriods);
}

// ==========================================
// WEEKLY TIMETABLE
// ==========================================

const timetableDays = [
    "Monday", "Tuesday", "Wednesday", "Thursday",
    "Friday", "Saturday", "Sunday"
];

function populateTimetableCourses() {
    const select = document.getElementById("timetable-course");
    if (!select) return;

    const selected = select.value;
    select.innerHTML = '<option value="">General / No course</option>' +
        studentData.courses.map(course =>
            `<option value="${escapeHTML(course.id)}">${escapeHTML(course.name)}</option>`
        ).join("");

    if (selected) select.value = selected;
}

async function loadTimetable() {
    const client = getSupabaseClient();
    const container = document.getElementById("timetable-week");
    if (!client || !container) return;

    try {
        const user = await getCurrentUser();
        const { data, error } = await client
            .from("timetable_entries")
            .select("*")
            .eq("user_id", user.id);

        if (error) throw error;

        studentData.timetable = data || [];
        renderTimetable();
        displayTodaySchedule();
        await renderCalendar();
    } catch (error) {
        console.error("Error loading timetable:", error);
        container.innerHTML = `
            <div class="empty-state">
                <p>Unable to load your timetable.</p>
                <span>${escapeHTML(error.message)}</span>
            </div>
        `;
    }
}

function getTimetableDurationMinutes(entry) {
    const toMinutes = value => {
        if (!value || !/^\d{2}:\d{2}/.test(value)) return null;
        const parts = value.split(":").map(Number);
        return parts[0] * 60 + parts[1];
    };
    const start = toMinutes(entry.start_time);
    const end = toMinutes(entry.end_time);
    return start === null || end === null || end <= start ? 0 : end - start;
}

function renderTimetable() {
    const container = document.getElementById("timetable-week");
    const count = document.getElementById("timetable-entry-count");
    if (!container) return;

    const entries = Array.isArray(studentData.timetable) ? studentData.timetable : [];
    const dayFilter = document.getElementById("timetable-day-filter")?.value || "all";
    const today = new Date().toLocaleDateString("en-US", { weekday: "long" });
    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    const teachingDays = timetableDays.filter(day => entries.some(entry => entry.day_of_week === day));
    const minutes = entries.reduce((total, entry) => total + getTimetableDurationMinutes(entry), 0);
    const busiest = timetableDays.map(day => ({
        day,
        count: entries.filter(entry => entry.day_of_week === day).length
    })).sort((a, b) => b.count - a.count)[0];

    setText("timetable-weekly-count", entries.length);
    setText("timetable-weekly-hours", minutes ? (Math.floor(minutes / 60) + "h" + (minutes % 60 ? " " + (minutes % 60) + "m" : "")) : "0h");
    setText("timetable-teaching-days", teachingDays.length + " / 7");
    setText("timetable-busiest-day", busiest && busiest.count ? busiest.day.slice(0, 3) : "—");
    if (count) count.textContent = entries.length;

    const summary = document.getElementById("timetable-view-summary");
    if (summary) summary.textContent = dayFilter === "all"
        ? teachingDays.length + " teaching days · " + entries.length + " classes scheduled this week."
        : "Showing your " + dayFilter + " schedule.";

    if (!entries.length) {
        container.innerHTML = `
            <div class="timetable-empty-state">
                <span>${hubIconSvg("calendar")}</span><h3>Your week is ready to be planned</h3>
                <p>Add your classes once and keep your weekly schedule organized in one place.</p>
                <button type="button" class="primary-button" id="timetable-empty-add">+ Add your first class</button>
            </div>`;
        document.getElementById("timetable-empty-add")?.addEventListener("click", () => document.getElementById("add-timetable-entry-button")?.click());
        return;
    }

    const visibleDays = dayFilter === "all" ? timetableDays : [dayFilter];
    container.innerHTML = visibleDays.map(day => {
        const dayEntries = entries
            .filter(entry => entry.day_of_week === day)
            .sort((a, b) => String(a.start_time).localeCompare(String(b.start_time)));
        const isToday = day === today;

        return `
            <section class="timetable-day ${isToday ? "is-today" : ""} ${dayEntries.length ? "has-classes" : "is-free-day"}">
                <div class="timetable-day-heading">
                    <div class="timetable-day-title"><h3>${day}</h3>${isToday ? '<span class="timetable-today-badge">Today</span>' : ""}</div>
                    <span>${dayEntries.length} ${dayEntries.length === 1 ? "class" : "classes"}</span>
                </div>
                ${dayEntries.length ? dayEntries.map(entry => `
                    <article class="timetable-class-card">
                        <div class="timetable-class-time">
                            <strong>${escapeHTML(formatTime(entry.start_time))}</strong>
                            <span>${escapeHTML(formatTime(entry.end_time))}</span>
                        </div>
                        <div class="timetable-class-info">
                            <h4>${escapeHTML(entry.title)}</h4>
                            <p>${escapeHTML(getCourseName(entry.course_id))}</p>
                            ${entry.room ? `<span>Room: ${escapeHTML(entry.room)}</span>` : ""}
                        </div>
                        <div class="timetable-class-actions">
                            ${entry.schedule_group_id ? `
                                <button type="button" class="secondary-button edit-timetable-group" data-id="${escapeHTML(entry.id)}">Edit schedule</button>
                                <button type="button" class="secondary-button edit-timetable-entry" data-id="${escapeHTML(entry.id)}">Edit day</button>
                                <button type="button" class="secondary-button delete-timetable-entry" data-id="${escapeHTML(entry.id)}">Delete day</button>
                                <button type="button" class="secondary-button delete-timetable-group" data-id="${escapeHTML(entry.id)}">Delete class</button>
                            ` : `
                                <button type="button" class="secondary-button edit-timetable-entry" data-id="${escapeHTML(entry.id)}">Edit</button>
                                <button type="button" class="secondary-button delete-timetable-entry" data-id="${escapeHTML(entry.id)}">Delete</button>
                            `}
                        </div>
                    </article>
                `).join("") : '<p class="timetable-no-classes">No classes scheduled — this day is free.</p>'}
            </section>
        `;
    }).join("");
}

function renderTimetableDaySchedules() {
    const container = document.getElementById("timetable-day-schedules");
    if (!container) return;

    const existingValues = {};
    container.querySelectorAll(".timetable-day-schedule").forEach(row => {
        const day = row.dataset.day;
        existingValues[day] = {
            start: row.querySelector('[data-time="start"]').value,
            end: row.querySelector('[data-time="end"]').value
        };
    });

    const selectedDays = Array.from(document.querySelectorAll('input[name="timetable-days"]:checked'))
        .map(input => input.value);

    container.innerHTML = selectedDays.map(day => {
        const values = existingValues[day] || {};
        return `
            <div class="timetable-day-schedule" data-day="${escapeHTML(day)}">
                <h4>${escapeHTML(day)}</h4>
                <div class="timetable-day-time-fields">
                    <label>Start time *
                        <input type="time" data-time="start" required value="${escapeHTML(values.start || "")}">
                    </label>
                    <label>End time *
                        <input type="time" data-time="end" required value="${escapeHTML(values.end || "")}">
                    </label>
                </div>
                <p class="timetable-day-error" role="alert" hidden></p>
            </div>`;
    }).join("");
}

function initializeTimetableForm() {
    const form = document.getElementById("timetable-form");
    const addButton = document.getElementById("add-timetable-entry-button");
    const cancelButton = document.getElementById("cancel-timetable-button");
    const container = document.getElementById("timetable-week");
    const daysGroup = document.getElementById("timetable-days-group");
    const editDayGroup = document.getElementById("timetable-edit-day-group");
    const editTimesGroup = document.getElementById("timetable-edit-times-group");
    if (!form) return;

    populateTimetableCourses();
    renderTimetableDaySchedules();

    const dayFilter = document.getElementById("timetable-day-filter");
    if (dayFilter) dayFilter.addEventListener("change", renderTimetable);

    if (addButton) {
        addButton.addEventListener("click", () => {
            form.reset();
            document.getElementById("timetable-entry-id").value = "";
            document.getElementById("timetable-form-title").textContent = "Add a Class";
            daysGroup.hidden = false;
            editDayGroup.hidden = true;
            editTimesGroup.hidden = true;
            renderTimetableDaySchedules();
            form.hidden = false;
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    }

    if (cancelButton) {
        cancelButton.addEventListener("click", () => {
            form.reset();
            form.hidden = true;
            daysGroup.hidden = false;
            editDayGroup.hidden = true;
            editTimesGroup.hidden = true;
            renderTimetableDaySchedules();
        });
    }

    daysGroup.addEventListener("change", event => {
        if (event.target.matches('input[name="timetable-days"]')) {
            renderTimetableDaySchedules();
        }
    });

    form.addEventListener("input", event => {
        if (event.target.matches("#timetable-title, #timetable-start-time, #timetable-end-time, .timetable-day-schedule input")) {
            event.target.classList.remove("timetable-field-invalid");
            event.target.removeAttribute("aria-invalid");

            const dayRow = event.target.closest(".timetable-day-schedule");
            if (dayRow) {
                dayRow.classList.remove("timetable-field-invalid");
                dayRow.removeAttribute("aria-invalid");
                const inlineError = dayRow.querySelector(".timetable-day-error");
                if (inlineError) {
                    inlineError.textContent = "";
                    inlineError.hidden = true;
                }
            }
        }
    });

    form.addEventListener("submit", saveTimetableEntry);

    if (container) {
        container.addEventListener("click", async event => {
            const editGroup = event.target.closest(".edit-timetable-group");
            const edit = event.target.closest(".edit-timetable-entry");
            const removeGroup = event.target.closest(".delete-timetable-group");
            const remove = event.target.closest(".delete-timetable-entry");
            if (editGroup) editTimetableEntry(editGroup.dataset.id, true);
            else if (edit) editTimetableEntry(edit.dataset.id, false);
            if (removeGroup) await deleteTimetableEntry(removeGroup.dataset.id, true);
            else if (remove) await deleteTimetableEntry(remove.dataset.id, false);
        });
    }
}

async function saveTimetableEntry(event) {
    event.preventDefault();

    const client = getSupabaseClient();
    const form = document.getElementById("timetable-form");
    const message = document.getElementById("timetable-message");
    const button = document.getElementById("save-timetable-button");
    const title = document.getElementById("timetable-title").value.trim();
    const entryId = document.getElementById("timetable-entry-id").value;
    const groupId = document.getElementById("timetable-schedule-group-id").value;
    const editMode = document.getElementById("timetable-edit-mode").value;
    const room = document.getElementById("timetable-room").value.trim() || null;
    const editingWholeGroup = Boolean(entryId && groupId && editMode === "group");
    const schedules = (entryId && !editingWholeGroup)
        ? [{
            day: document.getElementById("timetable-day").value,
            start: document.getElementById("timetable-start-time").value,
            end: document.getElementById("timetable-end-time").value
        }]
        : Array.from(document.querySelectorAll(".timetable-day-schedule")).map(row => ({
            day: row.dataset.day,
            start: row.querySelector('[data-time="start"]').value,
            end: row.querySelector('[data-time="end"]').value
        }));

    form.querySelectorAll(".timetable-field-invalid").forEach(field => {
        field.classList.remove("timetable-field-invalid");
        field.removeAttribute("aria-invalid");
    });

    const focusInvalidField = (highlightTarget, focusTarget = highlightTarget) => {
        if (!highlightTarget) return;
        highlightTarget.classList.add("timetable-field-invalid");
        highlightTarget.setAttribute("aria-invalid", "true");
        highlightTarget.scrollIntoView({ behavior: "smooth", block: "center" });
        if (focusTarget) {
            window.setTimeout(() => focusTarget.focus({ preventScroll: true }), 250);
        }
    };

    if (!title) {
        showMessage(message, "Please enter a class title.", "error");
        focusInvalidField(document.getElementById("timetable-title"));
        return;
    }

    if (schedules.length === 0) {
        showMessage(message, "Please select at least one day for this class.", "error");
        const firstDay = document.querySelector('input[name="timetable-days"]');
        if (firstDay) {
            firstDay.closest(".timetable-day-option")?.scrollIntoView({ behavior: "smooth", block: "center" });
            firstDay.focus({ preventScroll: true });
        }
        return;
    }

    for (const schedule of schedules) {
        const dayRow = document.querySelector('.timetable-day-schedule[data-day="' + schedule.day + '"]');
        const startField = entryId && !editingWholeGroup
            ? document.getElementById("timetable-start-time")
            : dayRow?.querySelector('[data-time="start"]');
        const endField = entryId && !editingWholeGroup
            ? document.getElementById("timetable-end-time")
            : dayRow?.querySelector('[data-time="end"]');

        if (!schedule.start) {
            showMessage(message, "Please enter a start time for " + schedule.day + ".", "error");
            focusInvalidField(dayRow || startField, startField);
            return;
        }
        if (!schedule.end) {
            showMessage(message, "Please enter an end time for " + schedule.day + ".", "error");
            focusInvalidField(dayRow || endField, endField);
            return;
        }
        if (schedule.end <= schedule.start) {
            const errorText = "For " + schedule.day + ", the end time must be later than the start time.";
            showMessage(message, errorText, "error");
            if (dayRow) {
                const inlineError = dayRow.querySelector(".timetable-day-error");
                if (inlineError) {
                    inlineError.textContent = errorText;
                    inlineError.hidden = false;
                }
            }
            focusInvalidField(dayRow || endField, endField);
            return;
        }
    }

    const commonEntry = {
        title,
        course_id: document.getElementById("timetable-course").value || null,
        room
    };

    if (button) {
        button.disabled = true;
        button.textContent = "Saving...";
    }

    try {
        const user = await getCurrentUser();

        if (entryId && !editingWholeGroup) {
            const { error } = await client.from("timetable_entries").update({
                ...commonEntry,
                day_of_week: schedules[0].day,
                start_time: schedules[0].start,
                end_time: schedules[0].end
            }).eq("id", entryId).eq("user_id", user.id);
            if (error) throw error;
        } else if (editingWholeGroup) {
            const { error } = await client.rpc("update_timetable_group", {
                p_group_id: groupId,
                p_title: title,
                p_course_id: commonEntry.course_id,
                p_room: room,
                p_schedules: schedules
            });
            if (error) throw error;
        } else {
            const newGroupId = crypto.randomUUID();
            const entries = schedules.map(item => ({
                ...commonEntry,
                day_of_week: item.day,
                start_time: item.start,
                end_time: item.end,
                schedule_group_id: newGroupId,
                user_id: user.id
            }));
            const { error } = await client.from("timetable_entries").insert(entries);
            if (error) throw error;
        }

        showMessage(message, editingWholeGroup
            ? "Recurring class schedule updated successfully."
            : entryId
                ? "Class updated successfully."
                : schedules.length === 1
                    ? "Class saved successfully."
                    : "Class saved with individual times for " + schedules.length + " days.");
        form.reset();
        form.hidden = true;
        document.getElementById("timetable-entry-id").value = "";
        document.getElementById("timetable-schedule-group-id").value = "";
        document.getElementById("timetable-edit-mode").value = "";
        document.getElementById("timetable-days-group").hidden = false;
        document.getElementById("timetable-edit-day-group").hidden = true;
        document.getElementById("timetable-edit-times-group").hidden = true;
        renderTimetableDaySchedules();
        await loadTimetable();
    } catch (error) {
        console.error("Error saving timetable class:", error);
        showMessage(message, error.message || "Unable to save this class.", "error");
    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Save Class";
        }
    }
}

function editTimetableEntry(entryId, wholeSchedule = false) {
    const entry = (studentData.timetable || []).find(item => String(item.id) === String(entryId));
    if (!entry) return;

    const form = document.getElementById("timetable-form");
    form.reset();

    const groupEntries = wholeSchedule && entry.schedule_group_id
        ? (studentData.timetable || []).filter(item => item.schedule_group_id === entry.schedule_group_id)
        : [entry];

    document.getElementById("timetable-entry-id").value = entry.id;
    document.getElementById("timetable-schedule-group-id").value = wholeSchedule ? (entry.schedule_group_id || "") : "";
    document.getElementById("timetable-edit-mode").value = wholeSchedule && entry.schedule_group_id ? "group" : "day";
    document.getElementById("timetable-title").value = entry.title || "";
    document.getElementById("timetable-course").value = entry.course_id || "";
    document.getElementById("timetable-room").value = entry.room || "";

    if (wholeSchedule && entry.schedule_group_id) {
        document.getElementById("timetable-days-group").hidden = false;
        document.getElementById("timetable-edit-day-group").hidden = true;
        document.getElementById("timetable-edit-times-group").hidden = true;

        const daySet = new Set(groupEntries.map(item => item.day_of_week));
        document.querySelectorAll('input[name="timetable-days"]').forEach(input => {
            input.checked = daySet.has(input.value);
        });
        renderTimetableDaySchedules();

        groupEntries.forEach(item => {
            const row = document.querySelector('.timetable-day-schedule[data-day="' + item.day_of_week + '"]');
            if (!row) return;
            row.querySelector('[data-time="start"]').value = String(item.start_time || "").slice(0, 5);
            row.querySelector('[data-time="end"]').value = String(item.end_time || "").slice(0, 5);
        });
        document.getElementById("timetable-form-title").textContent = "Edit Recurring Class";
    } else {
        document.getElementById("timetable-day").value = entry.day_of_week || "Monday";
        document.getElementById("timetable-start-time").value = String(entry.start_time || "").slice(0, 5);
        document.getElementById("timetable-end-time").value = String(entry.end_time || "").slice(0, 5);
        document.getElementById("timetable-days-group").hidden = true;
        document.getElementById("timetable-edit-day-group").hidden = false;
        document.getElementById("timetable-edit-times-group").hidden = false;
        document.getElementById("timetable-form-title").textContent = "Edit Class";
    }

    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteTimetableEntry(entryId, wholeSchedule = false) {
    const entry = (studentData.timetable || []).find(item => String(item.id) === String(entryId));
    if (!entry) return;

    const groupId = wholeSchedule ? entry.schedule_group_id : null;
    const prompt = groupId
        ? "Delete this entire recurring class from all scheduled days?"
        : "Delete this class from your timetable?";
    if (!confirm(prompt)) return;

    try {
        const user = await getCurrentUser();
        let query = getSupabaseClient().from("timetable_entries").delete().eq("user_id", user.id);
        query = groupId ? query.eq("schedule_group_id", groupId) : query.eq("id", entryId);
        const { error } = await query;
        if (error) throw error;

        await loadTimetable();
        showMessage(
            document.getElementById("timetable-message"),
            groupId ? "Recurring class deleted from all days." : "Class deleted."
        );
    } catch (error) {
        console.error("Error deleting timetable class:", error);
        showMessage(document.getElementById("timetable-message"), error.message, "error");
    }
}

// ==========================================
// EXAMS
// ==========================================

function populateExamCourses() {
    const select = document.getElementById("exam-course");
    if (!select) return;
    const selected = select.value;
    select.innerHTML = '<option value="">General / No course</option>' +
        studentData.courses.map(course =>
            `<option value="${escapeHTML(course.id)}">${escapeHTML(course.name)}</option>`
        ).join("");
    if (selected) select.value = selected;
}

async function loadExams() {
    const client = getSupabaseClient();
    const container = document.getElementById("exams-list");
    if (!client || !container) return;
    try {
        const user = await getCurrentUser();
        const { data, error } = await client.from("exams").select("*")
            .eq("user_id", user.id).order("exam_date", { ascending: true });
        if (error) throw error;
        studentData.exams = data || [];
        renderExams();
        updateStatistics();
        await renderCalendar();
    } catch (error) {
        console.error("Error loading exams:", error);
        container.innerHTML = `<div class="empty-state"><p>Unable to load your exams.</p><span>${escapeHTML(error.message)}</span></div>`;
    }
}

function getExamDateState(examDate, now = new Date()) {
    const date = new Date(examDate);
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const examDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    const days = Math.round((examDay - today) / 86400000);
    return { date, days, past: date < now, upcoming: date >= now };
}

function renderExams() {
    const container = document.getElementById("exams-list");
    const count = document.getElementById("exam-list-count");
    if (!container) return;

    const allExams = [...(studentData.exams || [])];
    const now = new Date();
    const upcoming = allExams.filter(exam => getExamDateState(exam.exam_date, now).upcoming);
    const withinWeek = upcoming.filter(exam => getExamDateState(exam.exam_date, now).days <= 7);
    const past = allExams.filter(exam => !getExamDateState(exam.exam_date, now).upcoming);

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };
    setText("exam-stat-total", allExams.length);
    setText("exam-stat-upcoming", upcoming.length);
    setText("exam-stat-week", withinWeek.length);
    setText("exam-stat-past", past.length);
    if (count) count.textContent = allExams.length;

    const search = (document.getElementById("exam-search")?.value || "").trim().toLowerCase();
    const status = document.getElementById("exam-status-filter")?.value || "all";
    const type = document.getElementById("exam-type-filter")?.value || "all";
    const sort = document.getElementById("exam-sort")?.value || "soonest";

    let exams = allExams.filter(exam => {
        const state = getExamDateState(exam.exam_date, now);
        const searchable = [
            exam.title, getCourseName(exam.course_id), exam.exam_type,
            exam.location, exam.notes
        ].join(" ").toLowerCase();
        if (search && !searchable.includes(search)) return false;
        if (status === "upcoming" && !state.upcoming) return false;
        if (status === "past" && state.upcoming) return false;
        if (status === "week" && (!state.upcoming || state.days > 7)) return false;
        if (type !== "all" && (exam.exam_type || "Exam") !== type) return false;
        return true;
    });

    exams.sort((a, b) => {
        if (sort === "title") return String(a.title || "").localeCompare(String(b.title || ""));
        const difference = new Date(a.exam_date) - new Date(b.exam_date);
        return sort === "latest" ? -difference : difference;
    });

    const typeFilter = document.getElementById("exam-type-filter");
    if (typeFilter) {
        const selected = typeFilter.value || "all";
        const types = [...new Set(allExams.map(exam => exam.exam_type || "Exam"))].sort();
        typeFilter.innerHTML = '<option value="all">All types</option>' +
            types.map(value => '<option value="' + escapeHTML(value) + '">' + escapeHTML(value) + '</option>').join("");
        typeFilter.value = types.includes(selected) ? selected : "all";
    }

    const summary = document.getElementById("exam-filter-summary");
    if (summary) {
        summary.textContent = exams.length === allExams.length
            ? "Your exam schedule at a glance."
            : "Showing " + exams.length + " of " + allExams.length + " exams.";
    }

    if (!allExams.length) {
        container.innerHTML = `<div class="exam-empty-state"><span>${hubIconSvg("clock")}</span><h3>No exams scheduled yet</h3><p>Add your exam dates to see countdowns and keep your revision organized.</p><button type="button" class="primary-button" id="exam-empty-add">+ Add your first exam</button></div>`;
        return;
    }
    if (!exams.length) {
        container.innerHTML = '<div class="exam-empty-state"><span>' + hubIconSvg('search') + '</span><h3>No matching exams</h3><p>Try changing your search or filters to find an exam.</p><button type="button" class="secondary-button" id="exam-clear-filters">Clear filters</button></div>';
        return;
    }

    container.innerHTML = exams.map(exam => {
        const state = getExamDateState(exam.exam_date, now);
        let label = "Past";
        let statusClass = "past";
        let countdown = "Exam date has passed";
        if (state.upcoming) {
            statusClass = state.days === 0 ? "today" : state.days <= 7 ? "soon" : "upcoming";
            label = state.days === 0 ? "Today" : state.days === 1 ? "Tomorrow" : "Upcoming";
            countdown = state.days === 0 ? "Today" : state.days === 1 ? "In 1 day" : "In " + state.days + " days";
        }
        return `
            <article class="exam-card exam-card-enhanced ${state.upcoming ? "is-upcoming" : "is-past"}">
                <div class="exam-card-main">
                    <div class="exam-card-title">
                        <div class="exam-title-copy"><h3>${escapeHTML(exam.title)}</h3><p class="exam-course">${escapeHTML(getCourseName(exam.course_id))} · ${escapeHTML(exam.exam_type || "Exam")}</p></div>
                        <span class="exam-status ${statusClass}">${label}</span>
                    </div>
                    <div class="exam-card-meta">
                        <p class="exam-date">${hubIconSvg("clock")} ${escapeHTML(formatDateTime(exam.exam_date))}</p>
                        <span class="exam-countdown ${statusClass}">${countdown}</span>
                    </div>
                    ${exam.location ? `<p class="exam-detail">⌖ ${escapeHTML(exam.location)}</p>` : ""}
                    ${exam.notes ? `<p class="exam-notes">${escapeHTML(exam.notes)}</p>` : ""}
                </div>
                <div class="exam-card-actions">
                    <button type="button" class="secondary-button edit-exam" data-id="${escapeHTML(exam.id)}">Edit</button>
                    <button type="button" class="secondary-button delete-exam" data-id="${escapeHTML(exam.id)}">Delete</button>
                </div>
            </article>`;
    }).join("");
}
function initializeExamForm() {
    const form = document.getElementById("exam-form");
    const add = document.getElementById("add-exam-button");
    const cancel = document.getElementById("cancel-exam-button");
    const list = document.getElementById("exams-list");
    if (!form) return;
    populateExamCourses();
    if (add) add.addEventListener("click", () => {
        form.reset();
        document.getElementById("exam-id").value = "";
        document.getElementById("exam-form-title").textContent = "Add an Exam";
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
    });
    if (cancel) cancel.addEventListener("click", () => {
        form.reset();
        form.hidden = true;
        document.getElementById("exam-id").value = "";
    });
    form.addEventListener("submit", saveExam);
    if (list) list.addEventListener("click", async event => {
        const edit = event.target.closest(".edit-exam");
        const remove = event.target.closest(".delete-exam");
        if (edit) editExam(edit.dataset.id);
        if (remove) await deleteExam(remove.dataset.id);
        if (event.target.closest("#exam-empty-add")) add?.click();
        if (event.target.closest("#exam-clear-filters")) {
            document.getElementById("exam-search").value = "";
            document.getElementById("exam-status-filter").value = "all";
            document.getElementById("exam-type-filter").value = "all";
            document.getElementById("exam-sort").value = "soonest";
            renderExams();
        }
    });
    ["exam-search", "exam-status-filter", "exam-type-filter", "exam-sort"].forEach(id => {
        document.getElementById(id)?.addEventListener(id === "exam-search" ? "input" : "change", renderExams);
    });
}

async function saveExam(event) {
    event.preventDefault();
    const client = getSupabaseClient();
    const form = document.getElementById("exam-form");
    const message = document.getElementById("exam-message");
    const button = document.getElementById("save-exam-button");
    if (!client) return;
    const title = document.getElementById("exam-title").value.trim();
    const dateValue = document.getElementById("exam-date").value;
    if (!title || !dateValue) {
        showMessage(message, "Please enter an exam title and date.", "error");
        return;
    }
    const id = document.getElementById("exam-id").value;
    const exam = {
        title,
        course_id: document.getElementById("exam-course").value || null,
        exam_type: document.getElementById("exam-type").value || "Final Exam",
        exam_date: new Date(dateValue).toISOString(),
        location: document.getElementById("exam-location").value.trim() || null,
        notes: document.getElementById("exam-notes").value.trim() || null
    };
    if (button) { button.disabled = true; button.textContent = "Saving..."; }
    try {
        const user = await getCurrentUser();
        const query = id
            ? client.from("exams").update(exam).eq("id", id).eq("user_id", user.id)
            : client.from("exams").insert({ ...exam, user_id: user.id });
        const { error } = await query;
        if (error) throw error;
        showMessage(message, "Exam saved successfully.");
        form.reset();
        form.hidden = true;
        document.getElementById("exam-id").value = "";
        await loadExams();
    } catch (error) {
        console.error("Error saving exam:", error);
        showMessage(message, error.message || "Unable to save this exam.", "error");
    } finally {
        if (button) { button.disabled = false; button.textContent = "Save Exam"; }
    }
}

function editExam(id) {
    const exam = (studentData.exams || []).find(item => String(item.id) === String(id));
    if (!exam) return;
    document.getElementById("exam-id").value = exam.id;
    document.getElementById("exam-title").value = exam.title || "";
    document.getElementById("exam-course").value = exam.course_id || "";
    document.getElementById("exam-type").value = exam.exam_type || "Final Exam";
    document.getElementById("exam-location").value = exam.location || "";
    document.getElementById("exam-notes").value = exam.notes || "";
    const input = document.getElementById("exam-date");
    input.value = exam.exam_date
        ? new Date(new Date(exam.exam_date).getTime() -
            new Date(exam.exam_date).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
        : "";
    document.getElementById("exam-form-title").textContent = "Edit Exam";
    const form = document.getElementById("exam-form");
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function deleteExam(id) {
    if (!confirm("Delete this exam?")) return;
    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("exams")
            .delete().eq("id", id).eq("user_id", user.id);
        if (error) throw error;
        await loadExams();
        showMessage(document.getElementById("exam-message"), "Exam deleted.");
    } catch (error) {
        console.error("Error deleting exam:", error);
        showMessage(document.getElementById("exam-message"), error.message, "error");
    }
}

// ==========================================
// GRADE CALCULATOR
// ==========================================

let gradeEntries = [];

function populateGradeCourses() {
    const select = document.getElementById("grade-course");
    if (!select) return;
    const selected = select.value;
    select.innerHTML = '<option value="">Select a course</option>' +
        studentData.courses.map(course =>
            `<option value="${escapeHTML(course.id)}">${escapeHTML(course.name)}</option>`
        ).join("");
    if (studentData.courses.some(course => String(course.id) === selected)) {
        select.value = selected;
    }
}

async function loadGrades() {
    const client = getSupabaseClient();
    const container = document.getElementById("grades-list");
    if (!client || !container) return;
    try {
        const user = await getCurrentUser();
        const { data, error } = await client.from("grade_entries")
            .select("*").eq("user_id", user.id)
            .order("created_at", { ascending: false });
        if (error) throw error;
        gradeEntries = data || [];
        renderGrades();
        renderAnalytics();
    } catch (error) {
        console.error("Error loading grades:", error);
        showMessage(document.getElementById("grade-message"), error.message, "error");
    }
}

function calculateCourseGrade(entries) {
    const totalWeight = entries.reduce((sum, item) => sum + Number(item.weight), 0);
    if (!totalWeight) return null;
    const weightedPoints = entries.reduce((sum, item) =>
        sum + (Number(item.score) / Number(item.max_score)) * Number(item.weight), 0);
    return { average: (weightedPoints / totalWeight) * 100, totalWeight };
}

function renderGrades() {
    const container = document.getElementById("grades-list");
    if (!container) return;

    const courseGroups = studentData.courses.map(course => ({
        course,
        entries: gradeEntries.filter(item => String(item.course_id) === String(course.id))
    })).filter(group => group.entries.length);

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };
    const completeGroups = courseGroups.filter(group => {
        const result = calculateCourseGrade(group.entries);
        return result && Math.abs(result.totalWeight - 100) < 0.01;
    });
    const allValid = courseGroups.map(group => calculateCourseGrade(group.entries))
        .filter(result => result && result.totalWeight > 0);
    setText("grade-entry-count", gradeEntries.length);
    setText("graded-course-count", courseGroups.length);
    setText("grade-course-total", studentData.courses.length + " courses available");
    setText("grade-complete-count", completeGroups.length);
    setText("overall-grade-average", allValid.length
        ? (allValid.reduce((sum, result) => sum + result.average, 0) / allValid.length).toFixed(1) + "%"
        : "—");

    if (!gradeEntries.length) {
        container.innerHTML = '<div class="empty-state"><span>' + hubIconSvg('clipboard') + '</span><p>No assessment results yet.</p><span>Add a result to start calculating your averages.</span></div>';
        setText("grade-results-summary", "No course results to display yet.");
        return;
    }

    const search = (document.getElementById("grade-search")?.value || "").trim().toLowerCase();
    const status = document.getElementById("grade-status-filter")?.value || "all";
    const sort = document.getElementById("grade-sort")?.value || "name";
    let visibleGroups = courseGroups.filter(({course, entries}) => {
        const result = calculateCourseGrade(entries);
        const complete = result && Math.abs(result.totalWeight - 100) < 0.01;
        const searchable = [course.name, course.code, ...entries.map(item => item.title)].join(" ").toLowerCase();
        if (search && !searchable.includes(search)) return false;
        if (status === "complete" && !complete) return false;
        if (status === "incomplete" && complete) return false;
        return true;
    });
    visibleGroups.sort((a, b) => {
        const resultA = calculateCourseGrade(a.entries);
        const resultB = calculateCourseGrade(b.entries);
        if (sort === "average-high") return resultB.average - resultA.average;
        if (sort === "average-low") return resultA.average - resultB.average;
        if (sort === "weight") return resultB.totalWeight - resultA.totalWeight;
        return String(a.course.name || "").localeCompare(String(b.course.name || ""));
    });
    setText("grade-results-summary", "Showing " + visibleGroups.length + " of " + courseGroups.length + " graded courses.");

    if (!visibleGroups.length) {
        container.innerHTML = '<div class="grade-empty-filter"><span>' + hubIconSvg('search') + '</span><h3>No matching course results</h3><p>Try another search or change the progress filter.</p><button type="button" class="secondary-button" id="grade-clear-filters">Clear filters</button></div>';
        return;
    }

    container.innerHTML = visibleGroups.map(({course, entries}) => {
        const result = calculateCourseGrade(entries);
        const percentage = result ? result.average : 0;
        const complete = result && Math.abs(result.totalWeight - 100) < 0.01;
        const remaining = Math.max(0, 100 - result.totalWeight);
        const averageLabel = percentage >= 80 ? "Strong progress" : percentage >= 60 ? "Keep building" : "Room to improve";
        return `<article class="grade-course-card grade-course-card-enhanced">
            <div class="grade-course-heading">
                <div class="grade-course-identity"><span class="grade-course-mark">${escapeHTML((course.name || "C").trim().charAt(0).toUpperCase())}</span><div><h3>${escapeHTML(course.name)}</h3><p>${entries.length} assessment${entries.length === 1 ? "" : "s"} recorded</p></div></div>
                <div class="grade-average"><strong>${percentage.toFixed(1)}%</strong><span>${complete ? "Final weighted average" : "Provisional average"}</span></div>
            </div>
            <div class="grade-performance-row"><span>${averageLabel}</span><span>${result.totalWeight.toFixed(1)}% of 100% weight recorded</span></div>
            <div class="grade-progress grade-weight-progress" role="progressbar" aria-label="Assessment weight recorded for ${escapeHTML(course.name)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.min(100, result.totalWeight)}"><span style="width:${Math.max(0, Math.min(100, result.totalWeight))}%"></span></div>
            ${!complete ? `<p class="grade-warning">${remaining.toFixed(1)}% weight remaining before this becomes a final course average.</p>` : '<p class="grade-complete-note">All assessment weights have been entered.</p>'}
            <div class="grade-entry-list">
                ${entries.map(item => {
                    const scorePercent = (Number(item.score) / Number(item.max_score)) * 100;
                    return `<div class="grade-entry grade-entry-enhanced">
                        <div><strong>${escapeHTML(item.title)}</strong><span>${Number(item.score)} / ${Number(item.max_score)} · Weight: ${Number(item.weight)}%</span></div>
                        <div class="grade-entry-result"><strong>${scorePercent.toFixed(1)}%</strong><button type="button" class="secondary-button delete-grade" data-id="${escapeHTML(item.id)}" aria-label="Delete ${escapeHTML(item.title)} result">Delete</button></div>
                    </div>`;
                }).join("")}
            </div>
        </article>`;
    }).join("");
}
function initializeGradeForm() {
    const form = document.getElementById("grade-form");
    const add = document.getElementById("add-grade-button");
    const cancel = document.getElementById("cancel-grade-button");
    const list = document.getElementById("grades-list");
    if (!form) return;
    populateGradeCourses();
    if (add) add.addEventListener("click", () => {
        if (!studentData.courses.length) {
            showMessage(document.getElementById("grade-message"), "Add a course in My Courses before recording a grade.", "error");
            return;
        }
        form.reset();
        document.getElementById("grade-max-score").value = "20";
        form.hidden = false;
        form.scrollIntoView({behavior:"smooth", block:"start"});
    });
    if (cancel) cancel.addEventListener("click", () => { form.reset(); form.hidden = true; });
    form.addEventListener("submit", saveGrade);
    if (list) list.addEventListener("click", event => {
        const button = event.target.closest(".delete-grade");
        if (button) deleteGrade(button.dataset.id);
        if (event.target.closest("#grade-clear-filters")) {
            document.getElementById("grade-search").value = "";
            document.getElementById("grade-status-filter").value = "all";
            document.getElementById("grade-sort").value = "name";
            renderGrades();
        }
    });
    document.getElementById("grade-search")?.addEventListener("input", renderGrades);
    document.getElementById("grade-status-filter")?.addEventListener("change", renderGrades);
    document.getElementById("grade-sort")?.addEventListener("change", renderGrades);
}

async function saveGrade(event) {
    event.preventDefault();
    const client = getSupabaseClient();
    const message = document.getElementById("grade-message");
    const button = document.getElementById("save-grade-button");
    const courseId = document.getElementById("grade-course").value;
    const title = document.getElementById("grade-title").value.trim();
    const score = Number(document.getElementById("grade-score").value);
    const maxScore = Number(document.getElementById("grade-max-score").value);
    const weight = Number(document.getElementById("grade-weight").value);
    if (!courseId || !title || !Number.isFinite(score) || !Number.isFinite(maxScore) ||
        !Number.isFinite(weight) || maxScore <= 0 || score < 0 || score > maxScore ||
        weight <= 0 || weight > 100) {
        showMessage(message, "Check your course, score, maximum score and weight. Your score cannot exceed the maximum.", "error");
        return;
    }
    const existingWeight = gradeEntries.filter(item => String(item.course_id) === String(courseId))
        .reduce((sum, item) => sum + Number(item.weight), 0);
    if (existingWeight + weight > 100.0001) {
        showMessage(message, `This course already has ${existingWeight.toFixed(1)}% recorded. The total weight cannot exceed 100%.`, "error");
        return;
    }
    if (button) { button.disabled = true; button.textContent = "Saving..."; }
    try {
        const user = await getCurrentUser();
        const { error } = await client.from("grade_entries").insert({
            user_id: user.id, course_id: courseId, title, score, max_score: maxScore, weight
        });
        if (error) throw error;
        formResetGrade();
        showMessage(message, "Assessment result saved.");
        await loadGrades();
    } catch (error) {
        console.error("Error saving grade:", error);
        showMessage(message, error.message || "Unable to save this result.", "error");
    } finally {
        if (button) { button.disabled = false; button.textContent = "Save Result"; }
    }
}

function formResetGrade() {
    const form = document.getElementById("grade-form");
    if (form) { form.reset(); form.hidden = true; }
    const max = document.getElementById("grade-max-score");
    if (max) max.value = "20";
}

async function deleteGrade(id) {
    if (!confirm("Delete this assessment result?")) return;
    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("grade_entries")
            .delete().eq("id", id).eq("user_id", user.id);
        if (error) throw error;
        await loadGrades();
        showMessage(document.getElementById("grade-message"), "Assessment result deleted.");
    } catch (error) {
        console.error("Error deleting grade:", error);
        showMessage(document.getElementById("grade-message"), error.message, "error");
    }
}

// ==========================================
// PRIORITIES
// ==========================================

let priorityItems = [];

async function loadPriorities() {
    const client = getSupabaseClient();
    const container = document.getElementById("priorities-list");
    if (!client || !container) return;

    try {
        const user = await getCurrentUser();
        const { data, error } = await client.from("priorities")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });
        if (error) throw error;

        priorityItems = data || [];
        renderPriorities();
        renderDashboardPriorities();
    } catch (error) {
        console.error("Error loading priorities:", error);
        showMessage(document.getElementById("priority-message"), error.message || "Unable to load priorities.", "error");
    }
}

function renderPriorities() {
    const container = document.getElementById("priorities-list");
    const count = document.getElementById("priority-count");
    if (!container) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const nextWeek = new Date(today);
    nextWeek.setDate(nextWeek.getDate() + 7);
    const active = priorityItems.filter(item => item.is_completed !== true);
    const overdue = active.filter(item => item.due_date && new Date(item.due_date + "T00:00:00") < today);
    const dueSoon = active.filter(item => item.due_date && new Date(item.due_date + "T00:00:00") >= today && new Date(item.due_date + "T00:00:00") <= nextWeek);
    const setStat = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    setStat("priority-total-stat", priorityItems.length);
    setStat("priority-high-stat", active.filter(item => item.priority_level === "High").length);
    setStat("priority-soon-stat", dueSoon.length);
    setStat("priority-completed-stat", priorityItems.filter(item => item.is_completed === true).length);
    if (count) count.textContent = priorityItems.length;

    const query = (document.getElementById("priority-search")?.value || "").trim().toLowerCase();
    const filter = document.getElementById("priority-filter")?.value || "all";
    const sort = document.getElementById("priority-sort")?.value || "importance";
    const order = { High: 0, Medium: 1, Low: 2 };
    let filtered = priorityItems.filter(item => {
        const completed = item.is_completed === true;
        const due = item.due_date ? new Date(item.due_date + "T00:00:00") : null;
        const isOverdue = !completed && due && due < today;
        const isSoon = !completed && due && due >= today && due <= nextWeek;
        const matchesQuery = [item.title, item.description, item.priority_level].some(value => String(value || "").toLowerCase().includes(query));
        if (!matchesQuery) return false;
        if (filter === "active" && completed) return false;
        if (filter === "completed" && !completed) return false;
        if (filter === "overdue" && !isOverdue) return false;
        if (filter === "soon" && !isSoon) return false;
        if (["high", "medium", "low"].includes(filter) && String(item.priority_level || "Medium").toLowerCase() !== filter) return false;
        return true;
    });

    filtered.sort((a, b) => {
        if (sort !== "recent" && Boolean(a.is_completed) !== Boolean(b.is_completed)) return a.is_completed ? 1 : -1;
        if (sort === "deadline") return String(a.due_date || "9999-12-31").localeCompare(String(b.due_date || "9999-12-31"));
        if (sort === "recent") return String(b.created_at || "").localeCompare(String(a.created_at || ""));
        if (sort === "name") return String(a.title || "").localeCompare(String(b.title || ""));
        const difference = (order[a.priority_level] ?? 1) - (order[b.priority_level] ?? 1);
        return difference || String(a.due_date || "9999-12-31").localeCompare(String(b.due_date || "9999-12-31"));
    });

    const summary = document.getElementById("priority-results-summary");
    if (summary) summary.textContent = "Showing " + filtered.length + " of " + priorityItems.length + " goals · " + overdue.length + " overdue";
    if (!filtered.length) {
        const hasFilters = query || filter !== "all";
        container.innerHTML = '<div class="priority-empty"><span>' + hubIconSvg('star') + '</span><h3>' + (hasFilters ? "No matching priorities" : "Your priority list is clear") + '</h3><p>' + (hasFilters ? "Try changing your search or filters." : "Add an important goal to give your attention a clear direction.") + '</p>' + (hasFilters ? '<button type="button" class="secondary-button" id="clear-priority-filters">Clear filters</button>' : '<button type="button" class="primary-button" id="empty-add-priority">+ Add your first priority</button>') + '</div>';
        return;
    }

    container.innerHTML = filtered.map(item => {
        const completed = item.is_completed === true;
        const level = ["High", "Medium", "Low"].includes(item.priority_level) ? item.priority_level : "Medium";
        const due = item.due_date ? new Date(item.due_date + "T00:00:00") : null;
        const isOverdue = !completed && due && due < today;
        const isDueToday = !completed && due && due.getTime() === today.getTime();
        const dueLabel = !due ? "No deadline set" : isOverdue ? "Overdue · " + formatDateOnly(item.due_date) : isDueToday ? "Due today" : "Deadline · " + formatDateOnly(item.due_date);
        return '<article class="priority-card priority-card-enhanced ' + (completed ? "is-completed" : "") + ' ' + (isOverdue ? "is-overdue" : "") + '">' +
            '<div class="priority-card-main"><div class="priority-card-title"><h3>' + escapeHTML(item.title) + '</h3><span class="priority-level ' + level.toLowerCase() + '">' + level + '</span>' +
            (completed ? '<span class="priority-completed-label">Completed</span>' : isOverdue ? '<span class="priority-overdue-label">Overdue</span>' : isDueToday ? '<span class="priority-due-today">Due today</span>' : '') +
            '</div>' + (item.description ? '<p class="priority-description">' + escapeHTML(item.description) + '</p>' : '') +
            '<p class="priority-deadline">' + escapeHTML(dueLabel) + '</p></div>' +
            '<div class="priority-card-actions"><button type="button" class="secondary-button toggle-priority" data-id="' + escapeHTML(item.id) + '">' + (completed ? "Reopen" : "Complete") + '</button><button type="button" class="secondary-button edit-priority" data-id="' + escapeHTML(item.id) + '">Edit</button><button type="button" class="secondary-button delete-priority" data-id="' + escapeHTML(item.id) + '">Delete</button></div></article>';
    }).join("");
}

function renderDashboardPriorities() {
    const container = document.getElementById("dashboard-priorities");
    const summary = document.getElementById("dashboard-priorities-summary");
    if (!container) return;
    container.classList.remove("empty-state");

    const todayKey = new Date().toLocaleDateString("en-CA");
    const active = priorityItems.filter(item => item.is_completed !== true);
    const high = active.filter(item => item.priority_level === "High");
    const overdue = active.filter(item => item.due_date && item.due_date < todayKey);
    const dueToday = active.filter(item => item.due_date === todayKey);
    const highOverdue = high.filter(item => item.due_date && item.due_date < todayKey);

    const rank = item => {
        if (item.due_date && item.due_date < todayKey) return 0;
        if (item.due_date === todayKey) return 1;
        if (item.priority_level === "High") return 2;
        if (item.due_date) return 3;
        return 4;
    };
    const ordered = [...active].sort((x, y) =>
        rank(x) - rank(y) ||
        String(x.due_date || "9999-12-31").localeCompare(String(y.due_date || "9999-12-31")) ||
        ({ High: 0, Medium: 1, Low: 2 }[x.priority_level] ?? 3) -
        ({ High: 0, Medium: 1, Low: 2 }[y.priority_level] ?? 3)
    );
    if (summary) {
        const parts = [];
        if (overdue.length) parts.push(overdue.length + " overdue");
        if (dueToday.length) parts.push(dueToday.length + " due today");
        parts.push(high.length + " high priority");
        summary.textContent = parts.join(" · ");
        summary.classList.toggle("is-overdue", overdue.length > 0);
    }
    if (!ordered.length) {
        container.innerHTML = `<div class="dashboard-action-empty"><span aria-hidden="true">${hubIconSvg("sparkle")}</span><div><strong>Nothing urgent right now</strong><p>Add a goal or priority to keep your important work visible here.</p><a href="#priorities">Create a priority ${hubIconSvg("arrow")}</a></div></div>`;
        return;
    }

    container.innerHTML = '<div class="dashboard-action-insight">' +
        '<span class="dashboard-action-insight-icon" aria-hidden="true">' + hubIconSvg("target") + '</span><span>' +
        (overdue.length ? '<strong>' + overdue.length + ' item' + (overdue.length === 1 ? '' : 's') + ' need attention.</strong> Start by clearing overdue work.'
            : dueToday.length ? '<strong>' + dueToday.length + ' item' + (dueToday.length === 1 ? '' : 's') + ' are due today.</strong> Make room for them first.'
            : '<strong>Your priorities are in good shape.</strong> Keep making steady progress.') +
        '</span></div>' +
        ordered.slice(0, 5).map(item => {
            const isOverdue = Boolean(item.due_date && item.due_date < todayKey);
            const isToday = item.due_date === todayKey;
            const dueLabel = isOverdue ? "Overdue · " + formatDateOnly(item.due_date)
                : isToday ? "Due today"
                : item.due_date ? "Due " + formatDateOnly(item.due_date) : "No deadline";
            const level = ["High", "Medium", "Low"].includes(item.priority_level) ? item.priority_level : "Normal";
            const status = isOverdue ? "overdue" : isToday ? "due-today" : level.toLowerCase();
            return '<article class="dashboard-priority-item dashboard-action-row ' + status + '">' +
                '<span class="dashboard-priority-dot" aria-hidden="true"></span>' +
                '<div class="dashboard-priority-content"><strong>' + escapeHTML(item.title) + '</strong>' +
                '<span class="dashboard-priority-deadline">' + escapeHTML(dueLabel) + '</span></div>' +
                '<span class="dashboard-action-level ' + level.toLowerCase() + '">' + escapeHTML(level) + '</span>' +
                '<button type="button" class="dashboard-priority-complete toggle-priority" data-id="' + escapeHTML(item.id) +
                '" aria-label="Mark ' + escapeHTML(item.title) + ' as completed" title="Mark as completed">' + hubIconSvg("check") + '</button></article>';
        }).join("") +
        (ordered.length > 5 ? '<a class="dashboard-priority-more" href="#priorities">View all ' + ordered.length + ' active priorities ' + hubIconSvg('arrow') + '</a>' : "");
}
function initializePriorityForm() {
    const form = document.getElementById("priority-form");
    const add = document.getElementById("add-priority-button");
    const cancel = document.getElementById("cancel-priority-button");
    const list = document.getElementById("priorities-list");
    const dashboardList = document.getElementById("dashboard-priorities");
    const search = document.getElementById("priority-search");
    const filter = document.getElementById("priority-filter");
    const sort = document.getElementById("priority-sort");
    if (!form) return;
    [search, filter, sort].forEach(control => {
        if (!control) return;
        control.addEventListener(control === search ? "input" : "change", renderPriorities);
    });
    const priorityList = document.getElementById("priorities-list");
    if (priorityList) priorityList.addEventListener("click", event => {
        if (event.target.closest("#clear-priority-filters")) {
            if (search) search.value = "";
            if (filter) filter.value = "all";
            if (sort) sort.value = "importance";
            renderPriorities();
        }
        if (event.target.closest("#empty-add-priority") && add) add.click();
    });

    if (add) add.addEventListener("click", () => {
        form.reset();
        document.getElementById("priority-id").value = "";
        document.getElementById("priority-level").value = "Medium";
        document.getElementById("priority-form-title").textContent = "Add a Priority";
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    if (cancel) cancel.addEventListener("click", () => {
        form.reset();
        form.hidden = true;
        document.getElementById("priority-id").value = "";
    });

    form.addEventListener("submit", savePriority);
    if (list) list.addEventListener("click", async event => {
        const edit = event.target.closest(".edit-priority");
        const remove = event.target.closest(".delete-priority");
        const toggle = event.target.closest(".toggle-priority");
        if (edit) editPriority(edit.dataset.id);
        if (remove) await deletePriority(remove.dataset.id);
        if (toggle) await togglePriority(toggle.dataset.id);
    });

    if (dashboardList) dashboardList.addEventListener("click", async event => {
        const toggle = event.target.closest(".dashboard-priority-complete");
        if (toggle) {
            toggle.disabled = true;
            await togglePriority(toggle.dataset.id);
        }
    });
}

async function savePriority(event) {
    event.preventDefault();
    const client = getSupabaseClient();
    const form = document.getElementById("priority-form");
    const message = document.getElementById("priority-message");
    const button = document.getElementById("save-priority-button");
    const title = document.getElementById("priority-title").value.trim();
    const level = document.getElementById("priority-level").value;
    if (!title || !["High", "Medium", "Low"].includes(level)) {
        showMessage(message, "Enter a title and choose a valid priority level.", "error");
        return;
    }

    const id = document.getElementById("priority-id").value;
    const priority = {
        title,
        description: document.getElementById("priority-description").value.trim() || null,
        priority_level: level,
        due_date: document.getElementById("priority-due-date").value || null
    };

    if (button) { button.disabled = true; button.textContent = "Saving..."; }
    try {
        const user = await getCurrentUser();
        const query = id
            ? client.from("priorities").update(priority).eq("id", id).eq("user_id", user.id)
            : client.from("priorities").insert({ ...priority, user_id: user.id });
        const { error } = await query;
        if (error) throw error;

        form.reset();
        form.hidden = true;
        document.getElementById("priority-id").value = "";
        document.getElementById("priority-level").value = "Medium";
        showMessage(message, id ? "Priority updated successfully." : "Priority added successfully.");
        await loadPriorities();
    } catch (error) {
        console.error("Error saving priority:", error);
        showMessage(message, error.message || "Unable to save this priority.", "error");
    } finally {
        if (button) { button.disabled = false; button.textContent = "Save Priority"; }
    }
}

function editPriority(id) {
    const item = priorityItems.find(priority => String(priority.id) === String(id));
    if (!item) return;
    document.getElementById("priority-id").value = item.id;
    document.getElementById("priority-title").value = item.title || "";
    document.getElementById("priority-description").value = item.description || "";
    document.getElementById("priority-level").value = item.priority_level || "Medium";
    document.getElementById("priority-due-date").value = item.due_date || "";
    document.getElementById("priority-form-title").textContent = "Edit Priority";
    const form = document.getElementById("priority-form");
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function togglePriority(id) {
    const item = priorityItems.find(priority => String(priority.id) === String(id));
    if (!item) return;
    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("priorities")
            .update({ is_completed: !item.is_completed })
            .eq("id", id).eq("user_id", user.id);
        if (error) throw error;
        await loadPriorities();
        showMessage(document.getElementById("priority-message"), item.is_completed ? "Priority reopened." : "Priority completed.");
    } catch (error) {
        console.error("Error updating priority status:", error);
        showMessage(document.getElementById("priority-message"), error.message || "Unable to update this priority.", "error");
    }
}

async function deletePriority(id) {
    if (!confirm("Delete this priority?")) return;
    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("priorities")
            .delete().eq("id", id).eq("user_id", user.id);
        if (error) throw error;
        await loadPriorities();
        showMessage(document.getElementById("priority-message"), "Priority deleted.");
    } catch (error) {
        console.error("Error deleting priority:", error);
        showMessage(document.getElementById("priority-message"), error.message || "Unable to delete this priority.", "error");
    }
}

// ==========================================
// TO-DO LIST
// ==========================================

let todoItems = [];
let activeTodoFilter = "all";

async function loadTodoTasks() {
    const client = getSupabaseClient();
    const container = document.getElementById("todo-list-items");
    if (!client || !container) return;

    try {
        const user = await getCurrentUser();
        const { data, error } = await client.from("todo_tasks")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });
        if (error) throw error;

        todoItems = data || [];
        renderTodoTasks();
        renderDashboardTodos();
    } catch (error) {
        console.error("Error loading to-do tasks:", error);
        showMessage(document.getElementById("todo-message"), error.message || "Unable to load your tasks.", "error");
    }
}

function renderTodoTasks() {
    const container = document.getElementById("todo-list-items");
    const count = document.getElementById("todo-count");
    if (!container) return;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    const pending = todoItems.filter(item => item.is_completed !== true);
    const overdue = pending.filter(item => item.due_date && new Date(item.due_date + "T00:00:00") < today);
    const completed = todoItems.filter(item => item.is_completed === true);
    const percent = todoItems.length ? Math.round(completed.length / todoItems.length * 100) : 0;
    const setStat = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    setStat("todo-total-stat", todoItems.length);
    setStat("todo-pending-stat", pending.length);
    setStat("todo-overdue-stat", overdue.length);
    setStat("todo-completed-stat", completed.length);
    if (count) count.textContent = todoItems.length;
    const progressLabel = document.getElementById("todo-progress-label");
    const progressBar = document.getElementById("todo-progress-bar");
    if (progressLabel) progressLabel.textContent = percent + "% complete";
    if (progressBar) progressBar.style.width = percent + "%";

    const query = (document.getElementById("todo-search")?.value || "").trim().toLowerCase();
    const sort = document.getElementById("todo-sort")?.value || "deadline";
    let filtered = todoItems.filter(item => {
        const done = item.is_completed === true;
        const due = item.due_date ? new Date(item.due_date + "T00:00:00") : null;
        const isOverdue = !done && due && due < today;
        const isToday = !done && due && due.getTime() === today.getTime();
        const matchesQuery = [item.title, item.description].some(value => String(value || "").toLowerCase().includes(query));
        if (!matchesQuery) return false;
        if (activeTodoFilter === "pending" && done) return false;
        if (activeTodoFilter === "completed" && !done) return false;
        if (activeTodoFilter === "overdue" && !isOverdue) return false;
        if (activeTodoFilter === "today" && !isToday) return false;
        return true;
    });
    filtered.sort((a, b) => {
        if (sort !== "recent" && Boolean(a.is_completed) !== Boolean(b.is_completed)) return a.is_completed ? 1 : -1;
        if (sort === "recent") return String(b.created_at || "").localeCompare(String(a.created_at || ""));
        if (sort === "name") return String(a.title || "").localeCompare(String(b.title || ""));
        const comparison = String(a.due_date || "9999-12-31").localeCompare(String(b.due_date || "9999-12-31"));
        return sort === "oldest" ? -comparison : comparison;
    });
    const summary = document.getElementById("todo-results-summary");
    if (summary) summary.textContent = "Showing " + filtered.length + " of " + todoItems.length + " tasks · " + overdue.length + " overdue";
    if (!filtered.length) {
        const hasFilters = query || activeTodoFilter !== "all";
        const message = activeTodoFilter === "completed" ? "No completed tasks yet." : activeTodoFilter === "pending" ? "You have no pending tasks." : activeTodoFilter === "overdue" ? "Nothing overdue. Keep it that way!" : activeTodoFilter === "today" ? "No tasks are due today." : "Your to-do list is empty.";
        container.innerHTML = '<div class="todo-empty"><span>' + hubIconSvg("list") + '</span><h3>' + (hasFilters ? "No matching tasks" : message) + '</h3><p>' + (hasFilters ? "Try another search or filter, or clear them to see all your tasks." : "Break your work into small steps and add your first task.") + '</p>' + (hasFilters ? '<button type="button" class="secondary-button" id="clear-todo-filters">Clear search and filters</button>' : '<button type="button" class="primary-button" id="empty-add-todo">+ Add your first task</button>') + '</div>';
        return;
    }

    container.innerHTML = filtered.map(item => {
        const done = item.is_completed === true;
        const due = item.due_date ? new Date(item.due_date + "T00:00:00") : null;
        const isOverdue = !done && due && due < today;
        const isToday = !done && due && due.getTime() === today.getTime();
        const status = done ? "Completed" : isOverdue ? "Overdue" : isToday ? "Due today" : "Pending";
        const statusClass = done ? "completed" : isOverdue ? "overdue" : isToday ? "today" : "pending";
        const deadline = !due ? "No due date" : isOverdue ? "Overdue · " + formatDateOnly(item.due_date) : isToday ? "Due today" : "Due " + formatDateOnly(item.due_date);
        return '<article class="todo-card todo-card-enhanced ' + (done ? "is-completed" : "") + ' ' + (isOverdue ? "is-overdue" : "") + '">' +
            '<div class="todo-card-main"><div class="todo-card-title"><h3>' + escapeHTML(item.title) + '</h3><span class="todo-status ' + statusClass + '">' + status + '</span></div>' +
            (item.description ? '<p class="todo-description">' + escapeHTML(item.description) + '</p>' : '') +
            '<p class="todo-deadline">' + escapeHTML(deadline) + '</p></div>' +
            '<div class="todo-card-actions"><button type="button" class="secondary-button toggle-todo" data-id="' + escapeHTML(item.id) + '">' + (done ? "Reopen" : "Complete") + '</button><button type="button" class="secondary-button edit-todo" data-id="' + escapeHTML(item.id) + '">Edit</button><button type="button" class="secondary-button delete-todo" data-id="' + escapeHTML(item.id) + '">Delete</button></div></article>';
    }).join("");
}

function renderDashboardTodos() {
    const container = document.getElementById("dashboard-todos");
    if (!container) return;
    container.classList.remove("empty-state");

    const todayKey = new Date().toLocaleDateString("en-CA");
    const pending = todoItems.filter(item => item.is_completed !== true);
    const overdue = pending.filter(item => item.due_date && item.due_date < todayKey);
    const dueToday = pending.filter(item => item.due_date === todayKey);
    const ordered = [...pending].sort((a, b) => {
        const aRank = a.due_date && a.due_date < todayKey ? 0 : a.due_date === todayKey ? 1 : a.due_date ? 2 : 3;
        const bRank = b.due_date && b.due_date < todayKey ? 0 : b.due_date === todayKey ? 1 : b.due_date ? 2 : 3;
        return aRank - bRank || String(a.due_date || "9999-12-31").localeCompare(String(b.due_date || "9999-12-31"));
    });
    const visible = ordered.slice(0, 5);
    const completedCount = todoItems.filter(item => item.is_completed === true).length;
    const completionRate = todoItems.length ? Math.round(completedCount / todoItems.length * 100) : 0;

    if (!visible.length) {
        container.innerHTML = `<div class="dashboard-action-empty"><span aria-hidden="true">${hubIconSvg("check")}</span><div><strong>Your task list is clear</strong><p>Add a small next step to keep your day moving.</p><a href="#todo-list">Add a task ${hubIconSvg("arrow")}</a></div></div>`;
        return;
    }

    container.innerHTML = '<div class="dashboard-todo-summary">' +
        '<div><strong>' + pending.length + '</strong><span>remaining</span></div>' +
        '<div><strong>' + overdue.length + '</strong><span>overdue</span></div>' +
        '<div><strong>' + completionRate + '%</strong><span>completed overall</span></div></div>' +
        '<div class="dashboard-todo-progress" role="progressbar" aria-label="Overall to-do completion" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + completionRate + '"><span style="width:' + completionRate + '%"></span></div>' +
        (overdue.length || dueToday.length ? '<p class="dashboard-todo-nudge">' +
            (overdue.length ? overdue.length + ' overdue task' + (overdue.length === 1 ? '' : 's') + ' should come first.'
                : dueToday.length + ' task' + (dueToday.length === 1 ? '' : 's') + ' due today.') + '</p>' : '') +
        visible.map(item => {
            const isOverdue = Boolean(item.due_date && item.due_date < todayKey);
            const isToday = item.due_date === todayKey;
            const dueLabel = isOverdue ? "Overdue · " + formatDateOnly(item.due_date)
                : isToday ? "Due today"
                : item.due_date ? "Due " + formatDateOnly(item.due_date) : "No due date";
            return '<div class="dashboard-todo-item ' + (isOverdue ? "overdue" : isToday ? "due-today" : "") + '">' +
                '<span class="dashboard-todo-dot" aria-hidden="true"></span>' +
                '<div class="dashboard-todo-content"><strong>' + escapeHTML(item.title) + '</strong><span>' + escapeHTML(dueLabel) + '</span></div>' +
                '<button type="button" class="dashboard-todo-complete" data-id="' + escapeHTML(item.id) +
                '" aria-label="Mark ' + escapeHTML(item.title) + ' as completed" title="Mark as completed">' + hubIconSvg("check") + '</button></div>';
        }).join("") +
        (pending.length > 5 ? '<a class="dashboard-priority-more" href="#todo-list">View all ' + pending.length + ' remaining tasks ' + hubIconSvg('arrow') + '</a>' : "");
}
function initializeTodoForm() {
    const form = document.getElementById("todo-form");
    const add = document.getElementById("add-todo-button");
    const cancel = document.getElementById("cancel-todo-button");
    const list = document.getElementById("todo-list-items");
    const dashboardList = document.getElementById("dashboard-todos");
    const filters = document.querySelectorAll(".todo-filter");
    const search = document.getElementById("todo-search");
    const sort = document.getElementById("todo-sort");
    if (!form) return;
    if (search) search.addEventListener("input", renderTodoTasks);
    if (sort) sort.addEventListener("change", renderTodoTasks);
    if (list) list.addEventListener("click", event => {
        if (event.target.closest("#clear-todo-filters")) {
            if (search) search.value = "";
            activeTodoFilter = "all";
            filters.forEach(button => {
                const active = button.dataset.filter === "all";
                button.classList.toggle("active", active);
                button.setAttribute("aria-pressed", String(active));
            });
            renderTodoTasks();
        }
        if (event.target.closest("#empty-add-todo") && add) add.click();
    });

    if (add) add.addEventListener("click", () => {
        form.reset();
        document.getElementById("todo-id").value = "";
        document.getElementById("todo-form-title").textContent = "Add a Task";
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
    });

    if (cancel) cancel.addEventListener("click", () => {
        form.reset();
        form.hidden = true;
        document.getElementById("todo-id").value = "";
    });

    form.addEventListener("submit", saveTodoTask);

    filters.forEach(button => button.addEventListener("click", () => {
        activeTodoFilter = button.dataset.filter;
        filters.forEach(filter => {
            const active = filter === button;
            filter.classList.toggle("active", active);
            filter.setAttribute("aria-pressed", String(active));
        });
        renderTodoTasks();
    }));

    if (list) list.addEventListener("click", async event => {
        const edit = event.target.closest(".edit-todo");
        const remove = event.target.closest(".delete-todo");
        const toggle = event.target.closest(".toggle-todo");
        if (edit) editTodoTask(edit.dataset.id);
        if (remove) await deleteTodoTask(remove.dataset.id);
        if (toggle) await toggleTodoTask(toggle.dataset.id);
    });

    if (dashboardList) dashboardList.addEventListener("click", async event => {
        const complete = event.target.closest(".dashboard-todo-complete");
        if (!complete) return;
        complete.disabled = true;
        await toggleTodoTask(complete.dataset.id);
    });
}

async function saveTodoTask(event) {
    event.preventDefault();
    const client = getSupabaseClient();
    const form = document.getElementById("todo-form");
    const message = document.getElementById("todo-message");
    const button = document.getElementById("save-todo-button");
    const title = document.getElementById("todo-title").value.trim();
    if (!title) {
        showMessage(message, "Enter a task title.", "error");
        return;
    }

    const id = document.getElementById("todo-id").value;
    const task = {
        title,
        description: document.getElementById("todo-description").value.trim() || null,
        due_date: document.getElementById("todo-due-date").value || null
    };

    if (button) { button.disabled = true; button.textContent = "Saving..."; }
    try {
        const user = await getCurrentUser();
        const query = id
            ? client.from("todo_tasks").update(task).eq("id", id).eq("user_id", user.id)
            : client.from("todo_tasks").insert({ ...task, user_id: user.id });
        const { error } = await query;
        if (error) throw error;

        form.reset();
        form.hidden = true;
        document.getElementById("todo-id").value = "";
        showMessage(message, id ? "Task updated successfully." : "Task added successfully.");
        await loadTodoTasks();
    } catch (error) {
        console.error("Error saving to-do task:", error);
        showMessage(message, error.message || "Unable to save this task.", "error");
    } finally {
        if (button) { button.disabled = false; button.textContent = "Save Task"; }
    }
}

function editTodoTask(id) {
    const item = todoItems.find(task => String(task.id) === String(id));
    if (!item) return;
    document.getElementById("todo-id").value = item.id;
    document.getElementById("todo-title").value = item.title || "";
    document.getElementById("todo-description").value = item.description || "";
    document.getElementById("todo-due-date").value = item.due_date || "";
    document.getElementById("todo-form-title").textContent = "Edit Task";
    const form = document.getElementById("todo-form");
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function toggleTodoTask(id) {
    const item = todoItems.find(task => String(task.id) === String(id));
    if (!item) return;
    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("todo_tasks")
            .update({ is_completed: !item.is_completed })
            .eq("id", id).eq("user_id", user.id);
        if (error) throw error;
        await loadTodoTasks();
        showMessage(document.getElementById("todo-message"), item.is_completed ? "Task reopened." : "Task completed.");
    } catch (error) {
        console.error("Error updating task:", error);
        showMessage(document.getElementById("todo-message"), error.message || "Unable to update this task.", "error");
    }
}

async function deleteTodoTask(id) {
    if (!confirm("Delete this task?")) return;
    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("todo_tasks")
            .delete().eq("id", id).eq("user_id", user.id);
        if (error) throw error;
        await loadTodoTasks();
        showMessage(document.getElementById("todo-message"), "Task deleted.");
    } catch (error) {
        console.error("Error deleting task:", error);
        showMessage(document.getElementById("todo-message"), error.message || "Unable to delete this task.", "error");
    }
}

// UPCOMING ASSIGNMENTS
// ==========================================

function renderDashboardAssignmentItem(assignment, now, todayKey, forceOverdue = false) {
    const dueDate = assignment.due_date ? new Date(assignment.due_date) : null;
    const validDueDate = dueDate && !Number.isNaN(dueDate.getTime());
    const dueKey = validDueDate ? localDateKey(dueDate) : "";
    const dueDay = dateKeyToDayNumber(dueKey);
    const todayDay = dateKeyToDayNumber(todayKey);
    const validDateKey = dueDay !== null && todayDay !== null;
    let statusClass = "no-deadline";
    let statusLabel = "No deadline";

    if (forceOverdue || (validDueDate && dueDate < now)) {
        statusClass = "overdue";
        statusLabel = "Overdue";
    } else if (validDueDate && validDateKey) {
        if (dueKey === todayKey) {
            statusClass = "due-today";
            statusLabel = "Due today";
        } else {
            const daysRemaining = dueDay - todayDay;
            statusClass = "upcoming";
            statusLabel = daysRemaining === 1 ? "Tomorrow" : "In " + daysRemaining + " days";
        }
    }

    return `
        <a class="dashboard-assignment-item ${statusClass}" href="#assignments">
            <span class="dashboard-assignment-indicator" aria-hidden="true"></span>
            <span class="dashboard-assignment-main">
                <strong>${escapeHTML(assignment.title)}</strong>
                <span>${escapeHTML(getCourseName(assignment.course_id))}</span>
            </span>
            <span class="dashboard-assignment-deadline">
                <strong>${escapeHTML(statusLabel)}</strong>
                <span>${validDueDate ? escapeHTML(formatDateTime(dueDate)) : "Set a due date"}</span>
            </span>
        </a>
    `;
}

function displayUpcomingAssignments() {
    const container = document.getElementById("upcoming-assignments");
    const overdueContainer = document.getElementById("overdue-assignments");
    const overdueSection = document.getElementById("overdue-assignments-section");
    const summary = document.getElementById("upcoming-assignments-summary");
    if (!container) return;
    container.classList.remove("empty-state");

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayKey = [
        today.getFullYear(),
        String(today.getMonth() + 1).padStart(2, "0"),
        String(today.getDate()).padStart(2, "0")
    ].join("-");
    const pending = (studentData.assignments || [])
        .filter(assignment => assignment.completed !== true);
    const dated = pending.map(assignment => {
        const dueDate = assignment.due_date ? new Date(assignment.due_date) : null;
        return {
            assignment,
            dueDate: dueDate && !Number.isNaN(dueDate.getTime()) ? dueDate : null
        };
    });
    const overdue = dated.filter(item => item.dueDate && item.dueDate < now)
        .sort((a, b) => a.dueDate - b.dueDate);
    const upcoming = dated.filter(item => item.dueDate && item.dueDate >= now)
        .sort((a, b) => a.dueDate - b.dueDate)
        .slice(0, 5);
    const undatedCount = dated.filter(item => !item.dueDate).length;

    if (summary) {
        const parts = [];
        if (overdue.length) parts.push(overdue.length + " overdue");
        if (upcoming.length) parts.push(upcoming.length + " upcoming");
        if (undatedCount) parts.push(undatedCount + " without a deadline");
        summary.textContent = parts.length ? parts.join(" · ") : "You're all caught up";
        summary.classList.toggle("is-overdue", overdue.length > 0);
    }

    if (overdueSection && overdueContainer) {
        overdueSection.hidden = overdue.length === 0;
        overdueContainer.innerHTML = overdue.slice(0, 3).map(item =>
            renderDashboardAssignmentItem(item.assignment, now, todayKey, true)
        ).join("");
        if (overdue.length > 3) {
            overdueContainer.insertAdjacentHTML("beforeend",
                '<a class="dashboard-assignment-more" href="#assignments">View all ' +
                overdue.length + ' overdue assignments</a>');
        }
    }

    if (!upcoming.length) {
        container.innerHTML = `
            <div class="dashboard-assignment-empty">
                <span aria-hidden="true">${hubIconSvg(overdue.length ? "alert" : "check")}</span>
                <div><strong>${overdue.length ? "No upcoming deadlines" : "You're all caught up"}</strong>
                <p>${overdue.length
                    ? "Focus on the overdue work above, then add your next deadlines."
                    : "New assignment deadlines will appear here when you add them."}</p></div>
            </div>
        `;
        return;
    }

    container.innerHTML = upcoming.map(item =>
        renderDashboardAssignmentItem(item.assignment, now, todayKey)
    ).join("");
}
// ==========================================
// COURSES
// ==========================================

function renderCoursePeriodOptions(selectedPeriodId = "") {
    const select = document.getElementById("course-period");
    const help = document.getElementById("course-period-help");
    if (!select) return;

    if (!academicPeriods.length) {
        select.innerHTML = '<option value="">No academic periods configured</option>';
        select.value = "";
        select.disabled = true;
        select.required = false;
        if (help) help.textContent = "Set up your semesters, trimesters or annual period in Academic Periods first. You can still save this course without a period.";
        return;
    }

    select.disabled = false;
    select.required = true;
    select.innerHTML = '<option value="">Select an academic period</option>' +
        academicPeriods.map(period =>
            '<option value="' + escapeHTML(period.id) + '">' +
            escapeHTML(period.period_name) + ' (' +
            escapeHTML(formatDateOnly(period.start_date)) + ' – ' +
            escapeHTML(formatDateOnly(period.end_date)) + ')</option>'
        ).join("");

    if (selectedPeriodId) select.value = String(selectedPeriodId);
    if (help) help.textContent = "Each course/module belongs to the period in which it is taught.";
}

function renderCourseBrowsePeriodOptions() {
    const select = document.getElementById("course-period-filter");
    if (!select) return;
    const currentValue = coursePeriodFilter;
    const options = academicPeriods.map(period =>
        `<option value="${escapeHTML(period.id)}">${escapeHTML(period.period_name)}</option>`
    ).join("");
    select.innerHTML = '<option value="all">All periods</option>' + options;
    select.value = academicPeriods.some(period => String(period.id) === String(currentValue))
        ? currentValue : "all";
    coursePeriodFilter = select.value;
}

function getAcademicPeriodName(periodId) {
    if (!periodId) return "No period assigned";
    const period = academicPeriods.find(item => String(item.id) === String(periodId));
    return period ? period.period_name : "Period unavailable";
}

async function loadCourses() {
    const client = getSupabaseClient();
    const container = document.getElementById("courses-list");

    if (!client || !container) return;

    try {
        const user = await getCurrentUser();

        const { data, error } = await client
            .from("courses")
            .select("*")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false });

        if (error) throw error;

        studentData.courses = data || [];

        renderCourseBrowsePeriodOptions();
        renderCourses();
        updateStatistics();

    } catch (error) {
        console.error("Error loading courses:", error);

        container.innerHTML = `
            <div class="empty-state">
                <p>Unable to load your courses.</p>
            </div>
        `;
    }
}

let courseSearchQuery = "";
let coursePeriodFilter = "all";
let courseSortMode = "recent";

function renderCourses() {
    const container = document.getElementById("courses-list");
    const count = document.getElementById("course-list-count");
    const summary = document.getElementById("course-filter-summary");
    if (!container) return;

    const allCourses = Array.isArray(studentData.courses) ? studentData.courses : [];
    if (count) count.textContent = allCourses.length;

    const query = courseSearchQuery.trim().toLocaleLowerCase();
    let filteredCourses = allCourses.filter(course => {
        const searchable = [
            course.name, course.subject, course.code, course.instructor,
            getAcademicPeriodName(course.academic_period_id)
        ].filter(Boolean).join(" ").toLocaleLowerCase();
        const matchesSearch = !query || searchable.includes(query);
        const matchesPeriod = coursePeriodFilter === "all" ||
            String(course.academic_period_id || "") === String(coursePeriodFilter);
        return matchesSearch && matchesPeriod;
    });

    if (courseSortMode === "name") {
        filteredCourses.sort((a, b) => String(a.name || "").localeCompare(String(b.name || "")));
    } else if (courseSortMode === "credits") {
        filteredCourses.sort((a, b) => (Number(b.credits) || 0) - (Number(a.credits) || 0));
    } else {
        filteredCourses.sort((a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0));
    }

    if (summary) {
        summary.textContent = allCourses.length === filteredCourses.length
            ? "Your current academic courses."
            : `Showing ${filteredCourses.length} of ${allCourses.length} courses.`;
    }

    if (!allCourses.length) {
        container.innerHTML = `
            <div class="empty-state course-empty-state">
                <span>${hubIconSvg("book")}</span><h3>Your course space is ready</h3>
                <p>Add your first course to organize modules, instructors, credits and academic periods in one place.</p>
                <button type="button" class="primary-button" data-action="add-first-course">+ Add your first course</button>
            </div>`;
        return;
    }

    if (!filteredCourses.length) {
        container.innerHTML = `
            <div class="empty-state course-empty-state">
                <span>${hubIconSvg("search")}</span><h3>No matching courses</h3>
                <p>Try another search term or choose a different academic period.</p>
                <button type="button" class="secondary-button" data-action="clear-course-filters">Clear filters</button>
            </div>`;
        return;
    }

    container.innerHTML = filteredCourses.map(course => {
        const name = escapeHTML(course.name || "Untitled course");
        const credits = Number(course.credits) || 0;
        return `
            <article class="course-card">
                <div class="course-card-topline">
                    <div class="course-card-monogram" aria-hidden="true">${escapeHTML((course.name || "C").trim().charAt(0).toUpperCase())}</div>
                    <span class="course-credit-badge">${escapeHTML(credits)} ${credits === 1 ? "credit" : "credits"}</span>
                </div>
                <div class="course-card-main">
                    <p class="course-card-subject">${escapeHTML(course.subject || "Subject not specified")}</p>
                    <h3>${name}</h3>
                    <p class="course-card-code">${escapeHTML(course.code || "No course code")}</p>
                </div>
                <div class="course-card-details">
                    <div><span aria-hidden="true">${hubIconSvg("calendar")}</span><span>${escapeHTML(getAcademicPeriodName(course.academic_period_id))}</span></div>
                    <div><span aria-hidden="true">♙</span><span>${escapeHTML(course.instructor || "Instructor not specified")}</span></div>
                </div>
                <div class="course-actions">
                    <button type="button" class="secondary-button edit-course" data-id="${escapeHTML(course.id)}">Edit course</button>
                    <button type="button" class="secondary-button delete-course" data-id="${escapeHTML(course.id)}" aria-label="Delete ${name}">Delete</button>
                </div>
            </article>`;
    }).join("");
}

function initializeCourseForm() {
    const form = document.getElementById("course-form");
    const addButton = document.getElementById("add-course-button");
    const cancelButton = document.getElementById("cancel-course-button");
    const container = document.getElementById("courses-list");

    if (!form) return;

    const searchInput = document.getElementById("course-search");
    const periodFilter = document.getElementById("course-period-filter");
    const sortSelect = document.getElementById("course-sort");

    searchInput?.addEventListener("input", () => {
        courseSearchQuery = searchInput.value;
        renderCourses();
    });
    periodFilter?.addEventListener("change", () => {
        coursePeriodFilter = periodFilter.value;
        renderCourses();
    });
    sortSelect?.addEventListener("change", () => {
        courseSortMode = sortSelect.value;
        renderCourses();
    });

    container?.addEventListener("click", event => {
        const action = event.target.closest("[data-action]")?.dataset.action;
        if (action === "add-first-course") addButton?.click();
        if (action === "clear-course-filters") {
            courseSearchQuery = "";
            coursePeriodFilter = "all";
            if (searchInput) searchInput.value = "";
            if (periodFilter) periodFilter.value = "all";
            renderCourses();
        }
    });

    if (addButton) {
        addButton.addEventListener("click", () => {
            form.reset();
            renderCoursePeriodOptions();

            document.getElementById("course-id").value = "";

            const title = document.getElementById("course-form-title");

            if (title) title.textContent = "Add a Course";

            form.hidden = false;
            form.scrollIntoView({ behavior: "smooth" });
        });
    }

    if (cancelButton) {
        cancelButton.addEventListener("click", () => {
            form.hidden = true;
            form.reset();
        });
    }

    form.addEventListener("submit", saveCourse);

    if (container) {
        container.addEventListener("click", async event => {
            const editButton = event.target.closest(".edit-course");
            const deleteButton = event.target.closest(".delete-course");

            if (editButton) {
                editCourse(editButton.dataset.id);
            }

            if (deleteButton) {
                await deleteCourse(deleteButton.dataset.id);
            }
        });
    }
}

async function saveCourse(event) {
    event.preventDefault();

    const client = getSupabaseClient();
    const form = document.getElementById("course-form");
    const message = document.getElementById("course-message");
    const button = document.getElementById("save-course-button");

    if (!client) return;

    const name = document.getElementById("course-name").value.trim();

    if (!name) {
        showMessage(message, "Please enter a course name.", "error");
        return;
    }

    const courseId = document.getElementById("course-id").value;

    const course = {
        name,
        code: document.getElementById("course-code").value.trim() || null,
        instructor: document.getElementById("course-instructor").value.trim() || null,
        credits: Number(document.getElementById("course-credits").value) || 0,
        subject: document.getElementById("course-subject").value.trim() || null,
        academic_period_id: document.getElementById("course-period").value || null
    };

    if (button) {
        button.disabled = true;
        button.textContent = "Saving...";
    }

    try {
        const user = await getCurrentUser();

        let query;

        if (courseId) {
            query = client
                .from("courses")
                .update(course)
                .eq("id", courseId)
                .eq("user_id", user.id);
        } else {
            query = client
                .from("courses")
                .insert({
                    ...course,
                    user_id: user.id
                });
        }

        const { error } = await query;

        if (error) throw error;

        showMessage(message, "Course saved successfully.");

        form.reset();
        form.hidden = true;

        await loadCourses();

    } catch (error) {
        console.error("Error saving course:", error);
        showMessage(message, error.message, "error");

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Save Course";
        }
    }
}

function editCourse(courseId) {
    const course = studentData.courses.find(
        item => String(item.id) === String(courseId)
    );

    if (!course) return;

    document.getElementById("course-id").value = course.id;
    document.getElementById("course-name").value = course.name || "";
    document.getElementById("course-subject").value = course.subject || "";
    renderCoursePeriodOptions(course.academic_period_id || "");
    document.getElementById("course-code").value = course.code || "";
    document.getElementById("course-instructor").value = course.instructor || "";
    document.getElementById("course-credits").value = course.credits ?? "";

    const form = document.getElementById("course-form");
    const title = document.getElementById("course-form-title");

    if (title) title.textContent = "Edit Course";

    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth" });
}

async function deleteCourse(courseId) {
    if (!confirm("Are you sure you want to delete this course?")) {
        return;
    }

    const client = getSupabaseClient();

    try {
        const user = await getCurrentUser();

        const { error } = await client
            .from("courses")
            .delete()
            .eq("id", courseId)
            .eq("user_id", user.id);

        if (error) throw error;

        await loadCourses();

        showMessage(
            document.getElementById("course-message"),
            "Course deleted successfully."
        );

    } catch (error) {
        console.error("Error deleting course:", error);

        showMessage(
            document.getElementById("course-message"),
            error.message,
            "error"
        );
    }
}


// ==========================================
// ASSIGNMENTS
// ==========================================

function getCourseName(courseId) {
    if (!courseId) return "General";
    const course = studentData.courses.find(item => String(item.id) === String(courseId));
    return course ? course.name : "Course unavailable";
}

async function loadAssignments() {
    const client = getSupabaseClient();
    const container = document.getElementById("assignments-list");
    if (!client || !container) return;

    try {
        const user = await getCurrentUser();
        const { data, error } = await client
            .from("assignments")
            .select("*")
            .eq("user_id", user.id)
            .order("due_date", { ascending: true, nullsFirst: false });

        if (error) throw error;
        studentData.assignments = data || [];
        renderAssignments();
        displayUpcomingAssignments();
        updateStatistics();
        renderAnalytics();
        await renderCalendar();
    } catch (error) {
        console.error("Error loading assignments:", error);
        container.innerHTML = `
            <div class="empty-state">
                <p>Unable to load your assignments.</p>
                <span>${escapeHTML(error.message)}</span>
            </div>
        `;
    }
}

function getAssignmentDeadlineState(assignment, now = new Date()) {
    if (assignment.completed) return "completed";
    if (!assignment.due_date) return "no-date";

    const due = new Date(assignment.due_date);
    if (Number.isNaN(due.getTime())) return "no-date";
    if (due < now) return "overdue";

    const daysRemaining = (due.getTime() - now.getTime()) / 86400000;
    return daysRemaining <= 7 ? "soon" : "upcoming";
}

function renderAssignments() {
    const container = document.getElementById("assignments-list");
    const count = document.getElementById("assignment-list-count");
    if (!container) return;

    const assignments = Array.isArray(studentData.assignments) ? studentData.assignments : [];
    const now = new Date();
    const open = assignments.filter(item => !item.completed);
    const overdue = open.filter(item => getAssignmentDeadlineState(item, now) === "overdue");
    const soon = open.filter(item => getAssignmentDeadlineState(item, now) === "soon");
    const completed = assignments.filter(item => item.completed);
    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    setText("assignment-open-count", open.length);
    setText("assignment-soon-count", soon.length);
    setText("assignment-overdue-count", overdue.length);
    setText("assignment-completed-count", completed.length);
    if (count) count.textContent = assignments.length;

    const search = (document.getElementById("assignment-search")?.value || "").trim().toLowerCase();
    const status = document.getElementById("assignment-status-filter")?.value || "all";
    const sort = document.getElementById("assignment-sort")?.value || "due";

    let visible = assignments.filter(item => {
        const state = getAssignmentDeadlineState(item, now);
        const searchable = [item.title, item.description, getCourseName(item.course_id)]
            .filter(Boolean).join(" ").toLowerCase();
        const matchesSearch = !search || searchable.includes(search);
        const matchesStatus =
            status === "all" ||
            (status === "open" && !item.completed) ||
            (status === "completed" && item.completed) ||
            (status === "overdue" && state === "overdue") ||
            (status === "soon" && state === "soon") ||
            (status === "no-date" && state === "no-date");
        return matchesSearch && matchesStatus;
    });

    visible.sort((a, b) => {
        if (sort === "title") return String(a.title || "").localeCompare(String(b.title || ""));
        if (sort === "recent") return new Date(b.created_at || 0) - new Date(a.created_at || 0);
        const stateOrder = { overdue: 0, soon: 1, upcoming: 2, "no-date": 3, completed: 4 };
        const aState = getAssignmentDeadlineState(a, now);
        const bState = getAssignmentDeadlineState(b, now);
        if (stateOrder[aState] !== stateOrder[bState]) return stateOrder[aState] - stateOrder[bState];
        return new Date(a.due_date || "9999-12-31") - new Date(b.due_date || "9999-12-31");
    });

    const summary = document.getElementById("assignment-filter-summary");
    if (summary) {
        summary.textContent = search || status !== "all"
            ? `Showing ${visible.length} of ${assignments.length} assignments.`
            : `${open.length} still open · ${completed.length} completed.`;
    }

    if (!assignments.length) {
        container.innerHTML = `
            <div class="assignment-empty-state">
                <span>${hubIconSvg("check")}</span><h3>Your assignment list is clear</h3>
                <p>Add coursework, project submissions and other academic deadlines here.</p>
                <button type="button" class="primary-button" id="assignment-empty-add">+ Add your first assignment</button>
            </div>`;
        const emptyAdd = document.getElementById("assignment-empty-add");
        if (emptyAdd) emptyAdd.addEventListener("click", () => document.getElementById("add-assignment-button")?.click());
        return;
    }

    if (!visible.length) {
        container.innerHTML = `
            <div class="assignment-empty-state">
                <span>${hubIconSvg("search")}</span><h3>No matching assignments</h3>
                <p>Try another search or change the selected status filter.</p>
                <button type="button" class="secondary-button" id="assignment-clear-filters">Clear filters</button>
            </div>`;
        document.getElementById("assignment-clear-filters")?.addEventListener("click", () => {
            const searchInput = document.getElementById("assignment-search");
            const statusSelect = document.getElementById("assignment-status-filter");
            if (searchInput) searchInput.value = "";
            if (statusSelect) statusSelect.value = "all";
            renderAssignments();
        });
        return;
    }

    container.innerHTML = visible.map(assignment => {
        const state = getAssignmentDeadlineState(assignment, now);
        const statusLabel = {
            completed: "Completed", overdue: "Overdue", soon: "Due soon",
            upcoming: "Upcoming", "no-date": "No deadline"
        }[state];
        const deadlineLabel = assignment.due_date
            ? formatDateTime(assignment.due_date)
            : "No due date set";
        const deadlineIcon = state === "overdue" ? "alert" : state === "soon" ? "clock" : "calendar";

        return `
            <article class="assignment-card assignment-card-enhanced ${assignment.completed ? "is-completed" : ""} state-${state}">
                <div class="assignment-card-main">
                    <div class="assignment-card-title">
                        <div class="assignment-title-copy"><h3>${escapeHTML(assignment.title)}</h3><p class="assignment-course">${escapeHTML(getCourseName(assignment.course_id))}</p></div>
                        <span class="assignment-status ${state}">${statusLabel}</span>
                    </div>
                    ${assignment.description ? `<p class="assignment-description">${escapeHTML(assignment.description)}</p>` : ""}
                    <p class="assignment-deadline assignment-deadline-enhanced"><span aria-hidden="true">${hubIconSvg(deadlineIcon)}</span><span>Due: ${escapeHTML(deadlineLabel)}</span></p>
                </div>
                <div class="assignment-card-actions">
                    <button type="button" class="secondary-button toggle-assignment" data-id="${escapeHTML(assignment.id)}">${assignment.completed ? "Reopen" : "Mark complete"}</button>
                    <button type="button" class="secondary-button edit-assignment" data-id="${escapeHTML(assignment.id)}">Edit</button>
                    <button type="button" class="secondary-button delete-assignment" data-id="${escapeHTML(assignment.id)}">Delete</button>
                </div>
            </article>`;
    }).join("");
}

function initializeAssignmentForm() {
    const form = document.getElementById("assignment-form");
    const addButton = document.getElementById("add-assignment-button");
    const cancelButton = document.getElementById("cancel-assignment-button");
    const container = document.getElementById("assignments-list");
    if (!form) return;

    populateAssignmentCourses();

    ["assignment-search", "assignment-status-filter", "assignment-sort"].forEach(id => {
        const control = document.getElementById(id);
        if (control) control.addEventListener(id === "assignment-search" ? "input" : "change", renderAssignments);
    });

    if (addButton) {
        addButton.addEventListener("click", () => {
            form.reset();
            document.getElementById("assignment-id").value = "";
            const heading = document.getElementById("assignment-form-title");
            if (heading) heading.textContent = "Add an Assignment";
            form.hidden = false;
            form.scrollIntoView({ behavior: "smooth", block: "start" });
        });
    }

    if (cancelButton) {
        cancelButton.addEventListener("click", () => {
            form.reset();
            form.hidden = true;
        });
    }

    form.addEventListener("submit", saveAssignment);

    if (container) {
        container.addEventListener("click", async event => {
            const edit = event.target.closest(".edit-assignment");
            const remove = event.target.closest(".delete-assignment");
            const toggle = event.target.closest(".toggle-assignment");
            if (edit) editAssignment(edit.dataset.id);
            if (remove) await deleteAssignment(remove.dataset.id);
            if (toggle) await toggleAssignment(toggle.dataset.id);
        });
    }
}

function populateAssignmentCourses() {
    const select = document.getElementById("assignment-course");
    if (!select) return;

    const selected = select.value;
    select.innerHTML = '<option value="">General / No course</option>' +
        studentData.courses.map(course =>
            `<option value="${escapeHTML(course.id)}">${escapeHTML(course.name)}</option>`
        ).join("");
    if (selected) select.value = selected;
}

async function saveAssignment(event) {
    event.preventDefault();
    const client = getSupabaseClient();
    const form = document.getElementById("assignment-form");
    const message = document.getElementById("assignment-message");
    const button = document.getElementById("save-assignment-button");
    if (!client) return;

    const title = document.getElementById("assignment-title").value.trim();
    if (!title) {
        showMessage(message, "Please enter an assignment title.", "error");
        return;
    }

    const dueValue = document.getElementById("assignment-due-date").value;
    const assignmentId = document.getElementById("assignment-id").value;
    const assignment = {
        title,
        description: document.getElementById("assignment-description").value.trim() || null,
        course_id: document.getElementById("assignment-course").value || null,
        due_date: dueValue ? new Date(dueValue).toISOString() : null
    };

    if (button) {
        button.disabled = true;
        button.textContent = "Saving...";
    }

    try {
        const user = await getCurrentUser();
        let query;

        if (assignmentId) {
            query = client.from("assignments").update(assignment)
                .eq("id", assignmentId).eq("user_id", user.id);
        } else {
            query = client.from("assignments").insert({ ...assignment, user_id: user.id });
        }

        const { error } = await query;
        if (error) throw error;

        showMessage(message, "Assignment saved successfully.");
        form.reset();
        form.hidden = true;
        document.getElementById("assignment-id").value = "";
        await loadAssignments();
    } catch (error) {
        console.error("Error saving assignment:", error);
        showMessage(message, error.message || "Unable to save assignment.", "error");
    } finally {
        if (button) {
        button.disabled = false;
        button.textContent = "Save Assignment";
        }
    }
}

function editAssignment(assignmentId) {
    const assignment = studentData.assignments.find(item => String(item.id) === String(assignmentId));
    if (!assignment) return;

    document.getElementById("assignment-id").value = assignment.id;
    document.getElementById("assignment-title").value = assignment.title || "";
    document.getElementById("assignment-description").value = assignment.description || "";
    document.getElementById("assignment-course").value = assignment.course_id || "";

    const dueInput = document.getElementById("assignment-due-date");
    if (dueInput) {
        dueInput.value = assignment.due_date
            ? new Date(new Date(assignment.due_date).getTime() - new Date(assignment.due_date).getTimezoneOffset() * 60000).toISOString().slice(0, 16)
            : "";
    }

    const form = document.getElementById("assignment-form");
    const heading = document.getElementById("assignment-form-title");
    if (heading) heading.textContent = "Edit Assignment";
    form.hidden = false;
    form.scrollIntoView({ behavior: "smooth", block: "start" });
}

async function toggleAssignment(assignmentId) {
    const assignment = studentData.assignments.find(item => String(item.id) === String(assignmentId));
    if (!assignment) return;

    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("assignments")
            .update({ completed: !assignment.completed })
            .eq("id", assignmentId).eq("user_id", user.id);
        if (error) throw error;
        await loadAssignments();
    } catch (error) {
        console.error("Error updating assignment:", error);
        showMessage(document.getElementById("assignment-message"), error.message, "error");
    }
}

async function deleteAssignment(assignmentId) {
    if (!confirm("Delete this assignment?")) return;

    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("assignments")
            .delete().eq("id", assignmentId).eq("user_id", user.id);
        if (error) throw error;
        await loadAssignments();
        showMessage(document.getElementById("assignment-message"), "Assignment deleted.");
    } catch (error) {
        console.error("Error deleting assignment:", error);
        showMessage(document.getElementById("assignment-message"), error.message, "error");
    }
}

// ==========================================
// NOTIFICATION ELEMENTS
// ==========================================

function getNotificationElements() {
    return {
        email: document.getElementById("notification-email"),
        browser: document.getElementById("notification-browser"),
        sms: document.getElementById("notification-sms"),
        whatsapp: document.getElementById("notification-whatsapp"),
        timezone: document.getElementById("notification-timezone"),
        saveButton: document.getElementById("save-notification-settings"),
        permissionButton: document.getElementById("browser-permission-button"),
        message: document.getElementById("notification-message"),
        history: document.getElementById("notification-history-list"),
        testButton: document.getElementById("test-browser-notification"),
        refreshHistoryButton: document.getElementById("refresh-notification-history"),
        statusTitle: document.getElementById("notification-status-title"),
        statusDescription: document.getElementById("notification-status-description"),
        statusPill: document.getElementById("notification-status-pill"),
        channelStatus: document.getElementById("browser-channel-status")
    };
}

function showNotificationMessage(message, type = "info") {
    const element = getNotificationElements().message;

    if (!element) return;

    element.textContent = message;

    if (type === "success") {
        element.style.color = "#65c9a5";
    } else if (type === "error") {
        element.style.color = "#fca5a5";
    } else {
        element.style.color = "#a9b6c5";
    }
}

// ==========================================
// LOAD NOTIFICATION PREFERENCES
// ==========================================

async function loadNotificationSettings() {
    const client = getSupabaseClient();

    if (!client) return;

    try {
        const user = await getCurrentUser();

        const { data, error } = await client
            .from("notification_preferences")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) throw error;

        applyNotificationPreferences(
            data || defaultNotificationPreferences
        );

        await loadNotificationHistory();

        updateBrowserPermissionButton();
        if (data?.browser_enabled && "Notification" in window && Notification.permission === "granted") {
            startAcademicReminderChecks();
        }

    } catch (error) {
        console.error("Error loading notification settings:", error);

        showNotificationMessage(
            "Could not load your notification settings.",
            "error"
        );
    }
}

function applyNotificationPreferences(preferences) {
    const elements = getNotificationElements();

    if (elements.email) {
        elements.email.checked = false;
        elements.email.disabled = true;
    }

    if (elements.browser) {
        elements.browser.checked = preferences.browser_enabled;
    }

    if (elements.sms) {
        elements.sms.checked = false;
        elements.sms.disabled = true;
    }

    if (elements.whatsapp) {
        elements.whatsapp.checked = false;
        elements.whatsapp.disabled = true;
    }

    if (elements.timezone) {
        elements.timezone.value =
            preferences.timezone || "Africa/Casablanca";
    }

    const reminderDays = Array.isArray(preferences.reminder_days)
        ? preferences.reminder_days
        : [7, 3, 1, 0];

    document.querySelectorAll('input[name="reminder-days"]').forEach(
        checkbox => {
            checkbox.checked = reminderDays.includes(
                Number(checkbox.value)
            );
        }
    );
}

// ==========================================
// SAVE NOTIFICATION PREFERENCES
// ==========================================

function collectNotificationPreferences() {
    const elements = getNotificationElements();

    const reminderDays = Array.from(
        document.querySelectorAll(
            'input[name="reminder-days"]:checked'
        )
    ).map(checkbox => Number(checkbox.value));

    return {
        email_enabled: false,
        browser_enabled: elements.browser?.checked ?? true,
        sms_enabled: false,
        whatsapp_enabled: false,
        reminder_days: reminderDays,
        timezone: elements.timezone?.value || "Africa/Casablanca"
    };
}

async function saveNotificationSettings() {
    const client = getSupabaseClient();
    const elements = getNotificationElements();

    if (!client) {
        showNotificationMessage("Supabase is unavailable.", "error");
        return;
    }

    const preferences = collectNotificationPreferences();

    const anyChannelEnabled =
        preferences.email_enabled ||
        preferences.browser_enabled ||
        preferences.sms_enabled ||
        preferences.whatsapp_enabled;

    if (anyChannelEnabled && preferences.reminder_days.length === 0) {
        showNotificationMessage(
            "Select at least one reminder interval.",
            "error"
        );
        return;
    }

    if (
        preferences.browser_enabled &&
        "Notification" in window &&
        Notification.permission === "denied"
    ) {
        showNotificationMessage(
            "Browser notifications are blocked in your browser settings.",
            "error"
        );
        return;
    }

    const button = elements.saveButton;

    if (button) {
        button.disabled = true;
        button.textContent = "Saving...";
    }

    try {
        const user = await getCurrentUser();

        const { error } = await client
            .from("notification_preferences")
            .upsert(
                {
                    user_id: user.id,
                    ...preferences,
                    updated_at: new Date().toISOString()
                },
                {
                    onConflict: "user_id"
                }
            );

        if (error) throw error;

        showNotificationMessage(
            "Your notification preferences have been saved.",
            "success"
        );
        if (preferences.browser_enabled && "Notification" in window && Notification.permission === "granted") {
            startAcademicReminderChecks();
        }

    } catch (error) {
        console.error("Error saving preferences:", error);

        showNotificationMessage(
            error.message || "Unable to save preferences.",
            "error"
        );

    } finally {
        if (button) {
            button.disabled = false;
            button.textContent = "Save Notification Preferences";
        }
    }
}

// ==========================================
// BROWSER NOTIFICATIONS
// ==========================================

function updateBrowserPermissionButton() {
    const elements = getNotificationElements();
    const button = elements.permissionButton;
    if (!button) return;
    if (!("Notification" in window)) {
        button.textContent = "Not supported";
        button.disabled = true;
        if (elements.channelStatus) elements.channelStatus.textContent = "This browser does not support notifications.";
        if (elements.statusTitle) elements.statusTitle.textContent = "Browser notifications are not supported";
        if (elements.statusDescription) elements.statusDescription.textContent = "Try a recent browser that supports desktop notifications.";
        if (elements.statusPill) elements.statusPill.textContent = "Unsupported";
        return;
    }
    const permission = Notification.permission;
    const enabled = Boolean(elements.browser?.checked);
    if (elements.channelStatus) elements.channelStatus.textContent = ({granted:"Permission granted",denied:"Blocked in browser settings",default:"Permission not granted"})[permission];
    button.textContent = permission === "granted" ? "Permission enabled" : permission === "denied" ? "Blocked in settings" : "Enable browser notifications";
    button.disabled = permission !== "default";
    if (!elements.statusTitle || !elements.statusDescription || !elements.statusPill) return;
    if (!enabled) {
        elements.statusTitle.textContent = "Browser reminders are turned off";
        elements.statusDescription.textContent = "Turn on browser reminders and save your preferences to receive reminders.";
        elements.statusPill.textContent = "Off";
    } else if (permission === "granted") {
        elements.statusTitle.textContent = "Browser reminders are ready";
        elements.statusDescription.textContent = "Permission is granted. Reminders are checked while Student Hub is open.";
        elements.statusPill.textContent = "Enabled";
    } else if (permission === "denied") {
        elements.statusTitle.textContent = "Browser notifications are blocked";
        elements.statusDescription.textContent = "Allow notifications for this site in your browser settings, then return here.";
        elements.statusPill.textContent = "Blocked";
    } else {
        elements.statusTitle.textContent = "Allow browser notifications to get started";
        elements.statusDescription.textContent = "Enable permission in your browser, then save your preferences.";
        elements.statusPill.textContent = "Action needed";
    }
}

async function requestBrowserPermission() {
    if (!("Notification" in window)) {
        showNotificationMessage("Your browser does not support notifications.", "error");
        updateBrowserPermissionButton();
        return;
    }
    if (Notification.permission === "denied") {
        showNotificationMessage("Notifications are blocked for this site. Change the site permission in your browser settings, then reload Student Hub.", "error");
        return;
    }
    try {
        const permission = await Notification.requestPermission();
        updateBrowserPermissionButton();
        if (permission === "granted") {
            showNotificationMessage("Browser notification permission granted. Save your preferences to activate reminders.", "success");
        } else {
            showNotificationMessage("Browser notification permission was not granted.", "error");
        }
    } catch (error) {
        console.error("Browser permission error:", error);
        showNotificationMessage("Could not request browser notification permission.", "error");
    }
}

async function sendTestBrowserNotification() {
    if (!("Notification" in window)) {
        showNotificationMessage("This browser does not support notifications.", "error");
        return;
    }
    if (Notification.permission !== "granted") {
        showNotificationMessage("Enable browser notification permission first.", "error");
        updateBrowserPermissionButton();
        return;
    }
    const button = getNotificationElements().testButton;
    if (button) { button.disabled = true; button.textContent = "Sending…"; }
    try {
        new Notification("Student Hub — Test notification", {
            body: "Your browser is able to display Student Hub notifications.",
            tag: "student-hub-test-" + Date.now()
        });
        showNotificationMessage("Test notification sent. Check your browser or device notification area.", "success");
    } catch (error) {
        console.error("Test notification failed:", error);
        showNotificationMessage("The browser could not display the test notification. Check browser and operating-system notification settings.", "error");
    } finally {
        if (button) { button.disabled = false; button.textContent = "Send test"; }
    }
}

// Browser reminders are checked while the dashboard is open.
let academicReminderTimer = null;
function localDateKey(date) {
    return [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
}
async function checkAcademicReminders() {
    if (!("Notification" in window) || Notification.permission !== "granted") return;
    const client=getSupabaseClient(); if(!client)return;
    try {
        const user=await getCurrentUser();
        const {data:prefs,error:prefsError}=await client.from("notification_preferences").select("*").eq("user_id",user.id).maybeSingle();
        if(prefsError)throw prefsError;
        const settings=prefs||defaultNotificationPreferences;
        if(!settings.browser_enabled)return;
        const daysSelected=Array.isArray(settings.reminder_days)?settings.reminder_days:[7,3,1,0];
        const now=new Date(),today=new Date(now.getFullYear(),now.getMonth(),now.getDate());
        const [assignments,exams]=await Promise.all([
            client.from("assignments").select("id,title,due_date,completed").eq("user_id",user.id).eq("completed",false).not("due_date","is",null),
            client.from("exams").select("id,title,exam_date").eq("user_id",user.id).not("exam_date","is",null)
        ]);
        if(assignments.error)throw assignments.error;
        if(exams.error)throw exams.error;
        const events=[
            ...(assignments.data||[]).map(x=>({id:x.id,title:x.title,date:x.due_date,type:"Assignment"})),
            ...(exams.data||[]).map(x=>({id:x.id,title:x.title,date:x.exam_date,type:"Exam"}))
        ];
        for(const event of events){
            const dueDate = new Date(event.date);
            if (Number.isNaN(dueDate.getTime()) || dueDate < now) continue;
            const dueKey = calendarDateKey(dueDate);
            const dueDay = dateKeyToDayNumber(dueKey);
            const todayDay = dateKeyToDayNumber(localDateKey(today));
            if (dueDay === null || todayDay === null) continue;
            const days = dueDay - todayDay;
            if(days<0||!daysSelected.includes(days))continue;
            const eventType = event.type.toLowerCase();
            const eventId = String(event.id) + ":" + days + ":" + localDateKey(today);
            const {data:existing,error:checkError}=await client.from("notification_logs")
                .select("id")
                .eq("user_id",user.id)
                .eq("event_type",eventType)
                .eq("event_id",eventId)
                .eq("channel","browser")
                .limit(1);
            if(checkError)throw checkError;
            if(existing&&existing.length)continue;
            const body=event.type+" reminder: "+event.title+(days===0?" is due today.":" is due in "+days+" day"+(days===1?"":"s")+".");
            const {error:logError}=await client.from("notification_logs").insert({
                user_id:user.id,
                event_type:eventType,
                event_id:eventId,
                channel:"browser",
                // Keep the reminder's scheduled timestamp stable for this
                // user, event, reminder offset, and local calendar day. The
                // database's unique index can then prevent duplicate sends
                // from two tabs checking at the same time.
                scheduled_for:new Date(localDateKey(today) + "T00:00:00Z").toISOString(),
                sent_at:now.toISOString(),
                status:"sent"
            });
            if(logError){console.warn("Could not save reminder history:",logError.message);continue;}
            try{new Notification("Student Hub",{body,tag:"student-hub:"+eventType+":"+eventId});}
            catch(notificationError){console.warn("Could not display browser reminder:",notificationError);}
        }
        await loadNotificationHistory();
    } catch(error) {
        console.warn("Academic reminder check failed:",error.message);
    }
}
function startAcademicReminderChecks() {
    if(academicReminderTimer!==null)clearInterval(academicReminderTimer);
    checkAcademicReminders();
    academicReminderTimer=window.setInterval(checkAcademicReminders,60000);
}

// ==========================================
// NOTIFICATION HISTORY
// ==========================================

let notificationHistoryLogs = [];
let activeNotificationHistoryFilter = "all";
async function loadNotificationHistory() {
    const client = getSupabaseClient();
    const elements = getNotificationElements();
    if (!client || !elements.history) return;
    try {
        const user = await getCurrentUser();
        const { data, error } = await client.from("notification_logs")
            .select("event_type, event_id, channel, scheduled_for, sent_at, status, error_message, created_at")
            .eq("user_id", user.id).order("created_at", { ascending: false }).limit(50);
        if (error) throw error;
        notificationHistoryLogs = data || [];
        updateNotificationOverview();
        displayNotificationHistory(notificationHistoryLogs);
    } catch (error) {
        console.error("Error loading notification history:", error);
        elements.history.innerHTML = '<div class="notification-history-empty"><strong>Unable to load notification history</strong><p>Please try refreshing in a moment.</p></div>';
    }
}
function updateNotificationOverview() {
    const permission = "Notification" in window ? Notification.permission : "unsupported";
    const enabled = Boolean(getNotificationElements().browser?.checked);
    const status = !enabled ? "Off" : permission === "granted" ? "Ready" : permission === "denied" ? "Blocked" : permission === "unsupported" ? "Unsupported" : "Set up";
    const now = Date.now(), weekAgo = now - 7 * 86400000;
    const sent = notificationHistoryLogs.filter(log => String(log.status).toLowerCase() === "sent");
    const failed = notificationHistoryLogs.filter(log => String(log.status).toLowerCase() === "failed");
    const week = notificationHistoryLogs.filter(log => {
        const date = new Date(log.created_at || log.sent_at || log.scheduled_for || 0).getTime();
        return Number.isFinite(date) && date >= weekAgo;
    });
    const set = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = String(value); };
    set("notification-stat-browser", status);
    set("notification-stat-sent", sent.length);
    set("notification-stat-week", week.length);
    set("notification-stat-failed", failed.length);
}
function displayNotificationHistory(logs) {
    const container = getNotificationElements().history;
    if (!container) return;
    const filtered = activeNotificationHistoryFilter === "all" ? logs : logs.filter(log => String(log.status || "pending").toLowerCase() === activeNotificationHistoryFilter);
    const count = document.getElementById("notification-history-count");
    if (count) count.textContent = filtered.length + " of " + logs.length + " activities";
    if (!filtered.length) {
        const message = logs.length ? "There are no " + activeNotificationHistoryFilter + " notifications in this activity list." : "Academic reminders sent by Student Hub will appear here.";
        container.innerHTML = '<div class="notification-history-empty"><span aria-hidden="true">' + hubIconSvg('bell') + '</span><strong>' + (logs.length ? "Nothing to show" : "No notification activity yet") + '</strong><p>' + escapeHTML(message) + '</p></div>';
        return;
    }
    const statusLabels = { sent: "Sent", pending: "Pending", failed: "Failed" };
    container.innerHTML = filtered.map(log => {
        const status = String(log.status || "pending").toLowerCase();
        const legacyParts = String(log.event_type || "").split(":");
        const eventType = legacyParts[0];
        const eventIdParts = String(log.event_id || "").split(":");
        const type = eventType === "exam" ? "Exam reminder" : eventType === "assignment" ? "Assignment reminder" : "Notification";
        const days = Number(legacyParts.length >= 4 ? legacyParts[2] : eventIdParts[1]);
        const hasReminderTiming = legacyParts.length >= 4 || eventIdParts.length >= 3;
        const timing = hasReminderTiming && Number.isFinite(days) ? (days === 0 ? "Due today" : days + " day" + (days === 1 ? "" : "s") + " before due date") : "Academic reminder";
        const icon = eventType === "exam" ? "clock" : eventType === "assignment" ? "check" : "bell";
        return '<article class="notification-history-item"><span class="notification-history-icon" aria-hidden="true">' + hubIconSvg(icon) + '</span><div class="notification-history-copy"><strong>' + escapeHTML(type) + '</strong><span>' + escapeHTML(timing) + ' · ' + escapeHTML(log.channel || "Unknown channel") + '</span>' + (log.error_message ? '<small>' + escapeHTML(log.error_message) + '</small>' : '') + '</div><div class="notification-history-meta"><span class="notification-history-status status-' + escapeHTML(status) + '">' + escapeHTML(statusLabels[status] || status) + '</span><time>' + escapeHTML(formatDateTime(log.sent_at || log.scheduled_for || log.created_at)) + '</time></div></article>';
    }).join("");
}
// ==========================================
// NOTIFICATION EVENT LISTENERS
// ==========================================

function initializeNotificationSettings() {
    const elements = getNotificationElements();
    if (elements.saveButton) elements.saveButton.addEventListener("click", saveNotificationSettings);
    if (elements.permissionButton) elements.permissionButton.addEventListener("click", requestBrowserPermission);
    if (elements.testButton) elements.testButton.addEventListener("click", sendTestBrowserNotification);
    if (elements.refreshHistoryButton) {
        elements.refreshHistoryButton.addEventListener("click", async () => {
            elements.refreshHistoryButton.disabled = true;
            elements.refreshHistoryButton.textContent = "Refreshing…";
            await loadNotificationHistory();
            elements.refreshHistoryButton.disabled = false;
            elements.refreshHistoryButton.textContent = "Refresh";
        });
    }
    document.querySelectorAll("[data-notification-filter]").forEach(button => button.addEventListener("click", () => {
        activeNotificationHistoryFilter = button.dataset.notificationFilter;
        document.querySelectorAll("[data-notification-filter]").forEach(item => {
            const active = item === button;
            item.classList.toggle("active", active);
            item.setAttribute("aria-pressed", String(active));
        });
        displayNotificationHistory(notificationHistoryLogs);
    }));
    if (elements.browser) elements.browser.addEventListener("change", () => { updateBrowserPermissionButton(); updateNotificationOverview(); });
    updateBrowserPermissionButton();
}

// ==========================================
// CALENDAR
// ==========================================


let calendarDate = new Date();
let calendarEventsCache = [];
let activeCalendarFilter = "all";
let selectedCalendarDate = "";
function calendarDateKey(value) {
    if (!value) return "";
    // Date-only values must stay on the same calendar day; timestamps use local time.
    if (/^\d{4}-\d{2}-\d{2}$/.test(String(value))) return String(value);
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
}

async function loadCalendarEvents() {
    const client = getSupabaseClient();
    if (!client) return [];
    const user = await getCurrentUser();
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    const first = new Date(year, month, 1);
    const last = new Date(year, month + 1, 0);
    const nextMonth = new Date(year, month + 1, 1);
    const firstDate = [year, String(month + 1).padStart(2, "0"), "01"].join("-");
    const lastDate = [year, String(month + 1).padStart(2, "0"), String(last.getDate()).padStart(2, "0")].join("-");
    const monthStart = first.toISOString();
    const nextMonthStart = nextMonth.toISOString();

    // Fetch both all-day events (start_date) and timed events (starts_at)
    // within the visible month. The date/time columns are mutually exclusive
    // by the calendar_events database constraint.
    const { data, error } = await client.from("calendar_events").select("*")
        .eq("user_id", user.id)
        .is("deleted_at", null)
        .or("and(start_date.gte." + firstDate + ",start_date.lte." + lastDate + "),and(starts_at.gte." + monthStart + ",starts_at.lt." + nextMonthStart + ")");
    if (error) throw error;

    const events = (data || []).map(item => {
        if (item.all_day) {
            return { ...item, source: "personal", read_only: false, can_edit: true };
        }

        const start = item.starts_at ? new Date(item.starts_at) : null;
        const end = item.ends_at ? new Date(item.ends_at) : null;
        const validStart = start && !Number.isNaN(start.getTime());
        const validEnd = end && !Number.isNaN(end.getTime());
        return {
            ...item,
            start_date: validStart ? calendarDateKey(start) : "",
            source: "personal",
            read_only: false,
            can_edit: false,
            time_label: validStart ? start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
            end_time_label: validEnd ? end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "",
            sort_time: validStart ? String(start.getHours()).padStart(2, "0") + ":" + String(start.getMinutes()).padStart(2, "0") : ""
        };
    }).filter(item => item.start_date >= firstDate && item.start_date <= lastDate);
    const courseTitle = courseId => getCourseName(courseId);
    const timeLabel = value => value ? formatTime(value) : "";

    // Weekly timetable entries become individual class events for each matching day.
    const weekdayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const daysInMonth = last.getDate();
    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateKey = [year, String(month + 1).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
        const weekday = weekdayNames[date.getDay()];
        (studentData.timetable || []).filter(entry => entry.day_of_week === weekday).forEach(entry => {
            const linkedCourse = (studentData.courses || []).find(
                course => String(course.id) === String(entry.course_id)
            );

            // A course linked to a specific academic period is shown only during that period.
            const assignedPeriod = linkedCourse?.academic_period_id
                ? academicPeriods.find(
                    period => String(period.id) === String(linkedCourse.academic_period_id)
                )
                : null;

            // General classes and courses without an assigned period keep the overall
            // academic-year behavior. Courses with an assigned period use its exact dates.
            const isInsideAcademicPeriod = assignedPeriod
                ? dateKey >= assignedPeriod.start_date && dateKey <= assignedPeriod.end_date
                : academicPeriods.length === 0 || academicPeriods.some(period =>
                    dateKey >= period.start_date && dateKey <= period.end_date
                );

            if (!isInsideAcademicPeriod) return;

            events.push({
                id: "timetable:" + entry.id + ":" + dateKey,
                title: entry.title,
                start_date: dateKey,
                event_type: "class",
                source: "timetable",
                read_only: true,
                time_label: timeLabel(entry.start_time),
                end_time_label: timeLabel(entry.end_time),
                sort_time: String(entry.start_time || ""),
                description: [courseTitle(entry.course_id), entry.room ? "Room: " + entry.room : ""].filter(Boolean).join(" · ")
            });
        });
    }

    (studentData.exams || []).forEach(exam => {
        const dateKey = calendarDateKey(exam.exam_date);
        if (!dateKey || dateKey < firstDate || dateKey > lastDate) return;
        const examDate = new Date(exam.exam_date);
        events.push({
            id: "exam:" + exam.id,
            title: exam.title,
            start_date: dateKey,
            event_type: "exam",
            source: "exam",
            read_only: true,
            time_label: Number.isNaN(examDate.getTime()) ? "" : examDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            sort_time: Number.isNaN(examDate.getTime()) ? "" : String(examDate.getHours()).padStart(2, "0") + ":" + String(examDate.getMinutes()).padStart(2, "0"),
            description: [courseTitle(exam.course_id), exam.exam_type || "Exam", exam.location || ""].filter(Boolean).join(" · ")
        });
    });

    (studentData.assignments || []).filter(item => item.completed !== true).forEach(assignment => {
        const dateKey = calendarDateKey(assignment.due_date);
        if (!dateKey || dateKey < firstDate || dateKey > lastDate) return;
        events.push({
            id: "assignment:" + assignment.id,
            title: assignment.title,
            start_date: dateKey,
            event_type: "assignment",
            source: "assignment",
            read_only: true,
            description: courseTitle(assignment.course_id)
        });
    });

    (studySessions || []).forEach(session => {
        const dateKey = calendarDateKey(session.study_date);
        if (!dateKey || dateKey < firstDate || dateKey > lastDate) return;
        events.push({
            id: "study-session:" + session.id,
            title: session.title || "Study session",
            start_date: dateKey,
            event_type: "study",
            source: "study_session",
            read_only: true,
            time_label: timeLabel(session.start_time),
            end_time_label: timeLabel(session.end_time),
            sort_time: String(session.start_time || ""),
            description: [courseTitle(session.course_id), session.is_completed ? "Completed" : "Planned"].filter(Boolean).join(" · ")
        });
    });

    return events.sort((a, b) =>
        String(a.start_date || "").localeCompare(String(b.start_date || "")) ||
        String(a.sort_time || "").localeCompare(String(b.sort_time || "")) ||
        String(a.title || "").localeCompare(String(b.title || ""))
    );
}
function getCalendarCategory(item) {
    if (item.source === "timetable") return "class";
    if (item.source === "exam") return "exam";
    if (item.source === "assignment") return "assignment";
    if (item.source === "study_session") return "study";
    const allowed = ["personal", "study", "deadline", "other", "class", "exam", "assignment"];
    return allowed.includes(String(item.event_type || "").toLowerCase())
        ? String(item.event_type || "").toLowerCase()
        : "other";
}

function getCalendarCategoryLabel(category) {
    return ({
        class: "Classes",
        exam: "Exams",
        assignment: "Assignments",
        study: "Study",
        personal: "Personal",
        deadline: "Deadlines",
        other: "Other"
    })[category] || "Other";
}

function renderCalendarDayDetails(dateKey) {
    if (!dateKey) return "";
    const events = calendarEventsCache.filter(item => item.start_date === dateKey);
    const date = new Date(dateKey + "T00:00:00");
    const heading = date.toLocaleDateString("en-US", {
        weekday: "long", month: "long", day: "numeric", year: "numeric"
    });
    const headingMarkup = '<div class="calendar-details-heading"><h3>' + escapeHTML(heading) + '</h3>' +
        '<span>' + events.length + (events.length === 1 ? ' activity' : ' activities') + '</span></div>';
    if (!events.length) {
        return '<section class="calendar-day-details" aria-live="polite">' +
            headingMarkup + '<p class="calendar-no-activities">Nothing scheduled for this day.</p></section>';
    }

    const timedEvents = events.filter(item => item.time_label).sort((a, b) =>
        String(a.sort_time || "").localeCompare(String(b.sort_time || "")) ||
        String(a.title || "").localeCompare(String(b.title || ""))
    );
    const allDayEvents = events.filter(item => !item.time_label);
    const renderItem = item => {
        const category = getCalendarCategory(item);
        const actions = item.read_only ? "" :
            '<div class="calendar-detail-actions">' +
            (item.can_edit === false ? "" : '<button type="button" data-calendar-action="edit" data-id="' + escapeHTML(item.id) + '">Edit</button>') +
            '<button type="button" data-calendar-action="delete" data-id="' + escapeHTML(item.id) + '">Delete</button></div>';
        const timeRange = item.time_label
            ? '<span class="calendar-detail-time">' + escapeHTML(item.time_label) +
                (item.end_time_label ? ' – ' + escapeHTML(item.end_time_label) : '') + '</span>'
            : '';
        return '<article class="calendar-detail-item calendar-timeline-item calendar-type-border-' + category + '">' +
            '<div class="calendar-detail-item-main">' +
            '<strong>' + escapeHTML(item.title || "Untitled activity") + '</strong>' +
            timeRange +
            (item.description ? '<p>' + escapeHTML(item.description) + '</p>' : '') +
            '</div>' + actions + '</article>';
    };

    const timeline = timedEvents.length
        ? '<section class="calendar-timeline"><h4>Schedule</h4>' +
            timedEvents.map(item =>
                '<div class="calendar-timeline-row"><div class="calendar-timeline-time">' +
                escapeHTML(item.time_label + (item.end_time_label ? ' – ' + item.end_time_label : '')) + '</div><div class="calendar-timeline-track">' +
                renderItem(item) + '</div></div>'
            ).join("") + '</section>'
        : '';
    const allDay = allDayEvents.length
        ? '<section class="calendar-all-day"><h4>All-day activities</h4>' +
            allDayEvents.map(renderItem).join("") + '</section>'
        : '';

    return '<section class="calendar-day-details" aria-live="polite">' +
        headingMarkup + timeline + allDay + '</section>';
}

async function renderCalendar() {
    const container = document.getElementById("calendar-container");
    const heading = document.getElementById("calendar-month");
    if (!container || !heading) return;
    const year = calendarDate.getFullYear();
    const month = calendarDate.getMonth();
    heading.textContent = calendarDate.toLocaleDateString("en-US", { month: "long", year: "numeric" });

    try {
        calendarEventsCache = await loadCalendarEvents();
    } catch (error) {
        console.error("Could not load calendar events:", error);
        showMessage(document.getElementById("calendar-message"), "Could not load events: " + error.message, "error");
        calendarEventsCache = [];
    }

    const todayKey = calendarDateKey(new Date());
    const monthPrefix = [year, String(month + 1).padStart(2, "0")].join("-");
    const monthEvents = calendarEventsCache.filter(item => String(item.start_date || "").startsWith(monthPrefix));
    const upcoming = monthEvents.filter(item => item.start_date >= todayKey);
    const todayEvents = monthEvents.filter(item => item.start_date === todayKey);
    const busyDays = new Set(monthEvents.map(item => item.start_date)).size;
    const setCalendarMetric = (id, value) => { const node = document.getElementById(id); if (node) node.textContent = String(value); };
    setCalendarMetric("calendar-month-total", monthEvents.length);
    setCalendarMetric("calendar-upcoming-total", upcoming.length);
    setCalendarMetric("calendar-today-total", todayEvents.length);
    setCalendarMetric("calendar-busy-total", busyDays);
    const visibleCalendarEvents = activeCalendarFilter === "all"
        ? calendarEventsCache
        : calendarEventsCache.filter(item => getCalendarCategory(item) === activeCalendarFilter);
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    let output = '<div class="calendar-grid">' +
        ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]
            .map(day => '<div class="calendar-day-heading">' + day + '</div>').join("");

    for (let i = 0; i < firstWeekday; i++) output += '<div class="calendar-day empty"></div>';

    for (let day = 1; day <= daysInMonth; day++) {
        const date = [year, String(month + 1).padStart(2, "0"), String(day).padStart(2, "0")].join("-");
        const today = new Date().toDateString() === new Date(year, month, day).toDateString();
        const events = visibleCalendarEvents.filter(item => item.start_date === date);
        const counts = new Map();
        events.forEach(item => {
            const category = getCalendarCategory(item);
            counts.set(category, (counts.get(category) || 0) + 1);
        });
        const summary = ["class", "exam", "assignment", "study", "personal", "deadline", "other"]
            .filter(category => counts.has(category))
            .map(category => '<span class="calendar-day-type calendar-type-' + category + '">' +
                '<span class="calendar-type-dot"></span>' +
                escapeHTML(getCalendarCategoryLabel(category)) +
                '<strong>' + counts.get(category) + '</strong></span>').join("");
        const selected = selectedCalendarDate === date;
        output += '<div class="calendar-day ' + (today ? "today " : "") + (selected ? "selected" : "") +
            (events.length ? " has-events" : "") + '" data-calendar-date="' + date +
            '" role="button" tabindex="0" aria-pressed="' + selected + '" aria-label="' +
            date + ', ' + events.length + (events.length === 1 ? ' activity' : ' activities') + '. Select to view details.">' +
            '<span class="calendar-day-number">' + day + '</span>' +
            (events.length ? '<div class="calendar-day-activity-count">' + events.length +
                (events.length === 1 ? ' activity' : ' activities') + '</div>' : '<span class="calendar-day-empty-label">No activities</span>') +
            '<div class="calendar-day-types">' + summary + '</div></div>';
    }

    output += '</div>';
    if (selectedCalendarDate && selectedCalendarDate.slice(0, 7) ===
        [year, String(month + 1).padStart(2, "0")].join("-")) {
        output += '<div class="calendar-modal-backdrop" data-calendar-modal-backdrop>' +
            '<section class="calendar-day-modal" role="dialog" aria-modal="true" aria-labelledby="calendar-modal-title">' +
            '<button type="button" class="calendar-modal-close" data-calendar-modal-close aria-label="Close daily schedule">×</button>' +
            renderCalendarDayDetails(selectedCalendarDate).replace(
                '<section class="calendar-day-details" aria-live="polite">',
                '<section class="calendar-day-details" aria-live="polite">'
            ).replace(
                '<h3>' + escapeHTML(new Date(selectedCalendarDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })) + '</h3>',
                '<h3 id="calendar-modal-title">' + escapeHTML(new Date(selectedCalendarDate + "T00:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" })) + '</h3>'
            ) +
            '</section></div>';
    } else {
        selectedCalendarDate = "";
        output += '<p class="calendar-select-hint">Select any day to see its full schedule.</p>';
    }
    container.innerHTML = output;
}
function resetCalendarEventForm() {
    const form=document.getElementById("calendar-event-form"); if(!form)return;
    form.reset(); document.getElementById("calendar-event-id").value="";
    document.getElementById("calendar-event-form-title").textContent="Add Calendar Event";
    document.getElementById("save-calendar-event").textContent="Save Event"; form.hidden=true;
}
async function saveCalendarEvent(event) {
    event.preventDefault(); const button=document.getElementById("save-calendar-event"); button.disabled=true;
    try {
        const user=await getCurrentUser(), id=document.getElementById("calendar-event-id").value;
        const payload={user_id:user.id,title:document.getElementById("calendar-event-title").value.trim(),all_day:true,start_date:document.getElementById("calendar-event-date").value,end_date:null,starts_at:null,ends_at:null,event_type:document.getElementById("calendar-event-type").value,description:document.getElementById("calendar-event-description").value.trim()||null,updated_at:new Date().toISOString(),deleted_at:null};
        if(!payload.title||!payload.start_date)throw Error("Enter an event title and date.");
        const query=id?getSupabaseClient().from("calendar_events").update(payload).eq("id",id).eq("user_id",user.id):getSupabaseClient().from("calendar_events").insert(payload);
        const {error}=await query; if(error)throw error;
        resetCalendarEventForm(); showMessage(document.getElementById("calendar-message"),id?"Event updated.":"Event added."); await renderCalendar();
    } catch(error) { showMessage(document.getElementById("calendar-message"),error.message,"error"); }
    finally { button.disabled=false; }
}
async function handleCalendarEventAction(event) {
    if (event.target.closest("[data-calendar-modal-close]") ||
        (event.target.matches("[data-calendar-modal-backdrop]"))) {
        selectedCalendarDate = "";
        await renderCalendar();
        return;
    }
    const day = event.target.closest("[data-calendar-date]");
    if (day && !event.target.closest("[data-calendar-action]")) {
        selectedCalendarDate = day.dataset.calendarDate;
        await renderCalendar();
        return;
    }
    const button=event.target.closest("[data-calendar-action]"); if(!button)return;
    const item=calendarEventsCache.find(row=>String(row.id)===button.dataset.id); if(!item || item.read_only)return;
    try {
        const user=await getCurrentUser();
        if(button.dataset.calendarAction==="edit") {
            document.getElementById("calendar-event-id").value=item.id;
            document.getElementById("calendar-event-title").value=item.title||"";
            document.getElementById("calendar-event-date").value=item.start_date||"";
            document.getElementById("calendar-event-type").value=item.event_type||"personal";
            document.getElementById("calendar-event-description").value=item.description||"";
            document.getElementById("calendar-event-form-title").textContent="Edit Calendar Event";
            document.getElementById("save-calendar-event").textContent="Update Event";
            document.getElementById("calendar-event-form").hidden=false; return;
        }
        if(!confirm("Delete this calendar event?"))return;
        const {error}=await getSupabaseClient().from("calendar_events").update({deleted_at:new Date().toISOString(),updated_at:new Date().toISOString()}).eq("id",item.id).eq("user_id",user.id);
        if(error)throw error; await renderCalendar(); showMessage(document.getElementById("calendar-message"),"Event deleted.");
    } catch(error) { showMessage(document.getElementById("calendar-message"),error.message,"error"); }
}
function exportCalendarEvents() {
    const esc=value=>String(value||"").replaceAll("\\","\\\\").replaceAll(";","\\;").replaceAll(",","\\,").replaceAll("\n","\\n");
    const stamp=new Date().toISOString().replaceAll("-","").replaceAll(":","").replace(/\.\d{3}/,"");
    const rows=calendarEventsCache.map(item=>["BEGIN:VEVENT","UID:"+esc(item.id)+"@student-hub","DTSTAMP:"+stamp,"DTSTART;VALUE=DATE:"+String(item.start_date||"").replaceAll("-",""),"SUMMARY:"+esc(item.title),"DESCRIPTION:"+esc(item.description),"END:VEVENT"].join("\r\n"));
    const blob=new Blob([["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//Student Hub//Calendar//EN",...rows,"END:VCALENDAR"].join("\r\n")],{type:"text/calendar;charset=utf-8"});
    const url=URL.createObjectURL(blob),link=document.createElement("a"); link.href=url; link.download="student-hub-calendar.ics"; link.click(); URL.revokeObjectURL(url);
}
function calendarIntegrationEndpoint() {
    return window.STUDENT_HUB_CALENDAR_FUNCTION_URL ||
        "https://chuurjchjbchblqchswl.supabase.co/functions/v1/calendar-integration";
}
async function callCalendarIntegration(action, provider, syncMode, exportCategories) {
    const client=getSupabaseClient(), {data:{session}}=await client.auth.getSession();
    if(!session?.access_token) throw new Error("Please sign in again.");
    const payload={action,provider};
    if((action==="sync" || action==="save_preference") && provider) payload.sync_mode=syncMode||getCalendarSyncMode(provider);
    if(action==="save_categories" && provider) payload.export_categories=exportCategories||calendarExportCategories[provider];
    if(action==="export") {
        const timeZone=Intl.DateTimeFormat().resolvedOptions().timeZone;
        if(!timeZone) throw new Error("Your browser could not detect your time zone.");
        payload.time_zone=timeZone;
    }
    const response=await fetch(calendarIntegrationEndpoint(),{
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":"Bearer "+session.access_token},
        body:JSON.stringify(payload)
    });
    const result=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(result.error||"Calendar integration request failed.");
    return result;
}
const CALENDAR_SYNC_MODES=["two_way","student_to_external","external_to_student"];
const DEFAULT_CALENDAR_SYNC_MODE="two_way";
let calendarPreferenceStorageKey="studentHubCalendarSyncModes:guest";
const calendarSyncModes={google:DEFAULT_CALENDAR_SYNC_MODE};
const DEFAULT_EXPORT_CATEGORIES={personal:true,timetable:true,exams:true,assignments:true,study_sessions:true};
const calendarExportCategories={google:{...DEFAULT_EXPORT_CATEGORIES}};

function getCalendarSyncMode(provider) {
    return CALENDAR_SYNC_MODES.includes(calendarSyncModes[provider])
        ? calendarSyncModes[provider]
        : DEFAULT_CALENDAR_SYNC_MODE;
}

async function initializeCalendarSyncPreferences() {
    const message=document.getElementById("calendar-connection-status");

    document.querySelectorAll("[data-sync-mode-provider]").forEach(select=>{
        select.addEventListener("change",async()=>{
            const provider=select.dataset.syncModeProvider;
            if(provider!=="google" || !CALENDAR_SYNC_MODES.includes(select.value)) return;

            const previousMode=getCalendarSyncMode(provider);
            const selectedMode=select.value;
            calendarSyncModes[provider]=selectedMode;
            select.disabled=true;

            try {
                await callCalendarIntegration("save_preference",provider,selectedMode);
                const saved={google:getCalendarSyncMode("google")};
                localStorage.setItem(calendarPreferenceStorageKey,JSON.stringify(saved));
                if(message) message.textContent="Google Calendar synchronization preference saved to your account.";
            } catch(error) {
                calendarSyncModes[provider]=previousMode;
                select.value=previousMode;
                if(message) message.textContent="Could not save your preference: "+error.message;
                console.warn("Could not save calendar synchronization preference:",error);
            } finally {
                select.disabled=false;
            }
        });
    });

    document.querySelectorAll("[data-export-category-provider]").forEach(group=>{
        group.addEventListener("change",async event=>{
            const input=event.target.closest("[data-export-category]");
            if(!input) return;
            const provider=group.dataset.exportCategoryProvider;
            const category=input.dataset.exportCategory;
            if(provider!=="google" || !Object.prototype.hasOwnProperty.call(DEFAULT_EXPORT_CATEGORIES,category)) return;
            const previous=calendarExportCategories[provider][category];
            calendarExportCategories[provider][category]=input.checked;
            const controls=group.querySelectorAll("input");
            controls.forEach(control=>control.disabled=true);
            try {
                await callCalendarIntegration("save_categories",provider,null,calendarExportCategories[provider]);
                if(message) message.textContent="Google Calendar export categories saved.";
            } catch(error) {
                calendarExportCategories[provider][category]=previous;
                input.checked=previous;
                if(message) message.textContent="Could not save export categories: "+error.message;
                console.warn("Could not save export categories:",error);
            } finally {
                controls.forEach(control=>control.disabled=false);
            }
        });
    });

    try {
        const client=getSupabaseClient();
        const {data:{session}}=await client.auth.getSession();

        if(session?.user?.id) {
            calendarPreferenceStorageKey="studentHubCalendarSyncModes:"+session.user.id;
            const result=await callCalendarIntegration("get_preferences");
            ["google"].forEach(provider=>{
                const mode=result.preferences?.[provider];
                calendarSyncModes[provider]=CALENDAR_SYNC_MODES.includes(mode)
                    ? mode
                    : DEFAULT_CALENDAR_SYNC_MODE;
                calendarExportCategories[provider]={
                    ...DEFAULT_EXPORT_CATEGORIES,
                    ...(result.export_categories?.[provider]||{})
                };
            });
            const saved={google:getCalendarSyncMode("google")};
            localStorage.setItem(calendarPreferenceStorageKey,JSON.stringify(saved));
        } else {
            const saved=JSON.parse(localStorage.getItem(calendarPreferenceStorageKey)||"{}");
            ["google"].forEach(provider=>{
                if(CALENDAR_SYNC_MODES.includes(saved[provider])) {
                    calendarSyncModes[provider]=saved[provider];
                }
            });
        }
    } catch(error) {
        console.warn("Could not load calendar synchronization preferences from your account:",error);
        try {
            const saved=JSON.parse(localStorage.getItem(calendarPreferenceStorageKey)||"{}");
            ["google"].forEach(provider=>{
                if(CALENDAR_SYNC_MODES.includes(saved[provider])) {
                    calendarSyncModes[provider]=saved[provider];
                }
            });
        } catch(storageError) {
            console.warn("Could not load local calendar synchronization preferences:",storageError);
        }
        if(message) message.textContent="Could not load saved synchronization preferences. Current selections are shown.";
    }

    ["google"].forEach(provider=>{
        const select=document.querySelector('[data-sync-mode-provider="'+provider+'"]');
        if(select) select.value=getCalendarSyncMode(provider);
        document.querySelectorAll('[data-export-category-provider="'+provider+'"] [data-export-category]').forEach(input=>{
            input.checked=calendarExportCategories[provider][input.dataset.exportCategory] !== false;
        });
    });
}

const calendarConnectedProviders={google:false};
async function refreshCalendarProviderStatus() {
    const message=document.getElementById("calendar-connection-status");
    try {
        const result=await callCalendarIntegration("status");
        ["google"].forEach(provider=>{
            const row=document.querySelector('[data-calendar-provider="'+provider+'"]');
            const status=row?.querySelector(".provider-status");
            const connected=!!result.providers?.[provider]?.connected;
            calendarConnectedProviders[provider]=connected;
            if(status) status.textContent=connected?"Connected":"Not connected";
            row?.classList.toggle("is-connected",connected);
        });
        if(message) message.textContent="Connection status updated.";
    } catch(error) {
        if(message) message.textContent="Calendar integration is not configured yet. Complete the secure setup steps before connecting.";
    }
}
async function connectCalendarProvider(provider) {
    const button=document.getElementById(provider+"-calendar-connect");
    if(button) button.disabled=true;
    try {
        const result=await callCalendarIntegration("connect",provider);
        if(!result.authorization_url) throw new Error("The authorization link was not returned.");
        window.location.assign(result.authorization_url);
    } catch(error) {
        showMessage(document.getElementById("calendar-message"),error.message,"error");
        if(button) button.disabled=false;
    }
}
async function syncCalendarProvider(provider) {
    const button=document.querySelector('[data-sync-provider="'+provider+'"]');
    if(button) {button.disabled=true;button.textContent="Syncing…";}
    try {
        const mode=getCalendarSyncMode(provider);
        let messages=[];
        if(mode!=="student_to_external") {
            const imported=await callCalendarIntegration("sync",provider,mode);
            messages.push(imported.message||"Google Calendar import completed.");
        }
        if(mode!=="external_to_student") {
            const exported=await callCalendarIntegration("export",provider,mode);
            messages.push(exported.message||"Google Calendar export completed.");
        }
        showMessage(document.getElementById("calendar-message"),messages.join(" "));
        await renderCalendar();
        await refreshCalendarProviderStatus();
    } catch(error) {
        showMessage(document.getElementById("calendar-message"),error.message,"error");
    } finally {
        if(button) {button.disabled=false;button.textContent="Sync now";}
    }
}
function initializeCalendar() {
    initializeCalendarSyncPreferences();
    document.getElementById("calendar-today-button")?.addEventListener("click", () => {
        calendarDate = new Date();
        selectedCalendarDate = calendarDateKey(calendarDate);
        renderCalendar();
    });
    document.getElementById("calendar-clear-filter")?.addEventListener("click", () => {
        activeCalendarFilter = "all";
        document.querySelectorAll("[data-calendar-filter]").forEach(button => {
            const active = button.dataset.calendarFilter === "all";
            button.classList.toggle("active", active);
            button.setAttribute("aria-pressed", String(active));
        });
        renderCalendar();
    });
    document.querySelectorAll("[data-calendar-filter]").forEach(button => button.addEventListener("click", () => {
        activeCalendarFilter = button.dataset.calendarFilter;
        document.querySelectorAll("[data-calendar-filter]").forEach(item => {
            const active = item === button;
            item.classList.toggle("active", active);
            item.setAttribute("aria-pressed", String(active));
        });
        renderCalendar();
    }));
    document.getElementById("previous-month")?.addEventListener("click",()=>{calendarDate.setMonth(calendarDate.getMonth()-1);renderCalendar();});
    document.getElementById("next-month")?.addEventListener("click",()=>{calendarDate.setMonth(calendarDate.getMonth()+1);renderCalendar();});
    document.getElementById("add-calendar-event")?.addEventListener("click",()=>{resetCalendarEventForm();const d=new Date();document.getElementById("calendar-event-date").value=[calendarDate.getFullYear(),String(calendarDate.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");document.getElementById("calendar-event-form").hidden=false;});
    document.getElementById("cancel-calendar-event")?.addEventListener("click",resetCalendarEventForm);
    document.getElementById("calendar-event-form")?.addEventListener("submit",saveCalendarEvent);
    document.getElementById("calendar-container")?.addEventListener("click",handleCalendarEventAction);
    document.getElementById("calendar-container")?.addEventListener("keydown", event => {
        if (event.key === "Escape" && selectedCalendarDate) {
            selectedCalendarDate = "";
            renderCalendar();
            return;
        }
        const day = event.target.closest("[data-calendar-date]");
        if (day && (event.key === "Enter" || event.key === " ")) {
            event.preventDefault();
            selectedCalendarDate = day.dataset.calendarDate;
            renderCalendar();
        }
    });
    document.getElementById("export-calendar")?.addEventListener("click",exportCalendarEvents);
    document.getElementById("google-calendar-connect")?.addEventListener("click",()=>connectCalendarProvider("google"));
    
    document.querySelectorAll("[data-sync-provider]").forEach(button=>button.addEventListener("click",()=>syncCalendarProvider(button.dataset.syncProvider)));
    const params=new URLSearchParams(window.location.search);
    const connected=params.get("calendar_connected"),calendarError=params.get("calendar_error");
    if(connected==="google") {showMessage(document.getElementById("calendar-message"),"Google Calendar connected. Run Sync now to import your events.");history.replaceState({},document.title,window.location.pathname+window.location.hash);}
    if(calendarError) {showMessage(document.getElementById("calendar-message"),"Calendar connection failed: "+calendarError,"error");history.replaceState({},document.title,window.location.pathname+window.location.hash);}
    renderCalendar();
    refreshCalendarProviderStatus();
    window.setInterval(()=>{if(document.visibilityState==="visible" && calendarConnectedProviders.google) syncCalendarProvider("google");},5*60*1000);
}

// ==========================================
// THEME PREFERENCE
// ==========================================

const THEME_STORAGE_KEY = "studentHubTheme";

function applyTheme(theme) {
    const selectedTheme = theme === "light" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", selectedTheme);

    const toggle = document.getElementById("theme-toggle");
    const label = document.getElementById("theme-toggle-label");
    const icon = document.getElementById("theme-toggle-icon");

    if (toggle && label && icon) {
        const switchTo = selectedTheme === "dark" ? "light" : "dark";
        label.textContent = `Switch to ${switchTo} mode`;
        icon.innerHTML = hubIconSvg(selectedTheme === "dark" ? "sun" : "moon");
        toggle.setAttribute("aria-label", `Switch to ${switchTo} mode`);
    }
}

function initializeThemeToggle() {
    let savedTheme = "dark";

    try {
        savedTheme = localStorage.getItem(THEME_STORAGE_KEY) || "dark";
    } catch (error) {
        console.warn("Could not read the saved theme preference:", error);
    }

    applyTheme(savedTheme);

    const toggle = document.getElementById("theme-toggle");
    if (!toggle) return;

    toggle.addEventListener("click", () => {
        const currentTheme = document.documentElement.getAttribute("data-theme");
        const nextTheme = currentTheme === "light" ? "dark" : "light";

        applyTheme(nextTheme);

        try {
            localStorage.setItem(THEME_STORAGE_KEY, nextTheme);
        } catch (error) {
            console.warn("Could not save the theme preference:", error);
        }
    });
}

// ==========================================
// INITIALIZE DASHBOARD
// ==========================================

// ==========================================
// STUDY PLANNER
// ==========================================

let studySessions = [];
let activeStudyFilter = "all";

function populateStudyCourses() {
    const select = document.getElementById("study-session-course");
    if (!select) return;
    const selected = select.value;
    select.innerHTML = '<option value="">Personal study</option>' +
        studentData.courses.map(course => `<option value="${escapeHTML(course.id)}">${escapeHTML(course.name)}</option>`).join("");
    if (studentData.courses.some(course => String(course.id) === selected)) select.value = selected;
}

async function loadStudySessions() {
    const client = getSupabaseClient();
    const container = document.getElementById("study-sessions-list");
    if (!client || !container) return;
    try {
        const user = await getCurrentUser();
        const { data, error } = await client.from("study_sessions").select("*").eq("user_id", user.id)
            .order("study_date", { ascending: true }).order("start_time", { ascending: true });
        if (error) throw error;
        studySessions = data || [];
        renderStudySessions();
        updateStudySummary();
        updateStatistics();
        await renderCalendar();
    } catch (error) {
        console.error("Error loading study sessions:", error);
        showMessage(document.getElementById("study-session-message"), "Unable to load study sessions: " + error.message, "error");
    }
}

function getStudySessionDuration(session) {
    const stored = Number(session.duration_minutes);
    if (Number.isFinite(stored) && stored > 0) return stored;
    if (!session.start_time || !session.end_time) return 0;
    const [sh, sm] = session.start_time.split(":").map(Number);
    const [eh, em] = session.end_time.split(":").map(Number);
    return Math.max(0, eh * 60 + em - sh * 60 - sm);
}

function updateStudySummary() {
    const total = studySessions.length;
    const completedSessions = studySessions.filter(session => session.is_completed);
    const completed = completedSessions.length;
    const rateValue = total ? Math.round(completed / total * 100) : 0;
    const totalMinutes = completedSessions.reduce((sum, session) => sum + getStudySessionDuration(session), 0);
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    set("study-planned-count", total);
    set("study-completed-count", completed);
    set("study-completion-rate", rateValue + "%");
    set("study-session-count", total);
    set("study-hours-total", totalMinutes >= 60 ? (totalMinutes / 60).toFixed(totalMinutes % 60 ? 1 : 0) + "h" : totalMinutes + "m");
    set("study-progress-percent", rateValue + "%");
    set("study-progress-caption", total ? completed + " of " + total + " sessions completed" : "Add your first session to start tracking");
    const fill = document.getElementById("study-progress-fill");
    if (fill) fill.style.width = rateValue + "%";
    return totalMinutes;
}

function renderStudySessions() {
    const container = document.getElementById("study-sessions-list");
    if (!container) return;
    const today = new Date().toISOString().slice(0, 10);
    const courseNames = new Map(studentData.courses.map(course => [String(course.id), course.name]));
    const search = (document.getElementById("study-session-search")?.value || "").trim().toLowerCase();
    const sort = document.getElementById("study-session-sort")?.value || "date";
    let items = [...studySessions];
    if (activeStudyFilter === "completed") items = items.filter(item => item.is_completed);
    if (activeStudyFilter === "upcoming") items = items.filter(item => !item.is_completed && item.study_date >= today);
    if (activeStudyFilter === "past") items = items.filter(item => !item.is_completed && item.study_date < today);
    items = items.filter(item => {
        const course = item.course_id ? (courseNames.get(String(item.course_id)) || "Course") : "Personal study";
        return [item.title, item.description, course].some(value => String(value || "").toLowerCase().includes(search));
    });
    items.sort((a, b) => {
        if (sort === "latest") return String(b.study_date).localeCompare(String(a.study_date)) || String(b.start_time).localeCompare(String(a.start_time));
        if (sort === "recent") return String(b.created_at || b.id).localeCompare(String(a.created_at || a.id));
        if (sort === "name") return String(a.title || "").localeCompare(String(b.title || ""));
        if (sort === "duration") return getStudySessionDuration(b) - getStudySessionDuration(a);
        return String(a.study_date).localeCompare(String(b.study_date)) || String(a.start_time).localeCompare(String(b.start_time));
    });
    const summary = document.getElementById("study-results-summary");
    if (summary) summary.textContent = "Showing " + items.length + " of " + studySessions.length + " sessions";
    if (!items.length) {
        const message = search ? "No sessions match your search. Try another keyword." :
            activeStudyFilter === "all" ? "No study sessions yet. Plan your first session." :
            activeStudyFilter === "upcoming" ? "No upcoming sessions. You can plan your next study block." :
            activeStudyFilter === "past" ? "No unfinished past sessions. Great work staying on track." :
            "No completed sessions yet. Mark a session complete when you finish it.";
        container.innerHTML = `<div class="study-empty"><span>${hubIconSvg("chart")}</span><h3>Nothing to show</h3><p>${escapeHTML(message)}</p>${activeStudyFilter === "all" ? '<button type="button" class="primary-button" data-study-empty-add>Plan a session</button>' : ""}</div>`;
        return;
    }
    container.innerHTML = items.map(session => {
        const completed = session.is_completed === true;
        const past = !completed && session.study_date < today;
        const date = new Date(session.study_date + "T00:00:00");
        const dateLabel = date.toLocaleDateString("en-US", { weekday: "short", day: "numeric", month: "short", year: "numeric" });
        const course = session.course_id ? (courseNames.get(String(session.course_id)) || "Course") : "Personal study";
        const duration = getStudySessionDuration(session);
        const durationLabel = duration >= 60 ? Math.floor(duration / 60) + "h" + (duration % 60 ? " " + duration % 60 + "m" : "") : duration + " min";
        const status = completed ? "Completed" : past ? "Needs review" : "Planned";
        const statusClass = completed ? "completed" : past ? "overdue" : "planned";
        return `<article class="study-session-card ${completed ? "is-completed" : past ? "is-past" : ""}">
            <div class="study-session-date-block"><strong>${escapeHTML(date.toLocaleDateString("en-US", { day: "2-digit" }))}</strong><span>${escapeHTML(date.toLocaleDateString("en-US", { month: "short" }))}</span></div>
            <div class="study-session-main"><div class="study-session-title"><h3>${escapeHTML(session.title)}</h3><span class="study-session-status ${statusClass}">${status}</span></div>
                <p class="study-session-meta"><span>${escapeHTML(course)}</span><span>${escapeHTML(dateLabel)}</span><span>${escapeHTML(session.start_time?.slice(0,5) || "")}–${escapeHTML(session.end_time?.slice(0,5) || "")}</span><span>${escapeHTML(durationLabel)}</span></p>
                ${session.description ? `<p class="study-session-notes">${escapeHTML(session.description)}</p>` : ""}</div>
            <div class="study-session-actions"><button type="button" class="secondary-button" data-study-action="toggle" data-id="${escapeHTML(session.id)}">${completed ? "Reopen" : "Complete"}</button><button type="button" class="secondary-button" data-study-action="edit" data-id="${escapeHTML(session.id)}">Edit</button><button type="button" class="danger-button" data-study-action="delete" data-id="${escapeHTML(session.id)}">Delete</button></div>
        </article>`;
    }).join("");
}

function resetStudySessionForm() {
    const form = document.getElementById("study-session-form");
    if (!form) return;
    form.reset();
    document.getElementById("study-session-id").value = "";
    document.getElementById("study-session-form-title").textContent = "Plan a Study Session";
    document.getElementById("save-study-session-button").textContent = "Save Session";
    document.getElementById("study-session-date").value = new Date().toISOString().slice(0, 10);
    form.hidden = true;
}

function initializeStudyPlanner() {
    const form = document.getElementById("study-session-form");
    if (!form) return;
    const openButton = document.getElementById("add-study-session-button");
    const cancelButton = document.getElementById("cancel-study-session-button");
    openButton?.addEventListener("click", () => {
        resetStudySessionForm();
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        document.getElementById("study-session-title").focus();
    });
    cancelButton?.addEventListener("click", resetStudySessionForm);
    form.addEventListener("submit", saveStudySession);
    document.getElementById("study-sessions-list")?.addEventListener("click", event => {
        if (event.target.closest("[data-study-empty-add]")) { openButton?.click(); return; }
        handleStudySessionAction(event);
    });
    document.getElementById("study-session-search")?.addEventListener("input", renderStudySessions);
    document.getElementById("study-session-sort")?.addEventListener("change", renderStudySessions);
    document.querySelectorAll("[data-study-filter]").forEach(button => button.addEventListener("click", () => {
        activeStudyFilter = button.dataset.studyFilter;
        document.querySelectorAll("[data-study-filter]").forEach(item => {
            const active = item === button;
            item.classList.toggle("active", active);
            item.setAttribute("aria-pressed", String(active));
        });
        renderStudySessions();
    }));
    resetStudySessionForm();
}

async function saveStudySession(event) {
    event.preventDefault();
    const client = getSupabaseClient();
    const button = document.getElementById("save-study-session-button");
    const id = document.getElementById("study-session-id").value;
    const date = document.getElementById("study-session-date").value;
    const start = document.getElementById("study-session-start").value;
    const end = document.getElementById("study-session-end").value;
    if (end <= start) {
        showMessage(document.getElementById("study-session-message"), "End time must be later than start time.", "error");
        return;
    }
    if (!client) return;
    const [sh, sm] = start.split(":").map(Number);
    const [eh, em] = end.split(":").map(Number);
    const durationMinutes = eh * 60 + em - sh * 60 - sm;
    if (!Number.isFinite(durationMinutes) || durationMinutes <= 0) {
        showMessage(document.getElementById("study-session-message"), "Please enter a valid session duration greater than zero.", "error");
        return;
    }
    const payload = {
        title: document.getElementById("study-session-title").value.trim(),
        course_id: document.getElementById("study-session-course").value || null,
        study_date: date, start_time: start, end_time: end, duration_minutes: durationMinutes,
        description: document.getElementById("study-session-description").value.trim() || null
    };
    if (!payload.title || !date) return;
    button.disabled = true;
    try {
        const user = await getCurrentUser();
        const query = id
            ? client.from("study_sessions").update(payload).eq("id", id).eq("user_id", user.id)
            : client.from("study_sessions").insert({ ...payload, user_id: user.id });
        const { error } = await query;
        if (error) throw error;
        showMessage(document.getElementById("study-session-message"), id ? "Study session updated." : "Study session planned.");
        resetStudySessionForm();
        await loadStudySessions();
    } catch (error) {
        console.error("Error saving study session:", error);
        showMessage(document.getElementById("study-session-message"), error.message, "error");
    } finally { button.disabled = false; }
}

async function handleStudySessionAction(event) {
    const button = event.target.closest("button[data-study-action]");
    if (!button) return;
    const session = studySessions.find(item => String(item.id) === button.dataset.id);
    if (!session) return;
    const client = getSupabaseClient();
    if (!client) return;
    try {
        const user = await getCurrentUser();
        if (button.dataset.studyAction === "edit") {
            const form = document.getElementById("study-session-form");
            document.getElementById("study-session-id").value = session.id;
            document.getElementById("study-session-title").value = session.title;
            document.getElementById("study-session-course").value = session.course_id || "";
            document.getElementById("study-session-date").value = session.study_date;
            document.getElementById("study-session-start").value = session.start_time?.slice(0,5) || "";
            document.getElementById("study-session-end").value = session.end_time?.slice(0,5) || "";
            document.getElementById("study-session-description").value = session.description || "";
            document.getElementById("study-session-form-title").textContent = "Edit Study Session";
            document.getElementById("save-study-session-button").textContent = "Update Session";
            form.hidden = false;
            form.scrollIntoView({ behavior: "smooth", block: "start" });
            return;
        }
        if (button.dataset.studyAction === "delete") {
            if (!window.confirm("Delete this study session?")) return;
            const { error } = await client.from("study_sessions").delete().eq("id", session.id).eq("user_id", user.id);
            if (error) throw error;
            showMessage(document.getElementById("study-session-message"), "Study session deleted.");
        } else if (button.dataset.studyAction === "toggle") {
            const { error } = await client.from("study_sessions").update({ is_completed: !session.is_completed }).eq("id", session.id).eq("user_id", user.id);
            if (error) throw error;
            showMessage(document.getElementById("study-session-message"), session.is_completed ? "Session moved back to planned." : "Session marked as completed.");
        }
        await loadStudySessions();
    } catch (error) {
        console.error("Study session action failed:", error);
        showMessage(document.getElementById("study-session-message"), error.message, "error");
    }
}


const pomodoroDefaults = { focus: 25, short_break: 5, long_break: 15 };
let pomodoroDurations = { ...pomodoroDefaults };
let pomodoroMode = "focus";
let pomodoroRemaining = pomodoroDurations.focus * 60;
let pomodoroInterval = null;
let pomodoroRunning = false;
let pomodoroCompletedInCycle = 0;
let pomodoroTodaySessions = [];
let pomodoroDailyGoal = Number(localStorage.getItem("studentHubPomodoroDailyGoal")) || 120;

function getPomodoroDuration(mode) {
    return (pomodoroDurations[mode] || pomodoroDefaults[mode]) * 60;
}

function renderPomodoroTimer() {
    const time = document.getElementById("pomodoro-time");
    const status = document.getElementById("pomodoro-status");
    const ring = document.getElementById("pomodoro-progress-ring");
    const start = document.getElementById("pomodoro-start");
    if (!time || !ring) return;
    const minutes = Math.floor(pomodoroRemaining / 60);
    const seconds = pomodoroRemaining % 60;
    time.textContent = String(minutes).padStart(2, "0") + ":" + String(seconds).padStart(2, "0");
    time.setAttribute("aria-label", minutes + " minutes and " + seconds + " seconds remaining");
    const labels = { focus: "Ready to focus", short_break: "Take a short break", long_break: "Enjoy your long break" };
    if (status) status.textContent = pomodoroRunning ? (pomodoroMode === "focus" ? "Stay focused" : "Break time") : labels[pomodoroMode];
    if (start) start.textContent = pomodoroRunning ? "Pause" : (pomodoroMode === "focus" ? "Start focus" : "Start break");
    const hint = document.getElementById("pomodoro-session-hint");
    if (hint) hint.textContent = pomodoroRunning ? "Keep going — one minute at a time" : (pomodoroMode === "focus" ? "Silence distractions and focus on one task" : "Step away from your screen for a moment");
    const total = getPomodoroDuration(pomodoroMode);
    const progress = total ? pomodoroRemaining / total : 1;
    const circumference = 2 * Math.PI * 108;
    ring.style.strokeDasharray = String(circumference);
    ring.style.strokeDashoffset = String(circumference * (1 - progress));
    ring.classList.toggle("break-mode", pomodoroMode !== "focus");
}

function renderPomodoroStats() {
    const today = new Date().toLocaleDateString("en-CA");
    const sessions = pomodoroTodaySessions.filter(item =>
        item.session_type === "focus" && String(item.completed_at || "").slice(0, 10) === today
    );
    const count = document.getElementById("pomodoro-today-count");
    const minutes = document.getElementById("pomodoro-today-minutes");
    const cycle = document.getElementById("pomodoro-cycle-count");
    if (count) count.textContent = sessions.length;
    if (minutes) minutes.textContent = sessions.reduce((sum, item) => sum + Number(item.duration_minutes || 0), 0);
    if (cycle) cycle.textContent = (pomodoroCompletedInCycle % 4) + " / 4";
    const completedInCycle = pomodoroCompletedInCycle % 4;
    document.querySelectorAll("#pomodoro-cycle-dots i").forEach((dot, index) => dot.classList.toggle("done", index < completedInCycle));
    const cycleCaption = document.getElementById("pomodoro-cycle-caption");
    if (cycleCaption) cycleCaption.textContent = completedInCycle === 0 ? "Complete 4 focus sessions to earn a long break." : (4 - completedInCycle) + " more focus " + (4 - completedInCycle === 1 ? "session" : "sessions") + " until your long break.";
    const totalMinutes = sessions.reduce((sum, item) => sum + Number(item.duration_minutes || 0), 0);
    const goal = Math.max(15, Math.min(720, pomodoroDailyGoal));
    const goalLabel = document.getElementById("pomodoro-goal-label");
    const goalFill = document.getElementById("pomodoro-goal-fill");
    if (goalLabel) goalLabel.textContent = totalMinutes + " / " + goal + " min";
    if (goalFill) goalFill.style.width = Math.min(100, totalMinutes / goal * 100) + "%";
    const goalInput = document.getElementById("pomodoro-daily-goal");
    if (goalInput && document.activeElement !== goalInput) goalInput.value = goal;
}

async function loadPomodoroSessions() {
    const client = getSupabaseClient();
    if (!client) return;
    try {
        const user = await getCurrentUser();
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const { data, error } = await client.from("pomodoro_sessions")
            .select("session_type,duration_minutes,completed_at")
            .eq("user_id", user.id)
            .gte("completed_at", today.toISOString())
            .order("completed_at", { ascending: false });
        if (error) throw error;
        pomodoroTodaySessions = data || [];
        pomodoroCompletedInCycle = pomodoroTodaySessions.filter(item => item.session_type === "focus").length % 4;
        renderPomodoroStats();
    } catch (error) {
        console.error("Unable to load Pomodoro history:", error);
        showMessage(document.getElementById("pomodoro-message"), "Could not load today's timer history.", "error");
    }
}

async function savePomodoroCompletion() {
    if (pomodoroMode !== "focus") return;
    const client = getSupabaseClient();
    if (!client) {
        showMessage(document.getElementById("pomodoro-message"), "Sign in to save completed focus sessions.", "error");
        return;
    }
    try {
        const user = await getCurrentUser();
        const duration = pomodoroDurations.focus;
        const completedAt = new Date().toISOString();
        const { data, error } = await client.from("pomodoro_sessions").insert({
            user_id: user.id,
            session_type: "focus",
            duration_minutes: duration,
            completed_at: completedAt
        }).select("session_type,duration_minutes,completed_at").single();
        if (error) throw error;
        pomodoroTodaySessions.unshift(data);
        pomodoroCompletedInCycle = (pomodoroCompletedInCycle + 1) % 4;
        renderPomodoroStats();
    } catch (error) {
        console.error("Unable to save Pomodoro session:", error);
        showMessage(document.getElementById("pomodoro-message"), "Session finished, but it could not be saved: " + error.message, "error");
    }
}

function stopPomodoroInterval() {
    if (pomodoroInterval !== null) {
        clearInterval(pomodoroInterval);
        pomodoroInterval = null;
    }
    pomodoroRunning = false;
}

function selectPomodoroMode(mode, reset = true) {
    if (!Object.prototype.hasOwnProperty.call(pomodoroDurations, mode)) return;
    stopPomodoroInterval();
    pomodoroMode = mode;
    if (reset) pomodoroRemaining = getPomodoroDuration(mode);
    document.querySelectorAll("[data-pomodoro-mode]").forEach(button =>
        button.classList.toggle("active", button.dataset.pomodoroMode === mode)
    );
    renderPomodoroTimer();
}

function finishPomodoroSession() {
    stopPomodoroInterval();
    const finishedMode = pomodoroMode;
    if (finishedMode === "focus") {
        savePomodoroCompletion();
        const nextMode = (pomodoroCompletedInCycle + 1) % 4 === 0 ? "long_break" : "short_break";
        showMessage(document.getElementById("pomodoro-message"),
            "Focus session complete. Time for a " + (nextMode === "long_break" ? "long" : "short") + " break.");
        selectPomodoroMode(nextMode);
    } else {
        showMessage(document.getElementById("pomodoro-message"), "Break complete. Ready for another focus session?");
        selectPomodoroMode("focus");
    }
    if ("Notification" in window && Notification.permission === "granted") {
        try { new Notification("Student Hub", { body: finishedMode === "focus" ? "Focus session complete. Take a break!" : "Break finished. Time to focus!" }); } catch (_) {}
    }
}

function togglePomodoroTimer() {
    if (pomodoroRunning) {
        stopPomodoroInterval();
        renderPomodoroTimer();
        return;
    }
    if (pomodoroRemaining <= 0) pomodoroRemaining = getPomodoroDuration(pomodoroMode);
    pomodoroRunning = true;
    renderPomodoroTimer();
    pomodoroInterval = window.setInterval(() => {
        pomodoroRemaining = Math.max(0, pomodoroRemaining - 1);
        if (pomodoroRemaining === 0) finishPomodoroSession();
        else renderPomodoroTimer();
    }, 1000);
}

function applyPomodoroSettings() {
    const fields = {
        focus: document.getElementById("pomodoro-focus-duration"),
        short_break: document.getElementById("pomodoro-short-duration"),
        long_break: document.getElementById("pomodoro-long-duration")
    };
    const values = {};
    for (const [mode, field] of Object.entries(fields)) {
        const value = Number(field?.value);
        const max = mode === "focus" ? 120 : mode === "short_break" ? 60 : 90;
        if (!Number.isInteger(value) || value < 1 || value > max) {
            showMessage(document.getElementById("pomodoro-message"), "Enter valid whole-minute durations for all timer modes.", "error");
            field?.focus();
            return;
        }
        values[mode] = value;
    }
    pomodoroDurations = values;
    pomodoroRemaining = getPomodoroDuration(pomodoroMode);
    stopPomodoroInterval();
    renderPomodoroTimer();
    showMessage(document.getElementById("pomodoro-message"), "Timer settings updated.");
}

function initializePomodoro() {
    if (!document.getElementById("pomodoro")) return;
    document.querySelectorAll("[data-pomodoro-mode]").forEach(button =>
        button.addEventListener("click", () => selectPomodoroMode(button.dataset.pomodoroMode))
    );
    document.getElementById("pomodoro-start")?.addEventListener("click", togglePomodoroTimer);
    document.getElementById("pomodoro-reset")?.addEventListener("click", () => {
        stopPomodoroInterval();
        pomodoroRemaining = getPomodoroDuration(pomodoroMode);
        renderPomodoroTimer();
    });
    document.getElementById("pomodoro-skip")?.addEventListener("click", () => {
        selectPomodoroMode(pomodoroMode === "focus" ? "short_break" : "focus");
    });
    document.getElementById("pomodoro-apply-settings")?.addEventListener("click", applyPomodoroSettings);
    const goalInput = document.getElementById("pomodoro-daily-goal");
    if (goalInput) {
        goalInput.value = pomodoroDailyGoal;
        goalInput.addEventListener("change", () => {
            const value = Number(goalInput.value);
            if (!Number.isInteger(value) || value < 15 || value > 720) {
                showMessage(document.getElementById("pomodoro-message"), "Choose a daily goal between 15 and 720 minutes.", "error");
                goalInput.value = pomodoroDailyGoal;
                return;
            }
            pomodoroDailyGoal = value;
            localStorage.setItem("studentHubPomodoroDailyGoal", String(value));
            renderPomodoroStats();
            showMessage(document.getElementById("pomodoro-message"), "Daily focus goal updated.");
        });
    }
    renderPomodoroTimer();
    loadPomodoroSessions();
    window.addEventListener("beforeunload", stopPomodoroInterval);
}


let userNotes = [], userProjects = [], noteSearchTerm = "";
function populateFeatureCourseSelects(){["note-course","project-course"].forEach(id=>{const el=document.getElementById(id);if(!el)return;const value=el.value;el.innerHTML='<option value="">Personal / no course</option>'+studentData.courses.map(c=>'<option value="'+escapeHTML(c.id)+'">'+escapeHTML(c.name)+'</option>').join("");el.value=value;});}
let activeNoteFilter = "all";
function updateNotesSummary() {
    const total = userNotes.length;
    const recentCutoff = Date.now() - 7 * 24 * 60 * 60 * 1000;
    const recent = userNotes.filter(note => {
        const date = new Date(note.updated_at || note.created_at || 0).getTime();
        return Number.isFinite(date) && date >= recentCutoff;
    }).length;
    const categories = new Set(userNotes.map(note => note.category || "Note"));
    const set = (id, value) => { const el = document.getElementById(id); if (el) el.textContent = value; };
    set("notes-total-count", total);
    set("notes-lecture-count", userNotes.filter(note => (note.category || "").toLowerCase() === "lecture").length);
    set("notes-recent-count", recent);
    set("notes-category-count", categories.size);
    set("notes-results-summary", total + (total === 1 ? " saved note" : " saved notes"));
}
async function loadNotes() {
    try {
        const user = await getCurrentUser();
        const { data, error } = await getSupabaseClient().from("notes").select("*")
            .eq("user_id", user.id).order("updated_at", { ascending: false });
        if (error) throw error;
        userNotes = data || [];
        updateNotesSummary();
        renderNotes();
    } catch (error) {
        console.error("Unable to load notes:", error);
        showMessage(document.getElementById("notes-message"), "Could not load notes: " + error.message, "error");
    }
}
function renderNotes() {
    const container = document.getElementById("notes-list");
    if (!container) return;
    const courseNames = new Map(studentData.courses.map(course => [String(course.id), course.name]));
    const search = noteSearchTerm.trim().toLowerCase();
    const sort = document.getElementById("notes-sort")?.value || "updated";
    let rows = userNotes.filter(note => {
        const course = note.course_id ? (courseNames.get(String(note.course_id)) || "Course") : "Personal note";
        const matchesSearch = [note.title, note.content, note.category, course].join(" ").toLowerCase().includes(search);
        const matchesCategory = activeNoteFilter === "all" || (note.category || "Note") === activeNoteFilter;
        return matchesSearch && matchesCategory;
    });
    rows.sort((a, b) => {
        if (sort === "title") return String(a.title || "").localeCompare(String(b.title || ""));
        if (sort === "category") return String(a.category || "").localeCompare(String(b.category || ""));
        const aDate = new Date(sort === "created" ? (a.created_at || a.updated_at) : (a.updated_at || a.created_at)).getTime() || 0;
        const bDate = new Date(sort === "created" ? (b.created_at || b.updated_at) : (b.updated_at || b.created_at)).getTime() || 0;
        return bDate - aDate;
    });
    const summary = document.getElementById("notes-empty-filter");
    if (summary) summary.textContent = search || activeNoteFilter !== "all"
        ? "Showing " + rows.length + " of " + userNotes.length + " notes"
        : "Browse all " + userNotes.length + " saved notes.";
    if (!rows.length) {
        const message = userNotes.length ? "No notes match these filters. Try another search or category." : "Start building your knowledge library by saving your first note.";
        container.innerHTML = `<div class="notes-empty-state"><span>${hubIconSvg("book")}</span><h3>${userNotes.length ? "No matching notes" : "Your library is waiting"}</h3><p>${escapeHTML(message)}</p>${!userNotes.length ? '<button type="button" class="primary-button" data-note-empty-add>Create your first note</button>' : ""}</div>`;
        return;
    }
    container.innerHTML = rows.map(note => {
        const course = note.course_id ? (courseNames.get(String(note.course_id)) || "Course") : "Personal note";
        const content = String(note.content || "");
        const preview = content.length > 360 ? content.slice(0, 360).trimEnd() + "…" : content;
        return `<article class="note-card">
            <div class="note-card-heading"><span class="note-category">${escapeHTML(note.category || "Note")}</span><span class="note-date">${escapeHTML(formatDate(note.updated_at || note.created_at))}</span></div>
            <h3>${escapeHTML(note.title)}</h3>
            <p class="note-course"><span aria-hidden="true">${hubIconSvg("sliders")}</span> ${escapeHTML(course)}</p>
            <p class="note-content">${escapeHTML(preview)}</p>
            <div class="note-card-footer"><span>${content.trim() ? content.trim().split(/\s+/).length + " words" : "Empty note"}</span><div class="note-actions"><button type="button" class="secondary-button" data-note-action="edit" data-id="${escapeHTML(note.id)}">Open & edit</button><button type="button" class="danger-button" data-note-action="delete" data-id="${escapeHTML(note.id)}" aria-label="Delete ${escapeHTML(note.title)}">Delete</button></div></div>
        </article>`;
    }).join("");
}
function resetNoteForm() {
    const form = document.getElementById("note-form");
    if (!form) return;
    form.reset();
    document.getElementById("note-id").value = "";
    document.getElementById("note-form-title").textContent = "New Note";
    document.getElementById("save-note-button").textContent = "Save Note";
    form.hidden = true;
}
async function saveNote(event) {
    event.preventDefault();
    const button = document.getElementById("save-note-button");
    button.disabled = true;
    try {
        const user = await getCurrentUser();
        const id = document.getElementById("note-id").value;
        const payload = {
            user_id: user.id,
            course_id: document.getElementById("note-course").value || null,
            title: document.getElementById("note-title").value.trim(),
            category: document.getElementById("note-category").value,
            content: document.getElementById("note-content").value.trim(),
            updated_at: new Date().toISOString()
        };
        if (!payload.title || !payload.content) throw new Error("Enter a title and some note content.");
        const query = id
            ? getSupabaseClient().from("notes").update(payload).eq("id", id).eq("user_id", user.id)
            : getSupabaseClient().from("notes").insert(payload);
        const { error } = await query;
        if (error) throw error;
        resetNoteForm();
        showMessage(document.getElementById("notes-message"), id ? "Note updated." : "Note saved.");
        await loadNotes();
    } catch (error) {
        showMessage(document.getElementById("notes-message"), error.message, "error");
    } finally {
        button.disabled = false;
    }
}
async function handleNoteAction(event) {
    const button = event.target.closest("[data-note-action]");
    if (!button) return;
    const note = userNotes.find(item => String(item.id) === button.dataset.id);
    if (!note) return;
    if (button.dataset.noteAction === "edit") {
        document.getElementById("note-id").value = note.id;
        document.getElementById("note-title").value = note.title || "";
        document.getElementById("note-course").value = note.course_id || "";
        document.getElementById("note-category").value = note.category || "Lecture";
        document.getElementById("note-content").value = note.content || "";
        document.getElementById("note-form-title").textContent = "Edit Note";
        document.getElementById("save-note-button").textContent = "Update Note";
        const form = document.getElementById("note-form");
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        document.getElementById("note-title").focus();
        return;
    }
    if (!confirm("Delete this note?")) return;
    try {
        const user = await getCurrentUser();
        const { error } = await getSupabaseClient().from("notes").delete().eq("id", note.id).eq("user_id", user.id);
        if (error) throw error;
        await loadNotes();
        showMessage(document.getElementById("notes-message"), "Note deleted.");
    } catch (error) {
        showMessage(document.getElementById("notes-message"), error.message, "error");
    }
}
function initializeNotes() {
    const form = document.getElementById("note-form");
    const open = document.getElementById("add-note-button");
    open?.addEventListener("click", () => {
        resetNoteForm();
        form.hidden = false;
        form.scrollIntoView({ behavior: "smooth", block: "start" });
        document.getElementById("note-title").focus();
    });
    document.getElementById("cancel-note-button")?.addEventListener("click", resetNoteForm);
    form?.addEventListener("submit", saveNote);
    document.getElementById("notes-list")?.addEventListener("click", event => {
        if (event.target.closest("[data-note-empty-add]")) { open?.click(); return; }
        handleNoteAction(event);
    });
    document.getElementById("notes-search")?.addEventListener("input", event => {
        noteSearchTerm = event.target.value.trim().toLowerCase();
        renderNotes();
    });
    document.getElementById("notes-sort")?.addEventListener("change", renderNotes);
    document.querySelectorAll("[data-note-filter]").forEach(button => button.addEventListener("click", () => {
        activeNoteFilter = button.dataset.noteFilter;
        document.querySelectorAll("[data-note-filter]").forEach(item => {
            const active = item === button;
            item.classList.toggle("active", active);
            item.setAttribute("aria-pressed", String(active));
        });
        renderNotes();
    }));
    resetNoteForm();
}
let userProjectTasks = [];
let activeProjectFilter = "all";
async function loadProjects(){
    try {
        const u=await getCurrentUser();
        const [{data:projects,error:projectError},{data:tasks,error:taskError}]=await Promise.all([
            getSupabaseClient().from("projects").select("*").eq("user_id",u.id).order("created_at",{ascending:false}),
            getSupabaseClient().from("project_tasks").select("*").eq("user_id",u.id).order("position",{ascending:true}).order("created_at",{ascending:true})
        ]);
        if(projectError) throw projectError;
        if(taskError) throw taskError;
        userProjects=projects||[];
        userProjectTasks=tasks||[];
        syncProjectProgressFromTasks();
        renderProjects();
        renderAnalytics();
    } catch(e) {
        showMessage(document.getElementById("project-message"),"Could not load projects: "+e.message,"error");
    }
}
function getTasksForProject(projectId){return userProjectTasks.filter(task=>String(task.project_id)===String(projectId));}
function getProjectTaskProgress(projectId){
    const tasks=getTasksForProject(projectId);
    if(!tasks.length) return null;
    return Math.round(tasks.filter(task=>task.is_completed).length/tasks.length*100);
}
function syncProjectProgressFromTasks(){
    userProjects=userProjects.map(project=>{
        const progress=getProjectTaskProgress(project.id);
        return progress===null?project:{...project,progress,status:progress===100?"completed":(project.status==="completed"?"in_progress":project.status)};
    });
}
function renderProjectOverview(){
    const total=userProjectTasks.length,done=userProjectTasks.filter(task=>task.is_completed).length;
    const open=document.getElementById("project-open-task-count"),completed=document.getElementById("project-done-task-count");
    const progress=document.getElementById("project-overall-progress");
    const today=new Date();today.setHours(0,0,0,0);
    const dueSoon=userProjectTasks.filter(task=>!task.is_completed&&task.due_date&&new Date(task.due_date+"T00:00:00")>=today&&new Date(task.due_date+"T00:00:00")<=new Date(today.getTime()+7*86400000)).length;
    const overdue=userProjectTasks.filter(task=>!task.is_completed&&task.due_date&&new Date(task.due_date+"T00:00:00")<today).length;
    const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=String(value);};
    set("project-open-task-count",total-done);set("project-done-task-count",done);
    set("project-overall-progress",total?Math.round(done/total*100)+"%":"0%");
    set("project-due-soon-count",dueSoon);set("project-overdue-count",overdue);
}
function renderProjects(){
    const container=document.getElementById("projects-list");
    if(!container)return;
    const count=document.getElementById("project-count");
    if(count)count.textContent=userProjects.length;
    renderProjectOverview();
    const courseNames=new Map(studentData.courses.map(course=>[String(course.id),course.name]));
    const search=(document.getElementById("project-search")?.value||"").trim().toLowerCase();
    const sort=document.getElementById("project-sort")?.value||"updated";
    const today=new Date();today.setHours(0,0,0,0);
    let rows=userProjects.filter(project=>{
        const course=project.course_id?(courseNames.get(String(project.course_id))||"Course"):"Personal project";
        const matchesSearch=[project.title,project.description,course].join(" ").toLowerCase().includes(search);
        const overdue=project.due_date&&new Date(project.due_date+"T00:00:00")<today&&project.status!=="completed";
        const matchesFilter=activeProjectFilter==="all"||
            (activeProjectFilter==="active"&&!["completed","on_hold"].includes(project.status))||
            (activeProjectFilter==="planned"&&project.status==="planned")||
            (activeProjectFilter==="completed"&&project.status==="completed")||
            (activeProjectFilter==="overdue"&&overdue);
        return matchesSearch&&matchesFilter;
    });
    rows.sort((a,b)=>{
        if(sort==="name")return String(a.title||"").localeCompare(String(b.title||""));
        if(sort==="priority"){const rank={high:0,medium:1,low:2};return (rank[a.priority]??1)-(rank[b.priority]??1);}
        if(sort==="progress")return (getProjectTaskProgress(b.id)??Number(b.progress||0))-(getProjectTaskProgress(a.id)??Number(a.progress||0));
        if(sort==="due")return (a.due_date||"9999-12-31").localeCompare(b.due_date||"9999-12-31");
        return new Date(b.created_at||0)-new Date(a.created_at||0);
    });
    const summary=document.getElementById("project-results-summary");
    if(summary)summary.textContent="Showing "+rows.length+" of "+userProjects.length+" projects";
    if(!rows.length){
        const filtered=userProjects.length>0;
        container.innerHTML='<div class="empty-state project-empty-state"><span>' + hubIconSvg("diamond") + '</span><h3>'+ (filtered?"No matching projects":"Your project workspace is ready")+'</h3><p>'+ (filtered?"Try changing your search or filters.":"Create a project, define its goal and add small tasks to get started.")+'</p>'+(!filtered?'<button type="button" class="primary-button" data-project-empty-add>Create your first project</button>':'<button type="button" class="secondary-button" data-project-clear>Clear filters</button>')+'</div>';
        return;
    }
    container.innerHTML=rows.map(project=>{
        const tasks=getTasksForProject(project.id);
        const done=tasks.filter(task=>task.is_completed).length;
        const progress=getProjectTaskProgress(project.id)??Math.max(0,Math.min(100,Number(project.progress||0)));
        const courseName=project.course_id?(courseNames.get(String(project.course_id))||"Course"):"Personal project";
        const overdueTasks=tasks.filter(task=>!task.is_completed&&task.due_date&&new Date(task.due_date+"T00:00:00")<today).length;
        const dueLabel=project.due_date?formatDateOnly(project.due_date):"No target date";
        return `
            <article class="project-card project-work-card" data-project-card="${escapeHTML(project.id)}">
                <div class="project-card-top"><span class="project-status ${escapeHTML(project.status||"planned")}">${escapeHTML((project.status||"planned").replace("_"," "))}</span><span class="project-priority ${escapeHTML(project.priority||"medium")}">${escapeHTML(project.priority||"medium")} priority</span></div>
                <h3>${escapeHTML(project.title)}</h3>
                <p class="project-meta">${escapeHTML(courseName)} · ${tasks.length} tasks</p>
                <p class="project-description">${escapeHTML(project.description||"Add a short description of the result you want to achieve.")}</p>
                <div class="project-progress-label"><span>Project progress</span><strong>${progress}%</strong></div>
                <div class="project-progress-track" role="progressbar" aria-valuenow="${progress}" aria-valuemin="0" aria-valuemax="100" aria-label="Project completion"><span style="width:${progress}%"></span></div>
                <div class="project-card-facts"><span>${hubIconSvg("clock")} ${escapeHTML(dueLabel)}</span><span>${overdueTasks?'<b class="project-overdue-flag">'+overdueTasks+' overdue</b>':done+" / "+tasks.length+" done"}</span></div>
                <div class="project-checklist">
                    <div class="project-checklist-heading"><div><h4>Project checklist</h4><span>Keep each task small, clear and achievable.</span></div><strong>${done}/${tasks.length}</strong></div>
                    <div class="project-task-list">
                        ${tasks.length?tasks.map(task=>{
                            const taskOverdue=!task.is_completed&&task.due_date&&new Date(task.due_date+"T00:00:00")<today;
                            return `<div class="project-task-row ${task.is_completed?"is-complete":""} ${taskOverdue?"is-overdue":""}">
                                <label class="project-task-check"><input type="checkbox" data-project-task-toggle="${escapeHTML(task.id)}" ${task.is_completed?"checked":""}><span></span></label>
                                <div class="project-task-copy"><strong>${escapeHTML(task.title)}</strong>${task.due_date?"<small>"+(taskOverdue?"Overdue · ":"Due ")+escapeHTML(formatDateOnly(task.due_date))+"</small>":""}</div>
                                <button type="button" class="project-task-delete" data-project-task-delete="${escapeHTML(task.id)}" aria-label="Delete task">×</button>
                            </div>`;
                        }).join(""):'<p class="project-no-tasks">No tasks yet. Add one small action to get moving.</p>'}
                    </div>
                    <form class="project-add-task-form" data-project-task-form="${escapeHTML(project.id)}">
                        <input name="task_title" maxlength="180" placeholder="Add the next small task…" aria-label="New task" required>
                        <input name="task_due_date" type="date" aria-label="Task deadline">
                        <button type="submit" class="primary-button">Add task</button>
                    </form>
                </div>
                <div class="project-actions">
                    <button type="button" class="secondary-button" data-project-action="edit" data-id="${escapeHTML(project.id)}">Edit project</button>
                    <button type="button" class="danger-button" data-project-action="delete" data-id="${escapeHTML(project.id)}">Delete</button>
                </div>
            </article>`;
    }).join("");
}
function resetProjectForm(){
    const f=document.getElementById("project-form");if(!f)return;
    f.reset();document.getElementById("project-id").value="";document.getElementById("project-progress").value=0;
    document.getElementById("project-form-title").textContent="New Project";
    document.getElementById("save-project-button").textContent="Save Project";f.hidden=true;
}
async function saveProject(e){
    e.preventDefault();const b=document.getElementById("save-project-button");b.disabled=true;
    try{
        const u=await getCurrentUser(),id=document.getElementById("project-id").value;
        const progress=Number(document.getElementById("project-progress").value),status=document.getElementById("project-status").value;
        if(!Number.isInteger(progress)||progress<0||progress>100)throw Error("Progress must be between 0 and 100.");
        const p={user_id:u.id,course_id:document.getElementById("project-course").value||null,title:document.getElementById("project-title").value.trim(),description:document.getElementById("project-description").value.trim()||null,status,priority:document.getElementById("project-priority").value,progress:status==="completed"?100:progress,due_date:document.getElementById("project-due-date").value||null,updated_at:new Date().toISOString()};
        if(!p.title)throw Error("Enter a project title.");
        const q=id?getSupabaseClient().from("projects").update(p).eq("id",id).eq("user_id",u.id):getSupabaseClient().from("projects").insert(p);
        const {error}=await q;if(error)throw error;
        resetProjectForm();await loadProjects();showMessage(document.getElementById("project-message"),id?"Project updated.":"Project created. Add your first task to get started.");
    }catch(e){showMessage(document.getElementById("project-message"),e.message,"error");}
    finally{b.disabled=false;}
}
async function handleProjectAction(e){
    if(e.target.closest("[data-project-empty-add]")){document.getElementById("add-project-button")?.click();return;}
    if(e.target.closest("[data-project-clear]")){activeProjectFilter="all";const filter=document.getElementById("project-filter");if(filter)filter.value="all";const search=document.getElementById("project-search");if(search)search.value="";renderProjects();return;}
    const editDelete=e.target.closest("[data-project-action]");
    if(editDelete){
        const p=userProjects.find(x=>String(x.id)===editDelete.dataset.id);if(!p)return;
        if(editDelete.dataset.projectAction==="edit"){
            for(const [id,value] of [["project-id",p.id],["project-title",p.title],["project-course",p.course_id||""],["project-status",p.status||"planned"],["project-priority",p.priority||"medium"],["project-progress",p.progress||0],["project-due-date",p.due_date||""],["project-description",p.description||""]])document.getElementById(id).value=value;
            document.getElementById("project-form-title").textContent="Edit Project";
            document.getElementById("save-project-button").textContent="Update Project";
            document.getElementById("project-form").hidden=false;
            document.getElementById("project-form").scrollIntoView({behavior:"smooth",block:"start"});return;
        }
        if(!confirm("Delete this project and its checklist tasks?"))return;
        try{const u=await getCurrentUser();const {error}=await getSupabaseClient().from("projects").delete().eq("id",p.id).eq("user_id",u.id);if(error)throw error;await loadProjects();}
        catch(err){showMessage(document.getElementById("project-message"),err.message,"error");}
        return;
    }
    const taskDelete=e.target.closest("[data-project-task-delete]");
    if(taskDelete){
        try{const u=await getCurrentUser();const {error}=await getSupabaseClient().from("project_tasks").delete().eq("id",taskDelete.dataset.projectTaskDelete).eq("user_id",u.id);if(error)throw error;await loadProjects();}
        catch(err){showMessage(document.getElementById("project-message"),err.message,"error");}
        return;
    }
    const taskToggle=e.target.closest("[data-project-task-toggle]");
    if(taskToggle){
        taskToggle.disabled=true;
        try{const u=await getCurrentUser();const {error}=await getSupabaseClient().from("project_tasks").update({is_completed:taskToggle.checked,completed_at:taskToggle.checked?new Date().toISOString():null,updated_at:new Date().toISOString()}).eq("id",taskToggle.dataset.projectTaskToggle).eq("user_id",u.id);if(error)throw error;await loadProjects();}
        catch(err){taskToggle.disabled=false;taskToggle.checked=!taskToggle.checked;showMessage(document.getElementById("project-message"),err.message,"error");}
    }
}
async function addProjectTask(e){
    const form=e.target.closest("[data-project-task-form]");if(!form)return;
    e.preventDefault();const button=form.querySelector('button[type="submit"]');button.disabled=true;
    try{
        const u=await getCurrentUser(),title=form.elements.task_title.value.trim();
        if(!title)throw Error("Enter a task name.");
        const projectId=form.dataset.projectTaskForm;
        const existing=getTasksForProject(projectId);
        const {error}=await getSupabaseClient().from("project_tasks").insert({user_id:u.id,project_id:projectId,title,due_date:form.elements.task_due_date.value||null,position:existing.length});
        if(error)throw error;
        await loadProjects();
    }catch(err){showMessage(document.getElementById("project-message"),err.message,"error");}
    finally{button.disabled=false;}
}
function initializeProjects(){
    document.getElementById("project-search")?.addEventListener("input",renderProjects);
    document.getElementById("project-sort")?.addEventListener("change",renderProjects);
    document.getElementById("project-filter")?.addEventListener("change",event=>{activeProjectFilter=event.target.value;renderProjects();});

    document.getElementById("add-project-button")?.addEventListener("click",()=>{resetProjectForm();document.getElementById("project-form").hidden=false;document.getElementById("project-form").scrollIntoView({behavior:"smooth",block:"start"});});
    document.getElementById("cancel-project-button")?.addEventListener("click",resetProjectForm);
    document.getElementById("project-form")?.addEventListener("submit",saveProject);
    document.getElementById("projects-list")?.addEventListener("click",handleProjectAction);
    document.getElementById("projects-list")?.addEventListener("change",handleProjectAction);
    document.getElementById("projects-list")?.addEventListener("submit",addProjectTask);
}
function initializeAnalyticsControls() {
    const period = document.getElementById("analytics-period-filter");
    const course = document.getElementById("analytics-course-filter");
    if (!period || !course) return;
    period.addEventListener("change", renderAnalytics);
    course.addEventListener("change", renderAnalytics);
}

function renderAnalytics() {
    const root = document.getElementById("analytics");
    if (!root) return;

    const periodValue = document.getElementById("analytics-period-filter")?.value || "30";
    const courseValue = document.getElementById("analytics-course-filter")?.value || "all";
    const now = new Date();
    const cutoff = periodValue === "all" ? null : new Date(now.getTime() - Number(periodValue) * 86400000);
    const inPeriod = value => {
        if (!cutoff || !value) return true;
        // Study dates are calendar dates, not UTC instants. Parse date-only
        // values at local noon to avoid shifting them into the previous day.
        const valueText = String(value);
        const date = /^\d{4}-\d{2}-\d{2}$/.test(valueText)
            ? new Date(valueText + "T12:00:00")
            : new Date(valueText);
        return Number.isFinite(date.getTime()) && date >= cutoff && date <= now;
    };
    const matchesCourse = item => courseValue === "all" || String(item.course_id || "") === String(courseValue);
    const courses = studentData.courses || [];
    const assignments = (studentData.assignments || []).filter(matchesCourse);
    const exams = (studentData.exams || []).filter(matchesCourse);
    const sessions = (studySessions || []).filter(s => s.is_completed && matchesCourse(s) && inPeriod(s.study_date));
    const grades = (gradeEntries || []).filter(matchesCourse);
    const projects = (userProjects || []).filter(matchesCourse);
    const minutesFor = session => {
        if (!session.start_time || !session.end_time) return 0;
        const [sh, sm] = session.start_time.split(":").map(Number);
        const [eh, em] = session.end_time.split(":").map(Number);
        const duration = (eh * 60 + em) - (sh * 60 + sm);
        return Number.isFinite(duration) && duration > 0 ? duration : 0;
    };
    const totalMinutes = sessions.reduce((sum, session) => sum + minutesFor(session), 0);
    const completedAssignments = assignments.filter(item => item.completed).length;
    const pendingAssignments = assignments.filter(item => !item.completed);
    const todayKey = localDateKey(now);
    const overdueAssignments = pendingAssignments.filter(item => {
        if (!item.due_date) return false;
        const dueDate = new Date(item.due_date);
        return !Number.isNaN(dueDate.getTime()) && dueDate < now;
    });
    const upcomingExams = exams.filter(item => item.exam_date && new Date(item.exam_date) >= now);
    const activeProjects = projects.filter(item => item.status !== "completed");
    const courseGrades = courses.filter(matchesCourse).map(course => {
        const result = calculateCourseGrade(grades.filter(item => String(item.course_id) === String(course.id)));
        return { name: course.name, value: result?.average ?? null };
    }).filter(item => Number.isFinite(item.value));
    const averageGrade = courseGrades.length
        ? courseGrades.reduce((sum, item) => sum + item.value, 0) / courseGrades.length
        : null;

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };

    const courseFilter = document.getElementById("analytics-course-filter");
    if (courseFilter) {
        const previous = courseFilter.value || "all";
        const options = '<option value="all">All courses</option>' + courses.map(course =>
            '<option value="' + escapeHTML(course.id) + '">' + escapeHTML(course.name) + '</option>'
        ).join("");
        if (courseFilter.innerHTML !== options) {
            courseFilter.innerHTML = options;
            courseFilter.value = courses.some(course => String(course.id) === previous) ? previous : "all";
        }
    }

    setText("analytics-average-grade", averageGrade === null ? "—" : averageGrade.toFixed(1) + "%");
    setText("analytics-assignment-rate", assignments.length ? Math.round(completedAssignments / assignments.length * 100) + "%" : "—");
    setText("analytics-assignment-detail", assignments.length
        ? completedAssignments + " of " + assignments.length + " completed · " + overdueAssignments.length + " overdue"
        : "No assignments recorded");
    setText("analytics-study-hours", (totalMinutes / 60).toFixed(1) + "h");
    setText("analytics-study-detail", periodValue === "all" ? "Across all recorded sessions" : "Within the selected period");
    setText("analytics-study-count", String(sessions.length));
    setText("analytics-exam-count", String(upcomingExams.length));
    setText("analytics-active-projects", String(activeProjects.length));
    setText("analytics-project-detail", projects.length
        ? projects.filter(item => item.status === "completed").length + " of " + projects.length + " completed"
        : "No projects recorded");

    // Derive concise learning signals from the same filtered data used by the dashboard.
    const strongestCourse = courseGrades.slice().sort((a, b) => b.value - a.value)[0];
    setText("analytics-strongest-course", strongestCourse ? strongestCourse.name : "Not available");
    setText("analytics-strongest-detail", strongestCourse
        ? strongestCourse.value.toFixed(1) + "% recorded average"
        : "Add assessment results to compare courses.");

    const validSessionDurations = sessions.map(minutesFor).filter(value => value > 0);
    const averageSession = validSessionDurations.length
        ? validSessionDurations.reduce((sum, value) => sum + value, 0) / validSessionDurations.length
        : null;
    setText("analytics-average-session", averageSession === null
        ? "—"
        : averageSession >= 60
            ? (averageSession / 60).toFixed(1) + "h"
            : Math.round(averageSession) + " min");
    setText("analytics-session-detail", validSessionDurations.length
        ? "Across " + validSessionDurations.length + " completed sessions"
        : "Complete a session to calculate your average.");

    const weekdayTotals = new Map();
    sessions.forEach(session => {
        const duration = minutesFor(session);
        if (!duration || !session.study_date) return;
        const date = new Date(session.study_date + "T12:00:00");
        if (!Number.isFinite(date.getTime())) return;
        const weekday = date.toLocaleDateString("en-US", { weekday: "long" });
        weekdayTotals.set(weekday, (weekdayTotals.get(weekday) || 0) + duration);
    });
    const activeWeekday = [...weekdayTotals.entries()].sort((a, b) => b[1] - a[1])[0];
    setText("analytics-active-weekday", activeWeekday ? activeWeekday[0] : "—");
    setText("analytics-weekday-detail", activeWeekday
        ? (activeWeekday[1] / 60).toFixed(1) + " study hours recorded"
        : "Complete sessions on different days to reveal a pattern.");

    const upcomingDeadlines = [
        ...pendingAssignments.filter(item => item.due_date).map(item => ({
            title: item.title, date: item.due_date, kind: "Assignment"
        })),
        ...exams.filter(item => item.exam_date).map(item => ({
            title: item.title, date: item.exam_date, kind: "Exam"
        }))
    ].filter(item => {
        const date = new Date(item.date);
        return Number.isFinite(date.getTime()) && date >= now;
    }).sort((a, b) => new Date(a.date) - new Date(b.date));
    const nextDeadline = upcomingDeadlines[0];
    setText("analytics-next-deadline", nextDeadline
        ? new Date(nextDeadline.date).toLocaleDateString("en-US", { month: "short", day: "numeric" })
        : "All clear");
    setText("analytics-deadline-detail", nextDeadline
        ? nextDeadline.kind + ": " + nextDeadline.title
        : "No upcoming dated assignments or exams.");

    const svgRing = (value, label, color, size = 184) => {
        const safeValue = Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : 0;
        const radius = 72;
        const circumference = 2 * Math.PI * radius;
        const dash = circumference * safeValue / 100;
        return '<svg class="analytics-ring-svg" viewBox="0 0 200 200" role="img" aria-label="' +
            escapeHTML(label) + '">' +
            '<circle cx="100" cy="100" r="' + radius + '" fill="none" stroke="var(--border)" stroke-width="13"/>' +
            '<circle cx="100" cy="100" r="' + radius + '" fill="none" stroke="' + color + '" stroke-width="13" stroke-linecap="round" ' +
            'stroke-dasharray="' + dash.toFixed(1) + ' ' + circumference.toFixed(1) + '" transform="rotate(-90 100 100)"/>' +
            '<text x="100" y="94" class="analytics-ring-value">' + (Number.isFinite(value) ? Math.round(value) + "%" : "—") + '</text>' +
            '<text x="100" y="117" class="analytics-ring-label">' + escapeHTML(label) + '</text></svg>';
    };

    const gradeRing = document.getElementById("analytics-grade-ring");
    if (gradeRing) gradeRing.innerHTML = averageGrade === null
        ? '<div class="analytics-ring-empty"><strong>—</strong><span>No grades yet</span></div>'
        : svgRing(averageGrade, "AVERAGE", "var(--viz-series-2)");

    const studyDays = new Set(sessions.filter(session => minutesFor(session) > 0).map(session => session.study_date));
    const consistency = Math.round(studyDays.size / Math.max(1, periodValue === "all" ? 30 : Number(periodValue)) * 100);
    setText("analytics-consistency", studyDays.size ? studyDays.size + " study days" : "Not enough data");
    if (studyDays.size) {
        setText("analytics-insight-title", consistency >= 40 ? "You are building a rhythm" : "Your next step: consistency");
        setText("analytics-insight-copy", consistency >= 40
            ? "You studied on " + studyDays.size + " different days in this period. Keep protecting that routine."
            : "You have " + studyDays.size + " recorded study days. A few focused sessions each week can build momentum.");
    } else {
        setText("analytics-insight-title", "Your academic picture");
        setText("analytics-insight-copy", "Complete study sessions and record assessment results to unlock meaningful insights here.");
    }

    const renderHorizontalBars = (id, rows, formatter, emptyMessage, maximum = null) => {
        const container = document.getElementById(id);
        if (!container) return;
        if (!rows.length) {
            container.innerHTML = '<p class="muted-copy analytics-empty-message">' + escapeHTML(emptyMessage) + '</p>';
            return;
        }
        const max = maximum || Math.max(1, ...rows.map(row => row.value));
        container.innerHTML = rows.map(row => {
            const width = row.value > 0 ? Math.max(2, Math.min(100, row.value / max * 100)) : 0;
            return '<div class="analytics-course-row"><div class="analytics-course-row-top"><span>' +
                escapeHTML(row.name) + '</span><strong>' + escapeHTML(formatter(row.value)) +
                '</strong></div><div class="analytics-course-track"><i style="width:' + width.toFixed(1) + '%"></i></div></div>';
        }).join("");
    };

    renderHorizontalBars("analytics-grades-chart", courseGrades.slice().sort((a, b) => b.value - a.value),
        value => value.toFixed(1) + "%", "Add assessment results to compare course grades.", 100);

    const assessmentRows = grades.slice()
        .sort((a, b) => new Date(b.created_at || b.updated_at || 0) - new Date(a.created_at || a.updated_at || 0))
        .slice(0, 7).reverse().map(item => ({
            name: (courses.find(course => String(course.id) === String(item.course_id))?.name || "Course") + " · " + (item.title || "Assessment"),
            value: Number(item.score) / Number(item.max_score) * 100,
            date: item.created_at || item.updated_at || ""
        })).filter(item => Number.isFinite(item.value));
    const assessmentContainer = document.getElementById("analytics-assessment-chart");
    if (assessmentContainer) {
        assessmentContainer.innerHTML = assessmentRows.length
            ? assessmentRows.map(item => '<div class="analytics-assessment-row"><span class="analytics-assessment-dot"></span><div><strong>' +
                escapeHTML(item.name) + '</strong><small>' + (item.date ? escapeHTML(new Date(item.date).toLocaleDateString()) : "Recorded assessment") +
                '</small></div><b>' + item.value.toFixed(1) + '%</b></div>').join("")
            : '<p class="muted-copy analytics-empty-message">Your recent assessment results will appear here.</p>';
    }

    const dayCount = periodValue === "7" ? 7 : periodValue === "30" ? 30 : 90;
    const activityRows = [];
    for (let offset = dayCount - 1; offset >= 0; offset--) {
        const date = new Date(now);
        date.setHours(0, 0, 0, 0);
        date.setDate(date.getDate() - offset);
        const key = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
        const minutes = sessions.filter(session => session.study_date === key).reduce((sum, session) => sum + minutesFor(session), 0);
        activityRows.push({ name: date.toLocaleDateString("en-US", { month: "short", day: "numeric" }), value: minutes, date: key });
    }
    const weeklyRows = activityRows.length > 14
        ? activityRows.filter((item, index) => index % 7 === 6 || index === activityRows.length - 1)
            .map((item, index) => {
                const endIndex = activityRows.indexOf(item);
                const startIndex = Math.max(0, endIndex - 6);
                return { name: "Week " + (index + 1), value: activityRows.slice(startIndex, endIndex + 1).reduce((sum, day) => sum + day.value, 0) };
            })
        : activityRows;

    const activityContainer = document.getElementById("analytics-study-chart");
    if (activityContainer) {
        if (!weeklyRows.length || !weeklyRows.some(row => row.value > 0)) {
            activityContainer.innerHTML = '<p class="muted-copy analytics-empty-message">Complete study sessions to see your activity chart.</p>';
        } else {
            const maxActivity = Math.max(60, ...weeklyRows.map(row => row.value));
            const chartWidth = 720, chartHeight = 250, left = 42, bottom = 198, top = 18;
            const slot = (chartWidth - left - 18) / weeklyRows.length;
            const bars = weeklyRows.map((row, index) => {
                const height = Math.max(2, row.value / maxActivity * (bottom - top));
                const x = left + index * slot + slot * .2;
                const y = bottom - height;
                return '<g><title>' + escapeHTML(row.name + ": " + (row.value / 60).toFixed(1) + " hours") + '</title>' +
                    '<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + (slot * .6).toFixed(1) +
                    '" height="' + height.toFixed(1) + '" rx="7" class="analytics-activity-bar"/>' +
                    '<text x="' + (x + slot * .3).toFixed(1) + '" y="222" text-anchor="middle" class="analytics-axis-label">' +
                    escapeHTML(row.name) + '</text></g>';
            }).join("");
            activityContainer.innerHTML = '<svg class="analytics-activity-svg" viewBox="0 0 ' + chartWidth + ' ' + chartHeight +
                '" role="img" aria-label="Study time activity chart">' +
                '<line x1="' + left + '" y1="' + bottom + '" x2="710" y2="' + bottom + '" class="analytics-axis-line"/>' +
                '<line x1="' + left + '" y1="108" x2="710" y2="108" class="analytics-grid-line"/>' +
                bars + '</svg>';
        }
    }
    setText("analytics-study-total-label", periodValue === "all" ? "Recent 90 days" : "Last " + periodValue + " days");
    setText("analytics-study-footnote", periodValue === "all"
        ? "The chart shows your recent 90 days; the study-time total includes all recorded sessions."
        : "Each column represents a day or a grouped week. Select a column to compare periods visually.");

    const courseStudy = courses.filter(matchesCourse).map(course => ({
        name: course.name,
        value: sessions.filter(session => String(session.course_id || "") === String(course.id))
            .reduce((sum, session) => sum + minutesFor(session), 0)
    })).filter(item => item.value > 0).sort((a, b) => b.value - a.value);
    const courseStudyContainer = document.getElementById("analytics-course-study-chart");
    if (courseStudyContainer) {
        if (!courseStudy.length) {
            courseStudyContainer.innerHTML = '<p class="muted-copy analytics-empty-message">Link study sessions to courses to see your time distribution.</p>';
        } else {
            const total = courseStudy.reduce((sum, item) => sum + item.value, 0);
            const colors = ["var(--viz-series-2)", "var(--viz-series-3)", "var(--viz-series-4)", "var(--viz-series-5)", "var(--viz-series-6)"];
            let offset = 0;
            const circumference = 2 * Math.PI * 58;
            const circles = courseStudy.map((item, index) => {
                const fraction = item.value / total;
                const segment = fraction * circumference;
                const circle = '<circle cx="76" cy="76" r="58" fill="none" stroke="' + colors[index % colors.length] +
                    '" stroke-width="17" stroke-dasharray="' + segment.toFixed(2) + ' ' + circumference.toFixed(2) +
                    '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 76 76)"/>';
                offset += segment;
                return circle;
            }).join("");
            courseStudyContainer.innerHTML = '<div class="analytics-donut-wrap"><svg viewBox="0 0 152 152" role="img" aria-label="Study time distribution">' +
                '<circle cx="76" cy="76" r="58" fill="none" stroke="var(--border)" stroke-width="17"/>' + circles +
                '<text x="76" y="72" class="analytics-donut-total">' + (total / 60).toFixed(1) + '</text>' +
                '<text x="76" y="91" class="analytics-donut-unit">HOURS</text></svg></div><div class="analytics-legend">' +
                courseStudy.map((item, index) => '<div class="analytics-legend-row"><span><i style="background:' + colors[index % colors.length] +
                    '"></i>' + escapeHTML(item.name) + '</span><strong>' + (item.value / 60).toFixed(1) + 'h</strong></div>').join("") +
                '</div>';
        }
    }

    const workloadRows = [
        { name: "Completed", value: completedAssignments, color: "var(--viz-series-2)" },
        { name: "Pending", value: Math.max(0, pendingAssignments.length - overdueAssignments.length), color: "var(--viz-series-3)" },
        { name: "Overdue", value: overdueAssignments.length, color: "var(--viz-series-4)" }
    ];
    const workloadContainer = document.getElementById("analytics-workload-chart");
    if (workloadContainer) {
        const total = assignments.length;
        if (!total) {
            workloadContainer.innerHTML = '<p class="muted-copy analytics-empty-message">Add assignments to see your workload breakdown.</p>';
        } else {
            let offset = 0;
            const circumference = 2 * Math.PI * 58;
            const segments = workloadRows.map(row => {
                const segment = row.value / total * circumference;
                const markup = '<circle cx="76" cy="76" r="58" fill="none" stroke="' + row.color +
                    '" stroke-width="17" stroke-dasharray="' + segment.toFixed(2) + ' ' + circumference.toFixed(2) +
                    '" stroke-dashoffset="' + (-offset).toFixed(2) + '" transform="rotate(-90 76 76)"/>';
                offset += segment;
                return markup;
            }).join("");
            workloadContainer.innerHTML = '<div class="analytics-donut-wrap"><svg viewBox="0 0 152 152" role="img" aria-label="Assignment status breakdown">' +
                '<circle cx="76" cy="76" r="58" fill="none" stroke="var(--border)" stroke-width="17"/>' + segments +
                '<text x="76" y="72" class="analytics-donut-total">' + total + '</text><text x="76" y="91" class="analytics-donut-unit">TASKS</text></svg></div>' +
                '<div class="analytics-legend">' + workloadRows.map(row => '<div class="analytics-legend-row"><span><i style="background:' +
                    row.color + '"></i>' + row.name + '</span><strong>' + row.value + '</strong></div>').join("") + '</div>';
        }
    }

    const projectRows = projects.map(project => ({
        name: project.title,
        value: project.status === "completed" ? 100 : Math.max(0, Math.min(100, Number(project.progress) || 0)),
        status: project.status
    })).sort((a, b) => b.value - a.value);
    const projectContainer = document.getElementById("analytics-project-chart");
    if (projectContainer) {
        projectContainer.innerHTML = projectRows.length
            ? projectRows.map(project => '<div class="analytics-project-row"><div class="analytics-project-top"><strong>' +
                escapeHTML(project.name) + '</strong><span>' + Math.round(project.value) + '%</span></div><div class="analytics-project-track"><i style="width:' +
                project.value + '%"></i></div><small>' + (project.status === "completed" ? "Completed" : "In progress") + '</small></div>').join("")
            : '<p class="muted-copy analytics-empty-message">Create projects and update their progress to track them here.</p>';
    }
}

function initializeStudyAssistant() {
    const out = document.getElementById("assistant-response");
    if (!out) return;

    const setText = (id, value) => {
        const element = document.getElementById(id);
        if (element) element.textContent = value;
    };
    const showReview = (title, html, status = "UPDATED") => {
        setText("assistant-response-title", title);
        setText("assistant-response-status", status);
        out.innerHTML = html;
        out.scrollIntoView({ behavior: "smooth", block: "nearest" });
    };
    const dateOnly = value => {
        if (!value) return null;
        const date = new Date(value.length === 10 ? value + "T12:00:00" : value);
        return Number.isFinite(date.getTime()) ? date : null;
    };
    const daysUntil = value => {
        const date = dateOnly(value);
        if (!date) return null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        date.setHours(0, 0, 0, 0);
        return Math.round((date - today) / 86400000);
    };
    const refreshOverview = () => {
        const assignments = studentData.assignments || [];
        const openAssignments = assignments.filter(item => !item.completed);
        const openPriorities = (priorityItems || []).filter(item => !item.is_completed);
        const now = new Date();
        const deadlines = [
            ...openAssignments.filter(item => item.due_date).map(item => item.due_date),
            ...(studentData.exams || []).filter(item => item.exam_date).map(item => item.exam_date)
        ].filter(value => {
            const days = daysUntil(value);
            return days !== null && days >= 0 && days <= 7;
        });
        const coursesWithGrades = (studentData.courses || []).filter(course =>
            Number.isFinite(calculateCourseGrade((gradeEntries || []).filter(entry => String(entry.course_id) === String(course.id)))?.average)
        );
        const sessions = (studySessions || []).filter(session => session.is_completed && session.study_date);
        const weekStart = new Date(now);
        weekStart.setHours(0, 0, 0, 0);
        weekStart.setDate(weekStart.getDate() - ((weekStart.getDay() + 6) % 7));
        const weeklyMinutes = sessions.reduce((sum, session) => {
            const day = dateOnly(session.study_date);
            if (!day || day < weekStart || day > now || !session.start_time || !session.end_time) return sum;
            const [sh, sm] = session.start_time.split(":").map(Number);
            const [eh, em] = session.end_time.split(":").map(Number);
            const duration = eh * 60 + em - (sh * 60 + sm);
            return sum + (Number.isFinite(duration) && duration > 0 ? duration : 0);
        }, 0);
        setText("assistant-open-work", String(openAssignments.length + openPriorities.length));
        setText("assistant-upcoming-count", String(deadlines.length));
        setText("assistant-grade-count", String(coursesWithGrades.length));
        setText("assistant-study-time", (weeklyMinutes / 60).toFixed(1) + "h");
    };
    refreshOverview();
    window.refreshStudyAssistantOverview = refreshOverview;

    document.getElementById("assistant-workload-button")?.addEventListener("click", () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const dayKey = date => {
            if (!(date instanceof Date) || !Number.isFinite(date.getTime())) return "";
            return [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
        };
        const todayKey = dayKey(today);
        const taskItems = [
            ...(studentData.assignments || [])
                .filter(item => item.completed !== true)
                .map(item => ({ title: item.title || "Untitled assignment", kind: "Assignment", date: item.due_date || "", priority: "Medium" })),
            ...(priorityItems || [])
                .filter(item => item.is_completed !== true)
                .map(item => ({ title: item.title || "Untitled priority", kind: "Personal priority", date: item.due_date || "", priority: item.priority_level || "Medium" }))
        ];
        const examItems = (studentData.exams || [])
            .filter(item => item.exam_date)
            .map(item => ({ title: item.title || "Untitled exam", kind: "Exam", date: item.exam_date }));
        const datedTasks = taskItems
            .map(item => ({ ...item, days: daysUntil(item.date) }))
            .filter(item => item.days !== null);
        const datedExams = examItems
            .map(item => ({ ...item, days: daysUntil(item.date) }))
            .filter(item => item.days !== null);
        const overdue = datedTasks.filter(item => item.days < 0);
        const dueSoon = [...datedTasks, ...datedExams]
            .filter(item => item.days >= 0 && item.days <= 7)
            .sort((a, b) => a.days - b.days);
        const urgentTasks = datedTasks.filter(item => item.days >= 0 && item.days <= 3);
        const nearExams = datedExams.filter(item => item.days >= 0 && item.days <= 7);
        const deadlineGroups = new Map();
        [...datedTasks, ...datedExams].filter(item => item.days >= 0 && item.days <= 7).forEach(item => {
            const key = String(item.date).slice(0, 10);
            deadlineGroups.set(key, (deadlineGroups.get(key) || 0) + 1);
        });
        const clusters = [...deadlineGroups.entries()]
            .filter(([, count]) => count >= 2)
            .sort((a, b) => a[0].localeCompare(b[0]));
        const plannedSessions = (studySessions || []).filter(session => {
            const date = dateOnly(session.study_date);
            return session.is_completed !== true && date && date >= today && date <= new Date(today.getTime() + 7 * 86400000);
        });
        const missedSessions = (studySessions || []).filter(session => {
            const date = dateOnly(session.study_date);
            return session.is_completed !== true && date && date < today;
        });
        const weeklyClassCount = (studentData.timetable || []).length;
        const weeklyClassMinutes = (studentData.timetable || []).reduce((sum, entry) =>
            sum + (typeof getTimetableDurationMinutes === "function" ? getTimetableDurationMinutes(entry) : 0), 0);
        const courseRisks = (studentData.courses || []).map(course => ({
            name: course.name || "Unnamed course",
            result: calculateCourseGrade((gradeEntries || []).filter(entry => String(entry.course_id) === String(course.id)))
        })).filter(item => Number.isFinite(item.result?.average) && item.result.average < 60)
          .sort((a, b) => a.result.average - b.result.average);

        let pressure = "Manageable";
        let pressureClass = "manageable";
        if (overdue.length >= 3 || urgentTasks.length >= 4 || (nearExams.some(item => item.days <= 3) && urgentTasks.length >= 2)) {
            pressure = "High";
            pressureClass = "high";
        } else if (overdue.length > 0 || urgentTasks.length >= 2 || nearExams.some(item => item.days <= 7) || clusters.length > 0) {
            pressure = "Elevated";
            pressureClass = "elevated";
        } else if (dueSoon.length >= 4 || missedSessions.length >= 2) {
            pressure = "Building";
            pressureClass = "building";
        }

        const signals = [
            { value: String(taskItems.length), label: "Open assignments & priorities" },
            { value: String(overdue.length), label: "Overdue items" },
            { value: String(dueSoon.length), label: "Deadlines in the next 7 days" },
            { value: String(plannedSessions.length), label: "Study sessions planned this week" }
        ];
        const signalMarkup = signals.map(item =>
            '<article class="assistant-workload-stat"><strong>' + escapeHTML(item.value) + '</strong><span>' + escapeHTML(item.label) + '</span></article>'
        ).join("");

        const insights = [];
        if (overdue.length) {
            insights.push({
                level: "high",
                title: overdue.length + " item" + (overdue.length === 1 ? " is" : "s are") + " overdue",
                detail: "Review these first and decide whether each needs a new deadline or a smaller next action."
            });
        }
        if (urgentTasks.length) {
            insights.push({
                level: urgentTasks.length >= 3 ? "high" : "attention",
                title: urgentTasks.length + " assignment" + (urgentTasks.length === 1 ? "" : "s") + " or priority items due within 3 days",
                detail: "Protect time for the nearest deadlines before adding optional work."
            });
        }
        if (nearExams.length) {
            insights.push({
                level: "attention",
                title: nearExams.length + " exam" + (nearExams.length === 1 ? "" : "s") + " coming up within 7 days",
                detail: "Break revision into focused sessions and start with the topics you find hardest."
            });
        }
        if (clusters.length) {
            const busiest = clusters.sort((a, b) => b[1] - a[1])[0];
            insights.push({
                level: "attention",
                title: "Several deadlines share " + formatDateOnly(busiest[0]),
                detail: busiest[1] + " dated items fall on the same day. Try to complete part of that work earlier."
            });
        }
        if (missedSessions.length) {
            insights.push({
                level: "attention",
                title: missedSessions.length + " planned study session" + (missedSessions.length === 1 ? " needs" : "s need") + " review",
                detail: "Reschedule only the sessions that still matter; do not overload the rest of your week to catch up."
            });
        }
        if (!plannedSessions.length && taskItems.length) {
            insights.push({
                level: "neutral",
                title: "No study sessions are planned for the next 7 days",
                detail: "Add one realistic study block for your nearest deadline, then build from there."
            });
        }
        if (courseRisks.length) {
            insights.push({
                level: "attention",
                title: courseRisks.length + " course" + (courseRisks.length === 1 ? "" : "s") + " currently have recorded averages below 60%",
                detail: courseRisks.slice(0, 3).map(item => item.name + " (" + item.result.average.toFixed(1) + "%)").join(", ") + ". Review the assessment breakdown before deciding where to focus."
            });
        }
        if (!insights.length) {
            insights.push({
                level: "positive",
                title: "No major workload pressure signals found",
                detail: "Keep deadlines up to date and plan study sessions around your upcoming classes and assessments."
            });
        }

        const nextActions = [];
        if (overdue.length) nextActions.push("Choose the most important overdue item and define one small action you can finish today.");
        if (urgentTasks.length || nearExams.length) nextActions.push("Reserve a focused study block for the nearest assignment or exam.");
        if (!plannedSessions.length && taskItems.length) nextActions.push("Plan one realistic study session instead of filling every free hour.");
        if (clusters.length) nextActions.push("Start one item from the busiest deadline day before that date arrives.");
        if (!nextActions.length) nextActions.push("Review your next deadline and keep your current study rhythm consistent.");

        const pressureDescription = {
            high: "Several urgent signals are present. Reduce competing tasks and focus on the most time-sensitive work.",
            elevated: "Your workload needs attention, but a few deliberate choices can keep it under control.",
            building: "Some pressure is approaching. A little planning now can prevent a last-minute rush.",
            manageable: "Your recorded workload currently shows no major pressure signals."
        }[pressureClass];

        const classHours = weeklyClassMinutes / 60;
        const classLabel = weeklyClassMinutes
            ? (Number.isInteger(classHours) ? classHours.toFixed(0) : classHours.toFixed(1)) + "h"
            : "Not recorded";
        const overview = '<div class="assistant-workload-heading ' + pressureClass + '">' +
            '<div><span class="assistant-eyebrow">CURRENT WORKLOAD SIGNAL</span><strong>' + escapeHTML(pressure) + '</strong><p>' + escapeHTML(pressureDescription) + '</p></div>' +
            '<span class="assistant-workload-badge">' + escapeHTML(pressure) + '</span></div>' +
            '<div class="assistant-workload-grid">' + signalMarkup + '</div>' +
            '<div class="assistant-workload-context"><span>WEEKLY TIMETABLE</span><strong>' + weeklyClassCount + ' class entries · ' + escapeHTML(classLabel) + ' scheduled</strong></div>';

        const insightMarkup = '<div class="assistant-workload-insights">' + insights.map(item =>
            '<article class="assistant-workload-insight ' + item.level + '"><span aria-hidden="true"></span><div><strong>' + escapeHTML(item.title) + '</strong><p>' + escapeHTML(item.detail) + '</p></div></article>'
        ).join("") + '</div>';
        const actionsMarkup = '<div class="assistant-next-step"><strong>Suggested next actions</strong><ol>' +
            nextActions.map(item => '<li>' + escapeHTML(item) + '</li>').join("") +
            '</ol></div>';
        const coverage = '<p class="assistant-workload-disclaimer">This is a rule-based review of the records in your Student Hub, not a prediction of task difficulty or the hours each task will take. It does not change or send any of your data.</p>';
        showReview("Your academic workload", overview + '<h4 class="assistant-list-heading">What needs your attention</h4>' + insightMarkup + actionsMarkup + coverage, pressure === "High" ? "HIGH PRESSURE" : pressure === "Elevated" ? "NEEDS ATTENTION" : "ANALYSIS READY");
    });

    document.getElementById("assistant-plan-button")?.addEventListener("click", () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const addDays = (date, amount) => {
            const next = new Date(date);
            next.setDate(next.getDate() + amount);
            return next;
        };
        const dateKey = date => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
        const week = Array.from({ length: 7 }, (_, index) => {
            const date = addDays(today, index);
            const key = dateKey(date);
            const dayName = date.toLocaleDateString("en-US", { weekday: "long" });
            const classMinutes = (studentData.timetable || [])
                .filter(entry => entry.day_of_week === dayName)
                .reduce((total, entry) => total + getTimetableDurationMinutes(entry), 0);
            const existingSessions = (studySessions || [])
                .filter(session => session.study_date === key && session.is_completed !== true)
                .reduce((total, session) => total + getStudySessionDuration(session), 0);
            return { date, key, dayName, classMinutes, existingSessions, proposedMinutes: 0, tasks: [] };
        });

        const tasks = [
            ...(studentData.assignments || []).filter(item => item.completed !== true).map(item => ({
                title: item.title || "Untitled assignment", kind: "Assignment",
                date: item.due_date || "", priority: "Medium", minutes: 45
            })),
            ...(priorityItems || []).filter(item => item.is_completed !== true).map(item => ({
                title: item.title || "Untitled priority", kind: "Personal priority",
                date: item.due_date || "", priority: item.priority_level || "Medium",
                minutes: String(item.priority_level || "medium").toLowerCase() === "high" ? 45 : 30
            })),
            ...(studentData.exams || []).filter(item => item.exam_date && daysUntil(item.exam_date) !== null && daysUntil(item.exam_date) >= 0).map(item => ({
                title: item.title || "Untitled exam", kind: "Exam",
                date: item.exam_date, priority: "High", minutes: 60
            }))
        ].map((item, index) => ({ ...item, days: daysUntil(item.date), originalIndex: index }));

        const priorityRank = value => {
            const key = String(value || "").toLowerCase();
            return key === "high" ? 0 : key === "low" ? 2 : 1;
        };
        tasks.sort((a, b) => {
            const ad = a.days === null ? 99999 : a.days;
            const bd = b.days === null ? 99999 : b.days;
            return ad - bd || priorityRank(a.priority) - priorityRank(b.priority) || a.originalIndex - b.originalIndex;
        });

        const unplaced = [];
        tasks.forEach(task => {
            const latest = task.days === null ? 6 : Math.max(0, Math.min(6, task.days));
            const candidates = week.slice(0, latest + 1).filter(day => day.existingSessions + day.proposedMinutes + task.minutes <= 120);
            if (!candidates.length) {
                unplaced.push(task);
                return;
            }
            candidates.sort((a, b) => {
                const loadA = a.existingSessions + a.proposedMinutes + a.classMinutes * 0.3;
                const loadB = b.existingSessions + b.proposedMinutes + b.classMinutes * 0.3;
                return loadA - loadB || a.date - b.date;
            });
            const chosen = candidates[0];
            chosen.tasks.push(task);
            chosen.proposedMinutes += task.minutes;
        });

        const plannedCount = week.reduce((total, day) => total + day.tasks.length, 0);
        const totalMinutes = week.reduce((total, day) => total + day.proposedMinutes, 0);
        const formatDuration = minutes => minutes >= 60
            ? Math.floor(minutes / 60) + "h" + (minutes % 60 ? " " + minutes % 60 + "m" : "")
            : minutes + " min";
        const dayCards = week.map(day => {
            const classLabel = day.classMinutes ? formatDuration(day.classMinutes) + " of classes" : "No classes recorded";
            const existingLabel = day.existingSessions ? formatDuration(day.existingSessions) + " already planned" : "No study sessions booked";
            const tasksMarkup = day.tasks.length
                ? '<ol class="assistant-plan-task-list">' + day.tasks.map(task => {
                    const timing = task.days === null ? "No deadline" : task.days < 0 ? Math.abs(task.days) + "d overdue" : task.days === 0 ? "Due today" : task.days === 1 ? "Due tomorrow" : "Due in " + task.days + "d";
                    return '<li><div><strong>' + escapeHTML(task.title) + '</strong><small>' + escapeHTML(task.kind + " · " + timing) + '</small></div><span>' + task.minutes + ' min</span></li>';
                }).join("") + '</ol>'
                : '<p class="assistant-plan-empty">No new focus block suggested for this day.</p>';
            return '<article class="assistant-plan-day"><div class="assistant-plan-day-heading"><div><strong>' +
                escapeHTML(day.dayName) + '</strong><small>' + escapeHTML(day.date.toLocaleDateString("en-US", { month: "short", day: "numeric" })) +
                '</small></div><span>' + (day.tasks.length ? formatDuration(day.proposedMinutes) : "Open") +
                '</span></div><div class="assistant-plan-day-context">' + escapeHTML(classLabel + " · " + existingLabel) +
                '</div>' + tasksMarkup + '</article>';
        }).join("");

        const summary = '<div class="assistant-plan-summary"><article><span>FOCUS BLOCKS</span><strong>' + plannedCount +
            '</strong></article><article><span>SUGGESTED STUDY TIME</span><strong>' + formatDuration(totalMinutes) +
            '</strong></article><article><span>UNSCHEDULED</span><strong>' + unplaced.length + '</strong></article></div>';
        const overflow = unplaced.length
            ? '<div class="assistant-plan-warning"><strong>' + unplaced.length + ' item(s) still need a place.</strong><p>The suggested daily limit is 2 hours of additional study blocks. Consider extending the planning window or reducing the workload.</p><ul>' +
                unplaced.map(item => '<li>' + escapeHTML(item.title) + ' · ' + escapeHTML(item.kind) + '</li>').join("") + '</ul></div>'
            : '';
        const noTasks = !tasks.length
            ? '<div class="assistant-empty-state"><strong>There is no open academic work to schedule.</strong><p>Add assignments, exams or priorities to build a study plan around them.</p></div>'
            : '<p class="assistant-result-intro">A proposed 7-day plan based on your deadlines, priority levels, weekly classes and existing study sessions. Blocks are suggestions, not calendar bookings.</p>' +
                summary + '<div class="assistant-plan-week">' + dayCards + '</div>' + overflow;
        const note = '<p class="assistant-workload-disclaimer">Planning estimates use short focus blocks (30–60 minutes) and a suggested maximum of 2 hours of planned study per day, including sessions already booked. Class time also influences how work is distributed. No exact free-time windows are assumed, and nothing has been saved or changed.</p>';
        showReview("Your proposed 7-day study plan", noTasks + note, unplaced.length ? "PLAN NEEDS REVIEW" : "PLAN READY");
    });

    document.getElementById("assistant-deadlines-button")?.addEventListener("click", () => {
        const items = [
            ...(studentData.assignments || []).filter(item => !item.completed && item.due_date).map(item => ({ title: item.title, date: item.due_date, kind: "Assignment" })),
            ...(studentData.exams || []).filter(item => item.exam_date).map(item => ({ title: item.title, date: item.exam_date, kind: "Exam" }))
        ].map(item => ({ ...item, days: daysUntil(item.date) }))
            .filter(item => item.days !== null)
            .sort((a, b) => a.days - b.days)
            .slice(0, 10);
        const overdue = items.filter(item => item.days < 0);
        const upcoming = items.filter(item => item.days >= 0);
        const row = item => {
            const label = item.days < 0 ? Math.abs(item.days) + " day(s) overdue" : item.days === 0 ? "Today" : item.days === 1 ? "Tomorrow" : "In " + item.days + " days";
            return '<li><span class="assistant-deadline-kind">' + escapeHTML(item.kind) + '</span><div><strong>' + escapeHTML(item.title || "Untitled") + '</strong><small>' + escapeHTML(formatDateTime(item.date)) + '</small></div><em>' + escapeHTML(label) + '</em></li>';
        };
        const markup = (overdue.length ? '<h4 class="assistant-list-heading">Needs attention</h4><ul class="assistant-deadline-list is-overdue">' + overdue.map(row).join("") + '</ul>' : '') +
            (upcoming.length ? '<h4 class="assistant-list-heading">Coming up</h4><ul class="assistant-deadline-list">' + upcoming.map(row).join("") + '</ul>' : '') +
            (!items.length ? '<div class="assistant-empty-state"><strong>No dated deadlines found.</strong><p>When you add due dates to assignments or exams, they will be organised here.</p></div>' : '');
        showReview("Your deadline overview", markup, overdue.length ? "ATTENTION" : "UPDATED");
    });

    document.getElementById("assistant-grade-button")?.addEventListener("click", () => {
        const courses = (studentData.courses || []).map(course => ({
            name: course.name,
            result: calculateCourseGrade((gradeEntries || []).filter(entry => String(entry.course_id) === String(course.id)))
        })).filter(item => Number.isFinite(item.result?.average)).sort((a, b) => a.result.average - b.result.average);
        const markup = courses.length
            ? '<p class="assistant-result-intro">These are calculated course averages from the assessments you have entered. They are not predictions of your final results.</p><div class="assistant-grade-list">' +
                courses.map((item, index) => {
                    const value = Math.max(0, Math.min(100, item.result.average));
                    const advice = value < 50 ? "Review the foundations and identify the assessment topics that need attention." : value < 70 ? "Practise the topics where you lost marks and revisit them regularly." : "Keep reinforcing the methods that are working.";
                    return '<article><div class="assistant-grade-top"><strong>' + escapeHTML(item.name) + '</strong><b>' + item.result.average.toFixed(1) + '%</b></div><div class="assistant-grade-track"><i style="width:' + value.toFixed(1) + '%"></i></div><p>' + escapeHTML(advice) + '</p></article>';
                }).join("") + '</div>'
            : '<div class="assistant-empty-state"><strong>No course averages are available yet.</strong><p>Add assessment results and their weights in Grade Calculator. Once a course has enough recorded weight, its calculated average will appear here.</p></div>';
        showReview("Your academic performance", markup);
    });

    document.getElementById("assistant-habits-button")?.addEventListener("click", () => {
        const now = new Date();
        const start = new Date(now);
        start.setHours(0, 0, 0, 0);
        start.setDate(start.getDate() - 6);
        const sessions = (studySessions || []).filter(session => {
            const day = dateOnly(session.study_date);
            return session.is_completed && day && day >= start && day <= now;
        });
        const durations = sessions.map(session => {
            if (!session.start_time || !session.end_time) return 0;
            const [sh, sm] = session.start_time.split(":").map(Number);
            const [eh, em] = session.end_time.split(":").map(Number);
            const value = eh * 60 + em - (sh * 60 + sm);
            return Number.isFinite(value) && value > 0 ? value : 0;
        }).filter(value => value > 0);
        const total = durations.reduce((sum, value) => sum + value, 0);
        const activeDays = new Set(sessions.filter(session => {
            const startTime = session.start_time, endTime = session.end_time;
            return startTime && endTime && endTime > startTime;
        }).map(session => session.study_date)).size;
        const average = durations.length ? total / durations.length : 0;
        const weekdayTotals = new Map();
        sessions.forEach(session => {
            const duration = session.start_time && session.end_time ? (() => {
                const [sh, sm] = session.start_time.split(":").map(Number);
                const [eh, em] = session.end_time.split(":").map(Number);
                return Math.max(0, eh * 60 + em - (sh * 60 + sm));
            })() : 0;
            const day = dateOnly(session.study_date);
            if (duration && day) {
                const name = day.toLocaleDateString("en-US", { weekday: "long" });
                weekdayTotals.set(name, (weekdayTotals.get(name) || 0) + duration);
            }
        });
        const bestDay = [...weekdayTotals.entries()].sort((a, b) => b[1] - a[1])[0];
        const stat = (value, label) => '<div class="assistant-habit-stat"><strong>' + value + '</strong><span>' + label + '</span></div>';
        const markup = durations.length
            ? '<p class="assistant-result-intro">Based on completed study sessions recorded during the last seven days.</p><div class="assistant-habit-stats">' +
                stat((total / 60).toFixed(1) + "h", "Total study time") +
                stat(String(sessions.length), "Completed sessions") +
                stat(average >= 60 ? (average / 60).toFixed(1) + "h" : Math.round(average) + "m", "Average session") +
                stat(String(activeDays) + "/7", "Active study days") +
                '</div><div class="assistant-next-step"><strong>Your pattern:</strong> ' +
                escapeHTML(bestDay ? bestDay[0] + " is your most active recorded day (" + (bestDay[1] / 60).toFixed(1) + " hours)." : "Keep recording sessions to reveal your strongest study day.") +
                ' Use this as a reference, not a target you must meet every week.</div>'
            : '<div class="assistant-empty-state"><strong>Your study pattern is not available yet.</strong><p>Complete and save a few study sessions in Study Planner. This review will then show your recent study time and consistency.</p></div>';
        showReview("Your study habits", markup);
    });

    // Persistent AI conversations. All reads and writes are scoped by Supabase RLS.
    const chatForm = document.getElementById("assistant-chat-form");
    const chatInput = document.getElementById("assistant-chat-message");
    const shareContextCheckbox = document.getElementById("assistant-share-context");
    const sendButton = document.getElementById("assistant-chat-send");
    const chatStatus = document.getElementById("assistant-chat-status");
    const chatMessages = document.getElementById("assistant-chat-messages");
    const chatWelcome = document.getElementById("assistant-chat-welcome");
    const chatScroll = document.getElementById("assistant-chat-scroll");
    const newChatButton = document.getElementById("assistant-new-chat");
    const historyList = document.getElementById("assistant-history-list");
    const historyEmpty = document.getElementById("assistant-history-empty");
    const historySearch = document.getElementById("assistant-history-search");
    const historyCount = document.getElementById("assistant-history-count");
    const activeTitle = document.getElementById("assistant-active-title");
    const activeSubtitle = document.getElementById("assistant-active-subtitle");
    let chatRequestInProgress = false;
    let activeConversationId = null;
    let conversationMessages = [];
    let savedConversations = [];
    let conversationLoadToken = 0;

    const buildApprovedAcademicContext = () => {
        const limit = (items, count = 30) => (Array.isArray(items) ? items : []).slice(0, count);
        return {
            courses: limit(studentData.courses).map(item => ({ name: item.name || item.title || "Untitled course" })),
            assignments: limit(studentData.assignments).map(item => ({ title: item.title || "Untitled assignment", due_date: item.due_date || null, completed: item.completed === true, course_id: item.course_id || null })),
            exams: limit(studentData.exams).map(item => ({ title: item.title || "Untitled exam", exam_date: item.exam_date || null, course_id: item.course_id || null })),
            timetable: limit(studentData.timetable, 50).map(item => ({ day: item.day_of_week || null, start_time: item.start_time || null, end_time: item.end_time || null, course_id: item.course_id || null })),
            priorities: limit(priorityItems).map(item => ({ title: item.title || "Untitled priority", priority: item.priority_level || null, due_date: item.due_date || null, completed: item.is_completed === true })),
            study_sessions: limit(studySessions, 50).map(item => ({ study_date: item.study_date || null, start_time: item.start_time || null, end_time: item.end_time || null, completed: item.is_completed === true })),
            grades: limit(gradeEntries, 50).map(item => ({ course_id: item.course_id || null, title: item.title || item.assessment_name || null, grade: item.grade ?? item.score ?? null, weight: item.weight ?? null }))
        };
    };

    const setChatStatus = message => { if (chatStatus) chatStatus.textContent = message; };
    const escapeText = value => String(value ?? "");
    const formatConversationDate = value => {
        const date = new Date(value);
        if (Number.isNaN(date.getTime())) return "";
        const now = new Date();
        const sameDay = date.toDateString() === now.toDateString();
        return sameDay ? date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : date.toLocaleDateString([], { month: "short", day: "numeric" });
    };

    const appendChatMessage = (role, content, state = "", createdAt = null) => {
        if (!chatMessages) return null;
        const message = document.createElement("article");
        message.className = "assistant-message assistant-message-" + role + (state ? " " + state : "");
        const avatar = document.createElement("span");
        avatar.className = "assistant-message-avatar";
        avatar.textContent = role === "user" ? "You" : "AI";
        const body = document.createElement("div");
        body.className = "assistant-message-body";
        const meta = document.createElement("div");
        meta.className = "assistant-message-meta";
        const author = document.createElement("strong");
        author.textContent = role === "user" ? "You" : "Student Hub AI";
        const time = document.createElement("time");
        time.className = "assistant-message-time";
        if (createdAt) {
            time.dateTime = createdAt;
            time.textContent = formatConversationDate(createdAt);
        }
        const text = document.createElement("p");
        text.className = "assistant-message-content";
        text.textContent = escapeText(content);
        meta.append(author, time);
        body.append(meta, text);
        message.append(avatar, body);
        chatMessages.appendChild(message);
        if (chatWelcome) chatWelcome.hidden = true;
        if (chatScroll) chatScroll.scrollTo({ top: chatScroll.scrollHeight, behavior: "smooth" });
        return { message, text };
    };

    const renderConversationMessages = messages => {
        if (chatMessages) chatMessages.replaceChildren();
        conversationMessages = (messages || []).map(item => ({ role: item.role, content: item.content, created_at: item.created_at }));
        if (chatWelcome) chatWelcome.hidden = conversationMessages.length > 0;
        conversationMessages.forEach(item => appendChatMessage(item.role, item.content, "", item.created_at));
    };

    const renderConversationHistory = () => {
        if (!historyList) return;
        const query = (historySearch?.value || "").trim().toLocaleLowerCase();
        const filtered = savedConversations.filter(item => (item.title || "New chat").toLocaleLowerCase().includes(query));
        historyList.replaceChildren();
        if (historyCount) historyCount.textContent = String(filtered.length);
        if (historyEmpty) {
            historyEmpty.hidden = filtered.length > 0;
            const p = historyEmpty.querySelector("p");
            if (p) p.textContent = query ? "No conversations match your search." : "Your conversations will appear here after your first message.";
        }
        filtered.forEach(conversation => {
            const row = document.createElement("div");
            row.className = "assistant-history-row" + (conversation.id === activeConversationId ? " is-active" : "");
            const open = document.createElement("button");
            open.type = "button";
            open.className = "assistant-history-item";
            open.title = conversation.title || "New chat";
            const title = document.createElement("strong");
            title.textContent = conversation.title || "New chat";
            const date = document.createElement("small");
            date.textContent = formatConversationDate(conversation.updated_at || conversation.created_at);
            open.append(title, date);
            open.addEventListener("click", () => openConversation(conversation.id));
            const actions = document.createElement("div");
            actions.className = "assistant-history-actions";
            const rename = document.createElement("button");
            rename.type = "button"; rename.className = "assistant-history-action";
            rename.setAttribute("aria-label", "Rename conversation");
            rename.title = "Rename";
            rename.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m14 5 5 5M4 20l4.2-.8L19 8.4 15.6 5 4.8 15.8 4 20Z"/></svg>';
            rename.addEventListener("click", async () => {
                const nextTitle = window.prompt("Rename conversation", conversation.title || "New chat");
                if (nextTitle === null) return;
                const titleValue = nextTitle.trim().slice(0, 80);
                if (!titleValue) { setChatStatus("A conversation title cannot be empty."); return; }
                const { error } = await getSupabaseClient().from("ai_conversations").update({ title: titleValue }).eq("id", conversation.id);
                if (error) { setChatStatus("Could not rename this conversation: " + error.message); return; }
                conversation.title = titleValue;
                if (activeConversationId === conversation.id && activeTitle) activeTitle.textContent = titleValue;
                renderConversationHistory();
                setChatStatus("Conversation renamed.");
            });
            const remove = document.createElement("button");
            remove.type = "button"; remove.className = "assistant-history-action is-danger";
            remove.setAttribute("aria-label", "Delete conversation");
            remove.title = "Delete conversation";
            remove.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 7h16M9 7V4h6v3m-9 0 1 13h10l1-13M10 11v5m4-5v5"/></svg>';
            remove.addEventListener("click", async () => {
                if (!window.confirm("Delete this conversation and all its messages? This cannot be undone.")) return;
                const { error } = await getSupabaseClient().from("ai_conversations").delete().eq("id", conversation.id);
                if (error) { setChatStatus("Could not delete this conversation: " + error.message); return; }
                savedConversations = savedConversations.filter(item => item.id !== conversation.id);
                if (activeConversationId === conversation.id) startNewConversation();
                renderConversationHistory();
                setChatStatus("Conversation deleted.");
            });
            actions.append(rename, remove);
            row.append(open, actions);
            historyList.appendChild(row);
        });
    };

    const loadConversationHistory = async () => {
        const client = getSupabaseClient();
        if (!client) return;
        if (historyEmpty) {
            historyEmpty.hidden = false;
            const p = historyEmpty.querySelector("p");
            if (p) p.textContent = "Loading your saved conversations…";
        }
        const { data, error } = await client.from("ai_conversations")
            .select("id,title,created_at,updated_at")
            .order("updated_at", { ascending: false })
            .limit(100);
        if (error) {
            if (historyEmpty) {
                historyEmpty.hidden = false;
                const p = historyEmpty.querySelector("p");
                if (p) p.textContent = "Conversation history could not be loaded. " + error.message;
            }
            setChatStatus("History could not be loaded. Refresh the page to retry.");
            return;
        }
        savedConversations = data || [];
        renderConversationHistory();
    };

    const openConversation = async id => {
        if (chatRequestInProgress) { setChatStatus("Wait for the current answer before switching conversations."); return; }
        const token = ++conversationLoadToken;
        const conversation = savedConversations.find(item => item.id === id);
        if (!conversation) return;
        activeConversationId = id;
        if (activeTitle) activeTitle.textContent = conversation.title || "Conversation";
        if (activeSubtitle) activeSubtitle.textContent = "Saved conversation · " + formatConversationDate(conversation.updated_at || conversation.created_at);
        renderConversationHistory();
        setChatStatus("Loading conversation…");
        const { data, error } = await getSupabaseClient().from("ai_messages")
            .select("id,role,content,created_at,context_shared,model")
            .eq("conversation_id", id)
            .order("created_at", { ascending: true });
        if (token !== conversationLoadToken) return;
        if (error) { setChatStatus("Could not load messages: " + error.message); return; }
        renderConversationMessages(data || []);
        setChatStatus("Conversation loaded. Continue where you left off.");
    };

    const startNewConversation = () => {
        if (chatRequestInProgress) return;
        ++conversationLoadToken;
        activeConversationId = null;
        conversationMessages = [];
        if (chatMessages) chatMessages.replaceChildren();
        if (chatWelcome) chatWelcome.hidden = false;
        if (chatInput) { chatInput.value = ""; chatInput.style.height = "auto"; chatInput.focus(); }
        if (shareContextCheckbox) shareContextCheckbox.checked = false;
        if (activeTitle) activeTitle.textContent = "New conversation";
        if (activeSubtitle) activeSubtitle.textContent = "Ask anything. Learn at your pace.";
        setChatStatus("New conversation. Your academic records stay private by default.");
        renderConversationHistory();
    };

    const createConversation = async firstMessage => {
        const client = getSupabaseClient();
        const { data: { session }, error: sessionError } = await client.auth.getSession();
        if (sessionError) throw sessionError;
        if (!session?.user?.id) throw new Error("Your session has expired. Please sign in again.");
        const title = firstMessage.replace(/\s+/g, " ").trim().slice(0, 58) || "New chat";
        const { data, error } = await client.from("ai_conversations")
            .insert({ user_id: session.user.id, title })
            .select("id,title,created_at,updated_at").single();
        if (error) throw error;
        activeConversationId = data.id;
        savedConversations.unshift(data);
        if (activeTitle) activeTitle.textContent = title;
        if (activeSubtitle) activeSubtitle.textContent = "Saved conversation";
        renderConversationHistory();
        return data;
    };

    newChatButton?.addEventListener("click", startNewConversation);
    historySearch?.addEventListener("input", renderConversationHistory);

    document.querySelectorAll("[data-assistant-prompt]").forEach(button => {
        button.addEventListener("click", () => {
            if (!chatInput || chatRequestInProgress) return;
            chatInput.value = button.dataset.assistantPrompt || "";
            chatInput.focus();
            chatInput.dispatchEvent(new Event("input", { bubbles: true }));
        });
    });
    chatInput?.addEventListener("input", () => {
        chatInput.style.height = "auto";
        chatInput.style.height = Math.min(chatInput.scrollHeight, 180) + "px";
    });
    chatInput?.addEventListener("keydown", event => {
        if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
            event.preventDefault();
            if (chatForm && !chatRequestInProgress) chatForm.requestSubmit();
        }
    });

    chatForm?.addEventListener("submit", async event => {
        event.preventDefault();
        if (chatRequestInProgress) return;
        const message = (chatInput?.value || "").trim();
        if (!message) { setChatStatus("Write a message before sending."); chatInput?.focus(); return; }
        const client = getSupabaseClient();
        if (!client) { setChatStatus("The sign-in service is unavailable. Refresh and try again."); return; }

        chatRequestInProgress = true;
        if (sendButton) sendButton.disabled = true;
        if (chatInput) { chatInput.disabled = true; chatInput.value = ""; chatInput.style.height = "auto"; }
        if (shareContextCheckbox) shareContextCheckbox.disabled = true;
        const includeContext = shareContextCheckbox?.checked === true;
        setChatStatus(includeContext ? "Saving your message and sharing the context you approved…" : "Saving your message…");
        let pending = null;

        try {
            const { data: { session }, error: sessionError } = await client.auth.getSession();
            if (sessionError) throw sessionError;
            if (!session?.user?.id || !session.access_token) throw new Error("Your session has expired. Please sign in again.");
            if (!activeConversationId) await createConversation(message);

            const { data: userRow, error: userInsertError } = await client.from("ai_messages")
                .insert({ conversation_id: activeConversationId, user_id: session.user.id, role: "user", content: message, context_shared: includeContext })
                .select("id,role,content,created_at").single();
            if (userInsertError) throw userInsertError;
            conversationMessages.push(userRow);
            appendChatMessage("user", message, "", userRow.created_at);
            pending = appendChatMessage("assistant", "Thinking…", "assistant-message-pending");

            const payload = {
                message,
                messages: conversationMessages.slice(-12).map(item => ({ role: item.role, content: item.content }))
            };
            if (includeContext) payload.context = buildApprovedAcademicContext();

            const response = await fetch("https://student-hub-ai.adamelamrani3004.workers.dev/", {
                method: "POST",
                headers: { "Content-Type": "application/json", "Authorization": "Bearer " + session.access_token },
                body: JSON.stringify(payload)
            });
            let result;
            try { result = await response.json(); } catch { throw new Error("The AI service returned an unreadable response."); }
            if (!response.ok) throw new Error(result?.error || "The AI service could not answer right now.");
            if (typeof result?.answer !== "string" || !result.answer.trim()) throw new Error("The AI service returned an empty answer.");

            const answer = result.answer.trim();
            const { data: assistantRow, error: assistantInsertError } = await client.from("ai_messages")
                .insert({ conversation_id: activeConversationId, user_id: session.user.id, role: "assistant", content: answer, model: result.model || null, context_shared: includeContext })
                .select("id,role,content,created_at").single();
            if (assistantInsertError) throw new Error("The AI answered, but the reply could not be saved: " + assistantInsertError.message);
            conversationMessages.push(assistantRow);
            if (pending) { pending.message.classList.remove("assistant-message-pending"); pending.text.textContent = answer; }
            const conversation = savedConversations.find(item => item.id === activeConversationId);
            if (conversation) conversation.updated_at = assistantRow.created_at;
            savedConversations.sort((a,b) => new Date(b.updated_at) - new Date(a.updated_at));
            renderConversationHistory();
            setChatStatus(includeContext ? "Reply saved. Your academic context was shared for this request only." : "Reply saved. No academic records were shared.");
        } catch (error) {
            if (pending) {
                pending.message.classList.remove("assistant-message-pending");
                pending.message.classList.add("assistant-message-error");
                pending.text.textContent = error?.message || "Something went wrong.";
            } else {
                appendChatMessage("user", message);
                appendChatMessage("assistant", error?.message || "Your message could not be saved.", "assistant-message-error");
            }
            setChatStatus("The request could not be completed. Any saved message remains in your history.");
        } finally {
            chatRequestInProgress = false;
            if (sendButton) sendButton.disabled = false;
            if (chatInput) { chatInput.disabled = false; chatInput.focus(); }
            if (shareContextCheckbox) shareContextCheckbox.disabled = false;
        }
    });

    loadConversationHistory();
}

/* ==========================================
   PAGE ROUTER — SIDEBAR SECTIONS
========================================== */

const studentHubPages = {
    dashboard: { title: "Dashboard", section: null },
    analytics: { title: "Analytics", section: "analytics" },
    courses: { title: "My Courses", section: "courses" },
    assignments: { title: "Assignments", section: "assignments-management" },
    "timetable-management": { title: "Timetable", section: "timetable-management" },
    exams: { title: "Exams", section: "exams" },
    grades: { title: "Grade Calculator", section: "grades" },
    priorities: { title: "Priorities", section: "priorities" },
    "todo-list": { title: "To-Do List", section: "todo-list" },
    "study-planner": { title: "Study Planner", section: "study-planner" },
    pomodoro: { title: "Pomodoro", section: "pomodoro" },
    notes: { title: "Notes", section: "notes" },
    notifications: { title: "Notifications", section: "notifications" },
    calendar: { title: "Calendar", section: "calendar" },
    "academic-settings": { title: "Academic Periods", section: "academic-settings" },
    projects: { title: "My Projects", section: "projects" },
    "ai-assistant": { title: "AI Assistant", section: "ai-assistant" },
    "academic-intelligence": { title: "Academic Intelligence", section: "academic-intelligence" }
};

function getStudentHubPageFromHash() {
    const requested = window.location.hash.replace(/^#/, "");
    return Object.prototype.hasOwnProperty.call(studentHubPages, requested)
        ? requested
        : "dashboard";
}

function renderStudentHubPage() {
    const main = document.querySelector(".main-content");
    if (!main) return;

    const page = getStudentHubPageFromHash();
    const pageInfo = studentHubPages[page];
    const headerTitle = main.querySelector(".topbar h1");

    if (headerTitle) headerTitle.textContent = pageInfo.title;

    // The top bar remains visible. Every other direct child belongs
    // to either the dashboard or one dedicated section page.
    Array.from(main.children).forEach(element => {
        if (element.classList.contains("topbar")) return;

        let routePage = element.dataset.routePage;
        if (!routePage) {
            const id = element.id;
            routePage = id && id !== "dashboard"
                ? id
                : "dashboard";

            // Dashboard overview is made from several separate blocks.
            if (["welcome-section", "overview-section"].includes(id)) {
                routePage = "dashboard";
            }
            element.dataset.routePage = routePage;
        }

        const shouldShow = page === "dashboard"
            ? routePage === "dashboard"
            : routePage === pageInfo.section;

        element.hidden = !shouldShow;
        element.classList.toggle("route-page-active", shouldShow);
    });

    document.querySelectorAll(".navigation .nav-link").forEach(link => {
        const linkPage = link.getAttribute("href").replace(/^#/, "");
        const isActive = linkPage === page;
        link.classList.toggle("active", isActive);
        if (isActive) {
            link.setAttribute("aria-current", "page");
            const group = link.closest(".nav-group");
            if (group) {
                const toggle = group.querySelector(".nav-group-toggle");
                const links = group.querySelector(".nav-group-links");
                if (toggle && links) {
                    toggle.setAttribute("aria-expanded", "true");
                    links.hidden = false;
                    group.classList.remove("is-collapsed");
                }
            }
        } else {
            link.removeAttribute("aria-current");
        }
    });

    document.title = pageInfo.title + " | Student Hub";
    window.scrollTo({ top: 0, behavior: "auto" });
}

function initializeStudentHubNavigation() {
    const main = document.querySelector(".main-content");
    const navigation = document.querySelector(".navigation");
    if (!main || !navigation) return;

    const sidebar = document.querySelector(".sidebar");
    const topbar = main.querySelector(".topbar");
    const densityToggle = document.getElementById("sidebar-density-toggle");

    function setSidebarCompact(compact, persist = true) {
        if (!sidebar || !densityToggle) return;
        const desktop = window.matchMedia("(min-width: 651px)").matches;
        const enabled = desktop && compact;
        sidebar.classList.toggle("sidebar-compact", enabled);
        densityToggle.setAttribute("aria-pressed", String(enabled));
        densityToggle.setAttribute("aria-label", enabled ? "Expand sidebar" : "Collapse sidebar");
        densityToggle.title = enabled ? "Expand sidebar" : "Collapse sidebar";
        document.body.classList.toggle("sidebar-is-compact", enabled);
        densityToggle.innerHTML = enabled
            ? '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m5-8h5m-3-3 3 3-3 3"/></svg>'
            : '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16m10-8h-5m3-3-3 3 3 3"/></svg>';
        if (persist) {
            compactSidebarPreference = enabled;
            try {
                localStorage.setItem("studentHubCompactSidebar", enabled ? "true" : "false");
            } catch (error) {
                console.warn("Could not save sidebar display preference:", error);
            }
        }
    }

    let compactSidebarPreference = false;
    try {
        compactSidebarPreference = localStorage.getItem("studentHubCompactSidebar") === "true";
    } catch (error) {
        console.warn("Could not restore sidebar display preference:", error);
    }
    setSidebarCompact(compactSidebarPreference, false);
    densityToggle?.addEventListener("click", () => {
        setSidebarCompact(!sidebar.classList.contains("sidebar-compact"));
    });
    window.addEventListener("resize", () => {
        if (!window.matchMedia("(min-width: 651px)").matches) {
            sidebar?.classList.remove("sidebar-compact");
            document.body.classList.remove("sidebar-is-compact");
            densityToggle?.setAttribute("aria-pressed", "false");
            if (densityToggle) {
                densityToggle.setAttribute("aria-label", "Collapse sidebar");
                densityToggle.title = "Collapse sidebar";
            }
        } else {
            setSidebarCompact(compactSidebarPreference, false);
            compactSidebarPreference = sidebar?.classList.contains("sidebar-compact") || false;
        }
    });

    let mobileMenuButton = document.getElementById("mobile-nav-toggle");
    let mobileNavBackdrop = document.getElementById("mobile-nav-backdrop");

    if (sidebar && topbar && !mobileMenuButton) {
        mobileMenuButton = document.createElement("button");
        mobileMenuButton.type = "button";
        mobileMenuButton.id = "mobile-nav-toggle";
        mobileMenuButton.className = "mobile-nav-toggle";
        mobileMenuButton.setAttribute("aria-label", "Open navigation menu");
        mobileMenuButton.setAttribute("aria-controls", "student-hub-sidebar");
        mobileMenuButton.setAttribute("aria-expanded", "false");
        mobileMenuButton.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg><span>Menu</span>';
        topbar.insertBefore(mobileMenuButton, topbar.firstChild);

        sidebar.id = "student-hub-sidebar";
        mobileNavBackdrop = document.createElement("button");
        mobileNavBackdrop.type = "button";
        mobileNavBackdrop.id = "mobile-nav-backdrop";
        mobileNavBackdrop.className = "mobile-nav-backdrop";
        mobileNavBackdrop.setAttribute("aria-label", "Close navigation menu");
        mobileNavBackdrop.hidden = true;
        document.body.appendChild(mobileNavBackdrop);
    }

    function closeMobileNavigation(returnFocus = false) {
        if (!sidebar || !mobileMenuButton) return;
        sidebar.classList.remove("mobile-nav-open");
        document.body.classList.remove("mobile-nav-visible");
        mobileMenuButton.setAttribute("aria-expanded", "false");
        mobileMenuButton.setAttribute("aria-label", "Open navigation menu");
        if (mobileNavBackdrop) mobileNavBackdrop.hidden = true;
        if (returnFocus) mobileMenuButton.focus();
    }

    function openMobileNavigation() {
        if (!sidebar || !mobileMenuButton) return;
        sidebar.classList.add("mobile-nav-open");
        document.body.classList.add("mobile-nav-visible");
        mobileMenuButton.setAttribute("aria-expanded", "true");
        mobileMenuButton.setAttribute("aria-label", "Close navigation menu");
        if (mobileNavBackdrop) mobileNavBackdrop.hidden = false;
        const search = document.getElementById("nav-search");
        if (window.matchMedia("(max-width: 650px)").matches && search) {
            window.setTimeout(() => search.focus(), 120);
        }
    }

    mobileMenuButton?.addEventListener("click", () => {
        const isOpen = mobileMenuButton.getAttribute("aria-expanded") === "true";
        if (isOpen) closeMobileNavigation();
        else openMobileNavigation();
    });
    mobileNavBackdrop?.addEventListener("click", () => closeMobileNavigation(true));
    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && document.body.classList.contains("mobile-nav-visible")) {
            closeMobileNavigation(true);
        }
    });
    window.addEventListener("resize", () => {
        if (!window.matchMedia("(max-width: 650px)").matches) closeMobileNavigation();
    });

    const dashboardIds = new Set(["welcome-section", "overview-section", "timetable"]);
    Array.from(main.children).forEach(element => {
        if (element.classList.contains("topbar")) return;
        if (element.classList.contains("dashboard-grid") ||
            element.classList.contains("quick-tools-section") ||
            dashboardIds.has(element.id) || !element.id ||
            element.id === "dashboard-upcoming-assignments") {
            element.dataset.routePage = "dashboard";
        } else {
            element.dataset.routePage = element.id;
        }
    });

    // Turn the existing category labels into accessible, collapsible groups.
    const searchWrap = navigation.querySelector(".nav-search-wrap");
    const emptyMessage = navigation.querySelector("#nav-search-empty");
    const existingGroups = navigation.querySelectorAll(".nav-group");
    if (!existingGroups.length) {
        let group = null;
        Array.from(navigation.children).forEach(item => {
            if (item === searchWrap || item === emptyMessage) return;
            if (item.classList.contains("nav-label")) {
                group = document.createElement("section");
                group.className = "nav-group";
                group.dataset.groupName = item.textContent.trim().toLowerCase().replace(/\s+/g, "-");
                const heading = document.createElement("button");
                heading.type = "button";
                heading.className = "nav-group-toggle";
                heading.setAttribute("aria-expanded", "true");
                const label = document.createElement("span");
                label.className = "nav-label";
                label.textContent = item.textContent.trim();
                heading.setAttribute("aria-label", item.textContent.trim());
                const chevron = document.createElement("span");
                chevron.className = "nav-group-chevron";
                chevron.setAttribute("aria-hidden", "true");
                chevron.textContent = "⌄";
                heading.append(label, chevron);
                const links = document.createElement("div");
                links.className = "nav-group-links";
                group.append(heading, links);
                navigation.insertBefore(group, item);
                item.remove();
                group._links = links;
                group._toggle = heading;
                return;
            }
            if (item.classList.contains("nav-link") && group) {
                group._links.appendChild(item);
            }
        });
    }

    const groups = Array.from(navigation.querySelectorAll(".nav-group"));
    const navLinks = Array.from(navigation.querySelectorAll(".nav-link"));
    navLinks.forEach(link => link.setAttribute("aria-label", link.textContent.trim().replace(/\s+/g, " ")));
    const searchInput = document.getElementById("nav-search");
    const searchCount = document.getElementById("nav-search-count");
    const noResults = document.getElementById("nav-search-empty");
    let collapsedGroups = new Set();
    try {
        collapsedGroups = new Set(JSON.parse(localStorage.getItem("studentHubCollapsedNavGroups") || "[]"));
    } catch (error) {
        console.warn("Could not restore navigation group preferences:", error);
    }

    function setGroupExpanded(group, expanded, persist = true) {
        const toggle = group.querySelector(".nav-group-toggle");
        const links = group.querySelector(".nav-group-links");
        if (!toggle || !links) return;
        toggle.setAttribute("aria-expanded", String(expanded));
        links.hidden = !expanded;
        group.classList.toggle("is-collapsed", !expanded);
        const name = group.dataset.groupName;
        if (expanded) collapsedGroups.delete(name);
        else collapsedGroups.add(name);
        if (persist) {
            try {
                localStorage.setItem("studentHubCollapsedNavGroups", JSON.stringify([...collapsedGroups]));
            } catch (error) {
                console.warn("Could not save navigation group preferences:", error);
            }
        }
    }

    groups.forEach(group => {
        const toggle = group.querySelector(".nav-group-toggle");
        const name = group.dataset.groupName;
        setGroupExpanded(group, !collapsedGroups.has(name), false);
        toggle?.addEventListener("click", () => {
            const expanded = toggle.getAttribute("aria-expanded") === "true";
            setGroupExpanded(group, !expanded);
        });
    });

    function filterNavigation() {
        const query = (searchInput?.value || "").trim().toLocaleLowerCase();
        let visibleCount = 0;
        groups.forEach(group => {
            const links = Array.from(group.querySelectorAll(".nav-link"));
            const matching = links.filter(link => !query || link.textContent.toLocaleLowerCase().includes(query));
            links.forEach(link => { link.hidden = !matching.includes(link); });
            const hasMatch = matching.length > 0;
            group.hidden = !hasMatch;
            if (query && hasMatch) setGroupExpanded(group, true, false);
            visibleCount += matching.length;
        });
        if (searchCount) {
            searchCount.textContent = query
                ? visibleCount + (visibleCount === 1 ? " match" : " matches")
                : navLinks.length + " sections";
        }
        if (noResults) noResults.hidden = visibleCount !== 0;
    }

    searchInput?.addEventListener("input", filterNavigation);
    searchInput?.addEventListener("keydown", event => {
        if (event.key === "Escape" && searchInput.value) {
            searchInput.value = "";
            filterNavigation();
            searchInput.blur();
        }
    });

    function updateSidebarActiveState() {
        const current = (window.location.hash || "#dashboard").slice(1);
        const normalized = current === "assignments-management" ? "assignments" : current;
        navLinks.forEach(link => {
            const isActive = link.getAttribute("href") === "#" + normalized;
            link.classList.toggle("active", isActive);
            if (isActive) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });

        // Highlight a category whenever ANY of its sections is active.
        groups.forEach(group => {
            const containsActiveLink = Boolean(group.querySelector(".nav-link.active"));
            group.classList.toggle("has-active-link", containsActiveLink);
        });

        const activeLink = navLinks.find(link => link.classList.contains("active"));
        if (activeLink) {
            const group = activeLink.closest(".nav-group");
            if (group) setGroupExpanded(group, true, false);
        }
    }

    navLinks.forEach(link => link.addEventListener("click", () => {
        closeMobileNavigation();
        if (searchInput?.value) {
            searchInput.value = "";
            filterNavigation();
        }
    }));

    document.querySelectorAll('a[href^="#"]').forEach(link => {
        link.addEventListener("click", event => {
            const target = link.getAttribute("href").slice(1);
            const destination = target === "assignments-management" || target === "assignments"
                ? "assignments" : target;
            if (!Object.prototype.hasOwnProperty.call(studentHubPages, destination)) return;
            event.preventDefault();
            if (window.location.hash === "#" + destination) renderStudentHubPage();
            else window.location.hash = destination;
        });
    });

    window.addEventListener("hashchange", () => {
        updateSidebarActiveState();
        renderStudentHubPage();
    });
    filterNavigation();
    updateSidebarActiveState();
    renderStudentHubPage();
}


async function initializeDashboard() {
    // Do not initialize UI or query student data until the session is verified.
    const isAuthenticated = await window.studentHubAuthReady;
    if (!isAuthenticated) return;

    initializeStudentHubNavigation();
    initializeThemeToggle();
    displayCurrentDate();

    updateStatistics();
    renderDashboardMomentum();

    // Refresh deadline status every minute so assignments become overdue
    // as soon as their exact due date and time is reached.
    window.setInterval(updateStatistics, 60 * 1000);

    displayTodaySchedule();

    displayUpcomingAssignments();

    initializeCourseForm();
    initializeAssignmentForm();
    initializeTimetableForm();
    initializeExamForm();
    initializeGradeForm();
    initializePriorityForm();
    initializeTodoForm();
    initializeStudyPlanner();
    initializePomodoro();
    initializeNotes();
    initializeProjects();
    initializeAnalyticsControls();
    initializeStudyAssistant();

    initializeNotificationSettings();
    initializeAcademicPeriods();

    initializeCalendar();

    await Promise.all([
        loadCourses(),
        loadAssignments(),
        loadTimetable(),
        loadExams(),
        loadGrades(),
        loadPriorities(),
        loadTodoTasks(),
        loadStudySessions(),
        loadNotes(),
        loadProjects(),
        loadNotificationSettings(),
        loadAcademicPeriods()
    ]);

    window.refreshStudyAssistantOverview?.();
    populateAssignmentCourses();
    populateTimetableCourses();
    populateExamCourses();
    populateGradeCourses();
    populateStudyCourses();
    populateFeatureCourseSelects();
    renderGrades();
    renderAnalytics();
    renderDashboardMomentum();
    updateStatistics();
    await renderCalendar();
}

// ==========================================
// PAGE INITIALIZATION
// ==========================================

if (document.readyState === "loading") {
    document.addEventListener(
        "DOMContentLoaded",
        initializeDashboard,
        { once: true }
    );
} else {
    initializeDashboard();
}
