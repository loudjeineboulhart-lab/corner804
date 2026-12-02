
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// ===============================
// SUPABASE CONFIGURATION
// ===============================

const SUPABASE_URL = "https://etueuknydfxdlhkzjgfa.supabase.co";
const SUPABASE_KEY = "sb_publishable_dUEQlftrocWU4tXvhxTOfg_x_oBqWZC";

const OWNER_ID = "34073466-7774-4a3f-9b98-4f7cac8c063e";

const supabaseClient = createClient(SUPABASE_URL, SUPABASE_KEY);

// ===============================
// ELEMENTS
// ===============================

const openLettersButton = document.getElementById("open-letters");
const openAlbumButton = document.getElementById("open-album");
const writeLetterButton = document.getElementById("write-letter");

const lettersSection = document.getElementById("letters-section");
const writeSection = document.getElementById("write-section");
const albumSection = document.getElementById("album-section");

const loginArea = document.getElementById("login-area");
const loginForm = document.getElementById("login-form");
const loginStatus = document.getElementById("login-status");

const letterEditor = document.getElementById("letter-editor");
const letterForm = document.getElementById("letter-form");
const messageStatus = document.getElementById("message-status");
const logoutButton = document.getElementById("logout-button");

const lettersList = document.getElementById("letters-list");

const singleLetter = document.getElementById("single-letter");
const backToLettersButton = document.getElementById("back-to-letters");
const displayTitle = document.getElementById("display-title");
const displayContent = document.getElementById("display-content");
const displayDate = document.getElementById("display-date");

const addPhotoButton = document.getElementById("add-photo-button");
const photoForm = document.getElementById("photo-form");
const albumPhotosInput = document.getElementById("album-photos");
const albumPreview = document.getElementById("album-preview");
const albumGrid = document.getElementById("album-grid");
const albumStatus = document.getElementById("album-status");

const singlePhoto = document.getElementById("single-photo");
const backToAlbumButton = document.getElementById("back-to-album");
const largePhoto = document.getElementById("large-photo");
const largePhotoCaption = document.getElementById("large-photo-caption");
const largePhotoDate = document.getElementById("large-photo-date");

// Password reset elements
const resetPasswordSection = document.getElementById("reset-password-section");
const resetPasswordForm = document.getElementById("reset-password-form");
const newPasswordInput = document.getElementById("new-password");
const confirmPasswordInput = document.getElementById("confirm-password");
const resetStatus = document.getElementById("reset-status");

// ===============================
// STATE
// ===============================

let currentSession = null;
let selectedPhotos = [];

// Add caption and date fields to the photo form
const captionLabel = document.createElement("label");
captionLabel.htmlFor = "photo-caption";
captionLabel.textContent = "Caption (optional)";

const captionInput = document.createElement("input");
captionInput.type = "text";
captionInput.id = "photo-caption";
captionInput.placeholder = "A little memory...";

const dateLabel = document.createElement("label");
dateLabel.htmlFor = "photo-date";
dateLabel.textContent = "Date (optional)";

const dateInput = document.createElement("input");
dateInput.type = "date";
dateInput.id = "photo-date";

photoForm.insertBefore(captionLabel, albumPreview);
photoForm.insertBefore(captionInput, albumPreview);
photoForm.insertBefore(dateLabel, albumPreview);
photoForm.insertBefore(dateInput, albumPreview);

// ===============================
// NAVIGATION
// ===============================

function hideAllSections() {
    lettersSection.classList.add("hidden");
    writeSection.classList.add("hidden");
    albumSection.classList.add("hidden");
    singleLetter.classList.add("hidden");
    singlePhoto.classList.add("hidden");
}

openLettersButton.addEventListener("click", async () => {
    hideAllSections();
    lettersSection.classList.remove("hidden");
    await loadLetters();
});

openAlbumButton.addEventListener("click", async () => {
    hideAllSections();
    albumSection.classList.remove("hidden");
    await loadPhotos();
});

writeLetterButton.addEventListener("click", async () => {
    hideAllSections();
    writeSection.classList.remove("hidden");
    await checkLogin();
});

backToLettersButton.addEventListener("click", () => {
    singleLetter.classList.add("hidden");
    lettersSection.classList.remove("hidden");
});

backToAlbumButton.addEventListener("click", () => {
    singlePhoto.classList.add("hidden");
    albumSection.classList.remove("hidden");
});

// ===============================
// LOGIN
// ===============================

async function checkLogin() {
    const { data, error } = await supabaseClient.auth.getSession();

    if (error) {
        loginStatus.textContent = error.message;
        return;
    }

    currentSession = data.session;

    if (!currentSession) {
        loginArea.classList.remove("hidden");
        letterEditor.classList.add("hidden");
        loginStatus.textContent = "";
        return;
    }

    if (currentSession.user.id === OWNER_ID) {
        loginArea.classList.add("hidden");
        letterEditor.classList.remove("hidden");
    } else {
        loginArea.classList.remove("hidden");
        letterEditor.classList.add("hidden");
        loginStatus.textContent = "You're signed in. You can add photos to our album ♡";
    }
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    loginStatus.textContent = "Signing in...";

    const email = document.getElementById("login-email").value.trim();
    const password = document.getElementById("login-password").value;

    const { error } = await supabaseClient.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        loginStatus.textContent = error.message;
        return;
    }

    await checkLogin();
});

logoutButton.addEventListener("click", async () => {
    const { error } = await supabaseClient.auth.signOut();

    if (error) {
        messageStatus.textContent = error.message;
        return;
    }

    await checkLogin();
});

// ===============================
// LETTERS
// ===============================

async function loadLetters() {
    lettersList.textContent = "Loading letters...";

    const { data, error } = await supabaseClient
        .from("letters")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        lettersList.textContent = "Could not load letters: " + error.message;
        return;
    }

    lettersList.replaceChildren();

    if (!data || data.length === 0) {
        lettersList.textContent = "No letters yet. ♡";
        return;
    }

    data.forEach((letter) => {
        const card = document.createElement("div");
        card.className = "letter-card";

        const title = document.createElement("h3");
        title.textContent = letter.title;

        const date = document.createElement("p");
        date.textContent = new Date(letter.created_at).toLocaleDateString();

        card.append(title, date);

        card.addEventListener("click", () => {
            displayTitle.textContent = letter.title;
            displayContent.textContent = letter.content;
            displayDate.textContent = new Date(letter.created_at).toLocaleDateString();

            lettersSection.classList.add("hidden");
            singleLetter.classList.remove("hidden");
        });

        lettersList.appendChild(card);
    });
}

letterForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentSession || currentSession.user.id !== OWNER_ID) {
        messageStatus.textContent = "Only the owner can publish letters.";
        return;
    }

    messageStatus.textContent = "Publishing...";

    const title = document.getElementById("letter-title").value.trim();
    const content = document.getElementById("letter-content").value.trim();

    const { error } = await supabaseClient
        .from("letters")
        .insert({
            title,
            content,
            author_id: currentSession.user.id
        });

    if (error) {
        messageStatus.textContent = error.message;
        return;
    }

    messageStatus.textContent = "Your letter has been published ♡";
    letterForm.reset();
});

// ===============================
// ALBUM
// ===============================

addPhotoButton.addEventListener("click", async () => {
    await checkLogin();

    if (!currentSession) {
        albumStatus.textContent = "Please sign in first using Write a letter.";
        return;
    }

    photoForm.classList.toggle("hidden");
});

albumPhotosInput.addEventListener("change", () => {
    selectedPhotos = Array.from(albumPhotosInput.files);

    albumPreview.replaceChildren();

    selectedPhotos.forEach((file) => {
        const image = document.createElement("img");
        image.src = URL.createObjectURL(file);
        image.alt = "Photo preview";
        albumPreview.appendChild(image);
    });
});

photoForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    await checkLogin();

    if (!currentSession) {
        albumStatus.textContent = "Please sign in first.";
        return;
    }

    if (selectedPhotos.length === 0) {
        albumStatus.textContent = "Please choose at least one photo.";
        return;
    }

    albumStatus.textContent = "Uploading photos...";

    const caption = captionInput.value.trim();
    const photoDate = dateInput.value || null;

    for (const file of selectedPhotos) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const filePath = `${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabaseClient.storage
            .from("album")
            .upload(filePath, file);

        if (uploadError) {
            albumStatus.textContent = "Upload error: " + uploadError.message;
            return;
        }

        const { error: insertError } = await supabaseClient
            .from("album_photos")
            .insert({
                storage_path: filePath,
                caption,
                photo_date: photoDate,
                uploaded_by: currentSession.user.id
            });

        if (insertError) {
            albumStatus.textContent = "Photo details error: " + insertError.message;
            return;
        }
    }

    albumStatus.textContent = "Photos added to our album ♡";

    photoForm.reset();
    albumPreview.replaceChildren();
    selectedPhotos = [];

    await loadPhotos();
});


async function loadPhotos() {
    albumGrid.textContent = "Loading photos...";

    const { data, error } = await supabaseClient
        .from("album_photos")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        albumGrid.textContent = "Could not load photos: " + error.message;
        return;
    }

    albumGrid.replaceChildren();

    if (!data || data.length === 0) {
        albumGrid.textContent = "Our album is waiting for its first memories ♡";
        return;
    }

    data.forEach((photo) => {
        const { data: publicData } = supabaseClient.storage
            .from("album")
            .getPublicUrl(photo.storage_path);

        const photoCard = document.createElement("div");
        photoCard.className = "photo-card";

        const image = document.createElement("img");
        image.className = "album-photo";
        image.src = publicData.publicUrl;
        image.alt = photo.caption || "Our album photo";

        image.addEventListener("click", () => {
            largePhoto.src = publicData.publicUrl;
            largePhotoCaption.textContent = photo.caption || "";
            largePhotoDate.textContent = photo.photo_date || "";

            albumSection.classList.add("hidden");
            singlePhoto.classList.remove("hidden");
        });

        photoCard.appendChild(image);

        if (currentSession?.user?.id === OWNER_ID) {
            const deleteButton = document.createElement("button");
            deleteButton.type = "button";
            deleteButton.textContent = "Delete photo";

            deleteButton.addEventListener("click", async () => {
                await deletePhoto(photo);
            });

            photoCard.appendChild(deleteButton);
        }

        albumGrid.appendChild(photoCard);
    });
}

async function deletePhoto(photo) {
    if (!currentSession || currentSession.user.id !== OWNER_ID) {
        albumStatus.textContent = "Only the owner can delete photos.";
        return;
    }

    const confirmed = confirm("Are you sure you want to delete this photo?");

    if (!confirmed) return;

    albumStatus.textContent = "Deleting photo...";

    const { error: storageError } = await supabaseClient.storage
        .from("album")
        .remove([photo.storage_path]);

    if (storageError) {
        albumStatus.textContent = "Could not delete photo: " + storageError.message;
        return;
    }

    const { error: rowError } = await supabaseClient
        .from("album_photos")
        .delete()
        .eq("id", photo.id);

    if (rowError) {
        albumStatus.textContent = "File deleted, but photo record could not be removed: " + rowError.message;
        await loadPhotos();
        return;
    }

    albumStatus.textContent = "Photo deleted ♡";
    await loadPhotos();
}


// ===============================
// PASSWORD RECOVERY
// ===============================

function showPasswordReset() {
    hideAllSections();
    resetPasswordSection.classList.remove("hidden");
    resetStatus.textContent = "";
}

// Supabase sends this event when a recovery link is opened
supabaseClient.auth.onAuthStateChange((event, session) => {
    currentSession = session;

    if (event === "PASSWORD_RECOVERY") {
        showPasswordReset();
    }
});

resetPasswordForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    if (newPassword.length < 6) {
        resetStatus.textContent = "Password must be at least 6 characters.";
        return;
    }

    if (newPassword !== confirmPassword) {
        resetStatus.textContent = "The passwords do not match.";
        return;
    }

    resetStatus.textContent = "Updating your password...";

    const { error } = await supabaseClient.auth.updateUser({
        password: newPassword
    });

    if (error) {
        resetStatus.textContent = error.message;
        return;
    }

    resetStatus.textContent = "Your password has been updated successfully ♡";

    resetPasswordForm.reset();

    setTimeout(() => {
        resetPasswordSection.classList.add("hidden");
        writeSection.classList.remove("hidden");
        checkLogin();
    }, 2000);
});

// ===============================
// INITIALIZATION
// ===============================

checkLogin();

console.log("corner804 is ready ♡");

