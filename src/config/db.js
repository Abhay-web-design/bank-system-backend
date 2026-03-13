const mongoose = require('mongoose');

async function ConnectDB() {
    mongoose.connect(process.env.MONGO_URI)
    .then(()=>{
        console.log("server is connected to DB");
        
    })
    .catch(err=>{
        console.log("error connecting to DB")
        process.exit(1);
        
    })
}

module.exports = ConnectDB