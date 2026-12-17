const form = document.querySelector("form");

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');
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
            alert("Your submission was received successfully!");
        } else {
            alert("Something went wrong. Please try again.");
        }
    } catch (error) {
        alert("Unable to submit your form. Check your connection.");
    }

    button.disabled = false;
    button.textContent = "Submit";
});
