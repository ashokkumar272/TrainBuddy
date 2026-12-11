const mongoose = require('mongoose')
const dns = require('dns')

// Node's built-in resolver can fail SRV lookups (querySrv ECONNREFUSED) on some networks.
dns.setServers(['8.8.8.8', '1.1.1.1'])

function connectToDB(){
    mongoose.connect(process.env.MONGO_URI).then(()=>{
        console.log('MongoDB connected')
    }).catch((err)=>{
        console.error('MongoDB connection error:', err.message)
    })
}

module.exports = connectToDB
