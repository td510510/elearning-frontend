import { Mail, Calendar, Award, BookOpen, Clock, Edit } from 'lucide-react';
import { courses } from '@/data/mockData';

export function Profile() {
  const enrolledCourses = courses.filter(c => c.isEnrolled);
  const completedCourses = 2;
  const totalHours = 127;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
          <div className="w-24 h-24 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
            <span className="text-white">AS</span>
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-gray-900">Alex Smith</h1>
              <button className="p-2 hover:bg-gray-100 rounded-lg transition-colors">
                <Edit className="w-5 h-5 text-gray-600" />
              </button>
            </div>
            <div className="space-y-2 text-gray-600">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4" />
                <span>alex.smith@example.com</span>
              </div>
              <div className="flex items-center gap-2">
                <Calendar className="w-4 h-4" />
                <span>Joined January 2024</span>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <BookOpen className="w-6 h-6 text-blue-600" />
            </div>
            <div>
              <p className="text-gray-600">Enrolled Courses</p>
              <p className="text-gray-900">{enrolledCourses.length}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <Award className="w-6 h-6 text-green-600" />
            </div>
            <div>
              <p className="text-gray-600">Completed</p>
              <p className="text-gray-900">{completedCourses}</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center gap-4 mb-3">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <p className="text-gray-600">Learning Hours</p>
              <p className="text-gray-900">{totalHours}h</p>
            </div>
          </div>
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <h2 className="text-gray-900 mb-6">My Courses</h2>
        <div className="space-y-4">
          {enrolledCourses.map(course => (
            <div key={course.id} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-start gap-4">
                <img src={course.thumbnail} alt={course.title} className="w-32 h-20 object-cover rounded-lg" />
                <div className="flex-1">
                  <h3 className="text-gray-900 mb-1">{course.title}</h3>
                  <p className="text-gray-600 mb-3">by {course.instructor}</p>
                  <div className="flex items-center justify-between">
                    <div className="flex-1 max-w-md">
                      <div className="flex justify-between mb-1">
                        <span className="text-gray-600">Progress</span>
                        <span className="text-gray-900">{course.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full transition-all" style={{ width: `${course.progress}%` }} />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h2 className="text-gray-900 mb-6">Certificates</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="border-2 border-gray-200 rounded-lg p-6 bg-gradient-to-br from-blue-50 to-purple-50">
            <Award className="w-12 h-12 text-blue-600 mb-3" />
            <h3 className="text-gray-900 mb-2">Web Development</h3>
            <p className="text-gray-600 mb-3">Completed December 2024</p>
            <button className="text-blue-600 hover:text-blue-700">View Certificate</button>
          </div>
          <div className="border-2 border-gray-200 rounded-lg p-6 bg-gradient-to-br from-green-50 to-blue-50">
            <Award className="w-12 h-12 text-green-600 mb-3" />
            <h3 className="text-gray-900 mb-2">UI/UX Design</h3>
            <p className="text-gray-600 mb-3">Completed November 2024</p>
            <button className="text-blue-600 hover:text-blue-700">View Certificate</button>
          </div>
        </div>
      </div>
    </div>
  );
}
