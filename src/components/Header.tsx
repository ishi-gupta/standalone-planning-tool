import React, { useState, useRef, useEffect } from 'react';
import styled from 'styled-components';
import { useNavigate } from 'react-router-dom';

const HeaderContainer = styled.div`
  background-color: #673ab7;
  padding: 8px 16px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: white;
`;

const HeaderLeft = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const HeaderTitle = styled.div`
  font-weight: 500;
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: 16px;
`;

const NavLink = styled.a`
  color: white;
  text-decoration: none;
  font-size: 14px;
  opacity: 0.9;
  &:hover {
    opacity: 1;
  }
`;

const TutorialButton = styled.button`
  background-color: transparent;
  border: 1px solid rgba(255, 255, 255, 0.5);
  color: white;
  padding: 6px 12px;
  border-radius: 4px;
  display: flex;
  align-items: center;
  gap: 6px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }
`;

const DropdownContainer = styled.div`
  position: relative;
`;

// Adding proper TypeScript interface for the styled component
interface DropdownContentProps {
  isOpen: boolean;
}

const DropdownContent = styled.div<DropdownContentProps>`
  position: absolute;
  right: 0;
  top: 40px;
  background-color: white;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  width: 320px;
  z-index: 100;
  overflow: hidden;
  display: ${props => (props.isOpen ? 'block' : 'none')};
`;

const VideoContainer = styled.div`
  width: 100%;
`;

const VideoTitle = styled.div`
  padding: 12px 16px;
  font-weight: 500;
  color: #333;
  border-bottom: 1px solid #eee;
`;

const BackButton = () => {
  const navigate = useNavigate();

  return (
    <button
      onClick={() => navigate('/cip5/studenthome')}
      style={{
        backgroundColor: '#2563EB',
        color: 'white',
        border: 'none',
        borderRadius: '8px',
        width: '40px',
        height: '40px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        cursor: 'pointer',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)'
      }}
    >
      <svg 
        width="24" 
        height="24" 
        viewBox="0 0 24 24" 
        fill="none" 
        xmlns="http://www.w3.org/2000/svg"
      >
        <path 
          d="M15 19l-7-7 7-7" 
          stroke="white" 
          strokeWidth="2" 
          strokeLinecap="round" 
          strokeLinejoin="round"
        />
      </svg>
    </button>
  );
};

const Header = () => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  return (
    <HeaderContainer>
      <HeaderLeft>
        <BackButton />
      </HeaderLeft>
      <HeaderRight>
        <DropdownContainer ref={dropdownRef}>
          <TutorialButton onClick={toggleDropdown}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 16V12" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M12 8H12.01" stroke="white" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            Tutorial Video
          </TutorialButton>
          <DropdownContent isOpen={isDropdownOpen}>
            <VideoTitle></VideoTitle>
            <VideoContainer>
              <iframe 
                width="320" 
                height="180" 
                src="https://www.youtube.com/embed/3mRvCF4qyTA" 
                title="Tutorial Video" 
                frameBorder="0" 
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowFullScreen
              ></iframe>
            </VideoContainer>
          </DropdownContent>
        </DropdownContainer>
      </HeaderRight>
    </HeaderContainer>
  );
};

export default Header;