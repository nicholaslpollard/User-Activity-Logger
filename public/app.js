// app.js

const LOG_ENDPOINT = "/log-event";

// Function to send events to the server
async function logEvent(eventType, description) {
    try {
        const response = await fetch(LOG_ENDPOINT, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({ eventType, description }),
        });

        const data = await response.json();

        if (response.ok) {
            console.log(`CONFIRMED: ${data.message}`);
        } else {
            console.error(`ERROR: ${data.message}`);
        }
    } catch (err) {
        console.error(`ERROR: Failed to send event - ${err.message}`);
    }
}

// Logging from buttons
document.getElementById("click-btn").addEventListener("click", () => {
    logEvent("button_click", "User clicked 'Click this button'");
});
document.getElementById("like-btn").addEventListener("click", () => {
    logEvent("button_click", "User clicked 'Like'");
});
document.getElementById("share-btn").addEventListener("click", () => {
    logEvent("button_click", "User clicked 'Share'");
});
document.getElementById("follow-btn").addEventListener("click", () => {
    logEvent("button_click", "User clicked 'Follow'");
});

// Logging from form
const form = document.getElementById("sample form");
form.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("name").value;

    logEvent("form submission", `Form submitted with name: ${name}`);
    form.reset();
});

// Fetch and display summaries
async function fetchSummary() {
    try {
        const response = await fetch("/get-summary");
        const data = await response.json();

        const summaryList = document.getElementById("summary-list");
        summaryList.innerHTML = ""; // Clear previous batch

        if (data.message) {
            // No events 
            const li = document.createElement("li");
            li.textContent = data.message;
            summaryList.appendChild(li);
        } else {
            const header = document.createElement("li");
            header.textContent = `Batch at ${data.timestamp}`;
            summaryList.appendChild(header);

            for (const [eventType, count] of Object.entries(data.summary)) {
                const li = document.createElement("li");
                li.textContent = `${eventType}: ${count}`;
                summaryList.appendChild(li);
            }
        }

        console.log("[SUMMARY RECEIVED:", data);
    } catch (err) {
        console.error("Failed to fetch summary:", err.message);
    }
}

// Get batch every 2 minutes to match server batch timing
setInterval(fetchSummary, 60 * 1000 * 2);