

module.exports = (app) => {
    const controller = require('../controllers/report.controller');

    app.get('/api/reports/cables', controller.getCablesReport);
    app.get('/api/reports/devices', controller.getDevicesReport);
    app.get('/api/reports/vlans', controller.getVlanReport);
}