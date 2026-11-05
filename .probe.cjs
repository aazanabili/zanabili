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
    const srv = spawn(
        "npx",
        ["next", "dev", "-p", "3130"],
        {
            cwd: "/mnt/h/projects/portfolio",
            env: { ...process.env, MONGODB_URI: URI },
            stdio: "ignore",
            detached: true,
        }
    );
    await new Promise((r) => setTimeout(r, 28000));

    for (const path of ["/en/projects", "/ar/projects", "/de/projects"]) {
        const r = await fetch(`http://127.0.0.1:3130${path}`);
        console.log(`\n===== ${path} -> ${r.status}, bytes=${r.body.length}`);
        const b = r.body;
        console.log("  aspect-[16/10]:", count(b, "aspect-[16/10]"));
        console.log("  shadow-card:", count(b, "shadow-card"));
        console.log("  rounded-[28px]:", count(b, "rounded-[28px]"));
        console.log("  group-hover:-translate-y-1:", count(b, "group-hover:-translate-y-1"));
        console.log("  text-2xl font-semibold text-ink:", count(b, "text-2xl font-semibold text-ink"));
        console.log("  tag pill:", count(b, "rounded-full bg-surface px-3 py-1 text-xs text-ink-muted"));
        console.log("  subtitle en:", /Selected work across web/.test(b));
        console.log("  subtitle ar:", /أعمال مختارة في الويب/.test(b));
        console.log("  subtitle de:", /Ausgewählte Arbeiten aus Web/.test(b));
        console.log("  dir=rtl:", /dir="rtl"/.test(b));
        console.log("  ld+json:", count(b, 'application/ld+json'));
        console.log("  CreativeWork:", /CreativeWork/.test(b));
        console.log("  BreadcrumbList:", /BreadcrumbList/.test(b));
        console.log("  empty-state:", /No projects published yet|لا توجد مشاريع منشورة بعد|Noch keine Projekte veröffentlicht/.test(b));
    }

    try {
        process.kill(-srv.pid);
    } catch {}
    process.exit(0);
})();
