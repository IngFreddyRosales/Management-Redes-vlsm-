const db = require('../models/');

exports.getAllDevices = async (req, res) => {
    try {
        const devices = await db.Device.findAll();
        return res.send(devices || []); 
    } catch (error) {
        console.error("Error fetching devices:", error);
        return res.status(500).send({ error: "An error occurred while fetching devices." });
    }
};

exports.getDevicesByVlanId = async (req, res) => {
    const vlanId = req.params.vlanId;
    try {
        const devices = await db.Device.findAll({
            where: { vlan_id: vlanId },
            include: [{
                model: db.Vlan,
                as: 'Vlan'
            }]
        });
        return res.send(devices);
    } catch (error) {
        console.error("Error fetching devices by VLAN:", error);
        return res.status(500).send({ error: "An error occurred while fetching devices by VLAN." });
    }
}

exports.getDeviceById = async (req, res) => {
    const deviceId = req.params.id;
    try {
        const device = await db.Device.findByPk(deviceId, {
            include: [{
                model: db.Vlan,
                as: 'Vlan'
            }]
        });
        if (!device) {
            return res.status(404).send({ message: "Device not found." });
        }
        return res.send(device);
    } catch (error) {
        console.error("Error fetching device by ID:", error);
        return res.status(500).send({ error: "An error occurred while fetching the device." });
    }
}

exports.createDevice = async (req, res) => {
    try {
        const errors = await validateDeviceData(req); 
        if (errors) {
            console.error("Validation errors:", errors);
            return res.status(400).send({ errors });
        }

        const { name, vendor, model, serial_number, ip_address, mac_address, device_type, vlan_id } = req.body;
        const newDevice = await db.Device.create({
            name,
            vendor,
            model,
            serial_number,
            ip_address,
            mac_address,
            device_type,
            vlan_id,
        });
        return res.status(201).send(newDevice);
    } catch (error) {
        console.error("Error creating device:", error);
        return res.status(500).send({ error: "An error occurred while creating the device." });
    }
};

exports.updateDevice = async (req, res) => {
    const deviceId = req.params.id;
    const { name, vendor, model, serial_number, ip_address, mac_address, device_type, vlan_id } = req.body;
    try {
        const device = await db.Device.findByPk(deviceId);
        if (!device) {
            return res.status(404).send({ message: "Device not found." });
        }

        device.name = name || device.name;
        device.vendor = vendor || device.vendor;
        device.model = model || device.model;
        device.serial_number = serial_number || device.serial_number;
        device.ip_address = ip_address || device.ip_address;
        device.mac_address = mac_address || device.mac_address;
        device.device_type = device_type || device.device_type;
        device.vlan_id = vlan_id || device.vlan_id;

        await device.save();
        return res.send(device);
    } catch (error) {
        console.error("Error updating device:", error);
        return res.status(500).send({ error: "An error occurred while updating the device." });
    }
}

exports.deleteDevice = async (req, res) => {
    const deviceId = req.params.id;
    try {
        const device = await db.Device.findByPk(deviceId);
        if (!device) {
            return res.status(404).send({ message: "Device not found." });
        }

        await device.destroy();
        return res.status(204).send({ message: "Device deleted successfully." });
    } catch (error) {
        console.error("Error deleting device:", error);
        return res.status(500).send({ error: "An error occurred while deleting the device." });
    }
}

const validateDeviceData = async (req) => {
    const errors = {};
    if (!req.body) {
        errors.message = "No data provided";
        return errors;
    }

    if (!req.body.name) {
        errors.name = "Device name is required";
    }
    if (!req.body.vendor) {
        errors.vendor = "Vendor is required";
    }
    if (!req.body.model) {
        errors.model = "Model is required";
    }
    if (!req.body.serial_number) {
        errors.serial_number = "Serial number is required";
    } else {
        const existingSerial = await db.Device.findOne({ where: { serial_number: req.body.serial_number } });
        if (existingSerial) {
            errors.serial_number = "Serial number already exists";
        }
    }
    if (!req.body.ip_address) {
        errors.ip_address = "IP address is required";
    } else {
        const existingIP = await db.Device.findOne({ where: { ip_address: req.body.ip_address } });
        if (existingIP) {
            errors.ip_address = "IP address already exists";
        }
    }
    if (req.body.vlan_id) {
        const existingVlan = await db.Vlan.findByPk(req.body.vlan_id);
        if (!existingVlan) {
            errors.vlan_id = "VLAN ID does not exist";
        }
    }
    console.log("Validation errors:", errors); 
    return Object.keys(errors).length ? errors : null;
};