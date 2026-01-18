import React, { useState } from 'react';
import {
  User,
  Camera,
  Mail,
  Phone,
  MapPin,
  Calendar,
  GraduationCap,
  BookOpen,
  Award,
  Clock,
  Star,
  Video,
  Plus,
  X,
  Edit2,
  Check,
  Upload,
  Linkedin,
  Globe
} from 'lucide-react';

// Mock data
const mockProfile = {
  id: 'TCH001',
  name: 'Dr. Ankit Sharma',
  email: 'ankit.sharma@example.com',
  phone: '+91 98765 43210',
  avatar: null,
  coverPhoto: null,
  headline: 'Mathematics & Physics Expert | IIT Delhi | 8+ Years Experience',
  bio: 'Passionate educator with 8+ years of experience teaching Mathematics and Physics to students preparing for JEE, NEET, and board exams. My teaching philosophy focuses on building strong conceptual foundations and developing problem-solving skills.',
  location: 'New Delhi, India',
  languages: ['English', 'Hindi'],
  dateOfBirth: '1990-05-15',
  gender: 'Male',
  website: 'www.ankitsharma.com',
  linkedin: 'linkedin.com/in/ankitsharma',
  subjects: [
    { name: 'Mathematics', level: 'Expert', experience: '8 years' },
    { name: 'Physics', level: 'Advanced', experience: '6 years' },
    { name: 'Chemistry', level: 'Intermediate', experience: '3 years' },
  ],
  education: [
    { degree: 'Ph.D. in Mathematics', institution: 'IIT Delhi', year: '2018' },
    { degree: 'M.Sc. in Mathematics', institution: 'Delhi University', year: '2014' },
    { degree: 'B.Sc. in Mathematics', institution: 'Delhi University', year: '2012' },
  ],
  certifications: [
    { name: 'Advanced Teaching Certification', issuer: 'NCERT', year: '2020' },
    { name: 'Online Teaching Specialist', issuer: 'Coursera', year: '2021' },
  ],
  experience: [
    { role: 'Senior Mathematics Faculty', organization: 'ABC Coaching Institute', duration: '2018-Present' },
    { role: 'Assistant Professor', organization: 'XYZ College', duration: '2015-2018' },
  ],
  teachingModes: ['online', 'offline'],
  hourlyRate: 800,
  rating: 4.8,
  totalReviews: 156,
  totalStudents: 45,
  totalSessions: 128,
  availability: {
    Monday: ['09:00-12:00', '16:00-20:00'],
    Tuesday: ['09:00-12:00', '16:00-20:00'],
    Wednesday: ['09:00-12:00', '16:00-20:00'],
    Thursday: ['09:00-12:00', '16:00-20:00'],
    Friday: ['09:00-12:00', '16:00-20:00'],
    Saturday: ['10:00-14:00'],
    Sunday: [],
  },
  verificationStatus: 'verified',
  joinedAt: '2023-06-15',
};

const TeacherProfile: React.FC = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('about');
  const [showAddModal, setShowAddModal] = useState(false);
  const [addModalType, setAddModalType] = useState<'education' | 'certification' | 'experience' | 'subject' | null>(null);

  const handleAddClick = (type: 'education' | 'certification' | 'experience' | 'subject') => {
    setAddModalType(type);
    setShowAddModal(true);
  };

  return (
    <div className="space-y-6">
      {/* Cover & Profile Header */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Cover Photo */}
        <div className="h-48 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 relative">
          <button className="absolute top-4 right-4 p-2 bg-black/30 text-white rounded-lg hover:bg-black/50">
            <Camera size={20} />
          </button>
        </div>
        
        {/* Profile Info */}
        <div className="px-6 pb-6">
          <div className="flex flex-col md:flex-row md:items-end gap-4 -mt-16 relative z-10">
            <div className="relative">
              <div className="w-32 h-32 rounded-xl bg-indigo-100 border-4 border-white shadow-lg flex items-center justify-center">
                <User className="w-16 h-16 text-indigo-600" />
              </div>
              <button className="absolute bottom-2 right-2 p-2 bg-indigo-600 text-white rounded-full hover:bg-indigo-700 shadow-lg">
                <Camera size={16} />
              </button>
            </div>
            
            <div className="flex-1 md:pb-2">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h1 className="text-2xl font-bold text-gray-800">{mockProfile.name}</h1>
                    {mockProfile.verificationStatus === 'verified' && (
                      <span className="p-1 bg-green-100 rounded-full">
                        <Check className="w-4 h-4 text-green-600" />
                      </span>
                    )}
                  </div>
                  <p className="text-gray-500 mt-1">{mockProfile.headline}</p>
                </div>
                <button 
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center gap-2 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
                >
                  <Edit2 size={18} />
                  Edit Profile
                </button>
              </div>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="flex flex-wrap gap-4 mt-6 pt-6 border-t border-gray-100">
            <div className="flex items-center gap-2">
              <Star className="w-5 h-5 text-yellow-500 fill-current" />
              <span className="font-semibold text-gray-800">{mockProfile.rating}</span>
              <span className="text-gray-500">({mockProfile.totalReviews} reviews)</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <User className="w-5 h-5 text-gray-400" />
              <span>{mockProfile.totalStudents} students</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-5 h-5 text-gray-400" />
              <span>{mockProfile.totalSessions} sessions</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <MapPin className="w-5 h-5 text-gray-400" />
              <span>{mockProfile.location}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm">
        <div className="flex overflow-x-auto border-b border-gray-100">
          {['about', 'subjects', 'education', 'experience'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-4 text-sm font-medium capitalize whitespace-nowrap transition-colors ${
                activeTab === tab
                  ? 'text-indigo-600 border-b-2 border-indigo-600'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="p-6">
          {/* About Tab */}
          {activeTab === 'about' && (
            <div className="space-y-6">
              {/* Bio */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">About Me</h3>
                <p className="text-gray-600 leading-relaxed">{mockProfile.bio}</p>
              </div>

              {/* Contact Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Contact Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <Mail className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-800">{mockProfile.email}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <Phone className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Phone</p>
                      <p className="font-medium text-gray-800">{mockProfile.phone}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <Globe className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">Website</p>
                      <p className="font-medium text-gray-800">{mockProfile.website}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 p-4 bg-gray-50 rounded-xl">
                    <Linkedin className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="text-sm text-gray-500">LinkedIn</p>
                      <p className="font-medium text-gray-800">{mockProfile.linkedin}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Teaching Info */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Teaching Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="p-4 bg-indigo-50 rounded-xl">
                    <div className="flex items-center gap-2 text-indigo-600 mb-2">
                      <Clock className="w-5 h-5" />
                      <span className="font-medium">Hourly Rate</span>
                    </div>
                    <p className="text-2xl font-bold text-gray-800">₹{mockProfile.hourlyRate}/hr</p>
                  </div>
                  <div className="p-4 bg-green-50 rounded-xl">
                    <div className="flex items-center gap-2 text-green-600 mb-2">
                      <Video className="w-5 h-5" />
                      <span className="font-medium">Teaching Modes</span>
                    </div>
                    <div className="flex gap-2">
                      {mockProfile.teachingModes.map((mode) => (
                        <span key={mode} className="px-3 py-1 bg-white rounded-full text-sm capitalize text-gray-700">
                          {mode}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="p-4 bg-purple-50 rounded-xl">
                    <div className="flex items-center gap-2 text-purple-600 mb-2">
                      <Globe className="w-5 h-5" />
                      <span className="font-medium">Languages</span>
                    </div>
                    <div className="flex gap-2">
                      {mockProfile.languages.map((lang) => (
                        <span key={lang} className="px-3 py-1 bg-white rounded-full text-sm text-gray-700">
                          {lang}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Subjects Tab */}
          {activeTab === 'subjects' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Subjects I Teach</h3>
                <button 
                  onClick={() => handleAddClick('subject')}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800"
                >
                  <Plus size={18} />
                  Add Subject
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {mockProfile.subjects.map((subject, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-xl hover:border-indigo-200 hover:bg-indigo-50/30 transition-colors">
                    <div className="flex items-center gap-3 mb-3">
                      <div className="p-2 bg-indigo-100 rounded-lg">
                        <BookOpen className="w-5 h-5 text-indigo-600" />
                      </div>
                      <h4 className="font-semibold text-gray-800">{subject.name}</h4>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className={`px-2 py-0.5 rounded-full ${
                        subject.level === 'Expert' ? 'bg-green-100 text-green-700' :
                        subject.level === 'Advanced' ? 'bg-blue-100 text-blue-700' :
                        'bg-yellow-100 text-yellow-700'
                      }`}>
                        {subject.level}
                      </span>
                      <span className="text-gray-500">{subject.experience}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Education Tab */}
          {activeTab === 'education' && (
            <div className="space-y-6">
              {/* Education */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Education</h3>
                  <button 
                    onClick={() => handleAddClick('education')}
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800"
                  >
                    <Plus size={18} />
                    Add Education
                  </button>
                </div>
                <div className="space-y-4">
                  {mockProfile.education.map((edu, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                      <div className="p-3 bg-indigo-100 rounded-lg">
                        <GraduationCap className="w-6 h-6 text-indigo-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">{edu.degree}</h4>
                        <p className="text-gray-600">{edu.institution}</p>
                        <p className="text-sm text-gray-500">{edu.year}</p>
                      </div>
                      <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                        <Edit2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Certifications */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Certifications</h3>
                  <button 
                    onClick={() => handleAddClick('certification')}
                    className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800"
                  >
                    <Plus size={18} />
                    Add Certification
                  </button>
                </div>
                <div className="space-y-4">
                  {mockProfile.certifications.map((cert, index) => (
                    <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                      <div className="p-3 bg-yellow-100 rounded-lg">
                        <Award className="w-6 h-6 text-yellow-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-800">{cert.name}</h4>
                        <p className="text-gray-600">{cert.issuer}</p>
                        <p className="text-sm text-gray-500">{cert.year}</p>
                      </div>
                      <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                        <Edit2 size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Experience Tab */}
          {activeTab === 'experience' && (
            <div>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-gray-800">Work Experience</h3>
                <button 
                  onClick={() => handleAddClick('experience')}
                  className="flex items-center gap-2 text-indigo-600 hover:text-indigo-800"
                >
                  <Plus size={18} />
                  Add Experience
                </button>
              </div>
              <div className="space-y-4">
                {mockProfile.experience.map((exp, index) => (
                  <div key={index} className="flex items-start gap-4 p-4 bg-gray-50 rounded-xl">
                    <div className="p-3 bg-green-100 rounded-lg">
                      <BookOpen className="w-6 h-6 text-green-600" />
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-gray-800">{exp.role}</h4>
                      <p className="text-gray-600">{exp.organization}</p>
                      <p className="text-sm text-gray-500">{exp.duration}</p>
                    </div>
                    <button className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg">
                      <Edit2 size={16} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && addModalType && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl w-full max-w-md">
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-800 capitalize">
                Add {addModalType}
              </h2>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-gray-100 rounded-lg">
                <X size={20} />
              </button>
            </div>
            <div className="p-6 space-y-4">
              {addModalType === 'education' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Degree</label>
                    <input
                      type="text"
                      placeholder="e.g., B.Sc. in Mathematics"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Institution</label>
                    <input
                      type="text"
                      placeholder="e.g., Delhi University"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                    <input
                      type="text"
                      placeholder="e.g., 2020"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}
              {addModalType === 'certification' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Certification Name</label>
                    <input
                      type="text"
                      placeholder="e.g., Teaching Excellence Award"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Issuing Organization</label>
                    <input
                      type="text"
                      placeholder="e.g., NCERT"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Year</label>
                    <input
                      type="text"
                      placeholder="e.g., 2021"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}
              {addModalType === 'experience' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Role</label>
                    <input
                      type="text"
                      placeholder="e.g., Senior Faculty"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Organization</label>
                    <input
                      type="text"
                      placeholder="e.g., ABC Coaching Center"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Duration</label>
                    <input
                      type="text"
                      placeholder="e.g., 2018-2022"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}
              {addModalType === 'subject' && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Subject</label>
                    <input
                      type="text"
                      placeholder="e.g., Mathematics"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Expertise Level</label>
                    <select className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white">
                      <option>Beginner</option>
                      <option>Intermediate</option>
                      <option>Advanced</option>
                      <option>Expert</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">Years of Experience</label>
                    <input
                      type="text"
                      placeholder="e.g., 5 years"
                      className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </>
              )}
            </div>
            <div className="p-6 border-t border-gray-100 flex gap-3">
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 border border-gray-200 rounded-lg text-gray-600 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button 
                onClick={() => setShowAddModal(false)}
                className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Add
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TeacherProfile;
