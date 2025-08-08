
module.exports = (app) => {
    const deviceController = require('../controllers/device.controller');

    app.get('/api/devices', deviceController.getAllDevices);
    app.post('/api/devices/create', deviceController.createDevice)

    app.put('/api/devices/update/:id', deviceController.updateDevice);
    app.delete('/api/devices/delete/:id', deviceController.deleteDevice);
    app.get('/api/devices/:id', deviceController.getDeviceById);
    app.get('/api/devices/vlan/:vlanId', deviceController.getDevicesByVlanId);
}