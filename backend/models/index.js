
const { sequelizeInst } = require('../config/db.config');

const Vlan = require('./vlan')(sequelizeInst);
const Device = require('./device')(sequelizeInst);
const Cable = require('./cable')(sequelizeInst);


Vlan.hasMany(Device, {
    foreignKey: 'vlan_id',
    sourceKey : 'id',
    as: 'devices'
})

Device.belongsTo(Vlan, {
    foreignKey: 'vlan_id',
    targetKey : 'id',
    as: 'vlan'
})

Cable.belongsTo(Device, {
    foreignKey: 'source_device_id',
    sourceKey : 'id',
    as: 'sourceDevice'
})

Cable.belongsTo(Device, {
    foreignKey: 'destination_device_id',
    sourceKey : 'id',
    as: 'destinationDevice'
})

Device.hasMany(Cable, {
    foreignKey: 'source_device_id',
    sourceKey : 'id',
    as: 'sourceCables'
})

Device.hasMany(Cable, {
    foreignKey: 'destination_device_id',
    sourceKey : 'id',
    as: 'destinationCables'
})

Vlan.belongsTo(Vlan, {
    as: 'subnetOf',                // child → parent
    foreignKey: 'real_network_id'
});

Vlan.hasMany(Vlan, {
    as: 'subnets',                 // parent → children
    foreignKey: 'real_network_id'
});

sequelizeInst.sync({
    alter : true
}).then(() => {
    console.log('Database Synced!');
}).catch((err) => {
    console.error('Error syncing database:', err);
})

module.exports = {
    Vlan,
    Cable,
    Device,
    sequelizeInst,
    Sequelize : sequelizeInst.Sequelize
};

