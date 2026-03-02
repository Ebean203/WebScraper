# Amazon Web Scraper

A browser-based UI for scraping Amazon product listings by keyword, built on top of [Flyscrape](https://flyscrape.com). Search any keyword and retrieve product ASINs, titles, ratings, prices, and review counts across multiple pages — all from a clean web interface, no terminal required.

---

## Table of Contents

- [Prerequisites](#prerequisites)
- [Installation](#installation)
- [Running the UI](#running-the-ui)
- [How to Use](#how-to-use)
- [Scraper Scripts](#scraper-scripts)
- [Exporting Results](#exporting-results)
- [Troubleshooting](#troubleshooting)
- [Flyscrape Reference](#flyscrape-reference)

---

## Prerequisites

Before installing, make sure you have the following:

| Requirement | Version | Download |
|---|---|---|
| **Node.js** | v18 or higher | https://nodejs.org |
| **Git** | Any recent version | https://git-scm.com |

> **Note:** `flyscrape.exe` is already included in this repository — you do **not** need to install it separately.

---

## Installation

### 1. Clone the Repository

Open a terminal (PowerShell or Command Prompt) and run:

```bash
git clone https://github.com/Ebean203/WebScraper.git
cd WebScraper
```

### 2. Install Node.js Dependencies

```bash
npm install
```

This installs **Express**, the web server used to serve the UI and run the scraper.

### 3. Verify flyscrape.exe is Present

```bash
ls flyscrape.exe        # PowerShell
# or
dir flyscrape.exe       # Command Prompt
```

You should see `flyscrape.exe` listed. If it is missing, download the Windows binary from the [Flyscrape releases page](https://github.com/philippta/flyscrape/releases) and place it in the project root.

---

## Running the UI

Start the web server:

```bash
npm start
```

You should see:

```
Webscraping UI running at http://localhost:3000
```

Then open your browser and go to:

```
http://localhost:3000
```

> To stop the server, press `Ctrl + C` in the terminal.

---

## How to Use

1. **Select a Script** — Choose `amazon.full.js` (recommended) for full product details, or `amazon.t3.js` for a lighter scrape (title + rating only).

2. **Enter a Keyword** — Type any Amazon search term, e.g. `Wireless Mouse`, `Gaming Headset`, `Mechanical Keyboard`.

3. **Select Pages** — Choose how many pages to scrape (1–5). Each page returns ~20 products.
   - 1 page ≈ 20 products (~30 seconds)
   - 3 pages ≈ 60 products (~3–5 minutes)
   - 5 pages ≈ 100 products (~7–10 minutes)

4. **Click "Run Scraper"** — Wait for results to appear in the table below.

5. **Click any ASIN** — Opens the product directly on Amazon in a new tab.

> Results reflect what Amazon currently shows on page 1+ for that keyword — a mix of sponsored listings and organic rankings.

---

## Scraper Scripts

| Script | Fields Extracted |
|---|---|
| `amazon.full.js` | ASIN, Title, Average Rating, Price, Review Count |
| `amazon.t3.js` | ASIN, Title, Average Rating |

Both scripts target `https://www.amazon.com/s?k=<keyword>` and use a headless browser to render JavaScript before extracting data.

---

## Exporting Results

After a successful scrape, two export buttons appear below the results table:

- **Export CSV** — Saves results as a `.csv` file, compatible with Excel and Google Sheets.
- **Export JSON** — Saves results as a `.json` file for use in other applications.

---

## Troubleshooting

**"Found 0 products"**
- Amazon may have blocked the request. Wait a few minutes and try again.
- Try a more specific keyword (e.g. `"Logitech Wireless Mouse"` instead of `"Mouse"`).

**Scrape takes very long**
- Browser mode renders each page with a headless Chromium instance — this is expected. Reduce the number of pages to speed it up.

**Server won't start**
- Make sure port `3000` is not in use. You can change the port in `server.js` by editing `const PORT = 3000;`.

**flyscrape.exe not found**
- Download the Windows binary from https://github.com/philippta/flyscrape/releases and place it in the project root folder.

---

## Flyscrape Reference

The sections below are the original Flyscrape documentation for reference.


## Demo


<a href="https://www.youtube.com/watch?v=eGk8qFZ9oM4">
  <img src=".github/assets/flyscrape-demo.jpg" style="border-radius: 6px">
</a>

## Features

- **Standalone:** Flyscrape comes as a single binary executable.
- **jQuery-like:** Extract data from HTML pages with a familiar API.
- **Scriptable:** Use JavaScript to write your data extraction logic.
- **System Cookies:** Give Flyscrape access to your browsers cookie store.
- **Browser Mode:** Render JavaScript heavy pages using a headless Browser.

## Overview

- [Example](#example)
- [Installation](#installation)
    - [Recommended](#recommended)
    - [Homebrew](#homebrew)
    - [Pre-compiled binary](#pre-compiled-binary)
    - [Compile from source](#compile-from-source)
- [Usage](#usage)
- [Configuration](#configuration)
- [Query API](#query-api)
- [Flyscrape API](#flyscrape-api)
    - [Document Parsing](#document-parsing)
    - [File Downloads](#file-downloads)
- [Issues and suggestions](#issues-and-suggestions)

## Example

This example scrapes the first few pages form Hacker News, specifically the New, Show and Ask sections.

```javascript
export const config = {
    urls: [
        "https://news.ycombinator.com/new",
        "https://news.ycombinator.com/show",
        "https://news.ycombinator.com/ask",
    ],

    // Cache request for later.
    cache: "file",

    // Enable JavaScript rendering.
    browser: true,
    headless: false,

    // Follow pagination 5 times.
    depth: 5,
    follow: ["a.morelink[href]"],
}

export default function ({ doc, absoluteURL }) {
    const title = doc.find("title");
    const posts = doc.find(".athing");

    return {
        title: title.text(),
        posts: posts.map((post) => {
            const link = post.find(".titleline > a");

            return {
                title: link.text(),
                url: link.attr("href"),
            };
        }),
    }
}
```

```bash
$ flyscrape run hackernews.js
[
  {
    "url": "https://news.ycombinator.com/new",
    "data": {
      "title": "New Links | Hacker News",
      "posts": [
        {
          "title": "Show HN: flyscrape - An standalone and scriptable web scraper",
          "url": "https://flyscrape.com/"
        },
        ...
      ]
    }
  }
]
```

Check out the [examples folder](examples) for more detailed examples.

## Installation

### Recommended

The easiest way to install `flyscrape` is via its install script.

```bash
curl -fsSL https://flyscrape.com/install | bash
```

### Homebrew

For macOS users `flyscrape` is also available via homebrew:

```bash
brew install flyscrape
```

### Pre-compiled binary

`flyscrape` is available for MacOS, Linux and Windows as a downloadable binary from the [releases page](https://github.com/philippta/flyscrape/releases).

### Compile from source

To compile flyscrape from source, follow these steps:

1. Install Go: Make sure you have Go installed on your system. If not, you can download it from [https://go.dev/](https://go.dev/).

2. Install flyscrape: Open a terminal and run the following command:

   ```bash
   go install github.com/philippta/flyscrape/cmd/flyscrape@latest
   ```

## Usage

```
Usage:

    flyscrape run SCRIPT [config flags]

Examples:

    # Run the script.
    $ flyscrape run example.js

    # Set the URL as argument.
    $ flyscrape run example.js --url "http://other.com"

    # Enable proxy support.
    $ flyscrape run example.js --proxies "http://someproxy:8043"

    # Follow paginated links.
    $ flyscrape run example.js --depth 5 --follow ".next-button > a"

    # Set the output format to ndjson.
    $ flyscrape run example.js --output.format ndjson

    # Write the output to a file.
    $ flyscrape run example.js --output.file results.json
```

## Configuration

Below is an example scraping script that showcases the capabilities of flyscrape. For a full documentation of all configuration options, visit the [documentation page](https://flyscrape.com/docs/getting-started/).

```javascript
export const config = {
    // Specify the URL to start scraping from.
    url: "https://example.com/",

    // Specify the multiple URLs to start scraping from.   (default = [])
    urls: [                          
        "https://anothersite.com/",
        "https://yetanother.com/",
    ],

    // Enable rendering with headless browser.             (default = false)
    browser: true,

    // Specify if browser should be headless or not.       (default = true)
    headless: false,

    // Specify how deep links should be followed.          (default = 0, no follow)
    depth: 5,                        

    // Speficy the css selectors to follow.                (default = ["a[href]"])
    follow: [".next > a", ".related a"],                      
 
    // Specify the allowed domains. ['*'] for all.         (default = domain from url)
    allowedDomains: ["example.com", "anothersite.com"],              
 
    // Specify the blocked domains.                        (default = none)
    blockedDomains: ["somesite.com"],              

    // Specify the allowed URLs as regex.                  (default = all allowed)
    allowedURLs: ["/posts", "/articles/\d+"],                 
 
    // Specify the blocked URLs as regex.                  (default = none)
    blockedURLs: ["/admin"],                 
   
    // Specify the rate in requests per minute.            (default = no rate limit)
    rate: 60,                       

    // Specify the number of concurrent requests.          (default = no limit)
    concurrency: 1,                       

    // Specify a single HTTP(S) proxy URL.                 (default = no proxy)
    // Note: Not compatible with browser mode.
    proxy: "http://someproxy.com:8043",

    // Specify multiple HTTP(S) proxy URLs.                (default = no proxy)
    // Note: Not compatible with browser mode.
    proxies: [
      "http://someproxy.com:8043",
      "http://someotherproxy.com:8043",
    ],                     

    // Enable file-based request caching.                  (default = no cache)
    cache: "file",                   

    // Specify the HTTP request header.                    (default = none)
    headers: {                       
        "Authorization": "Bearer ...",
        "User-Agent": "Mozilla ...",
    },

    // Use the cookie store of your local browser.         (default = off)
    // Options: "chrome" | "edge" | "firefox"
    cookies: "chrome",

    // Specify the output options.
    output: {
        // Specify the output file.                        (default = stdout)
        file: "results.json",
        
        // Specify the output format.                      (default = json)
        // Options: "json" | "ndjson"
        format: "json",
    },
};

export default function ({ doc, url, absoluteURL }) {
    // doc              - Contains the parsed HTML document
    // url              - Contains the scraped URL
    // absoluteURL(...) - Transforms relative URLs into absolute URLs
}
```

## Query API

```javascript
// <div class="element" foo="bar">Hey</div>
const el = doc.find(".element")
el.text()                                 // "Hey"
el.html()                                 // `<div class="element">Hey</div>`
el.name()                                 // div
el.attr("foo")                            // "bar"
el.hasAttr("foo")                         // true
el.hasClass("element")                    // true

// <ul>
//   <li class="a">Item 1</li>
//   <li>Item 2</li>
//   <li>Item 3</li>
// </ul>
const list = doc.find("ul")
list.children()                           // [<li class="a">Item 1</li>, <li>Item 2</li>, <li>Item 3</li>]

const items = list.find("li")
items.length()                            // 3
items.first()                             // <li>Item 1</li>
items.last()                              // <li>Item 3</li>
items.get(1)                              // <li>Item 2</li>
items.get(1).prev()                       // <li>Item 1</li>
items.get(1).next()                       // <li>Item 3</li>
items.get(1).parent()                     // <ul>...</ul>
items.get(1).siblings()                   // [<li class="a">Item 1</li>, <li>Item 2</li>, <li>Item 3</li>]
items.map(item => item.text())            // ["Item 1", "Item 2", "Item 3"]
items.filter(item => item.hasClass("a"))  // [<li class="a">Item 1</li>]

// <div>
//   <h2 id="aleph">Aleph</h2>
//   <p>Aleph</p>
//   <h2 id="beta">Beta</h2>
//   <p>Beta</p>
//   <h2 id="gamma">Gamma</h2>
//   <p>Gamma</p>
// </div>
const header = doc.find("div h2")

header.get(1).prev()                     // <p>Aleph</p>
header.get(1).prevAll()                  // [<p>Aleph</p>, <h2 id="aleph">Aleph</h2>]
header.get(1).prevUntil('div,h1,h2,h3')  // <h2 id="aleph">Aleph</h2>
header.get(1).next()                     // <p>Beta</p>
header.get(1).nextAll()                  // [<p>Beta</p>, <h2 id="gamma">Gamma</h2>, <p>Gamma</p>]
header.get(1).nextUntil('div,h1,h2,h3')  // <p>Beta</p>
```

## Flyscrape API

### Document Parsing

```javascript
import { parse } from "flyscrape";

const doc = parse(`<div class="foo">bar</div>`);
const text = doc.find(".foo").text();
```

### File Downloads

```javascript
import { download } from "flyscrape/http";

download("http://example.com/image.jpg")              // downloads as "image.jpg"
download("http://example.com/image.jpg", "other.jpg") // downloads as "other.jpg"
download("http://example.com/image.jpg", "dir/")      // downloads as "dir/image.jpg"

// If the server offers a filename via the Content-Disposition header and no
// destination filename is provided, Flyscrape will honor the suggested filename.
// E.g. `Content-Disposition: attachment; filename="archive.zip"`
download("http://example.com/generate_archive.php", "dir/") // downloads as "dir/archive.zip"
```

## Issues and Suggestions

If you encounter any issues or have suggestions for improvement, please [submit an issue](https://github.com/philippta/flyscrape/issues).
