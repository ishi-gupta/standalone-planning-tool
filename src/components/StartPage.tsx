/**
 * StartPage Component
 * 
 * Entry point for the project assistant interface.
 * Presents three options to students:
 * 1. "I have an idea" -> Planning Mode
 * 2. "I need to find an idea" -> Brainstorming Mode
 * 3. "I am stuck and need help" -> Executing Mode
 * 
 * Uses styled-components for consistent styling and hover effects.
 * Optimized for both desktop and mobile layouts.
 */

import React from 'react';
import styled from 'styled-components';

// Container for the entire project selection screen
const ProjectSelectionContainer = styled.div<{ isMobile?: boolean }>`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: ${props => props.isMobile ? 'flex-start' : 'center'};
  padding: ${props => props.isMobile ? '1rem' : '2rem'};
  height: 100%;
  min-height: ${props => props.isMobile ? 'auto' : '100vh'};
  background-color: white;
  overflow-y: auto;
`;

// Main title styling
const Title = styled.h1<{ isMobile?: boolean }>`
  font-size: ${props => props.isMobile ? '1.8rem' : '2.5rem'};
  margin-bottom: ${props => props.isMobile ? '2rem' : '4rem'};
  margin-top: ${props => props.isMobile ? '1rem' : '0'};
  color: #1a73e8;
  text-align: center;
  line-height: 1.2;
`;

// Grid layout for the three option cards
const OptionsGrid = styled.div<{ isMobile?: boolean }>`
  display: ${props => props.isMobile ? 'flex' : 'grid'};
  ${props => props.isMobile ? `
    flex-direction: column;
    width: 100%;
    max-width: 400px;
  ` : `
    grid-template-columns: repeat(3, 1fr);
    width: 100%;
    max-width: 1200px;
  `}
  gap: ${props => props.isMobile ? '1rem' : '2rem'};
  margin-bottom: ${props => props.isMobile ? '2rem' : '4rem'};
`;

// Individual option card with hover effects
// variant prop determines hover color:
// - pink: for "I have an idea"
// - orange: for "I need to find an idea"
// - green: for "I am stuck"
const OptionCard = styled.div<{ variant: 'pink' | 'orange' | 'green'; isMobile?: boolean }>`
  display: flex;
  flex-direction: ${props => props.isMobile ? 'row' : 'column'};
  align-items: center;
  padding: ${props => props.isMobile ? '1.5rem' : '2rem'};
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: transform 0.2s, box-shadow 0.2s;
  cursor: pointer;
  ${props => props.isMobile ? 'min-height: 80px;' : ''}
  
  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  }

  &:active {
    transform: ${props => props.isMobile ? 'scale(0.98)' : 'translateY(-4px)'};
  }

  ${props => props.variant === 'pink' && `
    &:hover {
      background-color: #fce4ec;
    }
  `}

  ${props => props.variant === 'orange' && `
    &:hover {
      background-color: #fff3e0;
    }
  `}

  ${props => props.variant === 'green' && `
    &:hover {
      background-color: #e8f5e9;
    }
  `}
`;

// Icon container for each option card
const IconContainer = styled.div<{ isMobile?: boolean }>`
  font-size: ${props => props.isMobile ? '2.5rem' : '3.5rem'};
  margin-bottom: ${props => props.isMobile ? '0' : '1.5rem'};
  margin-right: ${props => props.isMobile ? '1rem' : '0'};
  flex-shrink: 0;
`;

// Title for each option card
const OptionTitle = styled.h2<{ isMobile?: boolean }>`
  font-size: ${props => props.isMobile ? '1.1rem' : '1.5rem'};
  text-align: ${props => props.isMobile ? 'left' : 'center'};
  margin: 0;
  color: #333;
  line-height: 1.3;
  ${props => props.isMobile ? 'flex: 1;' : ''}
`;

// Props interface for the StartPage component
interface StartPageProps {
  onBoxClick: (text: string) => void;
  isMobile?: boolean;
}

// StartPage component
const StartPage: React.FC<StartPageProps> = ({ onBoxClick, isMobile = false }) => {
  return (
    <ProjectSelectionContainer isMobile={isMobile}>
      <Title isMobile={isMobile}>How can I help you today?</Title>
      <OptionsGrid isMobile={isMobile}>
        <OptionCard 
          variant="pink" 
          isMobile={isMobile}
          onClick={() => onBoxClick("I have an idea and need help developing it")}
        >
          <IconContainer isMobile={isMobile}>📝</IconContainer>
          <OptionTitle isMobile={isMobile}>I have an idea</OptionTitle>
        </OptionCard>

        <OptionCard 
          variant="orange" 
          isMobile={isMobile}
          onClick={() => onBoxClick("I need help finding a project idea")}
        >
          <IconContainer isMobile={isMobile}>💡</IconContainer>
          <OptionTitle isMobile={isMobile}>I need to find an idea</OptionTitle>
        </OptionCard>

        <OptionCard 
          variant="green" 
          isMobile={isMobile}
          onClick={() => onBoxClick("I am stuck and need help with my project")}
        >
          <IconContainer isMobile={isMobile}>❓</IconContainer>
          <OptionTitle isMobile={isMobile}>I am stuck and need help</OptionTitle>
        </OptionCard>
      </OptionsGrid>
    </ProjectSelectionContainer>
  );
};

export default StartPage;