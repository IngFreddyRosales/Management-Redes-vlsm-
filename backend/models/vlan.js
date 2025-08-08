
const { DataTypes } = require('sequelize');

module.exports = (sequelizeInst) => {
    const Vlan = sequelizeInst.define('Vlan', {
        id : {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        vlan_name : {
            type: DataTypes.STRING,
            allowNull: false
        },
        description : {
            type: DataTypes.STRING,
            allowNull: true
        },
        network_address : {
            type: DataTypes.STRING,
            allowNull: false
        },
        subnet_mask : {
            type: DataTypes.STRING,
            allowNull: false
        },
        cidr : {
            type: DataTypes.STRING,
            allowNull: false
        },
        broadcast : {
            type: DataTypes.STRING,
            allowNull: true
        },
        first_host : {
            type: DataTypes.STRING,
            allowNull: true
        },
        last_host : {
            type: DataTypes.STRING,
            allowNull: true
        },
        total_hosts : {
            type: DataTypes.INTEGER,
            allowNull: false
        },
        real_network_id : {
            type: DataTypes.INTEGER,
            allowNull: true,
        }
    })

    return Vlan;
}