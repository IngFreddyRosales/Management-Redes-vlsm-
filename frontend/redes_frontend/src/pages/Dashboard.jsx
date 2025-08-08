import Header from "../components/Header";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getAllVlans, deleteVlan } from "../services/vlan";
import { Container, Row, Col, Card, Button, Collapse, Badge, Alert, Spinner } from 'react-bootstrap';
import '../styles/header.css';
import '../styles/dashboard.css';

export default function Dashboard() {
    const [vlans, setVlans] = useState([]);
    const [expandedVlans, setExpandedVlans] = useState({});

    const navigate = useNavigate();

    useEffect(() => {
        const fetchAllVlans = async () => {
            try {

                const data = await getAllVlans();
                setVlans(data);
            } catch (error) {
                console.error("Error fetching all VLANs:", error);
            }
        };

        fetchAllVlans();
    }, []);

    // Función para agrupar VLANs por red principal
    // Función para agrupar VLANs por red principal
    const groupVlansByNetwork = () => {
        if (!vlans || vlans.length === 0) return [];

        const grouped = [];
        // Solo obtener las redes principales (que no tienen real_network_id)
        const mainNetworks = vlans.filter(vlan => vlan.real_network_id === null);

        mainNetworks.forEach(mainNetwork => {
            // Obtener las subredes que pertenecen a esta red principal
            const subnets = vlans.filter(vlan => vlan.real_network_id === mainNetwork.id);

            // Solo agregar la red principal con sus subredes anidadas
            grouped.push({
                ...mainNetwork,
                subnets: subnets.map(subnet => ({
                    id: subnet.id,
                    name: subnet.vlan_name,
                    network_address: subnet.network_address,
                    subnet_mask: subnet.subnet_mask,
                    cidr: subnet.cidr,
                    broadcast: subnet.broadcast,
                    first_host: subnet.first_host,
                    last_host: subnet.last_host,
                    total_hosts: subnet.total_hosts,
                    range: `${subnet.first_host} - ${subnet.last_host}`,
                    devices: 0
                }))
            });
        });

        return grouped; // Solo devuelve las redes principales con sus subredes anidadas
    };

    const handleCreateVlan = () => {
        navigate('/createVlan');

    }

    const handleDeleteVlan = async (vlanId) => {
        if (window.confirm("¿Estás seguro de que deseas eliminar esta VLAN? Esta acción no se puede deshacer.")) {
            try {
                await deleteVlan(vlanId);
                setVlans(prevVlans => prevVlans.filter(vlan => vlan.id !== vlanId));
                alert("VLAN eliminada exitosamente.");
            } catch (error) {
                console.error("Error al eliminar la VLAN:", error);
                alert("Error al eliminar la VLAN. Por favor, inténtalo de nuevo más tarde.");
            }
        }
    }

    const handleEditVlan = (vlanId) => {
        navigate(`/editVlan/${vlanId}`);
    }

    const handleToggleSubnets = (vlanId) => {
        setExpandedVlans(prev => ({ ...prev, [vlanId]: !prev[vlanId] }));
    };

    const getNetworkStatus = (totalHosts) => {
        if (totalHosts > 200) return { variant: 'success', text: 'Óptimo' };
        if (totalHosts > 100) return { variant: 'warning', text: 'Moderado' };
        return { variant: 'danger', text: 'Limitado' };
    };


    const groupedVlans = groupVlansByNetwork();
    console.log("Grouped VLANs:", groupedVlans);
    console.log("Original VLANs:", vlans);

    return (
        <>
            <div id="dashboard-root" className="dashboard-container">
                <Header />
                <div className="dashboard-container" style={{ paddingTop: '90px' }}>
                    <Container fluid>
                        <div className="dashboard-header">
                            <h1 className="dashboard-title">🌐 Redes y VLANs</h1>
                            <p className="dashboard-description">
                                Gestión y monitoreo de infraestructura de red con subredes VLSM
                            </p>
                            <div className="dashboard-actions">
                                <Button

                                    size="lg"
                                    className="create-vlan-btn"
                                    onClick={handleCreateVlan}
                                >
                                    ➕ Crear Nueva VLAN
                                </Button>
                            </div>
                            {groupedVlans.length > 0 && (
                                <div className="stats-summary">
                                    <Badge bg="primary" className="me-2">
                                        {groupedVlans.length} Redes Principales
                                    </Badge>
                                    <Badge bg="info" className="me-2">
                                        {groupedVlans.reduce((sum, vlan) => sum + (vlan.subnets?.length || 0), 0)} Subredes
                                    </Badge>
                                    <Badge bg="success">
                                        {groupedVlans.reduce((sum, vlan) => sum + (vlan.total_hosts || 0), 0)} Hosts Totales
                                    </Badge>
                                </div>
                            )}
                        </div>

                        {Array.isArray(groupedVlans) && groupedVlans.length > 0 ? (
                            <Row>
                                {groupedVlans.map((vlan) => {
                                    const status = getNetworkStatus(vlan.total_hosts || 0);

                                    return (

                                        <Col lg={6} xl={4} key={vlan.id} className="mb-4">
                                            <Card className="vlan-card h-100">
                                                <Card.Header className="vlan-card-header">
                                                    <div className="d-flex justify-content-between align-items-center">
                                                        <h5 className="vlan-title mb-0">
                                                            🔗 {vlan.vlan_name || 'Red sin nombre'} (ID: {vlan.id})
                                                        </h5>
                                                        <Badge bg={status.variant}>
                                                            {status.text}
                                                        </Badge>
                                                    </div>
                                                    {vlan.description && (
                                                        <small className="text-light opacity-75">
                                                            {vlan.description}
                                                        </small>
                                                    )}
                                                </Card.Header>

                                                <Card.Body className="vlan-card-body">
                                                    <div className="network-info">
                                                        <div className="info-row">
                                                            <span className="info-label">📍 Dirección de Red:</span>
                                                            <span className="info-value">{vlan.network_address || 'N/A'}</span>
                                                        </div>

                                                        <div className="info-row">
                                                            <span className="info-label">📶 Máscara:</span>
                                                            <span className="info-value">{vlan.subnet_mask || 'N/A'}</span>
                                                        </div>

                                                        <div className="info-row">
                                                            <span className="info-label">📊 CIDR:</span>
                                                            <span className="info-value cidr-badge">{vlan.cidr || 'N/A'}</span>
                                                        </div>

                                                        <div className="info-row">
                                                            <span className="info-label">📡 Broadcast:</span>
                                                            <span className="info-value">{vlan.broadcast || 'N/A'}</span>
                                                        </div>

                                                        <div className="host-range">
                                                            <div className="range-item">
                                                                <span className="range-label">🟢 Primer Host:</span>
                                                                <span className="range-value">{vlan.first_host || 'N/A'}</span>
                                                            </div>
                                                            <div className="range-item">
                                                                <span className="range-label">🔴 Último Host:</span>
                                                                <span className="range-value">{vlan.last_host || 'N/A'}</span>
                                                            </div>
                                                        </div>

                                                        <div className="hosts-summary">
                                                            <div className="hosts-count">
                                                                <span className="count-number">{vlan.total_hosts || 0}</span>
                                                                <span className="count-label">Hosts Disponibles</span>
                                                            </div>
                                                            {vlan.subnets && vlan.subnets.length > 0 && (
                                                                <div className="subnets-info">
                                                                    <div className="subnets-count">
                                                                        <Badge bg="info">
                                                                            {vlan.subnets.length} Subredes VLSM
                                                                        </Badge>
                                                                    </div>
                                                                    <div className="utilization-bar">
                                                                        <div className="utilization-label">
                                                                            Segmentación: {vlan.subnets.length} divisiones
                                                                        </div>
                                                                    </div>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </Card.Body>

                                                <Card.Footer className="vlan-card-footer">
                                                    <Button
                                                        variant="outline-primary"
                                                        className="subnets-toggle-btn"
                                                        onClick={() => handleToggleSubnets(vlan.id)}
                                                        aria-expanded={expandedVlans[vlan.id]}
                                                        disabled={!vlan.subnets || vlan.subnets.length === 0}
                                                    >
                                                        {expandedVlans[vlan.id] ? '🔼' : '🔽'} Ver Subredes VLSM
                                                        {vlan.subnets && vlan.subnets.length > 0 && (
                                                            <Badge bg="secondary" className="ms-2">
                                                                {vlan.subnets.length}
                                                            </Badge>
                                                        )}
                                                    </Button>
                                                    <Button
                                                        variant="outline-secondary"
                                                        className="edit-vlan-btn"
                                                        onClick={() => handleEditVlan(vlan.id)}
                                                        aria-label="Editar VLAN"
                                                        title="Editar VLAN"
                                                    >
                                                        ✏️ Editar
                                                    </Button>
                                                    <Button
                                                        variant="outline-danger"
                                                        className="delete-vlan-btn"
                                                        onClick={() => handleDeleteVlan(vlan.id)}
                                                        aria-label="Eliminar VLAN"
                                                        title="Eliminar VLAN"
                                                    >
                                                        🗑️ Eliminar
                                                    </Button>

                                                    <Collapse in={expandedVlans[vlan.id]}>
                                                        <div className="subnets-container">
                                                            {vlan.subnets && vlan.subnets.length > 0 ? (
                                                                vlan.subnets.map((subnet, index) => (
                                                                    <div key={subnet.id || index} className="subnet-item">
                                                                        <div className="subnet-header">
                                                                            <span className="subnet-name">
                                                                                🔸 {subnet.name}
                                                                            </span>
                                                                            <Badge
                                                                                bg="primary"
                                                                                className="devices-badge"
                                                                            >
                                                                                {subnet.cidr}
                                                                            </Badge>
                                                                        </div>
                                                                        <div className="subnet-details">
                                                                            <div className="subnet-info-row">
                                                                                <span className="subnet-label">🌐 Red:</span>
                                                                                <span className="subnet-value">{subnet.network_address}</span>
                                                                            </div>
                                                                            <div className="subnet-info-row">
                                                                                <span className="subnet-label">📍 Rango:</span>
                                                                                <span className="subnet-value">{subnet.range}</span>
                                                                            </div>
                                                                            <div className="subnet-info-row">
                                                                                <span className="subnet-label">📡 Broadcast:</span>
                                                                                <span className="subnet-value">{subnet.broadcast}</span>
                                                                            </div>
                                                                            <div className="subnet-info-row">
                                                                                <span className="subnet-label">👥 Hosts:</span>
                                                                                <span className="subnet-value">{subnet.total_hosts} disponibles</span>
                                                                            </div>
                                                                        </div>
                                                                    </div>
                                                                ))
                                                            ) : (
                                                                <Alert variant="info" className="no-subnets-alert">
                                                                    ℹ️ No hay subredes configuradas para esta red
                                                                </Alert>
                                                            )}
                                                        </div>
                                                    </Collapse>
                                                </Card.Footer>
                                            </Card>
                                        </Col>

                                    );
                                })}
                            </Row>
                        ) : (
                            <Alert variant="warning" className="no-networks-alert">
                                <Alert.Heading>⚠️ No hay redes disponibles</Alert.Heading>
                                <p>No se encontraron redes configuradas. Crea una nueva red para comenzar.</p>
                                <Button variant="outline-warning" onClick={() => window.location.reload()}>
                                    🔄 Actualizar
                                </Button>
                            </Alert>
                        )}
                    </Container>
                </div>

            </div>
        </>
    );
}