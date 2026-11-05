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
                res.on("end", () => resolve({ status: res.statusCode, headers: res.headers, body }));
            })
            .on("error", (e) => resolve({ status: 0, headers: {}, body: String(e) }));
    });
}

function count(hay, needle) {
    return hay.split(needle).length - 1;
}

(async () => {
    const srv = spawn("npx", ["next", "dev", "-p", "3131"], {
        cwd: "/mnt/h/projects/portfolio",
        env: { ...process.env, MONGODB_URI: URI },
        stdio: "ignore",
        detached: true,
    });
    await new Promise((r) => setTimeout(r, 28000));

    // Find a real project slug from the list page HTML
    const list = await fetch("http://127.0.0.1:3131/de/projects");
    const slugs = [...list.body.matchAll(/\/de\/projects\/([a-z0-9\-]+)/g)].map((m) => m[1]);
    const uniq = [...new Set(slugs)];
    console.log("slugs found:", uniq.slice(0, 5));
    const slug = uniq[0];
    if (!slug) {
        console.log("NO SLUG FOUND");
        process.kill(-srv.pid);
        process.exit(1);
    }

    for (const path of [`/en/projects/${slug}`, `/ar/projects/${slug}`]) {
        const r = await fetch(`http://127.0.0.1:3131${path}`);
        const b = r.body;
        console.log(`\n===== ${path} -> ${r.status}, bytes=${b.length}`);
        console.log("  h-[60vh]:", count(b, "h-[60vh]"));
        console.log("  scrim from-black/60:", count(b, "from-black/60"));
        console.log("  clamp title:", count(b, "text-[clamp(2.25rem,5vw,4rem)] font-bold"));
        console.log("  meta strip border-b border-line:", count(b, "border-b border-line"));
        console.log("  meta label:", count(b, "text-xs uppercase tracking-[0.08em] text-ink-muted"));
        console.log("  meta value:", count(b, "mt-1 font-medium text-ink"));
        console.log("  max-w-[42rem]:", count(b, "max-w-[42rem]"));
        console.log("  leading-[1.8]:", count(b, "leading-[1.8]"));
        console.log("  next-project bg-surface rounded-[28px] p-10:", count(b, "rounded-[28px] bg-surface p-10"));
        console.log("  ArrowRight rtl:rotate-180:", /rtl:rotate-180/.test(b));
        console.log("  ld+json blocks:", count(b, 'application/ld+json'));
        console.log("  CreativeWork:", /CreativeWork/.test(b));
        console.log("  BreadcrumbList:", /BreadcrumbList/.test(b));
        console.log("  dateCreated:", /dateCreated/.test(b));
        console.log("  canonical/hreflang in html:", /rel="canonical"|hreflang/.test(b));
        console.log("  dir=rtl:", /dir="rtl"/.test(b));
        console.log("  onerror/script injection risk:", /<script[^>]*>[^<]*alert\(/.test(b));
    }

    try {
        process.kill(-srv.pid);
    } catch {}
    process.exit(0);
})();
