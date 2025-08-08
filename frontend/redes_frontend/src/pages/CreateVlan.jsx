import React, { useState } from 'react';
import { Container, Row, Col, Card, Form, Button, Alert, InputGroup, Badge } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import Header from '../components/Header';
import { calculateVLSM } from '../services/vlsm';
import '../styles/header.css';
import '../styles/createVlan.css';

export default function CreateVlan() {
    const navigate = useNavigate();
    const [formData, setFormData] = useState({
        network_address: '',
        subnet_mask: '',
        subnets_names: [''],
        hosts_per_subnet: ['']
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubnetNameChange = (index, value) => {
        const newSubnetNames = [...formData.subnets_names];
        newSubnetNames[index] = value;
        setFormData(prev => ({
            ...prev,
            subnets_names: newSubnetNames
        }));
    };

    const handleHostsChange = (index, value) => {
        const newHosts = [...formData.hosts_per_subnet];
        newHosts[index] = value;
        setFormData(prev => ({
            ...prev,
            hosts_per_subnet: newHosts
        }));
    };

    const addSubnet = () => {
        setFormData(prev => ({
            ...prev,
            subnets_names: [...prev.subnets_names, ''],
            hosts_per_subnet: [...prev.hosts_per_subnet, '']
        }));
    };

    const removeSubnet = (index) => {
        if (formData.subnets_names.length > 1) {
            const newSubnetNames = formData.subnets_names.filter((_, i) => i !== index);
            const newHosts = formData.hosts_per_subnet.filter((_, i) => i !== index);
            setFormData(prev => ({
                ...prev,
                subnets_names: newSubnetNames,
                hosts_per_subnet: newHosts
            }));
        }
    };

    const validateForm = () => {
        if (!formData.network_address.trim()) {
            setError('La dirección de red es requerida');
            return false;
        }

        if (!formData.subnet_mask.trim()) {
            setError('La máscara de subred es requerida');
            return false;
        }

        // Validar que todos los nombres de subred estén completos
        const emptyNames = formData.subnets_names.some(name => !name.trim());
        if (emptyNames) {
            setError('Todos los nombres de subred son requeridos');
            return false;
        }

        // Validar que todos los hosts por subred estén completos y sean números válidos
        const invalidHosts = formData.hosts_per_subnet.some(hosts => {
            const num = parseInt(hosts);
            return !hosts.trim() || isNaN(num) || num <= 0;
        });
        if (invalidHosts) {
            setError('Todos los campos de hosts por subred deben ser números válidos mayores a 0');
            return false;
        }

        // Validar formato de IP
        const ipRegex = /^(\d{1,3}\.){3}\d{1,3}$/;
        if (!ipRegex.test(formData.network_address)) {
            setError('Formato de dirección de red inválido');
            return false;
        }

        if (!ipRegex.test(formData.subnet_mask)) {
            setError('Formato de máscara de subred inválido');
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

        setLoading(true);

        try {
            // Preparar datos para envío
            const dataToSend = {
                network_address: formData.network_address.trim(),
                subnet_mask: formData.subnet_mask.trim(),
                subnets_names: formData.subnets_names.map(name => name.trim()),
                hosts_per_subnet: formData.hosts_per_subnet.map(hosts => parseInt(hosts))
            };

            await calculateVLSM(dataToSend);
            setSuccess('VLAN creada exitosamente');
            
            // Redirigir al dashboard después de 2 segundos
            setTimeout(() => {
                navigate('/dashboard');
            }, 2000);

        } catch (error) {
            console.error('Error creating VLAN:', error);
            setError('Error al crear la VLAN. Verifica los datos e intenta nuevamente.');
        } finally {
            setLoading(false);
        }
    };

    const handleCancel = () => {
        navigate('/dashboard');
    };

    const getTotalHosts = () => {
        return formData.hosts_per_subnet.reduce((total, hosts) => {
            const num = parseInt(hosts) || 0;
            return total + num;
        }, 0);
    };

    return (
        <>
            <Header />
            <div className="create-vlan-container" style={{ paddingTop: '90px' }}>
                <Container>
                    <div className="create-vlan-header">
                        <h1 className="create-vlan-title">🔧 Crear Nueva VLAN</h1>
                        <p className="create-vlan-description">
                            Configura una nueva red virtual con subredes VLSM
                        </p>
                    </div>

                    <Row className="justify-content-center">
                        <Col lg={8} xl={6}>
                            <Card className="create-vlan-card">
                                <Card.Header className="create-vlan-card-header">
                                    <h4 className="mb-0">📋 Configuración de Red</h4>
                                </Card.Header>
                                
                                <Card.Body className="create-vlan-card-body">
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
                                        {/* Configuración de Red Principal */}
                                        <div className="network-config-section">
                                            <h5 className="section-title">🌐 Red Principal</h5>
                                            
                                            <Row>
                                                <Col md={6}>
                                                    <Form.Group className="mb-3">
                                                        <Form.Label className="form-label">
                                                            📍 Dirección de Red
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="text"
                                                            name="network_address"
                                                            value={formData.network_address}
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
                                                             Máscara de Subred
                                                        </Form.Label>
                                                        <Form.Control
                                                            type="text"
                                                            name="subnet_mask"
                                                            value={formData.subnet_mask}
                                                            onChange={handleInputChange}
                                                            placeholder="255.255.255.0"
                                                            className="custom-input"
                                                            required
                                                        />
                                                    </Form.Group>
                                                </Col>
                                            </Row>
                                        </div>

                                        {/* Configuración de Subredes */}
                                        <div className="subnets-config-section">
                                            <div className="d-flex justify-content-between align-items-center mb-3">
                                                <h5 className="section-title">🔸 Subredes VLSM</h5>
                                                <Badge bg="info" className="total-hosts-badge">
                                                    Total: {getTotalHosts()} hosts
                                                </Badge>
                                            </div>

                                            {formData.subnets_names.map((subnetName, index) => (
                                                <div key={index} className="subnet-item-form">
                                                    <div className="subnet-header-form">
                                                        <span className="subnet-number">Subred {index + 1}</span>
                                                        {formData.subnets_names.length > 1 && (
                                                            <Button
                                                                variant="outline-danger"
                                                                size="sm"
                                                                onClick={() => removeSubnet(index)}
                                                                className="remove-subnet-btn"
                                                            >
                                                                🗑️
                                                            </Button>
                                                        )}
                                                    </div>
                                                    
                                                    <Row>
                                                        <Col md={7}>
                                                            <Form.Group className="mb-3">
                                                                <Form.Label className="form-label-sm">
                                                                    📝 Nombre de la Subred
                                                                </Form.Label>
                                                                <Form.Control
                                                                    type="text"
                                                                    value={subnetName}
                                                                    onChange={(e) => handleSubnetNameChange(index, e.target.value)}
                                                                    placeholder="Ej: Administración"
                                                                    className="custom-input-sm"
                                                                    required
                                                                />
                                                            </Form.Group>
                                                        </Col>
                                                        
                                                        <Col md={5}>
                                                            <Form.Group className="mb-3">
                                                                <Form.Label className="form-label-sm">
                                                                    👥 Hosts Requeridos
                                                                </Form.Label>
                                                                <Form.Control
                                                                    type="number"
                                                                    value={formData.hosts_per_subnet[index]}
                                                                    onChange={(e) => handleHostsChange(index, e.target.value)}
                                                                    placeholder="30"
                                                                    min="1"
                                                                    className="custom-input-sm"
                                                                    required
                                                                />
                                                            </Form.Group>
                                                        </Col>
                                                    </Row>
                                                </div>
                                            ))}

                                            <Button
                                                variant="outline-primary"
                                                onClick={addSubnet}
                                                className="add-subnet-btn"
                                                disabled={formData.subnets_names.length >= 10}
                                            >
                                                ➕ Agregar Subred
                                            </Button>
                                        </div>

                                        {/* Botones de Acción */}
                                        <div className="form-actions">
                                            <Button
                                                variant="secondary"
                                                onClick={handleCancel}
                                                className="cancel-btn"
                                                disabled={loading}
                                            >
                                                ❌ Cancelar
                                            </Button>
                                            
                                            <Button
                                                type="submit"
                                                variant="success"
                                                className="submit-btn"
                                                disabled={loading}
                                            >
                                                {loading ? (
                                                    <>🔄 Creando...</>
                                                ) : (
                                                    <>✅ Crear VLAN</>
                                                )}
                                            </Button>
                                        </div>
                                    </Form>
                                </Card.Body>
                            </Card>
                        </Col>
                    </Row>
                </Container>
            </div>
        </>
    );
}
