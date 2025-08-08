
module.exports = (app) => {
    require('../routes/vlsm.routes')(app);
    require('../routes/vlan.routes')(app);
    require('../routes/device.routes')(app);
    require('../routes/cable.routes')(app);
    require('../routes/report.routes')(app);
} 