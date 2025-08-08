

const db = require('../models/');

exports.getAllCables = async (req, res) => {
    try {
        const cables = await db.Cable.findAll();
        return res.status(200).json(cables);
    } catch (error) {
        console.error("Error fetching cables:", error);
        return res.status(500).send({ error: "An error occurred while fetching cables." });
    }
}

exports.getCableById = async (req, res) => {
    const cableId = req.params.id;
    try {
        const cable = await db.Cable.findByPk(cableId, {
            include: [
                { model: db.Device, as: 'sourceDevice' },
                { model: db.Device, as: 'destinationDevice' }
            ]
        });
        if (!cable) {
            return res.status(404).send({ message: "Cable not found." });
        }
        return res.status(200).json(cable);
    } catch (error) {
        console.error("Error fetching cable by ID:", error);
        return res.status(500).send({ error: "An error occurred while fetching the cable." });
    }
}

exports.getCablesByDeviceId = async (req, res) => {
    const deviceId = req.params.deviceId;
    try {
        const cables = await db.Cable.findAll({
            where: {
                [db.Sequelize.Op.or]: [
                    { source_device_id: deviceId },
                    { destination_device_id: deviceId }
                ]
            },
            include: [
                { model: db.Device, as: 'sourceDevice' },
                { model: db.Device, as: 'destinationDevice' }
            ]
        });
        return res.status(200).json(cables);
    } catch (error) {
        console.error("Error fetching cables by device ID:", error);
        return res.status(500).send({ error: "An error occurred while fetching cables by device ID." });
    }
}

exports.createCable = async (req, res) => {
    const validationErrors = validateCableData(req);
    if (validationErrors) {
        return res.status(400).send({ errors: validationErrors });
    }

    const { code, connected_port, length, color, source_device_id, destination_device_id } = req.body;

    try {
        const cable = await db.Cable.create({
            code,
            connected_port,
            length,
            color,
            source_device_id,
            destination_device_id
        });
        return res.status(201).json(cable);
    } catch (error) {
        console.error("Error creating cable:", error);
        return res.status(500).send({ error: "An error occurred while creating the cable." });
    }
}

exports.updateCable = async (req, res) => {
    const cableId = req.params.id;
    const { code, connected_port, length, color, source_device_id, destination_device_id } = req.body;

    try {
        const cable = await db.Cable.findByPk(cableId);
        if (!cable) {
            return res.status(404).send({ message: "Cable not found." });
        }

        cable.code = code || cable.code;
        cable.connected_port = connected_port || cable.connected_port;
        cable.length = length || cable.length;
        cable.color = color || cable.color;
        cable.source_device_id = source_device_id || cable.source_device_id;
        cable.destination_device_id = destination_device_id || cable.destination_device_id;

        await cable.save();
        return res.status(200).json(cable);
    } catch (error) {
        console.error("Error updating cable:", error);
        return res.status(500).send({ error: "An error occurred while updating the cable." });
    }
}

exports.deleteCable = async (req, res) => {
    const cableId = req.params.id;
    try {
        const cable = await db.Cable.findByPk(cableId);
        if (!cable) {
            return res.status(404).send({ message: "Cable not found." });
        }

        await cable.destroy();
        return res.status(204).send();
    } catch (error) {
        console.error("Error deleting cable:", error);
        return res.status(500).send({ error: "An error occurred while deleting the cable." });
    }
}

const validateCableData = (req) => {

    if(!req.body){
        return { error : "Request body is required." };
    }

    const { code, connected_port, length, color, source_device_id, destination_device_id } = req.body;
    const errors = {};

    if(!code){
        errors.code = "Cable code is required.";
    }

    if(!length){
        errors.length = "Cable length is required.";
    }

    if(!color){
        errors.color = "Cable color is required.";
    }

    return errors.length > 0 ? errors : null;
}