const { Sequelize } = require('sequelize');

const sequelizeInst = new Sequelize({
    dialect : 'postgres',
    host : 'localhost',
    port : 5432,
    database : 'redes-db',
    username : 'postgres',
    password : 'root',
})

sequelizeInst.authenticate()
    .then(() => {
        console.log('Conexion a la base de datos exitosa');
    }).catch((err) => {
        console.error('Error al conectar a la base de datos:', err);
    })

module.exports = {
    sequelizeInst,
    Sequelize
}