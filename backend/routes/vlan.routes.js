
module.exports = (app) => {
    const VlanController = require('../controllers/vlan.controller');

    app.get('/api/vlans', VlanController.getAllVlans);
    app.get('/api/vlans/real_networks', VlanController.getAllRealNetworks);
    app.get('/api/vlans/network_address/:network_address', VlanController.getVlanByNetworkAddress);
    
    app.put('/api/vlans/update/:id', VlanController.updateVlan);
    app.delete('/api/vlans/delete/:id', VlanController.deleteVlan);
    app.get('/api/vlans/:id', VlanController.getVlanById);
}