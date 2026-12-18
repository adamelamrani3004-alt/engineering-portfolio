// =========================
// DOM Elements
// =========================

const form = document.querySelector("form");

const successMessage = document.querySelector("#success-message");
const errorMessage = document.querySelector("#error-message");

const photoInput = document.querySelector("#cat-photo-file");
const photoPreview = document.querySelector("#photo-preview");

const urlInput = document.querySelector("#cat-photo-url");

const submitButton = form.querySelector('button[type="submit"]');

const WORKER_URL =
    "https://cat-photo-moderation-api.adamelamrani3004.workers.dev/";

let previewUrl = null;


// =========================
// Image Preview
// =========================

photoInput.addEventListener("change", function () {

    const file = photoInput.files[0];

    if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
        previewUrl = null;
    }

    if (file) {

        previewUrl = URL.createObjectURL(file);

        photoPreview.src = previewUrl;
        photoPreview.hidden = false;

    } else {

        photoPreview.hidden = true;
        photoPreview.removeAttribute("src");

    }

});


// =========================
// Cloudinary Upload
// =========================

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


// =========================
// Photo URL Validation
// =========================

function validatePhotoUrl(photoUrl) {

    let parsedUrl;

    try {

        parsedUrl = new URL(photoUrl);

    } catch {

        throw new Error("Please enter a valid photo URL.");

    }

    if (
        parsedUrl.protocol !== "https:" ||
        parsedUrl.hostname !== "res.cloudinary.com" ||
        !parsedUrl.pathname.startsWith("/q70r1oz1/image/upload/")
    ) {

        throw new Error(
            "Please enter a valid Cloudinary image URL."
        );

    }

    return parsedUrl.toString();

}


// =========================
// Form Submission
// =========================

form.addEventListener("submit", async function (event) {

    event.preventDefault();

    const file = photoInput.files[0];

    const photoUrl = urlInput.value.trim();

    successMessage.hidden = true;
    errorMessage.hidden = true;

    try {

        submitButton.disabled = true;
        submitButton.textContent = "Submitting...";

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

            finalPhotoUrl = validatePhotoUrl(photoUrl);

        } else {

            throw new Error(
                "Please enter a photo URL or upload an image."
            );

        }


        // 2. Collect the form information.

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


        // 4. Read the moderation response.

        const result = await response.json();

        if (!response.ok) {

            throw new Error(
                result.error || "Submission failed. Please try again."
            );

        }


        // 5. Display the moderation result.

        if (result.status === "approved") {

            successMessage.textContent =
                "Your cat photo has been approved!";

        } else if (result.status === "rejected") {

            successMessage.textContent =
                "Your submission was received, but the photo was rejected. " +
                (result.reason || "");

        } else {

            successMessage.textContent =
                "Your submission was received and is waiting for review.";

        }


        // 6. Reset the form.

        form.reset();

        if (previewUrl) {

            URL.revokeObjectURL(previewUrl);
            previewUrl = null;

        }

        photoPreview.hidden = true;
        photoPreview.removeAttribute("src");


        // 7. Show the success message.

        successMessage.hidden = false;

        successMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });


    } catch (error) {

        errorMessage.textContent = error.message;
        errorMessage.hidden = false;

        errorMessage.scrollIntoView({
            behavior: "smooth",
            block: "center"
        });

    } finally {

        submitButton.disabled = false;
        submitButton.textContent = "Submit Your Cat Photo →";

    }

});
