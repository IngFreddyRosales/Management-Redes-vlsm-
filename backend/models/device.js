

const { DataTypes } = require('sequelize');

module.exports = (sequelizeInst) => {
    const Device = sequelizeInst.define('Device', {
        id : {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        name : {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        vendor : {
            type: DataTypes.STRING,
            allowNull: false
        },
        model : {
            type: DataTypes.STRING,
            allowNull: false
        },
        serial_number : {
            type: DataTypes.STRING,
            allowNull: false,
            unique: true
        },
        ip_address : {
            type: DataTypes.STRING,
            allowNull: true
        },
        mac_address : {
            type: DataTypes.STRING,
            allowNull: true
        },
        device_type : {
            type: DataTypes.STRING,
            allowNull: false
        },
        vlan_id : {
            type : DataTypes.INTEGER,
            allowNull: true
        }

    })

    return Device;
}