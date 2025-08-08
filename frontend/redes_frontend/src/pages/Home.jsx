import { Container, Row, Col, Button } from 'react-bootstrap';
import { Link, useLocation } from "react-router-dom";

import '../styles/index.css';
import '../styles/animation.css';
import '../styles/global.css';
import '../styles/variables.css';

export default function Home() {
    const location = useLocation();
return (
    <div className="main-container">
      {/* Elementos decorativos flotantes */}
      <div className="floating-element floating-element--large"></div>
      <div className="floating-element floating-element--xlarge"></div>
      <div className="floating-element floating-element--medium"></div>

      {/* Contenido principal */}
      <Container className="h-100 d-flex align-items-center justify-content-center">
        <Row className="text-center">
          <Col>
            <div className="content-card">
              {/* Título principal */}
              <h1 className="main-title">
                🌐 REDES & VLAN
              </h1>

              {/* Subtítulo */}
              <p className="subtitle">
                Gestión Avanzada de Infraestructura de Red
              </p>

              {/* Línea decorativa */}
              <div className="decorative-line"></div>

              {/* Botón principal */}
              <Button size="lg" className="main-button" as={Link} to="/dashboard" state={{ from: location }}> 
                ⚡ INGRESAR AL SISTEMA
              </Button>


            </div>
          </Col>
        </Row>
      </Container>
    </div>
  )
}
import React from 'react';