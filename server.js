// server.js

const express = require("express");        // Express 
const cors = require("cors");              // Allow cross-origin 
const fs = require("fs").promises;        
const app = express();
const PORT = 3000;

const EVENTS_FILE = "logs/events.json";    // log

// Middleware
app.use(cors());                           // Enable CORS 
app.use(express.json());                   
app.use(express.static("public"));         

// last processed batch summary
let lastSummary = { message: "No batches yet." };

// Receive events
app.post("/log-event", async (req, res) => {
    const { eventType, description } = req.body;   // Get event details from request body

    // Validate required fields
    if (!eventType || !description) {
        return res.status(400).json({ message: "Missing eventType or description" });
    }

    const timestamp = new Date().toISOString();    // Add timestamp to each event
    const newEvent = { timestamp, eventType, description };

    try {
        // read existing events from file
        let fileData = [];
        try {
            const data = await fs.readFile(EVENTS_FILE, "utf-8");
            fileData = JSON.parse(data);
        } catch {
            fileData = [];
        }

        // Append new event to log
        fileData.push(newEvent);

        // Write updated events back to file
        await fs.writeFile(EVENTS_FILE, JSON.stringify(fileData, null, 2));

        console.log(`[LOG RECEIVED] ${timestamp} - ${description}`); // Log event on server console
        res.json({ message: "Event logged successfully" });          // Confirm to client
    } catch (err) {
        console.error("Failed to write event to file:", err.message);
        res.status(500).json({ message: "Failed to log event" });
    }
});

// Batch processing every 2 minutes
setInterval(async () => {
    try {
        // Read events from file
        const data = await fs.readFile(EVENTS_FILE, "utf-8");
        const events = JSON.parse(data);

        // No events
        if (events.length === 0) {
            console.log("No events to process.");
            lastSummary = { message: "No events in this batch." };
            return;
        }

        // Aggregate counts by eventType
        const summary = {};
        events.forEach(log => {
            summary[log.eventType] = (summary[log.eventType] || 0) + 1;
        });

        // batch summary object
        lastSummary = {
            timestamp: new Date().toISOString(),
            summary
        };

        console.log("BATCH SUMMARY", lastSummary); // Log batch summary to server console

        // Clear events file after batch is sent
        await fs.writeFile(EVENTS_FILE, "[]");

    } catch (err) {
        console.error("Failed to process batch:", err.message);
    }
}, 2 * 60 * 1000); // Batch every 2 minutes

// Send latest batch summary to client
app.get("/get-summary", (req, res) => {
    res.json(lastSummary); 
});

// Start server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});

