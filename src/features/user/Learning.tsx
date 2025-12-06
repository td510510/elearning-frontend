import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight, CheckCircle2, Play, FileText, List, X } from 'lucide-react';
import { courses, lessons } from '@/data/mockData';

export function Learning() {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();
  const course = courses.find(c => c.id === courseId);
  const courseLessons = lessons.filter(l => l.courseId === courseId);
  const [currentLessonIndex, setCurrentLessonIndex] = useState(0);
  const [showSidebar, setShowSidebar] = useState(true);

  if (!course || courseLessons.length === 0) {
    return <div className="text-center py-12">Course content not found</div>;
  }

  const currentLesson = courseLessons[currentLessonIndex];
  const canGoPrevious = currentLessonIndex > 0;
  const canGoNext = currentLessonIndex < courseLessons.length - 1;

  const handlePrevious = () => {
    if (canGoPrevious) {
      setCurrentLessonIndex(currentLessonIndex - 1);
    }
  };

  const handleNext = () => {
    if (canGoNext) {
      setCurrentLessonIndex(currentLessonIndex + 1);
    }
  };

  return (
    <div className="h-screen flex flex-col bg-gray-900">
      <div className="bg-gray-800 border-b border-gray-700 px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate(`/courses/${courseId}`)} className="p-2 hover:bg-gray-700 rounded-lg transition-colors">
            <ChevronLeft className="w-5 h-5 text-white" />
          </button>
          <div>
            <h2 className="text-white">{course.title}</h2>
            <p className="text-gray-400">Lesson {currentLessonIndex + 1} of {courseLessons.length}</p>
          </div>
        </div>
        <button onClick={() => setShowSidebar(!showSidebar)} className="p-2 hover:bg-gray-700 rounded-lg transition-colors lg:hidden">
          {showSidebar ? <X className="w-5 h-5 text-white" /> : <List className="w-5 h-5 text-white" />}
        </button>
      </div>
      <div className="flex-1 flex overflow-hidden">
        <div className="flex-1 flex flex-col">
          <div className="flex-1 bg-black flex items-center justify-center">
            {currentLesson.type === 'video' ? (
              <div className="relative w-full h-full flex items-center justify-center">
                <img src={course.thumbnail} alt="Video thumbnail" className="max-w-full max-h-full object-contain opacity-50" />
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-20 h-20 bg-blue-600 rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:bg-blue-700 transition-colors">
                    <Play className="w-10 h-10 text-white ml-1" />
                  </div>
                </div>
                <div className="absolute bottom-4 left-4 bg-black/70 px-4 py-2 rounded-lg">
                  <p className="text-white">{currentLesson.duration}</p>
                </div>
              </div>
            ) : currentLesson.type === 'reading' ? (
              <div className="max-w-3xl w-full p-8 bg-white m-4 rounded-lg overflow-auto">
                <h2 className="text-gray-900 mb-6">{currentLesson.title}</h2>
                <div className="prose max-w-none">
                  <p className="text-gray-700 mb-4">This is a reading lesson. In a real application, this would contain the full text content, articles, or documentation for students to read and learn from.</p>
                  <p className="text-gray-700 mb-4">Students can take their time to read through the material, take notes, and proceed at their own pace.</p>
                </div>
              </div>
            ) : (
              <div className="max-w-3xl w-full p-8 bg-white m-4 rounded-lg">
                <h2 className="text-gray-900 mb-6">{currentLesson.title}</h2>
                <p className="text-gray-700 mb-6">This is a quiz lesson. Test your knowledge with interactive questions.</p>
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 cursor-pointer transition-colors">
                    <p className="text-gray-900">Sample Answer Option A</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 cursor-pointer transition-colors">
                    <p className="text-gray-900">Sample Answer Option B</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4 hover:border-blue-500 cursor-pointer transition-colors">
                    <p className="text-gray-900">Sample Answer Option C</p>
                  </div>
                </div>
              </div>
            )}
          </div>
          <div className="bg-gray-800 border-t border-gray-700 px-6 py-4 flex items-center justify-between">
            <button onClick={handlePrevious} disabled={!canGoPrevious} className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${canGoPrevious ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'}`}>
              <ChevronLeft className="w-5 h-5" />
              Previous
            </button>
            <button className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
              <CheckCircle2 className="w-5 h-5" />
              Mark as Complete
            </button>
            <button onClick={handleNext} disabled={!canGoNext} className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${canGoNext ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-gray-700/50 text-gray-500 cursor-not-allowed'}`}>
              Next
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>
        {showSidebar && (
          <div className="w-full lg:w-96 bg-white border-l border-gray-200 flex flex-col overflow-hidden absolute lg:relative inset-0 lg:inset-auto z-10">
            <div className="p-4 border-b border-gray-200">
              <h3 className="text-gray-900">Course Content</h3>
              <p className="text-gray-600">{courseLessons.filter(l => l.completed).length} / {courseLessons.length} completed</p>
            </div>
            <div className="flex-1 overflow-auto">
              {courseLessons.map((lesson, index) => {
                const Icon = lesson.type === 'video' ? Play : lesson.type === 'reading' ? FileText : CheckCircle2;
                const isActive = index === currentLessonIndex;
                return (
                  <button key={lesson.id} onClick={() => { setCurrentLessonIndex(index); setShowSidebar(false); }} className={`w-full p-4 border-b border-gray-100 flex items-start gap-3 hover:bg-gray-50 transition-colors text-left ${isActive ? 'bg-blue-50' : ''}`}>
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${lesson.completed ? 'bg-green-100' : isActive ? 'bg-blue-100' : 'bg-gray-100'}`}>
                      <Icon className={`w-5 h-5 ${lesson.completed ? 'text-green-600' : isActive ? 'text-blue-600' : 'text-gray-600'}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className={`text-gray-900 mb-1`}>{lesson.title}</p>
                      <p className="text-gray-600">{lesson.duration}</p>
                    </div>
                    {lesson.completed && (
                      <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
