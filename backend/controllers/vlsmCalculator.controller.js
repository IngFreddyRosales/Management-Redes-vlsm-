const ip = require('ip'); // npm install ip

const db = require('../models/');

exports.calculteVLSM = async (req, res) => {
    const { network_address, subnet_mask, subnets_names, hosts_per_subnet } = req.body;

    // Validate input
    if (!network_address || !subnet_mask || !Array.isArray(subnets_names) || !Array.isArray(hosts_per_subnet) || hosts_per_subnet.length !== subnets_names.length) {
        console.error('Invalid input:', req.body);
        return res.status(400).json({ error: 'Missing or invalid required fields' });
    }

    console.log(subnet_mask);

    if (!ip.isV4Format(network_address) || !ip.isV4Format(subnet_mask)) {
        return res.status(400).json({ error: 'Invalid IP address or subnet mask format' });
    }

    const baseSubnet = ip.subnet(network_address, subnet_mask);
    const baseStart = ip.toLong(baseSubnet.networkAddress);
    const baseEnd = ip.toLong(baseSubnet.broadcastAddress);

    const totalRequiredIPs = hosts_per_subnet.reduce((acc, hosts) => {
        let bits = 0;
        while (((2 ** bits) - 2) < hosts) {
            bits++;
        };
        return acc + hosts;
    }, 0);

    const totalAvailableIPs = baseSubnet.numHosts + 2; // incluye network y broadcast

    if (totalRequiredIPs > totalAvailableIPs) {
        console.log("Required: ", totalRequiredIPs);
        console.log("Available: ", totalAvailableIPs);
        return res.status(400).json({ error: 'Not enough IPs in the given network block to satisfy the requested subnets.' });
    }

    const sortedHosts = hosts_per_subnet
        .map((hosts, i) => ({ hosts, originalIndex: i }))
        .sort((a, b) => b.hosts - a.hosts);

    let currentIP = baseStart;
    const subnets = new Array(subnets_names.length);

    try{

        const realNetworkExists = await db.Vlan.findOne({
            where: {
                network_address: network_address,
                subnet_mask: subnet_mask,
                real_network_id: null
            }});

        if (realNetworkExists) {
            return res.status(400).json({ error: 'A real network with the same address and mask already exists.' });
        }

        //registrar la red real
        const real_network = await db.Vlan.create({
            vlan_name : 'RN-' + network_address,
            description : 'Red real para VLSM de red ' + network_address,
            network_address: network_address,
            subnet_mask: subnet_mask,
            cidr: calculateCidr(subnet_mask),
            broadcast: baseSubnet.broadcastAddress,
            first_host: baseSubnet.firstAddress,
            last_host: baseSubnet.lastAddress,
            total_hosts: baseSubnet.numHosts,
            real_network_id: null // Esta es la red real
        })

        if(!real_network) {
            return res.status(500).json({ error: 'Failed to create the real network in the database.' });
        }

        for (const { hosts, originalIndex } of sortedHosts) {
            let bits = 0;
            while ((2 ** bits - 2) < hosts) bits++;
            const subnetMaskLength = 32 - bits;
            const subnetMask = ip.fromLong((~((1 << bits) - 1)) >>> 0);

            const subnet = ip.cidrSubnet(ip.fromLong(currentIP) + '/' + subnetMaskLength);

            const subnetStart = ip.toLong(subnet.networkAddress);
            const subnetEnd = ip.toLong(subnet.broadcastAddress);

            // Check if this subnet fits in the original block
            if (subnetEnd > baseEnd) {
                console.log(`Subnet ${subnet.networkAddress}/${subnetMaskLength} exceeds the original network block.`);
                return res.status(400).json({ error: `Subnet for ${hosts} hosts exceeds available IP space.` });
            }

            subnets[originalIndex] = {
                vlan_name : subnets_names[originalIndex],
                network_address: subnet.networkAddress,
                subnet_mask: subnet.subnetMask,
                cidr: `/${subnetMaskLength}`,
                broadcast: subnet.broadcastAddress,
                first_host: subnet.firstAddress,
                last_host: subnet.lastAddress,
                total_hosts: subnet.numHosts,
                real_network_id: real_network.id
            };

            // Registrar la subred en la base de datos
            await db.Vlan.create(subnets[originalIndex]);

            currentIP = subnetEnd + 1;
        }

        const vlsmResult = {
            network_address,
            subnet_mask,
            subnets
        };

        res.status(200).json(vlsmResult);
    }catch(error) {
        console.error('Error calculating VLSM:', error);
        res.status(500).json({ error: 'Internal server error' });
    }
};


const calculateCidr = (subnetMask) => {
    const maskParts = subnetMask.split('.').map(Number);
    let cidr = 0;

    for (const part of maskParts) {
        let binaryPart = part.toString(2).padStart(8, '0');
        cidr += binaryPart.split('1').length - 1;
    }

    return  "/" + cidr;
}