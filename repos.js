import { getCache, setCache } from "./cache.js";

const reposList = document.getElementById("repos-list");
const previous = document.getElementById("previous");
const next = document.getElementById("next");
const pageNumber = document.getElementById("page-number");
const repoSearch = document.getElementById("repo-search");
const languageFilter = document.getElementById("language-filter");

const repoUser = new URLSearchParams(window.location.search).get("username");

let repositories = [];
let currentPage = 1;
const reposPerPage = 6;

async function getRepositories() {
    reposList.textContent = "Loading repositories...";

    const cacheKey = `repositories-${repoUser.toLowerCase()}`;
    const cachedRepositories = getCache(cacheKey);

    if (cachedRepositories) {
        repositories = cachedRepositories;
        getLanguages();
        displayRepositories();
        return;
    }

    try {
        const response = await fetch(
            `https://api.github.com/users/${encodeURIComponent(repoUser)}/repos?per_page=100&sort=updated`
        );

        if (!response.ok) {
            throw new Error("Unable to load repositories.");
        }

        repositories = await response.json();

        setCache(cacheKey, repositories);

        getLanguages();
        displayRepositories();

    } catch (error) {
        reposList.textContent = error.message;
        previous.disabled = true;
        next.disabled = true;
        pageNumber.textContent = "";
    }
}

function getLanguages() {
    const languages = repositories
        .map(repo => repo.language)
        .filter(language => language !== null);

    const uniqueLanguages = [...new Set(languages)];

    uniqueLanguages.forEach(language => {
        const option = document.createElement("option");

        option.value = language;
        option.textContent = language;

        languageFilter.appendChild(option);
    });
}

function filterRepositories() {
    const search = repoSearch.value.toLowerCase().trim();
    const language = languageFilter.value;

    return repositories.filter(repo => {
        const nameMatch = repo.name.toLowerCase().includes(search);
        const languageMatch = language === "" || repo.language === language;

        return nameMatch && languageMatch;
    });
}

function displayRepositories() {
    reposList.innerHTML = "";

    const filteredRepositories = filterRepositories();

    const start = (currentPage - 1) * reposPerPage;
    const end = start + reposPerPage;

    const currentRepositories = filteredRepositories.slice(start, end);

    if (filteredRepositories.length === 0) {
        reposList.textContent = "No repositories found.";

        previous.disabled = true;
        next.disabled = true;
        pageNumber.textContent = "Page 0 of 0";

        return;
    }

    currentRepositories.forEach(repo => {
        const card = document.createElement("div");
        card.className = "rounded-3xl border border-white/20 bg-black/40 p-6 shadow-xl";

        const name = document.createElement("h3");
        name.className = "text-xl font-bold";
        name.textContent = repo.name;

        const description = document.createElement("p");
        description.className = "mt-2 text-white/60";
        description.textContent = repo.description || "No description available.";

        const language = document.createElement("p");
        language.className = "mt-2 text-white/60";
        language.textContent = `Language: ${repo.language || "Not specified"}`;

        const details = document.createElement("div");
        details.className = "mt-3 text-white/60";
        details.textContent = `⭐ ${repo.stargazers_count} | Forks: ${repo.forks_count}`;

        const updated = document.createElement("p");
        updated.className = "mt-2 text-white/50";
        updated.textContent = `Updated: ${new Date(repo.updated_at).toLocaleDateString()}`;

        const link = document.createElement("a");
        link.href = repo.html_url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.className = "mt-4 block text-[#00FF41]";
        link.textContent = "View Repository →";

        card.append(name, description, language, details, updated, link);
        reposList.appendChild(card);
    });

    updatePagination(filteredRepositories.length);
}

function updatePagination(totalRepositories) {
    const totalPages = Math.ceil(totalRepositories / reposPerPage);

    pageNumber.textContent = `Page ${currentPage} of ${totalPages}`;

    previous.disabled = currentPage === 1;
    next.disabled = currentPage === totalPages;
}

repoSearch.addEventListener("input", function() {
    currentPage = 1;
    displayRepositories();
});

languageFilter.addEventListener("change", function() {
    currentPage = 1;
    displayRepositories();
});

previous.addEventListener("click", function() {
    if (currentPage > 1) {
        currentPage--;
        displayRepositories();
    }
});

next.addEventListener("click", function() {
    const totalPages = Math.ceil(filterRepositories().length / reposPerPage);

    if (currentPage < totalPages) {
        currentPage++;
        displayRepositories();
    }
});

if (repoUser) {
    getRepositories();
} else {
    reposList.textContent = "No username provided.";
    previous.disabled = true;
    next.disabled = true;
    pageNumber.textContent = "";
}