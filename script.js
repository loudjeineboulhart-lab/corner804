
import { createClient } from "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm";

// SUPABASE CONNECTION
const SUPABASE_URL = "https://etueuknydfxdlhkzjgfa.supabase.co";
const SUPABASE_KEY = "sb_publishable_dUEQlftrocWU4tXvhxTOfg_x_oBqWZC";

// YOUR USER ID
const OWNER_ID = "34073466-7774-4a3f-9b98-4f7cac8c063e";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

// ELEMENTS
const sections = [
    "letters-section",
    "write-section",
    "single-letter",
    "album-section",
    "single-photo"
];

const openLettersBtn = document.getElementById("open-letters");
const openAlbumBtn = document.getElementById("open-album");
const writeLetterBtn = document.getElementById("write-letter");

const lettersList = document.getElementById("letters-list");
const letterForm = document.getElementById("letter-form");
const loginForm = document.getElementById("login-form");

const loginArea = document.getElementById("login-area");
const letterEditor = document.getElementById("letter-editor");

const loginStatus = document.getElementById("login-status");
const messageStatus = document.getElementById("message-status");

const displayTitle = document.getElementById("display-title");
const displayContent = document.getElementById("display-content");
const displayDate = document.getElementById("display-date");

const photoForm = document.getElementById("photo-form");
const photoInput = document.getElementById("album-photos");
const albumGrid = document.getElementById("album-grid");
const albumPreview = document.getElementById("album-preview");
const albumStatus = document.getElementById("album-status");

const addPhotoButton = document.getElementById("add-photo-button");

let currentSession = null;
let selectedPhotos = [];

// OPTIONAL PHOTO DETAILS
// Create caption and date fields automatically.

const captionLabel = document.createElement("label");
captionLabel.textContent = "A little caption (optional)";

const captionInput = document.createElement("input");
captionInput.type = "text";
captionInput.id = "photo-caption";
captionInput.placeholder = "Write something...";

const dateLabel = document.createElement("label");
dateLabel.textContent = "Date (optional)";

const dateInput = document.createElement("input");
dateInput.type = "date";
dateInput.id = "photo-date";

photoForm.insertBefore(captionLabel, albumPreview);
photoForm.insertBefore(captionInput, albumPreview);
photoForm.insertBefore(dateLabel, albumPreview);
photoForm.insertBefore(dateInput, albumPreview);

// NAVIGATION

function hideAllSections() {
    sections.forEach(id => {
        document.getElementById(id).classList.add("hidden");
    });
}

function showSection(id) {
    hideAllSections();
    document.getElementById(id).classList.remove("hidden");
}

// LOGIN

async function checkLogin() {
    const { data } = await supabase.auth.getSession();

    currentSession = data.session;

    if (currentSession) {
        loginArea.classList.add("hidden");

        if (currentSession.user.id === OWNER_ID) {
            letterEditor.classList.remove("hidden");
        } else {
            letterEditor.classList.add("hidden");
            loginArea.classList.remove("hidden");
            loginStatus.textContent =
                "This account cannot publish letters.";
        }
    } else {
        loginArea.classList.remove("hidden");
        letterEditor.classList.add("hidden");
    }
}

loginForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    loginStatus.textContent = "Signing in... ♡";

    const email = document.getElementById("login-email").value;
    const password = document.getElementById("login-password").value;

    const { error } = await supabase.auth.signInWithPassword({
        email,
        password
    });

    if (error) {
        loginStatus.textContent = error.message;
        return;
    }

    loginForm.reset();
    await checkLogin();
});

document.getElementById("logout-button").addEventListener("click", async () => {
    await supabase.auth.signOut();
    await checkLogin();
});

// LETTERS

async function loadLetters() {
    lettersList.textContent = "Loading letters... ♡";

    const { data, error } = await supabase
        .from("letters")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        lettersList.textContent = "Couldn't load letters.";
        console.error(error.message);
        return;
    }

    lettersList.innerHTML = "";

    if (data.length === 0) {
        lettersList.textContent = "No letters yet. ♡";
        return;
    }

    data.forEach(letter => {
        const card = document.createElement("div");
        card.className = "letter-card";

        const title = document.createElement("h3");
        title.textContent = letter.title;

        const date = document.createElement("p");
        date.textContent = new Date(letter.created_at)
            .toLocaleDateString();

        card.append(title, date);

        card.addEventListener("click", () => {
            showSection("single-letter");

            displayTitle.textContent = letter.title;
            displayContent.textContent = letter.content;
            displayDate.textContent = date.textContent;
        });

        lettersList.appendChild(card);
    });
}

openLettersBtn.addEventListener("click", async () => {
    showSection("letters-section");
    await loadLetters();
});

document.getElementById("back-to-letters")
    .addEventListener("click", () => {
        showSection("letters-section");
    });

// OPEN WRITING AREA

writeLetterBtn.addEventListener("click", async () => {
    showSection("write-section");
    await checkLogin();
});

// PUBLISH LETTER

letterForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (!currentSession || currentSession.user.id !== OWNER_ID) {
        messageStatus.textContent = "You cannot publish letters.";
        return;
    }

    messageStatus.textContent = "Publishing... ♡";

    const title = document.getElementById("letter-title").value.trim();
    const content = document.getElementById("letter-content").value.trim();

    const { error } = await supabase
        .from("letters")
        .insert({
            title,
            content
        });

    if (error) {
        messageStatus.textContent = error.message;
        return;
    }

    messageStatus.textContent = "Your letter has been published! ♡";
    letterForm.reset();
});

// ALBUM

openAlbumBtn.addEventListener("click", async () => {
    showSection("album-section");
    await loadPhotos();
});

document.getElementById("back-to-album")
    .addEventListener("click", () => {
        showSection("album-section");
    });

// ADD PHOTOS BUTTON

addPhotoButton.addEventListener("click", async () => {
    await checkLogin();

    if (!currentSession) {
        albumStatus.textContent =
            "Please sign in first from Write a letter.";
        return;
    }

    photoForm.classList.toggle("hidden");
});

// PHOTO PREVIEW

photoInput.addEventListener("change", () => {
    selectedPhotos = Array.from(photoInput.files);

    albumPreview.innerHTML = "";

    selectedPhotos.forEach(file => {
        const image = document.createElement("img");
        image.src = URL.createObjectURL(file);
        image.alt = "Photo preview";

        albumPreview.appendChild(image);
    });
});

// UPLOAD PHOTOS

photoForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    await checkLogin();

    if (!currentSession) {
        albumStatus.textContent = "Please sign in first.";
        return;
    }

    if (selectedPhotos.length === 0) {
        albumStatus.textContent = "Choose at least one photo.";
        return;
    }

    albumStatus.textContent = "Uploading photos... ♡";

    const caption = captionInput.value.trim();
    const photoDate = dateInput.value || null;

    for (const file of selectedPhotos) {
        const safeName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
        const path = `${crypto.randomUUID()}-${safeName}`;

        const { error: uploadError } = await supabase.storage
            .from("album")
            .upload(path, file);

        if (uploadError) {
            albumStatus.textContent = uploadError.message;
            return;
        }

        const { error: databaseError } = await supabase
            .from("album_photos")
            .insert({
                storage_path: path,
                caption: caption || null,
                photo_date: photoDate
            });

        if (databaseError) {
            albumStatus.textContent = databaseError.message;
            return;
        }
    }

    albumStatus.textContent = "Photos added to our album! ♡";

    photoForm.reset();
    albumPreview.innerHTML = "";
    selectedPhotos = [];

    await loadPhotos();
});

// LOAD PHOTOS

async function loadPhotos() {
    albumGrid.textContent = "Loading photos... ♡";

    const { data, error } = await supabase
        .from("album_photos")
        .select("*")
        .order("created_at", { ascending: false });

    if (error) {
        albumGrid.textContent = "Couldn't load photos.";
        console.error(error.message);
        return;
    }

    albumGrid.innerHTML = "";

    if (data.length === 0) {
        albumGrid.textContent = "Our album is waiting for memories. ♡";
        return;
    }

    data.forEach(photo => {
        const { data: imageData } = supabase.storage
            .from("album")
            .getPublicUrl(photo.storage_path);

        const image = document.createElement("img");
        image.src = imageData.publicUrl;
        image.className = "album-photo";
        image.alt = photo.caption || "Album photo";

        image.addEventListener("click", () => {
            showSection("single-photo");

            document.getElementById("large-photo").src =
                imageData.publicUrl;

            document.getElementById("large-photo-caption")
                .textContent = photo.caption || "";

            document.getElementById("large-photo-date")
                .textContent = photo.photo_date || "";
        });

        albumGrid.appendChild(image);
    });
}

// AUTH STATE

supabase.auth.onAuthStateChange((_event, session) => {
    currentSession = session;
});

checkLogin();

console.log("corner804 connected ♡");

