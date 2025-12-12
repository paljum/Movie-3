const API_URL = "http://localhost:3000/movies";

const movieListDiv = document.getElementById("movie-list");
const searchInput = document.getElementById("search-input");
const sortSelect = document.getElementById("sort-select");
const paginationDiv = document.getElementById("pagination");

let allMovies = [];
let currentPage = 1;
const MOVIES_PER_PAGE = 4;

// Modal elements
const editModal = document.getElementById("edit-modal");
const editTitle = document.getElementById("edit-title");
const editGenre = document.getElementById("edit-genre");
const editYear = document.getElementById("edit-year");
const saveEditBtn = document.getElementById("save-edit-btn");
const cancelEditBtn = document.getElementById("cancel-edit-btn");

let editingMovieId = null;

// =========================
// FETCH MOVIES
// =========================
function fetchMovies() {
    fetch(API_URL)
        .then(res => res.json())
        .then(data => {
            allMovies = data;
            renderPagedMovies();
        });
}

fetchMovies();

// =========================
// PAGINATION
// =========================
function renderPagedMovies() {
    const start = (currentPage - 1) * MOVIES_PER_PAGE;
    const end = start + MOVIES_PER_PAGE;

    const pagedMovies = allMovies.slice(start, end);

    renderMovies(pagedMovies);
    renderPagination();
}

function renderPagination() {
    const totalPages = Math.ceil(allMovies.length / MOVIES_PER_PAGE);

    paginationDiv.innerHTML = "";
    for (let i = 1; i <= totalPages; i++) {
        const btn = document.createElement("button");
        btn.classList.add("page-btn");
        btn.textContent = i;
        btn.onclick = () => {
            currentPage = i;
            renderPagedMovies();
        };
        paginationDiv.appendChild(btn);
    }
}

// =========================
// RENDER MOVIE LIST
// =========================
function renderMovies(moviesToDisplay) {
    movieListDiv.innerHTML = "";

    moviesToDisplay.forEach(movie => {
        const div = document.createElement("div");
        div.classList.add("movie-item");

        div.innerHTML = `
            <p><strong>${movie.title}</strong> (${movie.year}) - ${movie.genre}</p>
            <button class="edit-btn" onclick="openEditModal(${movie.id})">Edit</button>
            <button class="delete-btn" onclick="deleteMovie(${movie.id})">Delete</button>
        `;

        movieListDiv.appendChild(div);
    });
}

// =========================
// SEARCH
// =========================
searchInput.addEventListener("input", () => {
    const term = searchInput.value.toLowerCase();
    currentPage = 1;

    allMovies = allMovies.filter(m =>
        m.title.toLowerCase().includes(term) ||
        m.genre.toLowerCase().includes(term)
    );

    fetchMovies();
});

// =========================
// SORTING
// =========================
sortSelect.addEventListener("change", () => {
    if (sortSelect.value === "title") {
        allMovies.sort((a, b) => a.title.localeCompare(b.title));
    } else if (sortSelect.value === "year") {
        allMovies.sort((a, b) => b.year - a.year);
    }
    currentPage = 1;
    renderPagedMovies();
});

// =========================
// ADD MOVIE
// =========================
document.getElementById("add-movie-form").addEventListener("submit", e => {
    e.preventDefault();

    const newMovie = {
        title: document.getElementById("title").value,
        genre: document.getElementById("genre").value,
        year: parseInt(document.getElementById("year").value)
    };

    fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newMovie)
    })
        .then(() => fetchMovies());
});

// =========================
// DELETE MOVIE
// =========================
function deleteMovie(id) {
    fetch(`${API_URL}/${id}`, { method: "DELETE" })
        .then(() => fetchMovies());
}

// =========================
// EDIT (with modal)
// =========================
function openEditModal(id) {
    editingMovieId = id;

    const movie = allMovies.find(m => m.id === id);

    editTitle.value = movie.title;
    editGenre.value = movie.genre;
    editYear.value = movie.year;

    editModal.style.display = "flex";
}

cancelEditBtn.onclick = () => {
    editModal.style.display = "none";
};

saveEditBtn.onclick = () => {
    const updatedMovie = {
        id: editingMovieId,
        title: editTitle.value,
        genre: editGenre.value,
        year: parseInt(editYear.value)
    };

    fetch(`${API_URL}/${editingMovieId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedMovie)
    }).then(() => {
        editModal.style.display = "none";
        fetchMovies();
    });
};

// Close modal on outside click
window.onclick = function (event) {
    if (event.target === editModal) {
        editModal.style.display = "none";
    }
};
