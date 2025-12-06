import { Star, Clock, BookOpen, Users, Play, FileText, CheckCircle2, Award } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { courses, lessons } from '@/data/mockData';

export function CourseDetail() {
  const navigate = useNavigate();
  const { courseId } = useParams<{ courseId: string }>();
  const course = courses.find((c) => c.id === courseId);
  const courseLessons = lessons.filter((l) => l.courseId === courseId);

  if (!course) {
    return <div className="text-center py-12">Course not found</div>;
  }

  const completedLessons = courseLessons.filter((l) => l.completed).length;
  const sampleLessons = courseLessons.filter((l) => l.isSample);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
            <div>
              <div className="mb-4">
                <span className="bg-white/20 px-3 py-1 rounded-full">{course.category}</span>
              </div>
              <h1 className="text-white mb-4">{course.title}</h1>
              <p className="text-blue-100 mb-6">{course.description}</p>
              <div className="flex flex-wrap gap-6 mb-6">
                <div className="flex items-center gap-2">
                  <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                  <span>{course.rating} Rating</span>
                </div>
                <div className="flex items-center gap-2">
                  <Users className="w-5 h-5" />
                  <span>{course.enrolled.toLocaleString()} Students</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  <span>{course.duration}</span>
                </div>
                <div className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  <span>{course.lessons} Lessons</span>
                </div>
              </div>
              <div className="flex items-center gap-4">
                {course.isEnrolled ? (
                  <button onClick={() => navigate(`/learning/${course.id}`)} className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">Continue Learning</button>
                ) : (
                  <>
                    <button className="px-6 py-3 bg-white text-blue-600 rounded-lg hover:bg-blue-50 transition-colors">Enroll Now - ${course.price}</button>
                    {course.hasSample && sampleLessons.length > 0 && (
                      <button onClick={() => navigate(`/learning/${course.id}`)} className="px-6 py-3 border border-white rounded-lg hover:bg-white/10 transition-colors">Try Sample Lesson</button>
                    )}
                  </>
                )}
              </div>
            </div>
            <div className="relative">
              <img src={course.thumbnail} alt={course.title} className="w-full rounded-lg shadow-2xl" />
              {course.hasSample && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center shadow-lg cursor-pointer hover:scale-110 transition-transform">
                    <Play className="w-8 h-8 text-blue-600 ml-1" />
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
              <h2 className="text-gray-900 mb-4">About This Course</h2>
              <p className="text-gray-600 mb-4">{course.description}</p>
              <p className="text-gray-600">This comprehensive course will take you from beginner to advanced level. You'll work on real-world projects and learn industry best practices from experienced instructors.</p>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
              <h2 className="text-gray-900 mb-4">What You'll Learn</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {["Master the fundamentals and advanced concepts", "Build real-world projects from scratch", "Best practices and industry standards", "Problem-solving and debugging skills", "Work with modern tools and frameworks", "Portfolio-ready projects"].map((item, index) => (
                  <div key={index} className="flex items-start gap-3">
                    <CheckCircle2 className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h2 className="text-gray-900 mb-4">Course Content</h2>
              <div className="space-y-2">
                {courseLessons.map((lesson) => {
                  const Icon = lesson.type === 'video' ? Play : lesson.type === 'reading' ? FileText : CheckCircle2;
                  return (
                    <div key={lesson.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="flex items-center gap-3">
                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${lesson.completed ? 'bg-green-100' : 'bg-gray-100'}`}>
                          <Icon className={`w-5 h-5 ${lesson.completed ? 'text-green-600' : 'text-gray-600'}`} />
                        </div>
                        <div>
                          <p className="text-gray-900">{lesson.title}</p>
                          <p className="text-gray-600">{lesson.duration}</p>
                        </div>
                      </div>
                      {lesson.completed && <CheckCircle2 className="w-5 h-5 text-green-600" />}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="lg:col-span-1">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
              <h3 className="text-gray-900 mb-4">Instructor</h3>
              <div className="flex items-center gap-3 mb-4">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full" />
                <div>
                  <p className="text-gray-900">{course.instructor}</p>
                  <p className="text-gray-600">Senior Instructor</p>
                </div>
              </div>
              <p className="text-gray-600">Expert instructor with 10+ years of industry experience and thousands of successful students.</p>
            </div>
            {course.isEnrolled && course.progress !== undefined && (
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200 mb-6">
                <h3 className="text-gray-900 mb-4">Your Progress</h3>
                <div className="mb-4">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600">Overall Progress</span>
                    <span className="text-gray-900">{course.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div className="bg-blue-600 h-3 rounded-full transition-all" style={{ width: `${course.progress}%` }} />
                  </div>
                </div>
                <div className="flex items-center justify-between py-3 border-t border-gray-100">
                  <span className="text-gray-600">Lessons Completed</span>
                  <span className="text-gray-900">{completedLessons}/{courseLessons.length}</span>
                </div>
              </div>
            )}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-gray-900 mb-4">This Course Includes</h3>
              <div className="space-y-3">
                {[
                  { icon: Clock, text: `${course.duration} on-demand video` },
                  { icon: FileText, text: 'Downloadable resources' },
                  { icon: Award, text: 'Certificate of completion' },
                  { icon: BookOpen, text: 'Lifetime access' },
                ].map((item, index) => (
                  <div key={index} className="flex items-center gap-3 text-gray-700">
                    <item.icon className="w-5 h-5 text-blue-600" />
                    <span>{item.text}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
