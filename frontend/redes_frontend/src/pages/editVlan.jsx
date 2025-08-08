import React, { useState, useEffect } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, Badge, Spinner } from 'react-bootstrap';
import { useNavigate, useParams } from 'react-router-dom';
import Header from '../components/Header';
import { getVlanById, updateVlan, getAllVlans } from "../services/vlan";
import '../styles/header.css';
import '../styles/updateVlan.css';

export default function EditVlan() {
    const navigate = useNavigate();
    const { id } = useParams();
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [vlanData, setVlanData] = useState({
        vlan_name: '',
        description: '',
        network_address: '',
        subnet_mask: '',
        broadcast: '',
        first_host: '',
        last_host: '',
        total_hosts: ''
    });
    const [subnets, setSubnets] = useState([]);
    const [originalData, setOriginalData] = useState(null);

    useEffect(() => {
        const fetchVlanData = async () => {
            try {
                setLoading(true);
                setError('');
                
                // Obtener datos de la VLAN específica
                const vlan = await getVlanById(id);
                setVlanData({
                    vlan_name: vlan.vlan_name || '',
                    description: vlan.description || '',
                    network_address: vlan.network_address || '',
                    subnet_mask: vlan.subnet_mask || '',
                    broadcast: vlan.broadcast || '',
                    first_host: vlan.first_host || '',
                    last_host: vlan.last_host || '',
                    total_hosts: vlan.total_hosts || ''
                });
                setOriginalData(vlan);

                // Obtener todas las VLANs para encontrar las subredes
                const allVlans = await getAllVlans();
                const relatedSubnets = allVlans.filter(v => v.real_network_id === parseInt(id));
                setSubnets(relatedSubnets);

            } catch (error) {
                console.error('Error fetching VLAN data:', error);
                setError('Error al cargar los datos de la VLAN. Verifica que la VLAN existe.');
            } finally {
                setLoading(false);
            }
        };

        if (id) {
            fetchVlanData();
        }
    }, [id]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setVlanData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const validateForm = () => {
        if (!vlanData.vlan_name.trim()) {
            setError('El nombre de la VLAN es requerido');
            return false;
        }

        if (!vlanData.network_address.trim()) {
            setError('La dirección de red es requerida');
            return false;
        }

        if (!vlanData.subnet_mask.trim()) {
            setError('La máscara de subred es requerida');
            return false;
        }

        // Validar formato de IP
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!ipRegex.test(vlanData.network_address)) {
            setError('Formato de dirección de red inválido');
            return false;
        }

        if (!ipRegex.test(vlanData.subnet_mask)) {
            setError('Formato de máscara de subred inválido');
            return false;
        }

        if (vlanData.broadcast && !ipRegex.test(vlanData.broadcast)) {
            setError('Formato de dirección de broadcast inválido');
            return false;
        }

        if (vlanData.first_host && !ipRegex.test(vlanData.first_host)) {
            setError('Formato de primer host inválido');
            return false;
        }

        if (vlanData.last_host && !ipRegex.test(vlanData.last_host)) {
            setError('Formato de último host inválido');
            return false;
        }

        if (vlanData.total_hosts && (isNaN(vlanData.total_hosts) || parseInt(vlanData.total_hosts) < 0)) {
            setError('El total de hosts debe ser un número válido');
            return false;
        }

        return true;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setSuccess('');

        if (!validateForm()) {
            return;
        }

        setSaving(true);

        try {
            // Preparar datos para envío
            const dataToSend = {
                vlan_name: vlanData.vlan_name.trim(),
                description: vlanData.description.trim() || null,
                network_address: vlanData.network_address.trim(),
                subnet_mask: vlanData.subnet_mask.trim(),
                broadcast: vlanData.broadcast.trim() || null,
                first_host: vlanData.first_host.trim() || null,
                last_host: vlanData.last_host.trim() || null,
                total_hosts: vlanData.total_hosts ? parseInt(vlanData.total_hosts) : null
            };

            await updateVlan(id, dataToSend);
            setSuccess('VLAN actualizada exitosamente');
            
            // Redirigir al dashboard después de 2 segundos
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);

        } catch (error) {
            console.error('Error updating VLAN:', error);
            setError('Error al actualizar la VLAN. Verifica los datos e intenta nuevamente.');
        } finally {
            setSaving(false);
        }
    };

    const handleCancel = () => {
        navigate('/dashboard');
    };

    const hasChanges = () => {
        if (!originalData) return false;
        
        return (
            vlanData.vlan_name !== (originalData.vlan_name || '') ||
            vlanData.description !== (originalData.description || '') ||
            vlanData.network_address !== (originalData.network_address || '') ||
            vlanData.subnet_mask !== (originalData.subnet_mask || '') ||
            vlanData.broadcast !== (originalData.broadcast || '') ||
            vlanData.first_host !== (originalData.first_host || '') ||
            vlanData.last_host !== (originalData.last_host || '') ||
            vlanData.total_hosts !== (originalData.total_hosts?.toString() || '')
        );
    };

    if (loading) {
        return (
            <>
                <Header />
                <div className="edit-vlan-container" style={{ paddingTop: '90px' }}>
                    <Container>
                        <div className="loading-spinner">
                            <Spinner animation="border" variant="light" size="lg" />
                            <p className="mt-3">Cargando datos de la VLAN...</p>
                        </div>
                    </Container>
                </div>
            </>
        );
    }

    return (
        <>
            <Header />
            <div className="edit-vlan-container" style={{ paddingTop: '90px' }}>
                <Container>
                    <div className="edit-vlan-header">
                        <h1 className="edit-vlan-title">✏️ Editar VLAN</h1>
                        <p className="edit-vlan-description">
                            Modifica la configuración de la red virtual
                        </p>
                    </div>

                    <Row>
                        {/* Formulario de edición */}
                        <Col lg={8}>
                            <Card className="edit-vlan-card">
                                <Card.Header className="edit-vlan-card-header">
                                    <h4 className="mb-0">📋 Configuración de Red Principal</h4>
                                    {hasChanges() && (
                                        <Badge bg="warning" className="changes-badge">
                                            ⚠️ Cambios sin guardar
                                        </Badge>
                                    )}
                                </Card.Header>
                                
                                <Card.Body className="edit-vlan-card-body">
                                    {error && (
                                        <Alert variant="danger" className="mb-4">
                                            ❌ {error}
                                        </Alert>
                                    )}

                                    {success && (
                                        <Alert variant="success" className="mb-4">
                                            ✅ {success}
                                        </Alert>
                                    )}

                                    <Form onSubmit={handleSubmit}>
                                        {/* Información básica */}
                                        <div className="form-section">
                                            <h5 className="section-title">📝 Información Básica</h5>
                                            
                                            <Row>
                                                <Col md={8}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label className="form-label">
                                                            🏷️ Nombre de la VLAN
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="text"
                                                            name="vlan_name"
                                                            value={vlanData.vlan_name}
                                                            onChange={handleInputChange}
                                                            placeholder="Ej: Red-Administración"
                                                            className="custom-input"
                                                            required
                                                        />
                                                    </Form.Group>
                                                </Col>
                                            </Row>

                                            <Form.Group className="mb-3">
                                                <Form.Label className="form-label">
                                                    📄 Descripción (Opcional)
                                                </Form.Label>
                                                <Form.Control
                                                    as="textarea"
                                                    rows={3}
                                                    name="description"
                                                    value={vlanData.description}
                                                    onChange={handleInputChange}
                                                    placeholder="Descripción de la red virtual..."
                                                    className="custom-input"
                                                />
                                            </Form.Group>
                                        </div>

                                        {/* Configuración de red */}
                                        <div className="form-section">
                                            <h5 className="section-title">🌐 Configuración de Red</h5>
                                            
                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label className="form-label">
                                                            📍 Dirección de Red
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="text"
                                                            name="network_address"
                                                            value={vlanData.network_address}
                                                            onChange={handleInputChange}
                                                            placeholder="192.168.1.0"
                                                            className="custom-input"
                                                            required
                                                        />
                                                    </Form.Group>
                                                </Col>
                                                
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label className="form-label">
                                                            🎭 Máscara de Subred
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="text"
                                                            name="subnet_mask"
                                                            value={vlanData.subnet_mask}
                                                            onChange={handleInputChange}
                                                            placeholder="255.255.255.0"
                                                            className="custom-input"
                                                            required
                                                        />
                                                    </Form.Group>
                                                </Col>
                                            </Row>

                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label className="form-label">
                                                            📡 Dirección de Broadcast
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="text"
                                                            name="broadcast"
                                                            value={vlanData.broadcast}
                                                            onChange={handleInputChange}
                                                            placeholder="192.168.1.255"
                                                            className="custom-input"
                                                        />
                                                    </Form.Group>
                                                </Col>
                                                
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label className="form-label">
                                                            👥 Total de Hosts
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="number"
                                                            name="total_hosts"
                                                            value={vlanData.total_hosts}
                                                            onChange={handleInputChange}
                                                            placeholder="254"
                                                            min="0"
                                                            className="custom-input"
                                                        />
                                                    </Form.Group>
                                                </Col>
                                            </Row>

                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label className="form-label">
                                                            🟢 Primer Host
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="text"
                                                            name="first_host"
                                                            value={vlanData.first_host}
                                                            onChange={handleInputChange}
                                                            placeholder="192.168.1.1"
                                                            className="custom-input"
                                                        />
                                                    </Form.Group>
                                                </Col>
                                                
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label className="form-label">
                                                            🔴 Último Host
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="text"
                                                            name="last_host"
                                                            value={vlanData.last_host}
                                                            onChange={handleInputChange}
                                                            placeholder="192.168.1.254"
                                                            className="custom-input"
                                                        />
                                                    </Form.Group>
                                                </Col>
                                            </Row>
                                        </div>

                                        {/* Botones de acción */}
                                        <div className="form-actions">
                                            <Button
                                                variant="secondary"
                                                onClick={handleCancel}
                                                className="cancel-btn"
                                                disabled={saving}
                                            >
                                                ❌ Cancelar
                                            </Button>
                                            
                                            <Button
                                                type="submit"
                                                variant="success"
                                                className="submit-btn"
                                                disabled={saving || !hasChanges()}
                                            >
                                                {saving ? (
                                                    <>🔄 Guardando...</>
                                                ) : (
                                                    <>💾 Guardar Cambios</>
                                                )}
                                            </Button>
                                        </div>
                                    </Form>
                                </Card.Body>
                            </Card>
                        </Col>

                        {/* Panel de subredes */}
                        <Col lg={4}>
                            <Card className="subnets-info-card">
                                <Card.Header className="subnets-info-header">
                                    <h5 className="mb-0">🔸 Subredes Asociadas</h5>
                                </Card.Header>
                                <Card.Body className="subnets-info-body">
                                    {subnets.length > 0 ? (
                                        <>
                                            <div className="subnets-summary">
                                                <Badge bg="info" className="subnets-count-badge">
                                                    {subnets.length} Subredes VLSM
                                                </Badge>
                                            </div>
                                            
                                            <div className="subnets-list">
                                                {subnets.map((subnet) => (
                                                    <div key={subnet.id} className="subnet-info-item">
                                                        <div className="subnet-info-header">
                                                            <span className="subnet-info-name">
                                                                🔸 {subnet.vlan_name}
                                                            </span>
                                                            <Badge bg="primary" className="subnet-cidr-badge">
                                                                {subnet.cidr}
                                                            </Badge>
                                                        </div>
                                                        <div className="subnet-info-details">
                                                            <div className="subnet-detail-item">
                                                                <span className="detail-label">Red:</span>
                                                                <span className="detail-value">{subnet.network_address}</span>
                                                            </div>
                                                            <div className="subnet-detail-item">
                                                                <span className="detail-label">Hosts:</span>
                                                                <span className="detail-value">{subnet.total_hosts}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </>
                                    ) : (
                                        <div className="no-subnets">
                                            <div className="no-subnets-icon">🔸</div>
                                            <p>No hay subredes asociadas a esta VLAN</p>
                                        </div>
                                    )}
                                </Card.Body>
                            </Card>

                            {/* Información adicional */}
                            <Card className="info-card mt-3">
                                <Card.Body>
                                    <h6 className="info-title">ℹ️ Información</h6>
                                    <ul className="info-list">
                                        <li>Solo se pueden editar los datos de la red principal</li>
                                        <li>Las subredes VLSM se gestionan automáticamente</li>
                                        <li>Los cambios se aplicarán inmediatamente</li>
                                    </ul>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Container>
            </div>
        </>
    );
}
