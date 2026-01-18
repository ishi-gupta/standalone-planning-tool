import * as functions from 'firebase-functions';
import * as admin from 'firebase-admin';

// Initialize admin SDK
admin.initializeApp();

async function testRenameProject() {
  try {
    // Get a reference to the projects collection
    const projectsRef = admin.firestore().collection('finalProjects');
    
    // List all projects
    const snapshot = await projectsRef.get();
    console.log('Current projects:');
    snapshot.forEach(doc => {
      console.log(`ID: ${doc.id}, Name: ${doc.data().name}`);
    });
    
    // Test renaming the first project (if any exist)
    if (!snapshot.empty) {
      const firstDoc = snapshot.docs[0];
      console.log(`\nTrying to rename project: ${firstDoc.id}`);
      
      await projectsRef.doc(firstDoc.id).update({
        name: 'Test Renamed Project',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });
      
      console.log('Project renamed successfully!');
      
      // Verify the change
      const updatedDoc = await projectsRef.doc(firstDoc.id).get();
      console.log('\nUpdated project data:', updatedDoc.data());
    } else {
      console.log('No projects found to test with');
    }
  } catch (error) {
    console.error('Error:', error);
  }
}

testRenameProject();
