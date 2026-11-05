const { MongoClient } = require("mongodb");
(async () => {
    const c = new MongoClient("mongodb://127.0.0.1:27017/portfolio", {
        serverSelectionTimeoutMS: 3000,
        directConnection: true,
    });
    try {
        await c.connect();
        console.log("OK");
    } catch (e) {
        console.log("ERR:", e.message);
    }
    process.exit(0);
})();
