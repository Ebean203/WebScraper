const express = require("express");
const { execFile } = require("child_process");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 3000;
const FLYSCRAPE = path.join(__dirname, "flyscrape.exe");

app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// List available scraping scripts (exclude server.js and temp files)
app.get("/api/scripts", (req, res) => {
    const files = fs.readdirSync(__dirname).filter(
        f => f.endsWith(".js") && f !== "server.js" && !f.startsWith("_temp_")
    );
    res.json(files);
});

// Read a script's config
app.get("/api/script/:name", (req, res) => {
    const filePath = path.join(__dirname, req.params.name);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: "Script not found" });
    const content = fs.readFileSync(filePath, "utf-8");
    res.json({ name: req.params.name, content });
});

// Clean up temp files and their cache
function cleanupTemp(tempFile) {
    try {
        if (tempFile && fs.existsSync(tempFile)) fs.unlinkSync(tempFile);
        // Also remove the flyscrape cache file for the temp script
        const cacheName = path.basename(tempFile, ".js") + ".cache";
        const cachePath = path.join(path.dirname(tempFile), cacheName);
        if (fs.existsSync(cachePath)) fs.unlinkSync(cachePath);
    } catch (e) {
        console.warn("Cleanup warning:", e.message);
    }
}

// Run a scraping script
app.post("/api/run", (req, res) => {
    const { script, keyword, pages } = req.body;

    // Validate script name to prevent path traversal
    if (!script || /[\/\\]/.test(script) || !script.endsWith(".js")) {
        return res.status(400).json({ error: "Invalid script name" });
    }

    const scriptPath = path.join(__dirname, script);
    if (!fs.existsSync(scriptPath)) {
        return res.status(404).json({ error: "Script not found" });
    }

    const searchKeyword = (keyword && keyword.trim()) || "Headphones";
    const depth = Math.min(Math.max(parseInt(pages) || 1, 1), 5); // clamp 1–5 pages
    const content = fs.readFileSync(scriptPath, "utf-8");

    // Replace the search URL with the user's keyword
    let updatedContent = content.replace(
        /url:\s*"https:\/\/www\.amazon\.com\/s\?k=[^"]*"/,
        `url: "https://www.amazon.com/s?k=${encodeURIComponent(searchKeyword)}"`
    );

    // Disable file cache on temp scripts to avoid stale results
    updatedContent = updatedContent.replace(
        /cache:\s*"file"\s*,?/,
        ""
    );

    // Inject pagination: depth = number of pages, follow clicks the "Next" button
    updatedContent = updatedContent.replace(
        /browser:\s*true,?/,
        `browser: true,\n    depth: ${depth},\n    follow: ["a.s-pagination-next"],`
    );

    const tempFile = path.join(__dirname, `_temp_${Date.now()}.js`);
    fs.writeFileSync(tempFile, updatedContent, "utf-8");

    const timeoutMs = depth * 90000; // ~90s per page
    console.log(`Running: flyscrape run ${path.basename(tempFile)} (keyword: "${searchKeyword}", pages: ${depth})`);

    execFile(FLYSCRAPE, ["run", tempFile], { cwd: __dirname, timeout: timeoutMs }, (error, stdout, stderr) => {
        // Clean up temp file + cache
        cleanupTemp(tempFile);

        console.log("Flyscrape stdout length:", stdout ? stdout.length : 0);
        if (stderr) console.log("Flyscrape stderr:", stderr);
        if (error) console.log("Flyscrape exit error:", error.message);

        // Try to parse JSON from stdout even if exit code was non-zero
        // (flyscrape sometimes exits non-zero while still producing valid output)
        const output = (stdout || "").trim();

        if (output.startsWith("[") || output.startsWith("{")) {
            try {
                const data = JSON.parse(output);
                return res.json({ success: true, data });
            } catch (parseErr) {
                console.error("JSON parse error:", parseErr.message);
            }
        }

        // If we couldn't parse JSON and there was an error, report it
        if (error) {
            return res.status(500).json({
                error: "Scraping failed",
                details: stderr || error.message,
                stdout: output,
            });
        }

        // Return raw output as fallback
        res.json({ success: true, raw: output });
    });
});

app.listen(PORT, () => {
    console.log(`\n  Webscraping UI running at http://localhost:${PORT}\n`);
});
