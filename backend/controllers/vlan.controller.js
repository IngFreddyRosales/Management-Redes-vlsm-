
const db = require('../models/');

const { Op } = require('sequelize');

exports.getAllVlans = async (req, res) =>{
    try {
        const vlans = await db.Vlan.findAll({});
        res.status(200).json(vlans);
    } catch (error) {
        console.error('Error fetching VLANs:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

exports.getAllRealNetworks = async (req, res) => {
    try {
        const realNetworks = await db.Vlan.findAll({
            where: {
                real_network_id: null
            }
        });
        res.status(200).json(realNetworks);
    } catch (error) {
        console.error('Error fetching Real Networks:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

exports.getVlanById = async (req, res) => {
    const vlanId = req.params.id;
    try {
        const vlan = await db.Vlan.findByPk(vlanId);
        if (!vlan) {
            return res.status(404).json({ message: 'VLAN not found' });
        }
        res.status(200).json(vlan);
    } catch (error) {
        console.error('Error fetching VLAN:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

exports.updateVlan = async (req, res) => {
    const vlanId = req.params.id;
    const { vlan_name, description, network_address, subnet_mask, broadcast, first_host, last_host, total_hosts } = req.body;

    try {
        const vlan = await db.Vlan.findByPk(vlanId);
        if (!vlan) {
            return res.status(404).json({ message: 'VLAN not found' });
        }

        vlan.vlan_name = vlan_name || vlan.vlan_name;
        vlan.description = description || vlan.description;
        vlan.network_address = network_address || vlan.network_address;
        vlan.subnet_mask = subnet_mask || vlan.subnet_mask;
        vlan.cidr = subnet_mask ? calculateCidr(subnet_mask) : vlan.cidr;
        vlan.broadcast = broadcast || vlan.broadcast;
        vlan.first_host = first_host || vlan.first_host ;
        vlan.last_host = last_host || vlan.last_host;
        vlan.total_hosts = total_hosts || vlan.total_hosts;

        await vlan.save();
        res.status(200).json(vlan);
    } catch (error) {
        console.error('Error updating VLAN:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

exports.deleteVlan = async (req, res) => {
    const vlanId = req.params.id;
    try {
        const vlan = await db.Vlan.findByPk(vlanId);
        if (!vlan) {
            return res.status(404).json({ message: 'VLAN not found' });
        }

        await vlan.destroy();
        res.status(204).send();
    } catch (error) {
        console.error('Error deleting VLAN:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

exports.getVlanByNetworkAddress = async (req, res) => {
    const networkAddress = req.params.network_address;
    try {
        const vlan = await db.Vlan.findOne({
            where: {
                network_address: networkAddress
            }
        });
        res.status(200).json(vlan);
    } catch (error) {
        console.error('Error fetching VLAN by network address:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
}

const calculateCidr = (subnetMask) => {
    const maskParts = subnetMask.split('.').map(Number);
    let cidr = 0;

    for (const part of maskParts) {
        let binaryPart = part.toString(2).padStart(8, '0');
        cidr += binaryPart.split('1').length - 1;
    }

    return  "/" + cidr;
}