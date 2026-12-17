const form = document.querySelector("form");

const successMessage = document.querySelector("#success-message");
const errorMessage = document.querySelector("#error-message");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');

    successMessage.hidden = true;
    errorMessage.hidden = true;

    button.disabled = true;
    button.textContent = "Submitting...";

    try {
        const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: {
                Accept: "application/json"
            }
        });

        if (response.ok) {
            form.reset();
            successMessage.hidden = false;
        } else {
            errorMessage.hidden = false;
        }

    } catch (error) {
        errorMessage.hidden = false;

    } finally {
        button.disabled = false;
        button.textContent = "Submit";
    }
});
