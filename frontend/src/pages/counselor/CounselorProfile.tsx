import React, { useState } from 'react';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Award,
  GraduationCap,
  Briefcase,
  Languages,
  Globe,
  Camera,
  Save,
  Plus,
  X,
  Star,
  Clock,  CheckCircle,} from 'lucide-react';

const CounselorProfile: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'basic' | 'professional' | 'qualifications' | 'services'>('basic');

  const [profile, setProfile] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    city: '',
    state: '',
    country: 'India',
    bio: '',
    headline: '',
    languages: [] as string[],
    website: ''
  });

  const [professional, setProfessional] = useState({
    licenseNumber: '',
    licenseAuthority: '',
    licenseExpiry: '',
    experience: '',
    specializations: [] as string[],
    approaches: [] as string[],
    targetAudience: [] as string[]
  });

  const [qualifications] = useState<Array<{ id: number; degree: string; institution: string; year: string; verified: boolean }>>([]);

  const [certifications] = useState<Array<{ id: number; name: string; issuer: string; year: string; verified: boolean }>>([]);

  const [services] = useState<Array<{ id: number; name: string; duration: number; price: number; active: boolean }>>([]);

  const allSpecializations = [
    'Career Counseling', 'Academic Guidance', 'Life Coaching', 'Mental Health Counseling',
    'Stress Management', 'Relationship Counseling', 'Adolescent Counseling', 'Family Therapy',
    'Workplace Issues', 'Personal Development'
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-800 dark:text-gray-100">My Profile</h1>
          <p className="text-gray-500 dark:text-gray-400 mt-1">Manage your professional profile</p>
        </div>
        <button className="inline-flex items-center px-5 py-2.5 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors shadow-sm">
          <Save className="w-5 h-5 mr-2" />
          Save Changes
        </button>
      </div>

      {/* Profile Card */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700 p-6">
        <div className="flex flex-col md:flex-row gap-6">
          <div className="flex flex-col items-center">
            <div className="relative">
              <div className="w-32 h-32 bg-gradient-to-br from-teal-400 to-cyan-500 rounded-2xl flex items-center justify-center text-white text-4xl font-bold">
                MK
              </div>
              <button className="absolute bottom-0 right-0 w-10 h-10 bg-white dark:bg-gray-800 rounded-full shadow-lg dark:shadow-gray-900/30 flex items-center justify-center hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700 transition-colors">
                <Camera className="w-5 h-5 text-gray-600 dark:text-gray-300" />
              </button>
            </div>
            <div className="mt-4 flex items-center space-x-1">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-green-600 dark:text-green-400">Verified</span>
            </div>
          </div>
          <div className="flex-1">
            <h2 className="text-xl font-bold text-gray-800 dark:text-gray-100">{profile.firstName} {profile.lastName}</h2>
            <p className="text-teal-600 dark:text-teal-400 font-medium">{profile.headline}</p>
            <div className="flex items-center space-x-4 mt-3 text-sm text-gray-500 dark:text-gray-400">
              <span className="flex items-center">
                <MapPin className="w-4 h-4 mr-1" />
                {profile.city}, {profile.state}
              </span>
              <span className="flex items-center">
                <Briefcase className="w-4 h-4 mr-1" />
                {professional.experience} years exp.
              </span>
              <span className="flex items-center">
                <Star className="w-4 h-4 mr-1 text-amber-500" />
                4.9 (86 reviews)
              </span>
            </div>
            <div className="flex flex-wrap gap-2 mt-4">
              {professional.specializations.slice(0, 4).map((spec, idx) => (
                <span key={idx} className="px-3 py-1 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-full text-sm">
                  {spec}
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border dark:border-gray-700 border-gray-100 dark:border-gray-700">
        <div className="border-b dark:border-gray-700 border-gray-100 dark:border-gray-700">
          <nav className="flex overflow-x-auto">
            {[
              { id: 'basic', label: 'Basic Info', icon: User },
              { id: 'professional', label: 'Professional', icon: Briefcase },
              { id: 'qualifications', label: 'Qualifications', icon: GraduationCap },
              { id: 'services', label: 'Services', icon: Clock }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center px-6 py-4 border-b dark:border-gray-700-2 whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'border-teal-500 text-teal-600 dark:text-teal-400'
                    : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-300'
                }`}
              >
                <tab.icon className="w-5 h-5 mr-2" />
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="p-6">
          {/* Basic Info */}
          {activeTab === 'basic' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">First Name</label>
                  <input
                    type="text"
                    value={profile.firstName}
                    onChange={(e) => setProfile({...profile, firstName: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Last Name</label>
                  <input
                    type="text"
                    value={profile.lastName}
                    onChange={(e) => setProfile({...profile, lastName: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Professional Headline</label>
                <input
                  type="text"
                  value={profile.headline}
                  onChange={(e) => setProfile({...profile, headline: e.target.value})}
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Bio</label>
                <textarea
                  rows={4}
                  value={profile.bio}
                  onChange={(e) => setProfile({...profile, bio: e.target.value})}
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{profile.bio.length}/500 characters</p>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Mail className="w-4 h-4 inline mr-1" /> Email
                  </label>
                  <input
                    type="email"
                    value={profile.email}
                    onChange={(e) => setProfile({...profile, email: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    <Phone className="w-4 h-4 inline mr-1" /> Phone
                  </label>
                  <input
                    type="tel"
                    value={profile.phone}
                    onChange={(e) => setProfile({...profile, phone: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">City</label>
                  <input
                    type="text"
                    value={profile.city}
                    onChange={(e) => setProfile({...profile, city: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">State</label>
                  <input
                    type="text"
                    value={profile.state}
                    onChange={(e) => setProfile({...profile, state: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Country</label>
                  <input
                    type="text"
                    value={profile.country}
                    onChange={(e) => setProfile({...profile, country: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Languages className="w-4 h-4 inline mr-1" /> Languages
                </label>
                <div className="flex flex-wrap gap-2">
                  {profile.languages.map((lang, idx) => (
                    <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-lg text-sm">
                      {lang}
                      <button className="ml-2 text-gray-400 dark:text-gray-500 dark:text-gray-400 hover:text-red-500">
                        <X className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                  <button className="inline-flex items-center px-3 py-1.5 border dark:border-gray-700 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:border-teal-500 hover:text-teal-500">
                    <Plus className="w-4 h-4 mr-1" /> Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  <Globe className="w-4 h-4 inline mr-1" /> Website
                </label>
                <input
                  type="url"
                  value={profile.website}
                  onChange={(e) => setProfile({...profile, website: e.target.value})}
                  className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                />
              </div>
            </div>
          )}

          {/* Professional */}
          {activeTab === 'professional' && (
            <div className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">License Number</label>
                  <input
                    type="text"
                    value={professional.licenseNumber}
                    onChange={(e) => setProfessional({...professional, licenseNumber: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Licensing Authority</label>
                  <input
                    type="text"
                    value={professional.licenseAuthority}
                    onChange={(e) => setProfessional({...professional, licenseAuthority: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">License Expiry</label>
                  <input
                    type="date"
                    value={professional.licenseExpiry}
                    onChange={(e) => setProfessional({...professional, licenseExpiry: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Years of Experience</label>
                  <input
                    type="number"
                    value={professional.experience}
                    onChange={(e) => setProfessional({...professional, experience: e.target.value})}
                    className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Specializations</label>
                <div className="flex flex-wrap gap-2 mb-3">
                  {professional.specializations.map((spec, idx) => (
                    <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-teal-50 dark:bg-teal-900/30 text-teal-700 dark:text-teal-300 rounded-lg text-sm">
                      {spec}
                      <button className="ml-2 text-teal-400 hover:text-red-500">
                        <X className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                </div>
                <select className="w-full px-4 py-2.5 border dark:border-gray-700 border-gray-200 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500">
                  <option value="">Add specialization...</option>
                  {allSpecializations.filter(s => !professional.specializations.includes(s)).map((spec, idx) => (
                    <option key={idx} value={spec}>{spec}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Therapeutic Approaches</label>
                <div className="flex flex-wrap gap-2">
                  {professional.approaches.map((approach, idx) => (
                    <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-cyan-50 dark:bg-cyan-900/30 text-cyan-700 dark:text-cyan-300 rounded-lg text-sm">
                      {approach}
                      <button className="ml-2 text-cyan-400 hover:text-red-500">
                        <X className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                  <button className="inline-flex items-center px-3 py-1.5 border dark:border-gray-700 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:border-teal-500 hover:text-teal-500">
                    <Plus className="w-4 h-4 mr-1" /> Add
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Target Audience</label>
                <div className="flex flex-wrap gap-2">
                  {professional.targetAudience.map((audience, idx) => (
                    <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 rounded-lg text-sm">
                      {audience}
                      <button className="ml-2 text-blue-400 hover:text-red-500">
                        <X className="w-4 h-4" />
                      </button>
                    </span>
                  ))}
                  <button className="inline-flex items-center px-3 py-1.5 border dark:border-gray-700 border-dashed border-gray-300 dark:border-gray-600 rounded-lg text-sm text-gray-500 dark:text-gray-400 hover:border-teal-500 hover:text-teal-500">
                    <Plus className="w-4 h-4 mr-1" /> Add
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Qualifications */}
          {activeTab === 'qualifications' && (
            <div className="space-y-6">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">Education</h3>
                  <button className="inline-flex items-center px-3 py-1.5 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30 dark:bg-teal-900/30 rounded-lg transition-colors">
                    <Plus className="w-4 h-4 mr-1" /> Add Education
                  </button>
                </div>
                <div className="space-y-3">
                  {qualifications.map((qual) => (
                    <div key={qual.id} className="flex items-start justify-between p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-teal-100 dark:bg-teal-900/40 rounded-lg flex items-center justify-center">
                          <GraduationCap className="w-5 h-5 text-teal-600 dark:text-teal-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 dark:text-gray-100">{qual.degree}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{qual.institution}</p>
                          <p className="text-xs text-gray-400">{qual.year}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {qual.verified && (
                          <span className="inline-flex items-center px-2 py-1 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full">
                            <CheckCircle className="w-3 h-3 mr-1" /> Verified
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-800 dark:text-gray-100">Certifications</h3>
                  <button className="inline-flex items-center px-3 py-1.5 text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-900/30 dark:bg-teal-900/30 rounded-lg transition-colors">
                    <Plus className="w-4 h-4 mr-1" /> Add Certification
                  </button>
                </div>
                <div className="space-y-3">
                  {certifications.map((cert) => (
                    <div key={cert.id} className="flex items-start justify-between p-4 border dark:border-gray-700 border-gray-100 dark:border-gray-700 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 dark:bg-gray-900 dark:hover:bg-gray-700">
                      <div className="flex items-start space-x-3">
                        <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/40 rounded-lg flex items-center justify-center">
                          <Award className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                        </div>
                        <div>
                          <p className="font-medium text-gray-800 dark:text-gray-100">{cert.name}</p>
                          <p className="text-sm text-gray-500 dark:text-gray-400">{cert.issuer}</p>
                          <p className="text-xs text-gray-400">{cert.year}</p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {cert.verified && (
                          <span className="inline-flex items-center px-2 py-1 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs rounded-full">
                            <CheckCircle className="w-3 h-3 mr-1" /> Verified
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Services */}
          {activeTab === 'services' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-800 dark:text-gray-100">Your Services</h3>
                <button className="inline-flex items-center px-4 py-2 bg-gradient-to-r from-teal-500 to-cyan-500 text-white rounded-lg hover:from-teal-600 hover:to-cyan-600 transition-colors">
                  <Plus className="w-4 h-4 mr-2" /> Add Service
                </button>
              </div>

              <div className="space-y-3">
                {services.map((service) => (
                  <div key={service.id} className={`p-4 border dark:border-gray-700 rounded-lg ${service.active ? 'border-gray-100 dark:border-gray-700' : 'border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900'}`}>
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center space-x-2">
                          <h4 className="font-medium text-gray-800 dark:text-gray-100">{service.name}</h4>
                          {!service.active && (
                            <span className="px-2 py-0.5 bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 text-xs rounded">Inactive</span>
                          )}
                        </div>
                        <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500 dark:text-gray-400">
                          <span className="flex items-center">
                            <Clock className="w-4 h-4 mr-1" />
                            {service.duration} mins
                          </span>
                          <span className="font-semibold text-teal-600 dark:text-teal-400">₹{service.price}</span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <label className="relative inline-flex items-center cursor-pointer">
                          <input type="checkbox" checked={service.active} className="sr-only peer" readOnly />
                          <div className="w-11 h-6 bg-gray-200 dark:bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-teal-300 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white dark:bg-gray-800 after:border-gray-300 dark:border-gray-600 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-teal-500"></div>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CounselorProfile;
