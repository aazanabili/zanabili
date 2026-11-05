const { spawn } = require("child_process");
const http = require("http");

const URI =
    "mongodb://admin:dfgfdgfdgoronnswqhjzjh43rgg@127.0.0.1:27017/portfolio?authSource=admin&directConnection=true";

function fetch(url) {
    return new Promise((resolve) => {
        http
            .get(url, (res) => {
                let body = "";
                res.on("data", (d) => (body += d));
                res.on("end", () => resolve({ status: res.statusCode, body }));
            })
            .on("error", (e) => resolve({ status: 0, body: String(e) }));
    });
}

(async () => {
    const srv = spawn("npx", ["next", "dev", "-p", "3132"], {
        cwd: "/mnt/h/projects/portfolio",
        env: { ...process.env, MONGODB_URI: URI },
        stdio: "ignore",
        detached: true,
    });
    await new Promise((r) => setTimeout(r, 28000));

    const r = await fetch("http://127.0.0.1:3132/ar/projects/portfolio");
    const b = r.body;
    console.log("status", r.status, "bytes", b.length);

    // Visible text extraction (rough)
    const text = b
        .replace(/<script[\s\S]*?<\/script>/g, " ")
        .replace(/<style[\s\S]*?<\/style>/g, " ")
        .replace(/<[^>]+>/g, " ")
        .replace(/\s+/g, " ")
        .trim();

    console.log("\n--- visible text (first 1400 chars) ---");
    console.log(text.slice(0, 1400));

    console.log("\n--- markers ---");
    console.log("contains 2026 (year):", /\b2026\b/.test(text));
    console.log("contains role text (web developer):", /مطور ويب متكامل|مدير|دور/i.test(text));
    console.log("has Year label:", /السنة/.test(text));
    console.log("has Role label:", /الدور/.test(text));
    console.log("has Stack label:", /التقنيات/.test(text));
    console.log("has Overview fallback:", /نظرة عامة/.test(text));
    console.log("contains raw script tag from description:", /<script/i.test(b.split("</head>")[1] || ""));

    try {
        process.kill(-srv.pid);
    } catch {}
    process.exit(0);
})();
