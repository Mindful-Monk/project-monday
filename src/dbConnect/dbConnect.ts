import mongoose from 'mongoose'

type ConnectionObejct={
    isConnected?: number
}

const connection: ConnectionObejct = {}

async function dbConnect() {
  if(connection.isConnected){
    console.log("Already connected to database")
    return
  }

  try {
   const db =  await mongoose.connect(process.env.MONGODB_URI || "", {})
   connection.isConnected = db.connections[0].readyState
   console.log("db connected successfully")

  } catch (error) {
    console.error("Failed to connect to database")
    throw error
  }
}

export default dbConnect
