
const mongoose = require('mongoose');

async function checkSkills() {
    try {
        await mongoose.connect('mongodb://admin:pass@localhost:27017/portfolio?authSource=admin');
        console.log("Connected to DB");
        const skills = await mongoose.connection.db.collection('skills').find({}).toArray();
        console.log(JSON.stringify(skills, null, 2));
    } catch (e) {
        console.error(e);
    } finally {
        await mongoose.disconnect();
    }
}

checkSkills();
