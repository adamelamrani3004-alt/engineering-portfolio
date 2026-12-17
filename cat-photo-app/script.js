const form = document.querySelector("form");

const successMessage = document.querySelector("#success-message");
const errorMessage = document.querySelector("#error-message");

const photoInput = document.querySelector("#cat-photo-file");
const photoPreview = document.querySelector("#photo-preview");

const WORKER_URL =
    "https://cat-photo-moderation-api.adamelamrani3004.workers.dev/";

// Display a preview when a visitor selects an image.

photoInput.addEventListener("change", function () {
    const file = photoInput.files[0];

    if (file) {
        photoPreview.src = URL.createObjectURL(file);
        photoPreview.hidden = false;
    } else {
        photoPreview.hidden = true;
        photoPreview.removeAttribute("src");
    }
});

// Upload an image to Cloudinary.

async function uploadPhoto(file) {
    const uploadData = new FormData();

    uploadData.append("file", file);
    uploadData.append("upload_preset", "cat_photo_uploads");

    const response = await fetch(
        "https://api.cloudinary.com/v1_1/q70r1oz1/image/upload",
        {
            method: "POST",
            body: uploadData
        }
    );

    if (!response.ok) {
        throw new Error("Photo upload failed.");
    }

    const data = await response.json();

    return data.secure_url;
}

// Submit the form to Cloudflare Worker.

form.addEventListener("submit", async function (event) {
    event.preventDefault();

    const button = form.querySelector('button[type="submit"]');

    const file = photoInput.files[0];

    const urlInput = document.querySelector("#cat-photo-url");

    const photoUrl = urlInput.value.trim();

    successMessage.hidden = true;
    errorMessage.hidden = true;

    try {
        button.disabled = true;
        button.textContent = "Submitting...";

        let finalPhotoUrl;

        // 1. Validate and upload the selected image.

        if (file) {
            if (
                !["image/jpeg", "image/png", "image/webp"].includes(file.type)
            ) {
                throw new Error(
                    "Please select a JPG, PNG, or WebP image."
                );
            }

            if (file.size > 5 * 1024 * 1024) {
                throw new Error(
                    "The image must be smaller than 5 MB."
                );
            }

            finalPhotoUrl = await uploadPhoto(file);

        } else if (photoUrl) {
            let parsedUrl;

            try {
                parsedUrl = new URL(photoUrl);
            } catch {
                throw new Error("Please enter a valid photo URL.");
            }

            if (
                parsedUrl.protocol !== "https:" ||
                parsedUrl.hostname !== "res.cloudinary.com" ||
                !parsedUrl.pathname.startsWith(
                    "/q70r1oz1/image/upload/"
                )
            ) {
                throw new Error(
                    "Please enter a valid Cloudinary image URL."
                );
            }

            finalPhotoUrl = parsedUrl.toString();

        } else {
            throw new Error(
                "Please enter a photo URL or upload an image."
            );
        }

        // 2. Collect the other form information.

        const formData = new FormData(form);

        const environment = formData.get("indoor-outdoor");

        const personality = formData.getAll("personality");

        // 3. Send the submission to Cloudflare Worker.

        const response = await fetch(WORKER_URL, {
            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({
                imageUrl: finalPhotoUrl,
                environment: environment,
                personality: personality
            })
        });

        const result = await response.json();

        if (!response.ok) {
            throw new Error(
                result.error || "Submission failed. Please try again."
            );
        }

        // 4. Display the moderation result.

        if (result.status === "approved") {
            successMessage.textContent =
                "Your cat photo has been approved!";

        } else if (result.status === "rejected") {
            successMessage.textContent =
                "Your submission was received, but the photo was rejected. " +
                result.reason;

        } else {
            successMessage.textContent =
                "Your submission was received and is waiting for review.";
        }

        // 5. Reset the form.

        form.reset();

        photoPreview.hidden = true;
        photoPreview.removeAttribute("src");

        successMessage.hidden = false;

    } catch (error) {
        errorMessage.textContent = error.message;
        errorMessage.hidden = false;

    } finally {
        button.disabled = false;
        button.textContent = "Submit";
    }
});
