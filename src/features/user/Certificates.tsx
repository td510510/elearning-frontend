import { Award, Download, Share2, Calendar } from 'lucide-react';

export function Certificates() {
  const certificates = [
    {
      id: '1',
      courseTitle: 'Complete Web Development Bootcamp',
      instructor: 'Sarah Johnson',
      completionDate: 'December 15, 2024',
      certificateId: 'CERT-WD-2024-001',
      grade: 'A',
    },
    {
      id: '2',
      courseTitle: 'UI/UX Design Masterclass',
      instructor: 'Emma Williams',
      completionDate: 'November 20, 2024',
      certificateId: 'CERT-UX-2024-002',
      grade: 'A+',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-gray-900 mb-2">My Certificates</h1>
        <p className="text-gray-600">Your achievements and completed courses</p>
      </div>

      {certificates.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <Award className="w-24 h-24 text-gray-300 mx-auto mb-6" />
          <h2 className="text-gray-900 mb-4">No Certificates Yet</h2>
          <p className="text-gray-600 mb-8">
            Complete courses to earn certificates and showcase your achievements
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6">
          {certificates.map((cert) => (
            <div
              key={cert.id}
              className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="md:flex">
                {/* Certificate Preview */}
                <div className="md:w-2/5 bg-gradient-to-br from-blue-600 to-purple-600 p-8 flex items-center justify-center">
                  <div className="text-center text-white">
                    <Award className="w-20 h-20 mx-auto mb-4" />
                    <h3 className="text-white mb-2">Certificate of Completion</h3>
                    <p className="text-blue-100 mb-4">{cert.courseTitle}</p>
                    <div className="inline-block px-4 py-2 bg-white/20 rounded-lg">
                      <p className="text-white">Grade: {cert.grade}</p>
                    </div>
                  </div>
                </div>

                {/* Certificate Details */}
                <div className="md:w-3/5 p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-gray-900 mb-2">{cert.courseTitle}</h3>
                      <p className="text-gray-600 mb-1">Instructor: {cert.instructor}</p>
                      <div className="flex items-center gap-2 text-gray-600">
                        <Calendar className="w-4 h-4" />
                        <span>Completed: {cert.completionDate}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-600">Certificate ID</p>
                    <p className="text-gray-900">{cert.certificateId}</p>
                  </div>

                  <div className="flex gap-3">
                    <button className="flex-1 flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
                      <Download className="w-4 h-4" />
                      Download PDF
                    </button>
                    <button className="flex items-center justify-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors">
                      <Share2 className="w-4 h-4" />
                      Share
                    </button>
                  </div>

                  <p className="text-gray-600 mt-4">
                    This certificate can be verified at learnhub.com/verify/{cert.certificateId}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Certificate Info */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6">
        <h3 className="text-gray-900 mb-4">About Certificates</h3>
        <ul className="space-y-2 text-gray-700">
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Certificates are awarded upon successful completion of courses</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Each certificate includes a unique verification ID</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>Share your achievements on LinkedIn, resume, or portfolio</span>
          </li>
          <li className="flex items-start gap-2">
            <span className="text-blue-600">•</span>
            <span>All certificates are digitally signed and verifiable</span>
          </li>
        </ul>
      </div>
    </div>
  );
}
