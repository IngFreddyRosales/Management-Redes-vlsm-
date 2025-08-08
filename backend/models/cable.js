

const { DataTypes } = require('sequelize');
module.exports = (sequelizeInst) => {
    const Cable = sequelizeInst.define('Cable', {
        id : {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        code : {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        connected_port : {
            type: DataTypes.STRING,
            allowNull: false
        },
        length : {
            type: DataTypes.FLOAT,
            allowNull: false
        },
        color : {
            type: DataTypes.STRING,
            allowNull: true
        },
        source_device_id : {
            type: DataTypes.INTEGER
        },
        destination_device_id : {
            type: DataTypes.INTEGER
        }
    })

    return Cable;
}