import React from 'react';
import { Navbar, Nav, Container, Button, Dropdown } from 'react-bootstrap';
import { Link } from 'react-router-dom';
import axios from 'axios';

export default function Header() {
  const handleGenerateReport = async (type) => {
    try {
      const response = await axios.get(`/api/reports/${type}`, {
        responseType: 'blob',
      });

      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `reporte_${type}.xlsx`);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      console.error(`Error generating ${type} report:`, error);
    }

  };

  return (
    <Navbar className="custom-header" expand="lg" fixed="top">
      <Container>
        <Navbar.Brand className="header-brand">🌐 REDES & VLAN</Navbar.Brand>

        <Navbar.Toggle aria-controls="basic-navbar-nav" className="custom-toggler" />

        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="ms-auto header-nav">
            <Nav.Link as={Link} to="/dashboard" className="header-nav-item">
              <span className="nav-icon">🔗</span>
              VLAN
            </Nav.Link>

            <Nav.Link as={Link} to="/devices" className="header-nav-item">
              <span className="nav-icon">📡</span>
              DISPOSITIVOS
            </Nav.Link>

            <Nav.Link as={Link} to="/cables" className="header-nav-item">
              <span className="nav-icon">🔌</span>
              CABLES
            </Nav.Link>

            <Dropdown className="ms-3">
              <Dropdown.Toggle variant="outline-light" id="dropdown-basic">
                📄 Generar Reporte
              </Dropdown.Toggle>

              <Dropdown.Menu>
                <Dropdown.Item onClick={() => handleGenerateReport('cables')}>
                  Reporte de Cables
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleGenerateReport('devices')}>
                  Reporte de Dispositivos
                </Dropdown.Item>
                <Dropdown.Item onClick={() => handleGenerateReport('vlans')}>
                  Reporte de VLANs
                </Dropdown.Item>
              </Dropdown.Menu>
            </Dropdown>
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  );
}