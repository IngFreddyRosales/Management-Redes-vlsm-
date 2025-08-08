import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form, Container, Row, Col, Card } from 'react-bootstrap';
import '../styles/deviceDashboard.css';
import Header from '../components/Header';
import { Badge } from 'react-bootstrap';

export default function DeviceDashboard() {
  const [devices, setDevices] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentDevice, setCurrentDevice] = useState(null);

  useEffect(() => {
    fetchDevices();
  }, []);

  const fetchDevices = async () => {
    try {
      const response = await axios.get('/api/devices');
      setDevices(response.data);
    } catch (error) {
      console.error('Error fetching devices:', error);
    }
  };

  const getDeviceTypeIcon = (type) => {
    const icons = {
      'switch': '🔀',
      'router': '📡',
      'firewall': '🛡️',
      'server': '🖥️',
      'printer': '🖨️',
      'computer': '💻',
      'phone': '📞',
      'camera': '📹',
      'access_point': '📶',
      'default': '📱'
    };
    return icons[type?.toLowerCase()] || icons.default;
  };

  const handleEdit = (device) => {
    setCurrentDevice(device);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    try {
      // Verificar si hay cables conectados al dispositivo
      const response = await axios.get(`/api/cables/device/${id}`);
      console.log(response);
      const data = response.data;
      
      if (data.length == 0) {
        await axios.delete(`/api/devices/delete/${id}`);
      }

      const connectedCables = Array.isArray(response.data) ? response.data : [];

      if (connectedCables.length > 0) {
        alert(`No se puede eliminar el dispositivo porque tiene ${connectedCables.length} cables conectados.`);
        return;
      }
      fetchDevices();

    } catch (error) {
      console.error('Error deleting device:', error);
    }
  };
  // `/api/devices/delete/${id}`
  const handleSave = async () => {
    try {
      if (currentDevice.id) {
        await axios.put(`/api/devices/update/${currentDevice.id}`, currentDevice);
      } else {
        await axios.post('/api/devices/create', {
          name: currentDevice.name || '',
          vendor: currentDevice.vendor || '',
          model: currentDevice.model || '',
          serial_number: currentDevice.serial_number || '',
          ip_address: currentDevice.ip_address || '',
          mac_address: currentDevice.mac_address || '',
          device_type: currentDevice.device_type || '',
          vlan_id: currentDevice.vlan_id || '',
        });
      }
      setShowModal(false);
      fetchDevices();
    } catch (error) {
      console.error('Error saving device:', error);
    }
  };

  return (
    <>
      <Header />
      <div className="device-dashboard-container" style={{ paddingTop: '90px' }}>
        <Container fluid>
          {/* Header Section */}
          <div className="device-dashboard-header">
            <Row className="align-items-center">
              <Col>
                <h1 className="device-dashboard-title">📡 Gestión de Dispositivos</h1>
                <p className="device-dashboard-description">
                  Administra y monitorea todos los dispositivos de red
                </p>
              </Col>
              <Col xs="auto">
                <Button
                  variant="success"
                  size="lg"
                  className="add-device-btn"
                  onClick={() => { setCurrentDevice({}); setShowModal(true); }}
                >
                  ➕ Agregar Dispositivo
                </Button>
              </Col>
            </Row>
          </div>

          {/* Stats Cards */}
          <Row className="mb-4 d-flex justify-content-between" >
            <Col md={3}>
              <Card className="stats-card">
                <Card.Body className="text-center">
                  <div className="stats-icon">📊</div>
                  <h3 className="stats-number">{devices.length}</h3>
                  <p className="stats-label">Total Dispositivos</p>
                </Card.Body>
              </Card>
            </Col>

            <Col md={3}>
              <Card className="stats-card">
                <Card.Body className="text-center">
                  <div className="stats-icon">🔀</div>
                  <h3 className="stats-number">{devices.filter(d => d.device_type === 'switch').length}</h3>
                  <p className="stats-label">Switches</p>
                </Card.Body>
              </Card>
            </Col>
            <Col md={3}>
              <Card className="stats-card">
                <Card.Body className="text-center">
                  <div className="stats-icon">📡</div>
                  <h3 className="stats-number">{devices.filter(d => d.device_type === 'router').length}</h3>
                  <p className="stats-label">Routers</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Devices Table */}
          <Card className="devices-table-card">
            <Card.Header className="devices-table-header">
              <h4 className="mb-0">📋 Lista de Dispositivos</h4>
            </Card.Header>
            <Card.Body className="p-0">
              {devices.length > 0 ? (
                <div className="table-responsive">
                  <Table className="devices-table mb-0">
                    <thead>
                      <tr>
                        <th>Dispositivo</th>
                        <th>Información Técnica</th>
                        <th>Conectividad</th>
                        <th>VLAN</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {devices.map((device) => (
                        <tr key={device.id} className="device-row">
                          <td>
                            <div className="device-info">
                              <div className="device-icon">
                                {getDeviceTypeIcon(device.device_type)}
                              </div>
                              <div className="device-details">
                                <div className="device-name">{device.name} (ID: {device.id})</div>
                                <Badge
                                  className="device-type-badge"
                                >
                                  {device.device_type}
                                </Badge>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="tech-info">
                              <div className="tech-item">
                                <span className="tech-label">Fabricante:</span>
                                <span className="tech-value">{device.vendor}</span>
                              </div>
                              <div className="tech-item">
                                <span className="tech-label">Modelo:</span>
                                <span className="tech-value">{device.model}</span>
                              </div>
                              <div className="tech-item">
                                <span className="tech-label">S/N:</span>
                                <span className="tech-value">{device.serial_number}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="connectivity-info">
                              <div className="connectivity-item">
                                <span className="connectivity-icon">🌐</span>
                                <span className="connectivity-value">{device.ip_address}</span>
                              </div>
                              <div className="connectivity-item">
                                <span className="connectivity-icon">📶</span>
                                <span className="connectivity-value">{device.mac_address}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            {device.vlan_id ? (
                              <Badge bg="info" className="vlan-badge">
                                VLAN {device.vlan_id}
                              </Badge>
                            ) : (
                              <Badge bg="secondary" className="vlan-badge">
                                Sin VLAN
                              </Badge>
                            )}
                          </td>
                          <td>
                            <div className="action-buttons">
                              <Button
                                variant="outline-primary"
                                size="sm"
                                className="action-btn"
                                onClick={() => handleEdit(device)}
                              >
                                ✏️ Editar
                              </Button>
                              <Button
                                variant="outline-danger"
                                size="sm"
                                className="action-btn"
                                onClick={() => handleDelete(device.id)}
                              >
                                🗑️ Eliminar
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </Table>
                </div>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">📱</div>
                  <h4>No hay dispositivos registrados</h4>
                  <p>Comienza agregando tu primer dispositivo de red</p>
                  <Button
                    variant="primary"
                    onClick={() => { setCurrentDevice({}); setShowModal(true); }}
                  >
                    ➕ Agregar Primer Dispositivo
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Container>

        {/* Modal for Add/Edit Device */}
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" className="device-modal">
          <Modal.Header closeButton className="device-modal-header">
            <Modal.Title>
              {currentDevice?.id ? '✏️ Editar Dispositivo' : '➕ Agregar Dispositivo'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="device-modal-body">



            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">📝 Nombre del Dispositivo</Form.Label>
                    <Form.Control
                      type="text"
                      value={currentDevice?.name || ''}
                      onChange={(e) => setCurrentDevice({ ...currentDevice, name: e.target.value })}
                      placeholder="Ej: Switch-Principal-01"
                      className="custom-input"
                      isInvalid={!currentDevice?.name}
                    />
                    <Form.Control.Feedback type="invalid">
                      El nombre es requerido
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">🏭 Fabricante</Form.Label>
                    <Form.Control
                      type="text"
                      value={currentDevice?.vendor || ''}
                      onChange={(e) => setCurrentDevice({ ...currentDevice, vendor: e.target.value })}
                      placeholder="Ej: Cisco, HP, Dell"
                      className="custom-input"
                      isInvalid={!currentDevice?.vendor}
                    />
                    <Form.Control.Feedback type="invalid">
                      El fabricante es requerido
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">📦 Modelo</Form.Label>
                    <Form.Control
                      type="text"
                      value={currentDevice?.model || ''}
                      onChange={(e) => setCurrentDevice({ ...currentDevice, model: e.target.value })}
                      placeholder="Ej: Catalyst 2960"
                      className="custom-input"
                      isInvalid={!currentDevice?.model}
                    />
                    <Form.Control.Feedback type="invalid">
                      El modelo es requerido
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">🔢 Número de Serie</Form.Label>
                    <Form.Control
                      type="text"
                      value={currentDevice?.serial_number || ''}
                      onChange={(e) => setCurrentDevice({ ...currentDevice, serial_number: e.target.value })}
                      placeholder="Ej: FCW2140L0GH"
                      className="custom-input"
                      isInvalid={!currentDevice?.serial_number}
                    />
                    <Form.Control.Feedback type="invalid">
                      El número de serie es requerido
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">🌐 Dirección IP</Form.Label>
                    <Form.Control
                      type="text"
                      value={currentDevice?.ip_address || ''}
                      onChange={(e) => setCurrentDevice({ ...currentDevice, ip_address: e.target.value })}
                      placeholder="192.168.1.100"
                      className="custom-input"
                      isInvalid={!currentDevice?.ip_address}
                    />
                    <Form.Control.Feedback type="invalid">
                      La dirección IP es requerida
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">📶 Dirección MAC</Form.Label>
                    <Form.Control
                      type="text"
                      value={currentDevice?.mac_address || ''}
                      onChange={(e) => setCurrentDevice({ ...currentDevice, mac_address: e.target.value })}
                      placeholder="00:1B:44:11:3A:B7"
                      className="custom-input"
                      isInvalid={!currentDevice?.mac_address}
                    />
                    <Form.Control.Feedback type="invalid">
                      La dirección MAC es requerida
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">📱 Tipo de Dispositivo</Form.Label>
                    <Form.Select
                      value={currentDevice?.device_type || ''}
                      onChange={(e) => setCurrentDevice({ ...currentDevice, device_type: e.target.value })}
                      className="custom-input"
                      isInvalid={!currentDevice?.device_type}
                    >
                      <option value="">Seleccionar tipo...</option>
                      <option value="switch">🔀 Switch</option>
                      <option value="router">📡 Router</option>
                      <option value="firewall">🛡️ Firewall</option>
                      <option value="server">🖥️ Servidor</option>
                      <option value="printer">🖨️ Impresora</option>
                      <option value="computer">💻 Computadora</option>
                      <option value="phone">📞 Teléfono IP</option>
                      <option value="camera">📹 Cámara IP</option>
                      <option value="access_point">📶 Access Point</option>
                    </Form.Select>
                    <Form.Control.Feedback type="invalid">
                      El tipo de dispositivo es requerido
                    </Form.Control.Feedback>
                  </Form.Group>
                </Col>

                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">🔗 VLAN ID (Opcional)</Form.Label>
                    <Form.Control
                      type="number"
                      value={currentDevice?.vlan_id || ''}
                      onChange={(e) => setCurrentDevice({ ...currentDevice, vlan_id: e.target.value })}
                      placeholder="10"
                      min="1"
                      max="4094"
                      className="custom-input"
                    />
                    <Form.Text className="text-muted">
                      Rango válido: 1-4094
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          </Modal.Body>
          <Modal.Footer className="device-modal-footer">
            <Button
              variant="secondary"
              onClick={() => setShowModal(false)}
              className="modal-btn"
            >
              ❌ Cancelar
            </Button>
            <Button
              variant="success"
              onClick={handleSave}
              className="modal-btn"
            >
              {currentDevice?.id ? '💾 Guardar Cambios' : '➕ Agregar Dispositivo'}
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </>
  );
}