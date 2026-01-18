import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

const db = admin.firestore();
const projectsCollection = 'projects';

/**
 * Cloud Function to delete a project
 * HTTP Trigger: DELETE /projects/{projectId}
 */
export const deleteProject = functions.https.onCall(async (data, context) => {
  try {
    const { projectId, courseId } = data;
    
    if (!projectId || !courseId) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Project ID and Course ID are required'
      );
    }

    // Get the project reference
    const projectRef = db.collection(projectsCollection).doc(projectId);

    // Get the project data to verify it belongs to the course
    const projectDoc = await projectRef.get();
    if (!projectDoc.exists) {
      throw new functions.https.HttpsError(
        'not-found',
        'Project not found'
      );
    }

    const projectData = projectDoc.data();
    if (projectData?.courseId !== courseId) {
      throw new functions.https.HttpsError(
        'permission-denied',
        'Project does not belong to this course'
      );
    }

    // Delete the project
    await projectRef.delete();
    return { success: true };
  } catch (error) {
    console.error('Error deleting project:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Error deleting project',
      error instanceof Error ? error.message : undefined
    );
  }
});

/**
 * Cloud Function to rename a project
 * HTTP Trigger: PUT /projects/{projectId}/rename
 */
export const renameProject = functions.https.onCall(async (data, context) => {
  try {
    const { projectId, newName } = data;
    
    if (!projectId || !newName) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Project ID and new name are required'
      );
    }

    await db.collection(projectsCollection).doc(projectId).update({
      name: newName,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error renaming project:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Error renaming project'
    );
  }
});

/**
 * Cloud Function to set a project as primary
 * HTTP Trigger: PUT /projects/{projectId}/setPrimary
 */
export const setPrimaryProject = functions.https.onCall(async (data, context) => {
  try {
    const { projectId, isPrimary } = data;
    
    if (!projectId || typeof isPrimary !== 'boolean') {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Project ID and isPrimary flag are required'
      );
    }

    const batch = db.batch();
    
    if (isPrimary) {
      // Get all projects that are currently primary
      const primaryProjects = await db.collection(projectsCollection)
        .where('isPrimary', '==', true)
        .get();
      
      // Remove primary status from all other projects
      primaryProjects.docs.forEach(doc => {
        if (doc.id !== projectId) {
          batch.update(doc.ref, { 
            isPrimary: false,
            updatedAt: admin.firestore.FieldValue.serverTimestamp()
          });
        }
      });
    }

    // Update the target project
    const projectRef = db.collection(projectsCollection).doc(projectId);
    batch.update(projectRef, {
      isPrimary,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });

    await batch.commit();
    return { success: true };
  } catch (error) {
    console.error('Error setting primary project:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Error setting primary project'
    );
  }
});

/**
 * Cloud Function to update project data
 * HTTP Trigger: PATCH /projects/{projectId}
 */
export const updateProject = functions.https.onCall(async (data, context) => {
  try {
    const { projectId, updateData } = data;
    
    if (!projectId || !updateData) {
      throw new functions.https.HttpsError(
        'invalid-argument',
        'Project ID and update data are required'
      );
    }

    await db.collection(projectsCollection).doc(projectId).update({
      ...updateData,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    return { success: true };
  } catch (error) {
    console.error('Error updating project:', error);
    throw new functions.https.HttpsError(
      'internal',
      'Error updating project'
    );
  }
});
