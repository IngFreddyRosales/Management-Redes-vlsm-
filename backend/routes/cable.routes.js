

module.exports = (app) => {
    const controller = require('../controllers/cable.controller');

    app.get('/api/cables', controller.getAllCables);
    app.post('/api/cables/create', controller.createCable);

    app.get('/api/cables/:id', controller.getCableById);
    app.get('/api/cables/device/:deviceId', controller.getCablesByDeviceId);
    app.put('/api/cables/update/:id', controller.updateCable);
    app.delete('/api/cables/delete/:id', controller.deleteCable);
}