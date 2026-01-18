import React, {useState} from 'react';
import styled from 'styled-components';
import {FaBars, FaTimes} from 'react-icons/fa';
import {ProjectGuidePhase, ProjectGuideState} from '../types/types';
import {FinalProjectList} from './FinalProjectList';
import {NewProjectProposalButton} from './NewProjectProposalButton';

interface MobileLayoutProps {
  children: React.ReactNode;
  projectGuideState: Partial<ProjectGuideState> & {phase: ProjectGuidePhase};
  projectName?: string;
  environment?: string;
  mode?: string;
  onNewChat?: () => void;
}

const MobileLayout: React.FC<MobileLayoutProps> = ({
  children,
  projectGuideState,
  projectName = 'New Project',
  environment,
  mode,
  onNewChat,
}) => {
  const [menuOpen, setMenuOpen] = useState(false);

  const toggleMenu = () => {
    setMenuOpen(!menuOpen);
  };

  return (
    <Container>
      <Header>
        <MenuButton onClick={toggleMenu}>
          <FaBars />
        </MenuButton>
        <ProjectTitle>{projectName}</ProjectTitle>
        <BadgeContainer>
          {mode && <ModeIndicator>{mode}</ModeIndicator>}
          {environment && (
            <EnvironmentBadge environment={environment || 'UNDECIDED'}>
              {environment}
            </EnvironmentBadge>
          )}
        </BadgeContainer>
      </Header>

      {/* Side menu only appears when clicked */}
      <SideMenu isOpen={menuOpen}>
        <MenuHeader>
          <CloseButton onClick={toggleMenu}>
            <FaTimes />
          </CloseButton>
        </MenuHeader>

        {/* Replace NewProjectButton with NewProjectProposalButton */}
        <NewProjectProposalButton />

        {/* Project List */}
        <ProjectListWrapper>
          <FinalProjectList />
        </ProjectListWrapper>
      </SideMenu>

      {/* Overlay only appears when menu is open */}
      {menuOpen && <Overlay isOpen={menuOpen} onClick={toggleMenu} />}

      <Content>{children}</Content>
    </Container>
  );
};

const Container = styled.div`
  display: flex;
  flex-direction: column;
  height: 100%;
  position: relative;
  overflow: hidden;
  background-color: white;
`;

const Header = styled.div`
  display: flex;
  align-items: center;
  padding: 12px 16px;
  background-color: #673ab7; /* Purple header to match desktop */
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
  z-index: 10;
  color: white;
`;

const MenuButton = styled.button`
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const ProjectTitle = styled.h2`
  margin: 0 0 0 12px;
  font-size: 16px;
  font-weight: 600;
  flex: 1;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
`;

const BadgeContainer = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const ModeIndicator = styled.div`
  padding: 4px 8px;
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  color: white;
`;

const SideMenu = styled.div<{isOpen: boolean}>`
  position: fixed;
  top: 0;
  left: 0;
  width: 80%;
  max-width: 300px;
  height: 100%;
  background-color: #4285f4; /* Blue background to match desktop sidebar */
  z-index: 100;
  transform: translateX(${props => (props.isOpen ? '0' : '-100%')});
  transition: transform 0.3s ease;
  box-shadow: ${props => (props.isOpen ? '0 0 10px rgba(0,0,0,0.2)' : 'none')};
  display: flex;
  flex-direction: column;
  overflow-y: auto;
  padding: 0;
`;

const MenuHeader = styled.div`
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding: 8px 16px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.1);
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  padding: 8px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
`;

const NavContainer = styled.div`
  padding: 16px;
  flex-direction: column;

  & > div {
    flex-direction: column;
    align-items: flex-start;
    gap: 24px;
  }

  button {
    flex-direction: row;
    justify-content: flex-start;
    width: 100%;
    text-align: left;
    padding: 8px 0 !important;

    & > div:first-child {
      margin-right: 12px;
    }
  }
`;

const Overlay = styled.div<{isOpen: boolean}>`
  position: fixed;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 99;
  opacity: ${props => (props.isOpen ? 1 : 0)};
  visibility: ${props => (props.isOpen ? 'visible' : 'hidden')};
  transition:
    opacity 0.3s ease,
    visibility 0.3s ease;
`;

const Content = styled.div`
  flex: 1;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  background-color: white;
  width: 100%;
  height: 100%;
`;

const EnvironmentBadge = styled.div<{environment: string}>`
  padding: 4px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;
  color: white;
  text-align: center;
  background-color: ${props => {
    switch (props.environment) {
      case 'GRAPHICS':
        return '#4CAF50'; // Green
      case 'CONSOLE':
        return '#2196F3'; // Blue
      case 'VS_CODE':
        return '#9C27B0'; // Purple
      default:
        return '#757575'; // Gray
    }
  }};
`;

const ProjectListWrapper = styled.div`
  flex: 1;
  overflow-y: auto;
  padding: 0;
  margin-top: 10px;
`;

const SectionHeader = styled.div`
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-weight: 500;
  padding: 16px 16px 8px 16px;
  margin: 0;
`;

export default MobileLayout;