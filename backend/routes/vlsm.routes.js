
module.exports = (app) => {
    const controller = require('../controllers/vlsmCalculator.controller');

    app.post('/api/vlsm/calculate', controller.calculteVLSM);
}