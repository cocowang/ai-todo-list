import React from 'react';
import { Card, Button, Avatar, Row, Col } from 'antd';
import { useNavigate } from 'react-router-dom';
import { mockCompanions } from '../utils/mockData';
import './CompanionPage.scss';

const CompanionPage: React.FC = () => {
  const navigate = useNavigate();
  const companions = mockCompanions;

  const showDetail = (companion: typeof mockCompanions[0]) => {
    navigate(`/companion/${companion.id}`);
  };

  return (
    <div className="companion-page">
      <h1 className="page-title">选择你的元气搭档</h1>
      
      {/* 虚拟搭档选择 */}
      <div className="companions-section">
        <Row gutter={[24, 24]} className="companions-grid">
          {companions.map(companion => (
            <Col xs={24} sm={12} md={6} key={companion.id}>
              <Card 
                className="companion-card"
                hoverable
                onClick={() => showDetail(companion)}
              >
                <div className="companion-avatar-wrapper">
                  <Avatar size={120} src={companion.avatar} className="companion-avatar" />
                </div>
                <div className="companion-info">
                  <h3 className="companion-name">{companion.name}</h3>
                  <p className="companion-personality">{companion.personality}</p>
                  <div className="companion-specialties">
                    {companion.specialties.map(specialty => (
                      <span key={specialty} className="specialty-tag">{specialty}</span>
                    ))}
                  </div>
                  <Button 
                    type="primary" 
                    className="select-btn"
                    onClick={(e) => {
                      e.stopPropagation();
                      showDetail(companion);
                    }}
                  >
                    选它
                  </Button>
                </div>
              </Card>
            </Col>
          ))}
        </Row>
      </div>
    </div>
  );
};

export default CompanionPage;
