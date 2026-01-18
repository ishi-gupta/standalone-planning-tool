import React, { useState } from 'react';
import styled from 'styled-components';
import { NewProjectProposalButton } from "./NewProjectProposalButton";
import { FinalProjectList } from "./FinalProjectList";
import { useCourseId } from "../hooks/useUrlParams";

const SidePanelContainer = styled.div`
  width: 250px;
  background-color: #4285f4;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  color: white;
`;

const ProjectListWrapper = styled.div`
  flex-grow: 1;
  overflow-y: auto;
`;

const BottomMenu = styled.div`
  border-top: 1px solid rgba(255, 255, 255, 0.1);
  padding: 10px 15px;
`;

const MenuItem = styled.div`
  padding: 8px 12px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 10px;
  color: white;
  font-size: 14px;
  border-radius: 6px;
  transition: background-color 0.2s;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
  
  span {
    font-size: 1.2em;
  }
`;

// Modal styled components
const ModalOverlay = styled.div`
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
`;

const ModalContent = styled.div`
  background-color: white;
  border-radius: 8px;
  width: 90%;
  max-width: 600px;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  display: flex;
  flex-direction: column;
`;

const ModalHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  border-bottom: 1px solid #eee;
  
  h3 {
    margin: 0;
    color: #333;
  }
`;

const ModalBody = styled.div`
  padding: 20px;
  overflow-y: auto;
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  font-size: 24px;
  cursor: pointer;
  color: #999;
  
  &:hover {
    color: #333;
  }
`;

interface SidePanelProps {
  onNewChat?: () => void;
}

const SidePanel: React.FC<SidePanelProps> = ({ onNewChat }) => {
  const [showDefaultProjects, setShowDefaultProjects] = useState(false);
  const courseId = useCourseId();
  
  return (
    <SidePanelContainer>
      <ProjectListWrapper>
        <NewProjectProposalButton />
        <FinalProjectList />
      </ProjectListWrapper>
      <BottomMenu>
        <MenuItem onClick={() => setShowDefaultProjects(true)}>
          <span>📋</span>
          Default Projects
        </MenuItem>
      </BottomMenu>
      
      {/* Modal for Default Projects */}
      {showDefaultProjects && (
        <ModalOverlay onClick={() => setShowDefaultProjects(false)}>
          <ModalContent onClick={(e) => e.stopPropagation()}>
            <ModalHeader>
              <h3>Default Project Ideas</h3>
              <CloseButton onClick={() => setShowDefaultProjects(false)}>×</CloseButton>
            </ModalHeader>
            <ModalBody>
              <p>Default project ideas will appear here...</p>
            </ModalBody>
          </ModalContent>
        </ModalOverlay>
      )}
    </SidePanelContainer>
  );
};

export default SidePanel;
