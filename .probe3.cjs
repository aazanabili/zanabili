const { MongoClient } = require("mongodb");

(async () => {
    const c = new MongoClient(
        "mongodb://admin:dfgfdgfdgoronnswqhjzjh43rgg@127.0.0.1:27017/portfolio?authSource=admin&directConnection=true"
    );
    await c.connect();
    const db = c.db("portfolio");
    const projects = await db.collection("projects").find({}).toArray();
    console.log("count:", projects.length);
    for (const p of projects) {
        console.log(
            " slug=",
            JSON.stringify(p.slug),
            " order=",
            p.order,
            " pinned=",
            p.isPinned,
            " createdAt=",
            p.createdAt,
            " title.en=",
            JSON.stringify(p.title?.en)
        );
    }
    await c.close();
    process.exit(0);
})();
