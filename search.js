import { getCache, setCache } from "./cache.js";

const result = document.getElementById("result");

const params = new URLSearchParams(window.location.search);
const user = params.get("username");

async function getUser() {
    if (!user) {
        result.innerText = "No username provided.";
        return;
    }

    const cacheKey = `profile-${user.toLowerCase()}`;
    const cachedUser = getCache(cacheKey);

    if (cachedUser) {
        createCard(cachedUser);
        return;
    }

    const url = `https://api.github.com/users/${encodeURIComponent(user)}`;

    try {
        const response = await fetch(url, {
            method: "GET",
            headers: {
                "Accept": "application/vnd.github+json"
            }
        });

        if (!response.ok) {
            if (response.status === 404) {
                throw new Error("GitHub user not found.");
            }

            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();

        setCache(cacheKey, data);

        createCard(data);

    } catch (error) {
        console.error("Error fetching data:", error);
        result.innerText = error.message;
    }
}

getUser();