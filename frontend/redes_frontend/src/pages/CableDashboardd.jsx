import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { Table, Button, Modal, Form, Container, Row, Col, Card, Badge, Alert, Spinner, InputGroup } from 'react-bootstrap';
import Header from '../components/Header';
import '../styles/header.css';
import '../styles/cableDashboard.css';


export default function CableDashboard() {
  const [cables, setCables] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [currentCable, setCurrentCable] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchCables();
  }, []);

  const fetchCables = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await axios.get('/api/cables');
      setCables(response.data);
    } catch (error) {
      console.error('Error fetching cables:', error);
      setError('Error al cargar los cables. Verifica la conexión con el servidor.');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (cable) => {
    setCurrentCable(cable);
    setShowModal(true);
    setError('');
  };

  const handleDelete = async (id) => {
    if (window.confirm('¿Estás seguro de que deseas eliminar este cable?')) {
      try {
        await axios.delete(`/api/cables/delete/${id}`);
        fetchCables();
      } catch (error) {
        console.error('Error deleting cable:', error);
        setError('Error al eliminar el cable.');
      }
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      setError('');
      
      if (currentCable.id) {
        await axios.put(`/api/cables/update/${currentCable.id}`, currentCable);
      } else {
        await axios.post('/api/cables/create', currentCable);
      }
      setShowModal(false);
      fetchCables();
    } catch (error) {
      console.error('Error saving cable:', error);
      setError('Error al guardar el cable. Verifica los datos.');
    } finally {
      setSaving(false);
    }
  };

  const getCableTypeIcon = (code) => {
    if (code?.toLowerCase().includes('eth')) return '🌐';
    if (code?.toLowerCase().includes('fiber')) return '💡';
    if (code?.toLowerCase().includes('power')) return '⚡';
    return '🔌';
  };

  const getCableStatusColor = (length) => {
    if (length > 100) return 'warning';
    if (length > 50) return 'info';
    return 'success';
  };

  if (loading) {
    return (
      <>
        <Header />
        <div className="cable-dashboard-container" style={{ paddingTop: '90px' }}>
          <Container>
            <div className="loading-spinner">
              <Spinner animation="border" variant="light" size="lg" />
              <p className="mt-3">Cargando cables...</p>
            </div>
          </Container>
        </div>
      </>
    );
  }

  return (
    <>
      <Header />
      <div className="cable-dashboard-container" style={{ paddingTop: '90px' }}>
        <Container fluid>
          {/* Header Section */}
          <div className="cable-dashboard-header">
            <Row className="align-items-center">
              <Col>
                <h1 className="cable-dashboard-title">🔌 Gestión de Cables</h1>
                <p className="cable-dashboard-description">
                  Administra y monitorea todos los cables de infraestructura de red
                </p>
              </Col>
              <Col xs="auto">
                <Button 
                  variant="success" 
                  size="lg" 
                  className="add-cable-btn"
                  onClick={() => {
                    setCurrentCable({});
                    setShowModal(true);
                    setError('');
                  }}
                >
                  ➕ Agregar Cable
                </Button>
              </Col>
            </Row>
          </div>

          {/* Stats Cards */}
          <Row className="mb-4 d-flex justify-content-center align-items-center ">
            <Col md={3} >
              <Card className="stats-card">
                <Card.Body className="text-center">
                  <div className="stats-icon">📊</div>
                  <h3 className="stats-number">{cables.length}</h3>
                  <p className="stats-label">Total Cables</p>
                </Card.Body>
              </Card>
            </Col>
          </Row>

          {/* Error Alert */}
          {error && (
            <Alert variant="danger" className="mb-4" dismissible onClose={() => setError('')}>
              ❌ {error}
            </Alert>
          )}

          {/* Cables Table */}
          <Card className="cables-table-card">
            <Card.Header className="cables-table-header">
              <h4 className="mb-0">📋 Lista de Cables de Red</h4>
            </Card.Header>
            <Card.Body className="p-0">
              {cables.length > 0 ? (
                <div className="table-responsive">
                  <Table className="cables-table mb-0">
                    <thead>
                      <tr>
                        <th>Cable</th>
                        <th>Conectividad</th>
                        <th>Especificaciones</th>
                        <th>Dispositivos</th>
                        <th>Acciones</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cables.map((cable) => (
                        <tr key={cable.id} className="cable-row" >
                          <td>
                            <div className="cable-info">
                              <div className="cable-icon">
                                {getCableTypeIcon(cable.code)}
                              </div>
                              <div className="cable-details">
                                <div className="cable-code">{cable.code} (ID: {cable.id})</div>
                                <Badge 
                                  bg={getCableStatusColor(cable.length)} 
                                  className="cable-status-badge"
                                >
                                  {cable.length > 50 ? 'Largo' : 'Corto'}
                                </Badge>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="connectivity-info">
                              <div className="connectivity-item">
                                <span className="connectivity-icon">🔗</span>
                                <span className="connectivity-value">{cable.connected_port || 'No especificado'}</span>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="specs-info">
                              <div className="spec-item">
                                <span className="spec-label">Longitud:</span>
                                <span className="spec-value">{cable.length} m</span>
                              </div>
                              <div className="spec-item">
                                <span className="spec-label">Color:</span>
                                <div className="color-display">
                                  <div 
                                    className="color-circle" 
                                    style={{ backgroundColor: cable.color }}
                                  ></div>
                                </div>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="devices-info">
                              <div className="device-connection">
                                <Badge bg="primary" className="device-badge">
                                  Origen: {cable.source_device_id || 'N/A'}
                                </Badge>
                              </div>
                              <div className="device-connection">
                                <Badge bg="secondary" className="device-badge">
                                  Destino: {cable.destination_device_id || 'N/A'}
                                </Badge>
                              </div>
                            </div>
                          </td>
                          <td>
                            <div className="action-buttons">
                              <Button 
                                variant="outline-primary" 
                                size="sm" 
                                className="action-btn"
                                onClick={() => handleEdit(cable)}
                              >
                                ✏️ Editar
                              </Button>
                              <Button 
                                variant="outline-danger" 
                                size="sm" 
                                className="action-btn"
                                onClick={() => handleDelete(cable.id)}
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
                  <div className="empty-icon">🔌</div>
                  <h4>No hay cables registrados</h4>
                  <p>Comienza agregando tu primer cable de red</p>
                  <Button 
                    variant="primary" 
                    onClick={() => {
                      setCurrentCable({});
                      setShowModal(true);
                    }}
                  >
                    ➕ Agregar Primer Cable
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Container>

        {/* Modal for Add/Edit Cable */}
        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" className="cable-modal">
          <Modal.Header closeButton className="cable-modal-header">
            <Modal.Title>
              {currentCable?.id ? '✏️ Editar Cable' : '➕ Agregar Cable'}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body className="cable-modal-body">
            {error && (
              <Alert variant="danger" className="mb-3">
                ❌ {error}
              </Alert>
            )}
            
            <Form>
              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">🏷️ Código del Cable</Form.Label>
                    <Form.Control
                      type="text"
                      value={currentCable?.code || ''}
                      onChange={(e) =>
                        setCurrentCable({ ...currentCable, code: e.target.value })
                      }
                      placeholder="Ej: CBL-ETH-001"
                      className="custom-input"
                    />
                  </Form.Group>
                </Col>
                
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">🔗 Puerto Conectado</Form.Label>
                    <Form.Control
                      type="text"
                      value={currentCable?.connected_port || ''}
                      onChange={(e) =>
                        setCurrentCable({ ...currentCable, connected_port: e.target.value })
                      }
                      placeholder="Ej: Gi0/1, FastEthernet0/1"
                      className="custom-input"
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">📏 Longitud (metros)</Form.Label>
                    <InputGroup>
                      <Form.Control
                        type="number"
                        value={currentCable?.length || ''}
                        onChange={(e) =>
                          setCurrentCable({ ...currentCable, length: e.target.value })
                        }
                        placeholder="10"
                        min="0"
                        step="0.1"
                        className="custom-input"
                      />
                      <InputGroup.Text>metros</InputGroup.Text>
                    </InputGroup>
                  </Form.Group>
                </Col>
                
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">🎨 Color del Cable</Form.Label>
                    <Form.Select
                      value={currentCable?.color || ''}
                      onChange={(e) =>
                        setCurrentCable({ ...currentCable, color: e.target.value })
                      }
                      className="custom-input"
                    >
                      <option value="">Seleccionar color...</option>
                      <option value="#FF0000">🔴 Rojo</option>
                      <option value="#0000FF">🔵 Azul</option>
                      <option value="#00FF00">🟢 Verde</option>
                      <option value="#FFFF00">🟡 Amarillo</option>
                      <option value="#FFA500">🟠 Naranja</option>
                      <option value="#800080">🟣 Púrpura</option>
                      <option value="#000000">⚫ Negro</option>
                      <option value="#FFFFFF">⚪ Blanco</option>
                      <option value="#808080">🔘 Gris</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">📤 Dispositivo Fuente</Form.Label>
                    <Form.Control
                      type="number"
                      value={currentCable?.source_device_id || ''}
                      onChange={(e) =>
                        setCurrentCable({ ...currentCable, source_device_id: e.target.value })
                      }
                      placeholder="ID del dispositivo origen"
                      min="1"
                      className="custom-input"
                    />
                    <Form.Text className="text-muted">
                      ID del dispositivo donde inicia el cable
                    </Form.Text>
                  </Form.Group>
                </Col>
                
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label className="form-label">📥 Dispositivo Destino</Form.Label>
                    <Form.Control
                      type="number"
                      value={currentCable?.destination_device_id || ''}
                      onChange={(e) =>
                        setCurrentCable({ ...currentCable, destination_device_id: e.target.value })
                      }
                      placeholder="ID del dispositivo destino"
                      min="1"
                      className="custom-input"
                    />
                    <Form.Text className="text-muted">
                      ID del dispositivo donde termina el cable
                    </Form.Text>
                  </Form.Group>
                </Col>
              </Row>
            </Form>
          </Modal.Body>
          <Modal.Footer className="cable-modal-footer">
            <Button 
              variant="secondary" 
              onClick={() => setShowModal(false)}
              className="modal-btn"
              disabled={saving}
            >
              ❌ Cancelar
            </Button>
            <Button 
              variant="success" 
              onClick={handleSave}
              disabled={saving}
              className="modal-btn"
            >
              {saving ? '🔄 Guardando...' : '💾 Guardar'}
            </Button>
          </Modal.Footer>
        </Modal>
      </div>
    </>
  );
}
