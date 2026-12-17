const form = document.querySelector("form");

const successMessage = document.querySelector("#success-message");
const errorMessage = document.querySelector("#error-message");

const photoInput = document.querySelector("#cat-photo-file");
const photoPreview = document.querySelector("#photo-preview");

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

        if (file) {
            if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
                throw new Error("Please select a JPG, PNG, or WebP image.");
            }

            if (file.size > 5 * 1024 * 1024) {
                throw new Error("The image must be smaller than 5 MB.");
            }

            finalPhotoUrl = await uploadPhoto(file);

        } else if (photoUrl) {
            const parsedUrl = new URL(photoUrl);

            if (!/\.(jpg|jpeg|png|webp)$/i.test(parsedUrl.pathname)) {
                throw new Error("Please enter a URL ending in JPG, PNG, or WebP.");
            }

            finalPhotoUrl = photoUrl;

        } else {
            throw new Error("Please enter a photo URL or upload an image.");
        }

        urlInput.value = finalPhotoUrl;

        const response = await fetch(form.action, {
            method: "POST",
            body: new FormData(form),
            headers: {
                Accept: "application/json"
            }
        });

        if (!response.ok) {
            throw new Error("Form submission failed.");
        }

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
