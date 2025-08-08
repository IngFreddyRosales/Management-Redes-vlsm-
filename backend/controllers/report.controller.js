
const db = require('../models/');
const ExcelJS = require('exceljs');

exports.getCablesReport = async (req, res) =>{

    let start_date, end_date
    if(!req.body){
        start_date = new Date(new Date().setDate(new Date().getDate() - 30));
        end_date = new Date(); 
    }else{
        start_date = req.body.start_date ? new Date(req.body.start_date) : new Date(new Date().setDate(new Date().getDate() - 30));
        end_date = req.body.end_date ? new Date(req.body.end_date) : new Date();
    }

    try{
        const cables = await db.Cable.findAll({
            where : {
                createdAt: {
                    [db.Sequelize.Op.between]: [start_date, end_date]
                }
            },
            include: [
                {
                    model: db.Device,
                    as: 'sourceDevice',
                    attributes: ['name', 'ip_address']
                },
                {
                    model: db.Device,
                    as: 'destinationDevice',
                    attributes: ['name', 'ip_address']
                }
            ]
        });

        console.log('Cables fetched:', cables.length);

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Reporte de Cables");

        worksheet.columns = [
            { header : 'ID', key: 'id', width: 10 },
            { header : 'Codigo', key: 'code', width: 20 },
            { header : 'Puerto', key: 'connected_port', width: 20 },
            { header : 'Longitud', key: 'length', width: 20 },
            { header : 'Dispositivo de Origen', key: 'source_device_name', width: 20 },
            { header : 'Dispositivo de Destino', key: 'destination_device_name', width: 20 },
            { header : 'Fecha registro', key: 'createdAt', width: 20 },
        ]

        cables.forEach(cable => {
            worksheet.addRow({
                id: cable.id,
                code: cable.code,
                connected_port: cable.connected_port,
                length: cable.length,
                source_device_name: cable.sourceDevice ? cable.sourceDevice.name : 'N/A',
                destination_device_name: cable.destinationDevice ? cable.destinationDevice.name : 'N/A',
                createdAt: cable.createdAt.toISOString().split('T')[0] // Format date to YYYY-MM-DD
            });
        });

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=reporte_cables${start_date.toISOString().split('T')[0]}_hasta_${end_date.toISOString().split('T')[0]}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();
    }catch(error){
        console.error('Error generating cables report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }

}

exports.getDevicesReport = async (req, res) => {
    let start_date, end_date
    if(!req.body){
        start_date = new Date(new Date().setDate(new Date().getDate() - 30));
        end_date = new Date(); 
    }else{
        start_date = req.body.start_date ? new Date(req.body.start_date) : new Date(new Date().setDate(new Date().getDate() - 30));
        end_date = req.body.end_date ? new Date(req.body.end_date) : new Date();
    }

    try{
        const devices = await db.Device.findAll({
            where : {
                createdAt: {
                    [db.Sequelize.Op.between]: [start_date, end_date]
                }
            },
            include: [
                {
                    model: db.Vlan,
                    as: 'vlan',
                    attributes: ['vlan_name', 'network_address']
                }
            ]
        });

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Reporte de Dispositivos");

        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Nombre', key: 'name', width: 20 },
            { header: 'Fabricante', key: 'vendor', width: 20 },
            { header: 'Modelo', key: 'model', width: 20 },
            { header: 'Serial', key: 'serial_number', width: 20 },
            { header: 'IP Address', key: 'ip_address', width: 20 },
            { header: 'MAC Address', key: 'mac_address', width: 20 },
            { header: 'Tipo de Dispositivo', key: 'device_type', width: 20 },
            { header: 'VLAN', key: 'vlan_name', width: 20 },
            { header: 'Dirección de Red', key: 'network_address', width: 20 },
            { header: 'Fecha de Registro', key: 'createdAt', width: 20 }
        ]

        devices.forEach(device => {
            worksheet.addRow({
                id: device.id,
                name: device.name,
                vendor: device.vendor,
                model: device.model,
                serial_number: device.serial_number,
                ip_address: device.ip_address,
                mac_address: device.mac_address,
                device_type: device.device_type,
                vlan_name: device.vlan ? device.vlan.vlan_name : 'N/A',
                network_address: device.vlan ? device.vlan.network_address : 'N/A',
                createdAt: device.createdAt.toISOString().split('T')[0] // Format date to YYYY-MM-DD
            });
        })

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=reporte_dispositivos_${start_date.toISOString().split('T')[0]}_hasta_${end_date.toISOString().split('T')[0]}.xlsx`);

        await workbook.xlsx.write(res);
        res.end();
    }catch(error){
        console.error('Error generating cables report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}

exports.getVlanReport = async (req, res) => {
    let start_date, end_date
    if(!req.body){
        start_date = new Date(new Date().setDate(new Date().getDate() - 30));
        end_date = new Date(); 
    }else{
        start_date = req.body.start_date ? new Date(req.body.start_date) : new Date(new Date().setDate(new Date().getDate() - 30));
        end_date = req.body.end_date ? new Date(req.body.end_date) : new Date();
    }

    try{
        const vlans = await db.Vlan.findAll({
            where : {
                createdAt: {
                    [db.Sequelize.Op.between]: [start_date, end_date]
                }
            }
        });

        const workbook = new ExcelJS.Workbook();
        const worksheet = workbook.addWorksheet("Reporte de VLANs");

        worksheet.columns = [
            { header: 'ID', key: 'id', width: 10 },
            { header: 'Nombre de VLAN', key: 'vlan_name', width: 20 },
            { header: 'Dirección de Red', key: 'network_address', width: 20 },
            { header: 'Máscara de Subred', key: 'subnet_mask', width: 20 },
            { header: 'CIDR', key: 'cidr', width: 20 },
            { header: 'Broadcast', key: 'broadcast', width: 20 },
            { header: 'Primer Host', key: 'first_host', width: 20 },
            { header: 'Último Host', key: 'last_host', width: 20 },
            { header: 'Total Hosts', key: 'total_hosts', width: 20 },
            { header: 'Fecha de Registro', key: 'createdAt', width: 20 }
        ]

        vlans.forEach(vlan => {
            worksheet.addRow({
                id: vlan.id,
                vlan_name: vlan.vlan_name,
                network_address: vlan.network_address,
                subnet_mask: vlan.subnet_mask,
                cidr: vlan.cidr,
                broadcast: vlan.broadcast,
                first_host: vlan.first_host,
                last_host: vlan.last_host,
                total_hosts: vlan.total_hosts,
                createdAt: vlan.createdAt.toISOString().split('T')[0] // Format date to YYYY-MM-DD
            });
        })

        res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
        res.setHeader('Content-Disposition', `attachment; filename=reporte_vlans_${start_date.toISOString().split('T')[0]}_hasta_${end_date.toISOString().split('T')[0]}.xlsx`);
        await workbook.xlsx.write(res);
        res.end();
    }catch(error){
        console.error('Error generating VLANs report:', error);
        return res.status(500).json({ error: 'Internal server error' });
    }
}