import React, {useRef} from 'react';
import {firestore, functions} from '../firebaseApp';
import {useCourseId} from '../hooks/useUrlParams';
import {addDoc, collection, serverTimestamp} from 'firebase/firestore';
import {useCollection} from 'react-firebase-hooks/firestore';
import {useNavigate} from 'react-router';
import {httpsCallable} from 'firebase/functions';
import {deleteProject as deleteProjectApi} from '../api/api';
import { useUserId } from '../hooks/useUserId';

export const FinalProjectContext = React.createContext({
  projects: null,
  createProjectAndNavigate: () => {},
  createProject: () => {},
  renameProject: () => {},
  setPrimaryProject: () => {},
  deleteProject: () => {},
  acceptModeChange: () => {},
  ideateRef: null,
  reflectRef: null,
  milestoneRef: null,
});

export const finalProjectCollection = (courseId, userId) => {
  const collectionPath = `finalProjects/${courseId}/users/${userId}/projects`;
  const collectionRef = collection(firestore, collectionPath);
  return collectionRef;
};

export const FinalProjectProvider = ({children}) => {
  const courseId = useCourseId();
  const userId = useUserId();
  const navigate = useNavigate();
  const collectionRef = finalProjectCollection(courseId, userId);
  const [projectProposals, projectsLoading, errorLoadingProjects] =
    useCollection(collectionRef);

  const ideateRef = useRef(null);
  const reflectRef = useRef(null);
  const milestoneRef = useRef(null);

  let projects = null;
  if (projectProposals) {
    projects = {};
    projectProposals.docs.forEach(doc => {
      projects[doc.id] = doc.data();
    });
  }

  function createProjectAndNavigate() {
    const emptyProjectData = {
      phase: 0,
      createdAt: serverTimestamp(),
      isPrimary: false,
    };

    addDoc(collectionRef, emptyProjectData).then(newDoc => {
      // navigate to the new doc
      navigate(`/${courseId}/finalProjectProposal/${newDoc.id}`);
      return newDoc.id;
    });
  }
  function createProject() {
    const emptyProjectData = {
      phase: 0,
      createdAt: serverTimestamp(),
      isPrimary: false,
    };

    addDoc(collectionRef, emptyProjectData).then(newDoc => {
      return newDoc.id;
    });
  }

  const deleteProject = async projectId => {
    try {
      // Call the Firebase function to delete the project
      const result = await deleteProjectApi(courseId, projectId);

      if (!result.success) {
        console.error('Firebase function returned success: false');
        throw new Error('Failed to delete project via Firebase function');
      }

      // Create a local copy without the deleted project
      const updatedProjects = {...projects};
      delete updatedProjects[projectId];

      // Handle case with no projects left
      if (Object.keys(updatedProjects).length === 0) {
        createProjectAndNavigate();
        return true;
      }

      // Find the top project after deletion using the same sorting logic as FinalProjectList
      const sortedProjects = Object.entries(updatedProjects).sort(
        ([idA, a], [idB, b]) => {
          // Primary projects first
          if (a.isPrimary !== b.isPrimary) {
            return a.isPrimary ? -1 : 1;
          }

          // Sort by creation date
          const aTime = a.createdAt?.seconds || 0;
          const bTime = b.createdAt?.seconds || 0;
          return bTime - aTime;
        },
      );

      // Navigate to the top project
      const topProjectId = sortedProjects[0][0];
      navigate(`/${courseId}/finalProjectProposal/${topProjectId}`);

      return true;
    } catch (error) {
      console.error('Error in deleteProject:', error);
      if (error.code) console.error('Error code:', error.code);
      if (error.details) console.error('Error details:', error.details);
      if (error.message) console.error('Error message:', error.message);
      throw error;
    }
  };

  async function renameProject(projectId, newName) {
    try {
      console.log('Starting renameProject with:', {
        projectId,
        newName,
        courseId,
      });
      const renameFn = httpsCallable(functions, 'renameProject');
      console.log('Created httpsCallable, about to call function');

      const result = await renameFn({
        projectId,
        newName,
        courseId, // Pass the courseId
      });
      console.log('Got result from renameProject:', result);

      if (!result.data.success) {
        console.error('Function returned success: false');
        throw new Error('Failed to rename project');
      }

      return result.data.success;
    } catch (error) {
      console.error('Detailed error in renameProject:', error);
      if (error.code) console.error('Error code:', error.code);
      if (error.details) console.error('Error details:', error.details);
      if (error.message) console.error('Error message:', error.message);
      throw error;
    }
  }

  async function setPrimaryProject(projectId, isPrimary) {
    try {
      console.log('Starting setPrimaryProject with:', {
        projectId,
        isPrimary,
        courseId,
      });
      const setPrimaryFn = httpsCallable(functions, 'setPrimaryProject');
      console.log('Created httpsCallable, about to call function');

      const result = await setPrimaryFn({
        projectId,
        isPrimary,
        courseId,
      });
      console.log('Got result from setPrimaryProject:', result);

      if (!result.data.success) {
        console.error('Function returned success: false');
        throw new Error('Failed to update project primary status');
      }

      return result.data.success;
    } catch (error) {
      console.error('Detailed error in setPrimaryProject:', error);
      if (error.code) console.error('Error code:', error.code);
      if (error.details) console.error('Error details:', error.details);
      if (error.message) console.error('Error message:', error.message);
      throw error;
    }
  }

  const acceptModeChange = async (projectId, newMode) => {
    try {
      const acceptModeFn = httpsCallable(functions, 'acceptModeChange');
      await acceptModeFn({courseId, projectId, newMode});
    } catch (error) {
      console.error('Error accepting mode change:', error);
    }
  };

  return (
    <FinalProjectContext.Provider
      value={{
        projects,
        createProjectAndNavigate,
        renameProject,
        setPrimaryProject,
        deleteProject,
        acceptModeChange,
        ideateRef,
        reflectRef,
        milestoneRef,
      }}
    >
      {children}
    </FinalProjectContext.Provider>
  );
};
