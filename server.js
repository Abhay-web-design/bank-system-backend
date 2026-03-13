require('dotenv').config()
const app = require('./src/app');
const ConnectDB =require('./src/config/db');

ConnectDB();



app.listen(3000,()=>{
    console.log("server is running in port no. 3000");
    
})