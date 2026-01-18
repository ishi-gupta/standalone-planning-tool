import { useContext, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { FinalProjectContext } from '../contexts/FinalProjectContext';
import { useCourseId } from '../hooks/useUrlParams';
import { useUserId } from "../hooks/useUserId"
import { doc, serverTimestamp, updateDoc } from "firebase/firestore"
import { firestore } from "../firebaseApp"
import { Dropdown, Modal } from 'antd';
import Swal from 'sweetalert2';
import { FaEdit, FaPlus, FaTrash, FaEllipsisH, FaStar } from "react-icons/fa"
import styled from "styled-components"

const lightPurple = "#E6D5FF"; // Moved from styles/colors

const ProjectListContainer = styled.div`
  padding: 0 15px;
`;

const SectionHeader = styled.div`
  color: rgba(255, 255, 255, 0.9);
  font-size: 14px;
  font-weight: 500;
  padding: 10px 0;
  margin-bottom: 5px;
`;

const ProjectLink = styled(Link)`
  text-decoration: none;
  display: block;
  padding: 8px 12px;
  margin: 2px 0;
  border-radius: 6px;
  transition: all 0.2s;
  position: relative;
  background-color: ${props => props.$isActive ? 'rgba(255, 255, 255, 0.15)' : 'transparent'};

  &:hover {
    background-color: ${props => props.$isActive ? 'rgba(255, 255, 255, 0.2)' : 'rgba(255, 255, 255, 0.1)'};
  }

  ${props => props.$isActive && `
    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: 3px;
      background-color: white;
      border-radius: 3px;
    }
  `}
`;

const ProjectTitle = styled.div`
  color: white;
  font-size: 14px;
  font-weight: 400;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ProjectName = styled.div`
  display: flex;
  align-items: center;
  gap: 8px;
`;

const StarButton = styled.button`
  background: none;
  border: none;
  color: ${props => props.$isPrimary ? '#FFD700' : 'rgba(255, 255, 255, 0.3)'};
  cursor: pointer;
  padding: 4px;
  font-size: 14px;
  transition: color 0.2s;
  display: flex;
  align-items: center;

  &:hover {
    color: ${props => props.$isPrimary ? '#FFD700' : 'rgba(255, 255, 255, 0.9)'};
  }
`;

const MenuButton = styled.button`
  background: none;
  border: none;
  color: rgba(255, 255, 255, 0.5);
  cursor: pointer;
  padding: 4px 8px;
  font-size: 14px;
  transition: color 0.2s;
  display: flex;
  align-items: center;

  &:hover {
    color: rgba(255, 255, 255, 0.9);
  }
`;

const NoCarrot = styled.span`
  .dropdown-toggle::after {
    display: none !important;
  }
`

const ProjectIdeasOuter = styled.div`
  display: flex;
  flex-direction: column;
`

const ListItemOuter = styled.div`
  padding: 8px 12px;
  width: 100%;
  border-radius: 4px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  transition: background-color 0.2s;
  
  &:hover {
    background-color: rgba(255, 255, 255, 0.1);
  }

  .dropdown-toggle::after {
    display: none;
  }
`

export const FinalProjectDropdown = () => {
  const { projects, createProjectAndNavigate, renameProject } = useContext(FinalProjectContext)
  const sortedProjects = useSortedProjects()
  const courseId = useCourseId()
  const userId = useUserId()
  const projectId = useParams().proposalId
  const docPath = `finalProjects/${courseId}/users/${userId}/projects/${projectId}`;
  const docRef = doc(firestore, docPath);

  const handleRename = (id) => {
    Swal.fire({
      title: "Name this project proposal",
      input: "text",
      showCancelButton: true,
      confirmButtonText: "Save",
      showLoaderOnConfirm: true,
      preConfirm: async (newName) => {
        try {
          // names can't be too short
          if (newName.length < 3) {
            Swal.showValidationMessage("Name must be at least 3 characters")
            return;
          }

          // Call our cloud function to rename the project
          await renameProject(id, newName);
          return true;
        } catch (error) {
          console.error('Error renaming project:', error);
          Swal.showValidationMessage(`Failed to rename project: ${error.message}`);
        }
      },
      allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Success!',
          text: 'Project renamed successfully',
          icon: 'success'
        });
      }
    });
  };

  // a dropdown version of the final project list
  return <NoCarrot><Dropdown>


    <Dropdown.Toggle as="button" className="btn btn-light">
      <FaEllipsisH />
    </Dropdown.Toggle>

    <Dropdown.Menu>
      {
        sortedProjects.map(projectId => {
          const data = projects[projectId]
          const name = getProjectName(data)
          const toLink = `/${useCourseId()}/finalProjectProposal/${projectId}`
          return <Dropdown.Item key={projectId} as={Link} to={toLink}>{name}</Dropdown.Item>
        })
      }
      <Dropdown.Divider />
      <Dropdown.Item onClick={createProjectAndNavigate}><FaPlus /> Create a new proposal</Dropdown.Item>
      <Dropdown.Item onClick={() => handleRename(projectId)}><FaEdit /> Rename proposal</Dropdown.Item>
      <Dropdown.Item onClick={() => makePrimary(projectId)}><FaStar /> Make primary</Dropdown.Item>
      <Dropdown.Item onClick={() => deleteItem(docRef)}><FaTrash /> Delete</Dropdown.Item>
    </Dropdown.Menu>
  </Dropdown></NoCarrot>
}


export const FinalProjectList = () => {
  const { projects, createProjectAndNavigate, renameProject, setPrimaryProject, deleteProject } = useContext(FinalProjectContext);
  const courseId = useCourseId();
  const userId = useUserId();
  const [activeDropdown, setActiveDropdown] = useState(null);
  const { proposalId } = useParams();

  const handleProjectClick = async (id) => {
    if (activeDropdown === id) return; // Don't update if dropdown is open
    
    try {
      // Update the lastUpdated timestamp
      const projectRef = doc(firestore, `finalProjects/${courseId}/users/${userId}/projects/${id}`);
      await updateDoc(projectRef, {
        lastUpdated: serverTimestamp()
      });
    } catch (error) {
      console.error('Error updating project timestamp:', error);
    }
  };

  if (!projects) return null;

  // Sort projects: primary first, active second, then by last updated
  const sortedProjects = Object.entries(projects).sort(([idA, a], [idB, b]) => {
    // Primary projects always come first
    if (a.isPrimary !== b.isPrimary) {
      return a.isPrimary ? -1 : 1;
    }
    
    // // Currently active project comes next (if not primary)
    // if (!a.isPrimary) {
    //   if (idA === proposalId) return -1;
    //   if (idB === proposalId) return 1;
    // }
    
    // Sort by last updated time
    const aTime =  a.createdAt?.seconds || 0;
    const bTime =  b.createdAt?.seconds || 0;
    return bTime - aTime;
  });

  const handleDeleteProject = async (id, projectName) => {
    try {
      // Show confirmation dialog
      const result = await Swal.fire({
        title: 'Delete Project?',
        text: `Are you sure you want to delete "${projectName || 'New Project'}"?`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Yes, delete it!'
      });

      if (result.isConfirmed) {
        await deleteProject(id);
        
        // Show success message
        await Swal.fire({
          title: 'Deleted!',
          text: 'Your project has been deleted.',
          icon: 'success',
          confirmButtonColor: '#3085d6'
        });
      }
    } catch (error) {
      console.error('Error deleting project:', error);
      
      // Show error message
      await Swal.fire({
        title: 'Error!',
        text: 'Failed to delete project. Please try again.',
        icon: 'error',
        confirmButtonColor: '#3085d6'
      });
    }
  };

  const handleTogglePrimary = async (id, currentIsPrimary) => {
    try {
      await setPrimaryProject(id, !currentIsPrimary);
      
      if (!currentIsPrimary) {
        // Show success message only when setting as primary
        Swal.fire({
          title: 'Primary Project Set!',
          text: 'This project will now appear at the top of your list.',
          icon: 'success',
          confirmButtonColor: '#3085d6',
          timer: 2000,
          timerProgressBar: true,
          showConfirmButton: false
        });
      }
    } catch (error) {
      console.error('Error setting primary project:', error);
      
      Swal.fire({
        title: 'Error',
        text: 'Failed to update project status. Please try again.',
        icon: 'error',
        confirmButtonColor: '#3085d6'
      });
    }
  };

  const handleRename = (id) => {
    Swal.fire({
      title: "Name this project proposal",
      input: "text",
      showCancelButton: true,
      confirmButtonText: "Save",
      showLoaderOnConfirm: true,
      preConfirm: async (newName) => {
        try {
          // names can't be too short
          if (newName.length < 3) {
            Swal.showValidationMessage("Name must be at least 3 characters")
            return;
          }

          // Call our cloud function to rename the project
          await renameProject(id, newName);
          return true;
        } catch (error) {
          console.error('Error renaming project:', error);
          Swal.showValidationMessage(`Failed to rename project: ${error.message}`);
        }
      },
      allowOutsideClick: () => !Swal.isLoading()
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: 'Success!',
          text: 'Project renamed successfully',
          icon: 'success'
        });
      }
    });
  };

  const getMenuItems = (id, project) => ({
    items: [
      {
        key: 'rename',
        label: 'Rename Project',
        onClick: () => handleRename(id),
      },
      {
        key: 'primary',
        label: project.isPrimary ? 'Unset Primary' : 'Make Primary',
        onClick: () => handleTogglePrimary(id, project.isPrimary),
      },
      {
        key: 'delete',
        label: 'Delete Project',
        onClick: () => handleDeleteProject(id, project.name),
      },
    ]
  });

  return (
    <ProjectListContainer>
      <SectionHeader>PROPOSALS</SectionHeader>
      {sortedProjects.map(([id, project]) => (
        <ProjectLink 
          key={id}
          to={'/' + courseId + '/finalProjectProposal/' + id}
          $isActive={id === proposalId}
          onClick={(e) => {
            if (activeDropdown === id) {
              e.preventDefault();
            } else {
              handleProjectClick(id);
            }
          }}
        >
          <ProjectTitle>
            <ProjectName>
              <StarButton
                $isPrimary={project.isPrimary}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  handleTogglePrimary(id, project.isPrimary);
                }}
                title={project.isPrimary ? "Unset as primary project" : "Set as primary project"}
              >
                <FaStar />
              </StarButton>
              <span>{project.name || 'New Project'}</span>
            </ProjectName>
            <Dropdown
              menu={getMenuItems(id, project)}
              trigger={['click']}
              open={activeDropdown === id}
              onOpenChange={(open) => setActiveDropdown(open ? id : null)}
            >
              <MenuButton onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                setActiveDropdown(activeDropdown === id ? null : id);
              }}>
                <FaEllipsisH />
              </MenuButton>
            </Dropdown>
          </ProjectTitle>
        </ProjectLink>
      ))}
    </ProjectListContainer>
  );
};

const ProjectItem = ({ data, projectId, onRename }) => {
  const navigate = useNavigate();
  const toLink = `/${useCourseId()}/finalProjectProposal/${projectId}`;
  const isSelected = useParams().proposalId === projectId;

  const handleMakePrimary = () => makePrimary(projectId, navigate, toLink);

  const outerStyle = {
    backgroundColor: isSelected ? lightPurple : 'transparent'
  };

  const menuItems = {
    items: [
      {
        key: '1',
        label: 'Rename',
        icon: <FaEdit />,
        onClick: onRename
      },
      {
        key: '2',
        label: 'Make Primary',
        icon: <FaStar />,
        onClick: handleMakePrimary
      },
      {
        key: '3',
        label: 'Delete',
        icon: <FaTrash />,
        danger: true,
        onClick: () => deleteItem(projectId)
      }
    ]
  };

  return (
    <ProjectLink to={toLink} style={outerStyle}>
      <ProjectTitle>
        <ProjectName>{getProjectName(data)}</ProjectName>
        <Dropdown 
          menu={menuItems} 
          trigger={['click']}
          placement="bottomRight"
        >
          <MenuButton onClick={e => e.preventDefault()}>
            <FaEllipsisH />
          </MenuButton>
        </Dropdown>
      </ProjectTitle>
    </ProjectLink>
  );
};

const ProjectIdeas = () => {
  const { projects } = useContext(FinalProjectContext)
  const sortedProjects = useSortedProjects()

  return <ProjectIdeasOuter>
    {
      sortedProjects.map(projectId => {
        return <ProjectItem
          key={projectId}
          data={projects[projectId]}
          projectId={projectId}
        />
      })

    }
  </ProjectIdeasOuter>
}

const useSortedProjects = () => {
  // dictionary from projectId to projectData
  const { projects } = useContext(FinalProjectContext)

  let primaryProjectId = null
  let primarySetAt = null
  for (const projectId in projects) {
    if (projects[projectId].primarySetAt) {
      const currPrimarySetAt = projects[projectId].primarySetAt
      if (!primaryProjectId || currPrimarySetAt > primarySetAt) {
        primaryProjectId = projectId
        primarySetAt = currPrimarySetAt
      }
    }
  }


  const sortedProjects = Object.keys(projects).sort((a, b) => {
    // primary project should be first
    if (a === primaryProjectId) return -1
    // Check if 'b' is the primaryProjectId, it should come first
    if (b === primaryProjectId) return 1;

    return projects[b].createdAt - projects[a].createdAt
  })

  return sortedProjects
}


function getProjectName(data) {
  // first use a name if one exists
  if (data.name) return data.name

  // else, use the projectIdea
  if (data.projectIdea) return data.projectIdea

  // else return "New Project"
  return "New Project"
}

const makePrimary = async (projectId, navigate, toLink) => {
  try {
    await setPrimaryProject(projectId, true);
    
    Swal.fire({
      title: 'Success!',
      text: 'Project set as primary',
      icon: 'success'
    });

    if(toLink) {
      navigate(toLink);
    }
  } catch (error) {
    console.error('Error setting primary project:', error);
    Swal.fire({
      title: 'Error',
      text: 'Failed to set project as primary: ' + error.message,
      icon: 'error'
    });
  }
}
