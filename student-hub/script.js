// =========================
// Student Hub - Main Script
// =========================

const STORAGE_KEY = "studentHubData";

// =========================
// Initial Data
// =========================

const defaultData = {
    courses: [],
    assignments: [],
    exams: [],
    studySessions: [],
    notes: []
};

// =========================
// Load and Save Data
// =========================

function loadData() {
    try {
        const savedData = localStorage.getItem(STORAGE_KEY);

        if (!savedData) {
            return structuredClone(defaultData);
        }

        const parsedData = JSON.parse(savedData);

        return {
            ...defaultData,
            ...parsedData
        };

    } catch (error) {
        console.error("Error loading Student Hub data:", error);
        return structuredClone(defaultData);
    }
}

function saveData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(studentData));
}

// Shared application data
let studentData = loadData();

// =========================
// Current Date
// =========================

function displayCurrentDate() {
    const dateElement = document.getElementById("current-date");

    if (!dateElement) return;

    const today = new Date();

    dateElement.textContent = today.toLocaleDateString("en-US", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// =========================
// Dashboard Statistics
// =========================

function updateStatistics() {
    const coursesCount = document.getElementById("courses-count");
    const assignmentsCount = document.getElementById("assignments-count");
    const examsCount = document.getElementById("exams-count");
    const studyHours = document.getElementById("study-hours");

    if (coursesCount) {
        coursesCount.textContent = studentData.courses.length;
    }

    if (assignmentsCount) {
        const pendingAssignments = studentData.assignments.filter(
            assignment => assignment.completed !== true
        );

        assignmentsCount.textContent = pendingAssignments.length;
    }

    if (examsCount) {
        examsCount.textContent = studentData.exams.length;
    }

    if (studyHours) {
        const totalMinutes = studentData.studySessions.reduce(
            (total, session) => total + (Number(session.duration) || 0),
            0
        );

        const hours = totalMinutes / 60;

        studyHours.textContent = Number.isInteger(hours)
            ? `${hours}h`
            : `${hours.toFixed(1)}h`;
    }
}

// =========================
// Today's Schedule
// =========================

function displayTodaySchedule() {
    const scheduleContainer = document.getElementById("today-schedule");

    if (!scheduleContainer) return;

    scheduleContainer.innerHTML = `
        <div class="empty-state">
            <p>No classes scheduled for today.</p>
            <span>Your timetable will appear here.</span>
        </div>
    `;
}

// =========================
// Upcoming Assignments
// =========================

function displayUpcomingAssignments() {
    const assignmentsContainer = document.getElementById(
        "upcoming-assignments"
    );

    if (!assignmentsContainer) return;

    const upcomingAssignments = studentData.assignments
        .filter(assignment => assignment.completed !== true)
        .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
        .slice(0, 5);

    if (upcomingAssignments.length === 0) {
        assignmentsContainer.innerHTML = `
            <div class="empty-state">
                <p>No upcoming assignments.</p>
                <span>You're all caught up!</span>
            </div>
        `;

        return;
    }

    assignmentsContainer.innerHTML = upcomingAssignments.map(assignment => `
        <div class="assignment-item">
            <div>
                <h4>${escapeHTML(assignment.title)}</h4>
                <span>${escapeHTML(assignment.course || "General")}</span>
            </div>

            <div class="assignment-date">
                ${formatDate(assignment.dueDate)}
            </div>
        </div>
    `).join("");
}

// =========================
// Helper Functions
// =========================

function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => {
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

function formatDate(dateString) {
    if (!dateString) return "No date";

    const date = new Date(`${dateString}T00:00:00`);

    if (Number.isNaN(date.getTime())) {
        return "Invalid date";
    }

    return date.toLocaleDateString("en-US", {
        day: "numeric",
        month: "short"
    });
}

// =========================
// Initialize Dashboard
// =========================

function initializeDashboard() {
    displayCurrentDate();
    updateStatistics();
    displayTodaySchedule();
    displayUpcomingAssignments();
}

// Run when the page loads
document.addEventListener("DOMContentLoaded", initializeDashboard);
