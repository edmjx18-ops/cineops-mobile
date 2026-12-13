require('dotenv').config();
const { MongoClient } = require('mongodb');
async function ejecutarCRUD() {
  const client = new MongoClient(process.env.MONGO_URI);
  try {
    await client.connect();
    const db = client.db('cineops_db');
    const incidencias = db.collection('incidencias');
    const nuevo = await incidencias.insertOne({ sala: 'Sala 4 - IMAX', categoria: 'Audio', descripcion: 'Canal central con interferencia', estado: 'Abierto', fecha: new Date().toISOString() });
    console.log('1. CREATE -> ID insertado:', nuevo.insertedId);
    const lista = await incidencias.find({}).toArray();
    console.log('2. READ -> Registros encontrados:', lista.length);
    await incidencias.updateOne({ _id: nuevo.insertedId }, { $set: { estado: 'En atención', tecnico: 'Edgar MJ' } });
    const actualizado = await incidencias.findOne({ _id: nuevo.insertedId });
    console.log('3. UPDATE -> Nuevo estado:', actualizado.estado);
    const borrado = await incidencias.deleteOne({ _id: nuevo.insertedId });
    console.log('4. DELETE -> Documentos eliminados:', borrado.deletedCount);
  } finally {
    await client.close();
  }
}
ejecutarCRUD().catch(console.error);
