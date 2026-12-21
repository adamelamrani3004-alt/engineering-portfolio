// ==========================================
// STUDENT HUB - AUTHENTICATION
// ==========================================

// Supabase project configuration
const SUPABASE_URL = "https://chuurjchjbchblqchswl.supabase.co";

// Supabase publishable key.
const SUPABASE_KEY = "sb_publishable_6AlfEEvbSWNJWdRJ6G1vmQ_thoJMXWq";

// Initialize Supabase
const supabaseClient = supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);

// Website URL
const SITE_URL =
    "https://adamelamrani3004-alt.github.io/engineering-portfolio/student-hub/";

// ==========================================
// HTML ELEMENTS
// ==========================================

const loginForm = document.getElementById("login-form");
const signupForm = document.getElementById("signup-form");

const googleButton = document.getElementById("google-login");
const forgotPasswordButton = document.getElementById("forgot-password");

const messageElement = document.getElementById("auth-message");

const tabs = document.querySelectorAll(".auth-tab");

// ==========================================
// DISPLAY MESSAGES
// ==========================================

function showMessage(message, type = "success") {
    messageElement.textContent = message;
    messageElement.className = `auth-message ${type}`;
}

function clearMessage() {
    messageElement.textContent = "";
    messageElement.className = "auth-message";
}

// ==========================================
// SWITCH BETWEEN LOGIN AND SIGNUP
// ==========================================

tabs.forEach(tab => {
    tab.addEventListener("click", () => {
        const selectedTab = tab.dataset.tab;

        tabs.forEach(item => {
            item.classList.remove("active");
            item.setAttribute("aria-pressed", "false");
        });

        tab.classList.add("active");
        tab.setAttribute("aria-pressed", "true");

        loginForm.classList.toggle(
            "active",
            selectedTab === "login"
        );

        signupForm.classList.toggle(
            "active",
            selectedTab === "signup"
        );

        clearMessage();
    });
});

// ==========================================
// CREATE ACCOUNT WITH EMAIL
// ==========================================

signupForm.addEventListener("submit", async event => {
    event.preventDefault();

    clearMessage();

    const fullName = document.getElementById("signup-name").value.trim();
    const email = document.getElementById("signup-email").value.trim();
    const password = document.getElementById("signup-password").value;

    const button = signupForm.querySelector("button[type='submit']");

    button.disabled = true;
    button.textContent = "Creating account...";

    try {
        const { data, error } = await supabaseClient.auth.signUp({
            email,
            password,
            options: {
                data: {
                    full_name: fullName
                },
                emailRedirectTo: SITE_URL
            }
        });

        if (error) throw error;

        if (data.session) {
            showMessage("Account created successfully! Redirecting...");

            setTimeout(() => {
                window.location.href = SITE_URL;
            }, 1500);
        } else {
            showMessage(
                "Your account has been created. Please check your email to verify your address.",
                "success"
            );

            signupForm.reset();
        }

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        button.disabled = false;
        button.textContent = "Create Account";
    }
});

// ==========================================
// LOGIN WITH EMAIL
// ==========================================

loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    clearMessage();

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    const button = loginForm.querySelector("button[type='submit']");

    button.disabled = true;
    button.textContent = "Signing in...";

    try {
        const { error } = await supabaseClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        showMessage("Login successful! Redirecting...");

        setTimeout(() => {
            window.location.href = SITE_URL;
        }, 1000);

    } catch (error) {
        showMessage(error.message, "error");

    } finally {
        button.disabled = false;
        button.textContent = "Sign In";
    }
});

// ==========================================
// GOOGLE SIGN IN
// ==========================================

googleButton.addEventListener("click", async () => {
    clearMessage();

    googleButton.disabled = true;
    googleButton.textContent = "Connecting to Google...";

    try {
        const { error } = await supabaseClient.auth.signInWithOAuth({
            provider: "google",
            options: {
                redirectTo: SITE_URL
            }
        });

        if (error) throw error;

    } catch (error) {
        showMessage(error.message, "error");

        googleButton.disabled = false;
        googleButton.textContent = "Continue with Google";
    }
});

// ==========================================
// FORGOT PASSWORD
// ==========================================

forgotPasswordButton.addEventListener("click", async () => {
    clearMessage();

    const email = document.getElementById("login-email").value.trim();

    if (!email) {
        showMessage(
            "Enter your email address first.",
            "error"
        );

        return;
    }

    try {
        const { error } =
            await supabaseClient.auth.resetPasswordForEmail(email, {
                redirectTo: `${SITE_URL}reset-password.html`
            });

        if (error) throw error;

        showMessage(
            "If an account exists for this address, a password reset email will be sent."
        );

    } catch (error) {
        showMessage(error.message, "error");
    }
});

// ==========================================
// CHECK EXISTING SESSION
// ==========================================

async function checkExistingSession() {
    try {
        const { data, error } = await supabaseClient.auth.getSession();

        if (error) throw error;

        if (data.session) {
            window.location.replace(SITE_URL);
        }
    } catch (error) {
        console.error("Session check failed:", error);
        showMessage(
            "We couldn't verify your session. Please refresh the page or try signing in again.",
            "error"
        );
    }
}

checkExistingSession();
