import { useParams } from 'react-router-dom';

/**
 * Gets the current course ID from the URL params with fallback to "cip5"
 */
export const useCourseId = (): string => {
  const { courseId } = useParams();

  if (!courseId) {
    return 'cip5'; // Default course ID for standalone app
  }

  return courseId;
};
