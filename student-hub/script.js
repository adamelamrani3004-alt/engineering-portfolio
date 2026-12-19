```javascript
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

// Default notification preferences
const defaultNotificationPreferences = {
    email_enabled: true,
    browser_enabled: true,
    sms_enabled: false,
    whatsapp_enabled: false,
    reminder_days: [7, 3, 1, 0],
    timezone: "Africa/Casablanca"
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
// Supabase Helpers
// =========================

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

    if (error) {
        throw error;
    }

    if (!data.user) {
        throw new Error("You must be logged in.");
    }

    return data.user;
}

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
            (total, session) => {
                return total + (
                    Number(session.duration_minutes || session.duration) || 0
                );
            },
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
// Notification Elements
// =========================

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
        history: document.getElementById("notification-history-list")
    };
}

// =========================
// Notification Messages
// =========================

function showNotificationMessage(message, type = "info") {
    const elements = getNotificationElements();

    if (!elements.message) return;

    elements.message.textContent = message;

    if (type === "success") {
        elements.message.style.color = "#65c9a5";
    } else if (type === "error") {
        elements.message.style.color = "#fca5a5";
    } else {
        elements.message.style.color = "#a9b6c5";
    }
}

// =========================
// Load Notification Settings
// =========================

async function loadNotificationSettings() {
    const client = getSupabaseClient();

    if (!client) {
        showNotificationMessage(
            "Unable to connect to Supabase.",
            "error"
        );
        return;
    }

    try {
        const user = await getCurrentUser();

        const { data, error } = await client
            .from("notification_preferences")
            .select("*")
            .eq("user_id", user.id)
            .maybeSingle();

        if (error) {
            throw error;
        }

        const preferences = data || defaultNotificationPreferences;

        applyNotificationPreferences(preferences);

        await loadNotificationHistory();

        updateBrowserPermissionButton();

    } catch (error) {
        console.error("Error loading notification settings:", error);

        showNotificationMessage(
            "Could not load your notification settings. Please refresh the page.",
            "error"
        );
    }
}

// =========================
// Apply Notification Settings
// =========================

function applyNotificationPreferences(preferences) {
    const elements = getNotificationElements();

    if (elements.email) {
        elements.email.checked = preferences.email_enabled;
    }

    if (elements.browser) {
        elements.browser.checked = preferences.browser_enabled;
    }

    if (elements.sms) {
        elements.sms.checked = preferences.sms_enabled;
    }

    if (elements.whatsapp) {
        elements.whatsapp.checked = preferences.whatsapp_enabled;
    }

    if (elements.timezone) {
        elements.timezone.value = preferences.timezone ||
            "Africa/Casablanca";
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

// =========================
// Collect Notification Settings
// =========================

function collectNotificationPreferences() {
    const elements = getNotificationElements();

    const reminderDays = Array.from(
        document.querySelectorAll(
            'input[name="reminder-days"]:checked'
        )
    ).map(checkbox => Number(checkbox.value));

    return {
        email_enabled: elements.email?.checked ?? true,
        browser_enabled: elements.browser?.checked ?? true,
        sms_enabled: elements.sms?.checked ?? false,
        whatsapp_enabled: elements.whatsapp?.checked ?? false,
        reminder_days: reminderDays,
        timezone: elements.timezone?.value || "Africa/Casablanca"
    };
}

// =========================
// Save Notification Settings
// =========================

async function saveNotificationSettings() {
    const client = getSupabaseClient();
    const elements = getNotificationElements();

    if (!client) {
        showNotificationMessage(
            "Supabase is not available.",
            "error"
        );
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
            "Please select at least one reminder interval.",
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
            "Browser notifications are blocked in your browser. Change your browser permissions to enable them.",
            "error"
        );
        return;
    }

    if (elements.saveButton) {
        elements.saveButton.disabled = true;
        elements.saveButton.textContent = "Saving...";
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

        if (error) {
            throw error;
        }

        showNotificationMessage(
            "Your notification preferences have been saved successfully.",
            "success"
        );

    } catch (error) {
        console.error("Error saving notification settings:", error);

        showNotificationMessage(
            error.message || "Could not save your notification settings.",
            "error"
        );

    } finally {
        if (elements.saveButton) {
            elements.saveButton.disabled = false;
            elements.saveButton.textContent = "Save Preferences";
        }
    }
}

// =========================
// Browser Notification Permission
// =========================

function updateBrowserPermissionButton() {
    const elements = getNotificationElements();

    if (!elements.permissionButton) return;

    if (!("Notification" in window)) {
        elements.permissionButton.textContent =
            "Browser notifications unavailable";

        elements.permissionButton.disabled = true;
        return;
    }

    switch (Notification.permission) {
        case "granted":
            elements.permissionButton.textContent =
                "Browser notifications enabled";
            break;

        case "denied":
            elements.permissionButton.textContent =
                "Browser notifications blocked";
            break;

        default:
            elements.permissionButton.textContent =
                "Enable Browser Notifications";
    }
}

async function requestBrowserPermission() {
    const elements = getNotificationElements();

    if (!("Notification" in window)) {
        showNotificationMessage(
            "Your browser does not support notifications.",
            "error"
        );
        return;
    }

    try {
        const permission = await Notification.requestPermission();

        updateBrowserPermissionButton();

        if (permission === "granted") {
            showNotificationMessage(
                "Browser notification permission granted.",
                "success"
            );

        } else if (permission === "denied") {
            showNotificationMessage(
                "Permission denied. You can change this in your browser settings.",
                "error"
            );

        } else {
            showNotificationMessage(
                "Notification permission was not granted.",
                "info"
            );
        }

    } catch (error) {
        console.error("Browser notification error:", error);

        showNotificationMessage(
            "Could not request browser notification permission.",
            "error"
        );
    }
}

// =========================
// Load Notification History
// =========================

async function loadNotificationHistory() {
    const client = getSupabaseClient();
    const elements = getNotificationElements();

    if (!client || !elements.history) return;

    try {
        const user = await getCurrentUser();

        const { data, error } = await client
            .from("notification_logs")
            .select(`
                event_type,
                channel,
                scheduled_for,
                sent_at,
                status,
                error_message,
                created_at
            `)
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(10);

        if (error) {
            throw error;
        }

        displayNotificationHistory(data || []);

    } catch (error) {
        console.error("Error loading notification history:", error);

        elements.history.innerHTML = `
            <div class="empty-state">
                <p>Unable to load notification history.</p>
            </div>
        `;
    }
}

// =========================
// Display Notification History
// =========================

function displayNotificationHistory(logs) {
    const elements = getNotificationElements();

    if (!elements.history) return;

    if (logs.length === 0) {
        elements.history.innerHTML = `
            <div class="empty-state">
                <span>🔔</span>
                <p>No notification activity yet.</p>
                <span>Your notification history will appear here.</span>
            </div>
        `;

        return;
    }

    elements.history.innerHTML = logs.map(log => {
        const status = String(log.status || "pending").toLowerCase();

        const statusLabels = {
            sent: "Sent",
            pending: "Pending",
            failed: "Failed"
        };

        const channel = escapeHTML(log.channel || "Unknown");
        const eventType = escapeHTML(log.event_type || "Reminder");
        const date = formatDateTime(
            log.sent_at || log.scheduled_for || log.created_at
        );

        const statusLabel = statusLabels[status] || escapeHTML(status);

        return `
            <div class="notification-option">
                <div class="notification-option-info">
                    <span class="notification-icon">🔔</span>

                    <div>
                        <h4>${eventType}</h4>
                        <p>${channel} · ${date}</p>
                        <span class="channel-status">${statusLabel}</span>
                    </div>
                </div>
            </div>
        `;
    }).join("");
}

// =========================
// Notification Event Listeners
// =========================

function initializeNotificationSettings() {
    const elements = getNotificationElements();

    if (elements.saveButton) {
        elements.saveButton.addEventListener(
            "click",
            saveNotificationSettings
        );
    }

    if (elements.permissionButton) {
        elements.permissionButton.addEventListener(
            "click",
            requestBrowserPermission
        );
    }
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

// =========================
// Initialize Dashboard
// =========================

async function initializeDashboard() {
    displayCurrentDate();
    updateStatistics();
    displayTodaySchedule();
    displayUpcomingAssignments();

    initializeNotificationSettings();

    await loadNotificationSettings();
}

// Run when the page loads
document.addEventListener(
    "DOMContentLoaded",
    initializeDashboard
);
```
