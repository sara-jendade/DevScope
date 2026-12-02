const API_URL = "https://6af72925e844c7ff741c22d2.mockapi.io/github/candidates";

const shortlist = document.getElementById("shortlist");
const modal = document.getElementById("modal");
const editForm = document.getElementById("edit-form");
const editStatus = document.getElementById("edit-status");
const editComment = document.getElementById("edit-comment");
const stars = document.querySelectorAll(".star");
const cancel = document.getElementById("cancel");
const closeModal = document.getElementById("close-modal");

let currentCandidate = null;
let rating = 0;

async function getCandidates() {
    try {
        const response = await fetch(API_URL);

        if (!response.ok) {
            throw new Error("Failed to fetch candidates");
        }

        const candidates = await response.json();

        shortlist.innerHTML = "";

        candidates.forEach(candidate => {
            const card = document.createElement("div");
            card.className = "candidate-card";

            card.innerHTML = `
                <img src="${candidate.avatar}" alt="${candidate.name}">
                <h3>${candidate.name}</h3>
                <p>${candidate.username}</p>
                <p>${candidate.bio || "No bio available"}</p>
                <p>Status: ${candidate.status || "À contacter"}</p>
                <p>Rating: ${candidate.rating || 0}/5</p>
                <p>${candidate.comment || ""}</p>
                <a href="${candidate.profile}" target="_blank">GitHub Profile</a>
                <button class="delete">Supprimer</button>
                <button class="modify">Modifier</button>
            `;

            shortlist.appendChild(card);

            const delet = card.querySelector(".delete");
            const modif = card.querySelector(".modify");

            delet.addEventListener("click", async function() {
                const confirmation = confirm("Are you sure you want to delete this candidate?");

                if (!confirmation) return;

                delet.disabled = true;
                delet.textContent = "Deleting...";

                try {
                    const response = await fetch(`${API_URL}/${candidate.id}`, {
                        method: "DELETE"
                    });

                    if (!response.ok) {
                        if (response.status === 404) throw new Error("Candidate not found");
                        throw new Error("Failed to delete candidate");
                    }

                    getCandidates();

                } catch (error) {
                    alert(error.message);
                    delet.disabled = false;
                    delet.textContent = "Supprimer";
                }
            });

            modif.addEventListener("click", function() {
                updateCandidate(candidate);
            });
        });

    } catch (error) {
        console.error(error);
        shortlist.innerHTML = "Failed to load candidates.";
    }
}

function updateCandidate(candidate) {
    currentCandidate = candidate;

    editStatus.value = candidate.status || "À contacter";
    editComment.value = candidate.comment || "";
    rating = Number(candidate.rating) || 0;

    displayStars();

    modal.classList.remove("hidden");
}

function displayStars() {
    stars.forEach(star => {
        const starRating = Number(star.dataset.rating);

        if (starRating <= rating) {
            star.classList.add("active");
        } else {
            star.classList.remove("active");
        }
    });
}

stars.forEach(star => {
    star.addEventListener("click", function() {
        rating = Number(star.dataset.rating);
        displayStars();
    });
});

function closeEditModal() {
    modal.classList.add("hidden");
}

cancel.addEventListener("click", closeEditModal);
closeModal.addEventListener("click", closeEditModal);

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape") {
        closeEditModal();
    }
});

editForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    if (!currentCandidate) return;

    const updatedCandidate = {
        status: editStatus.value,
        rating: rating,
        comment: editComment.value
    };

    const save = editForm.querySelector("button[type='submit']");

    save.disabled = true;
    save.textContent = "Saving...";

    try {
        const response = await fetch(`${API_URL}/${currentCandidate.id}`, {
            method: "PUT",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify(updatedCandidate)
        });

        if (!response.ok) {
            throw new Error("Failed to update candidate");
        }

        closeEditModal();
        getCandidates();

    } catch (error) {
        alert(error.message);

    } finally {
        save.disabled = false;
        save.textContent = "Save";
    }
});

getCandidates();