import React, { useContext } from 'react';
import { FinalProjectContext } from "../contexts/FinalProjectContext";
import { useParams, useNavigate } from "react-router-dom";
import styled from 'styled-components';
import { useCourseId } from "../hooks/useUrlParams";


const StyledButton = styled.button`
  background-color: #ff69b4;
  color: white;
  border: none;
  padding: 12px 24px;
  border-radius: 50px;
  font-size: 16px;
  cursor: pointer;
  width: 100%;
  margin: 15px 0;
  transition: background-color 0.2s;

  &:hover {
    background-color: #ff4da6;
  }
`;

export const NewProjectProposalButton = () => {
  const { projects, createProjectAndNavigate } = useContext(FinalProjectContext);
  const { proposalId: projectId } = useParams();
  const navigate = useNavigate();
  const courseId = useCourseId();
  
  // Check if the current project is started
  const isCurrentProjectStarted = projects?.[projectId]?.started ?? false;
  
  const handleClick = () => {
    // If current project is started, check for an unstarted project
    if (isCurrentProjectStarted) {
      // Look for an unstarted project in the project list
      const unstartedProjectId = Object.entries(projects || {})
        .find(([id, project]) => !project.started)?.[0];
      
      if (unstartedProjectId) {
        // Navigate to the unstarted project if found
        navigate(`/cip5/finalProjectProposal/${unstartedProjectId}`);
      } else {
        // Create a new project if no unstarted project exists
        createProjectAndNavigate();
      }
    }
    // Do nothing if current project is not started
  };
  
  return (
    <div style={{ padding: '0 15px' }}>
      <StyledButton 
        onClick={handleClick} 
        disabled={!isCurrentProjectStarted}
      >
        + New Project Idea
      </StyledButton>
    </div>
  );
};
export default NewProjectProposalButton