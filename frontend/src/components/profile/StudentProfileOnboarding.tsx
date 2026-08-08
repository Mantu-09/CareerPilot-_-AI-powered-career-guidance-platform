import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  User, GraduationCap, BookOpen, Target, Heart, Wallet, MessageCircle,
  ChevronRight, ChevronLeft, Check, Sparkles, AlertCircle
} from 'lucide-react';
import { API_BASE_URL } from '../../config/apiBaseUrl';

interface OnboardingData {
  // Step 1: Personal Info
  firstName: string;
  lastName: string;
  dateOfBirth: string;
  gender: string;
  city: string;
  state: string;
  pincode: string;
  
  // Step 2: Education
  educationLevel: string;
  currentClass: string;
  board: string;
  schoolCollege: string;
  stream: string;
  percentage10th: string;
  percentage12th: string;
  graduationCgpa: string;
  graduationField: string;
  
  // Step 3: Academic Strengths
  strongSubjects: string[];
  weakSubjects: string[];
  favoriteSubjects: string[];
  learningStyle: string;
  
  // Step 4: Career Goals
  careerGoals: string;
  preferredCareers: string[];
  targetExams: string[];
  examsPreparing: string[];
  
  // Step 5: Interests & Skills
  interests: string[];
  hobbies: string[];
  technicalSkills: string[];
  softSkills: string[];
  extracurricularActivities: string[];
  
  // Step 6: Background & Financial
  category: string;
  familyIncomeRange: string;
  budgetForEducation: string;
  needScholarship: boolean;
  needEducationLoan: boolean;
  canRelocate: boolean;
  
  // Step 7: AI Guidance Preferences
  guidanceAreas: string[];
  communicationPreference: string;
  mentorshipNeeded: boolean;
}

const initialData: OnboardingData = {
  firstName: '',
  lastName: '',
  dateOfBirth: '',
  gender: '',
  city: '',
  state: '',
  pincode: '',
  educationLevel: '',
  currentClass: '',
  board: '',
  schoolCollege: '',
  stream: '',
  percentage10th: '',
  percentage12th: '',
  graduationCgpa: '',
  graduationField: '',
  strongSubjects: [],
  weakSubjects: [],
  favoriteSubjects: [],
  learningStyle: '',
  careerGoals: '',
  preferredCareers: [],
  targetExams: [],
  examsPreparing: [],
  interests: [],
  hobbies: [],
  technicalSkills: [],
  softSkills: [],
  extracurricularActivities: [],
  category: '',
  familyIncomeRange: '',
  budgetForEducation: '',
  needScholarship: false,
  needEducationLoan: false,
  canRelocate: true,
  guidanceAreas: [],
  communicationPreference: '',
  mentorshipNeeded: false,
};

const steps = [
  { id: 1, title: 'Personal Info', icon: User, description: 'Tell us about yourself' },
  { id: 2, title: 'Education', icon: GraduationCap, description: 'Your educational background' },
  { id: 3, title: 'Academics', icon: BookOpen, description: 'Subject strengths & learning style' },
  { id: 4, title: 'Career Goals', icon: Target, description: 'Your aspirations & target exams' },
  { id: 5, title: 'Skills & Interests', icon: Heart, description: 'What you love & can do' },
  { id: 6, title: 'Background', icon: Wallet, description: 'Category & financial preferences' },
  { id: 7, title: 'AI Preferences', icon: MessageCircle, description: 'How you want AI guidance' },
];

// Options for various fields
const subjects = [
  'Mathematics', 'Physics', 'Chemistry', 'Biology', 'English', 'Hindi',
  'Computer Science', 'Economics', 'Accountancy', 'Business Studies',
  'History', 'Geography', 'Political Science', 'Psychology', 'Sociology',
  'Physical Education', 'Art', 'Music'
];

const exams = [
  'JEE Main', 'JEE Advanced', 'NEET', 'CAT', 'GATE', 'UPSC',
  'CLAT', 'NDA', 'CUET', 'BITSAT', 'VITEEE', 'COMEDK',
  'NIFT', 'NID', 'UCEED', 'CA Foundation', 'GMAT', 'GRE'
];

const careers = [
  'Software Engineer', 'Doctor', 'Data Scientist', 'Civil Services',
  'Chartered Accountant', 'Lawyer', 'Designer', 'Entrepreneur',
  'Research Scientist', 'Management Consultant', 'Investment Banker',
  'Teacher/Professor', 'Architect', 'Pilot', 'Content Creator'
];

const technicalSkillsList = [
  'Programming', 'Web Development', 'Data Analysis', 'Machine Learning',
  'Graphic Design', 'Video Editing', 'Digital Marketing', 'Cloud Computing',
  'Mobile App Development', 'Database Management', 'Cybersecurity'
];

const softSkillsList = [
  'Communication', 'Leadership', 'Problem Solving', 'Teamwork',
  'Time Management', 'Critical Thinking', 'Creativity', 'Adaptability',
  'Public Speaking', 'Negotiation', 'Emotional Intelligence'
];

const interestsList = [
  'Technology', 'Science', 'Arts', 'Sports', 'Music', 'Reading',
  'Traveling', 'Photography', 'Gaming', 'Social Work', 'Environment',
  'Finance', 'Healthcare', 'Education', 'Entertainment'
];

const guidanceAreasList = [
  { value: 'career_selection', label: 'Career Path Selection' },
  { value: 'college_selection', label: 'College/University Selection' },
  { value: 'exam_preparation', label: 'Exam Preparation Strategy' },
  { value: 'skill_development', label: 'Skill Development' },
  { value: 'scholarship_info', label: 'Scholarship Information' },
  { value: 'study_abroad', label: 'Study Abroad Guidance' },
  { value: 'internship_job', label: 'Internship & Job Search' },
  { value: 'stream_selection', label: '10th/12th Stream Selection' },
];

const indianStates = [
  'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chhattisgarh',
  'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jharkhand', 'Karnataka',
  'Kerala', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya', 'Mizoram',
  'Nagaland', 'Odisha', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu',
  'Telangana', 'Tripura', 'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
  'Delhi', 'Chandigarh', 'Puducherry'
];

interface StudentProfileOnboardingProps {
  onComplete: () => void;
  onSkip?: () => void;
  initialStep?: number;
  existingData?: Partial<OnboardingData>;
}

const StudentProfileOnboarding: React.FC<StudentProfileOnboardingProps> = ({
  onComplete,
  onSkip,
  initialStep = 1,
  existingData
}) => {
  const [currentStep, setCurrentStep] = useState(initialStep);
  const [formData, setFormData] = useState<OnboardingData>({ ...initialData, ...existingData });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const updateField = (field: keyof OnboardingData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field: keyof OnboardingData, item: string) => {
    const currentArray = formData[field] as string[];
    if (currentArray.includes(item)) {
      updateField(field, currentArray.filter(i => i !== item));
    } else {
      updateField(field, [...currentArray, item]);
    }
  };

  const saveStep = async () => {
    setSaving(true);
    setError(null);
    
    try {
      const token = localStorage.getItem('token');
      
      // Prepare step data
      const stepData: Record<string, any> = {};
      
      switch (currentStep) {
        case 1:
          stepData.firstName = formData.firstName;
          stepData.lastName = formData.lastName;
          stepData.dateOfBirth = formData.dateOfBirth;
          stepData.gender = formData.gender;
          stepData.city = formData.city;
          stepData.state = formData.state;
          stepData.pincode = formData.pincode;
          break;
        case 2:
          stepData.educationLevel = formData.educationLevel;
          stepData.currentClass = formData.currentClass;
          stepData.board = formData.board;
          stepData.schoolCollege = formData.schoolCollege;
          // Stream: only relevant for 11th and above
          stepData.stream = formData.educationLevel !== '10th' ? formData.stream : '';
          // 10th %: only if 11th or above (student has completed 10th)
          if (['11th', '12th', 'graduation', 'postgraduation'].includes(formData.educationLevel)) {
            stepData.percentage10th = formData.percentage10th ? parseFloat(formData.percentage10th) : null;
          } else {
            stepData.percentage10th = null;
          }
          // 12th %: only if graduation or above (student has completed 12th)
          if (['graduation', 'postgraduation'].includes(formData.educationLevel)) {
            stepData.percentage12th = formData.percentage12th ? parseFloat(formData.percentage12th) : null;
          } else {
            stepData.percentage12th = null;
          }
          // Grad CGPA: only if postgraduation (student has completed graduation)
          if (formData.educationLevel === 'postgraduation') {
            stepData.graduationCgpa = formData.graduationCgpa ? parseFloat(formData.graduationCgpa) : null;
          } else {
            stepData.graduationCgpa = null;
          }
          stepData.graduationField = (formData.educationLevel === 'graduation' || formData.educationLevel === 'postgraduation') ? formData.graduationField : '';
          break;
        case 3:
          stepData.strongSubjects = formData.strongSubjects;
          stepData.weakSubjects = formData.weakSubjects;
          stepData.favoriteSubjects = formData.favoriteSubjects;
          stepData.learningStyle = formData.learningStyle;
          break;
        case 4:
          stepData.careerGoals = formData.careerGoals;
          stepData.preferredCareers = formData.preferredCareers;
          stepData.targetExams = formData.targetExams;
          stepData.examsPreparing = formData.examsPreparing;
          break;
        case 5:
          stepData.interests = formData.interests;
          stepData.hobbies = formData.hobbies;
          stepData.technicalSkills = formData.technicalSkills;
          stepData.softSkills = formData.softSkills;
          stepData.extracurricularActivities = formData.extracurricularActivities;
          break;
        case 6:
          stepData.category = formData.category;
          stepData.familyIncomeRange = formData.familyIncomeRange;
          stepData.budgetForEducation = formData.budgetForEducation;
          stepData.needScholarship = formData.needScholarship;
          stepData.needEducationLoan = formData.needEducationLoan;
          stepData.canRelocate = formData.canRelocate;
          break;
        case 7:
          stepData.guidanceAreas = formData.guidanceAreas;
          stepData.communicationPreference = formData.communicationPreference;
          stepData.mentorshipNeeded = formData.mentorshipNeeded;
          break;
      }
      
      const response = await fetch(`${API_BASE_URL}/api/v1/profile/onboarding/${currentStep}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(stepData)
      });
      
      const text = await response.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error('Server returned an invalid response. Please make sure the backend is running.');
      }
      
      if (!data.success) {
        throw new Error(data.message || 'Failed to save');
      }
      
      return true;
    } catch (err: any) {
      setError(err.message || 'Failed to save progress');
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handleNext = async () => {
    const saved = await saveStep();
    if (saved) {
      if (currentStep < 7) {
        setCurrentStep(prev => prev + 1);
      } else {
        onComplete();
      }
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  First Name *
                </label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => updateField('firstName', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Enter first name"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Last Name *
                </label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => updateField('lastName', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Enter last name"
                />
              </div>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Date of Birth
                </label>
                <input
                  type="date"
                  value={formData.dateOfBirth}
                  onChange={(e) => updateField('dateOfBirth', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Gender
                </label>
                <select
                  value={formData.gender}
                  onChange={(e) => updateField('gender', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Select gender</option>
                  <option value="male">Male</option>
                  <option value="female">Female</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                City
              </label>
              <input
                type="text"
                value={formData.city}
                onChange={(e) => updateField('city', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Enter your city"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  State
                </label>
                <select
                  value={formData.state}
                  onChange={(e) => updateField('state', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Select state</option>
                  {indianStates.map(state => (
                    <option key={state} value={state}>{state}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Pincode
                </label>
                <input
                  type="text"
                  value={formData.pincode}
                  onChange={(e) => updateField('pincode', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="Enter pincode"
                  maxLength={6}
                />
              </div>
            </div>
          </div>
        );
        
      case 2:
        return (
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Current Education Level
              </label>
              <select
                value={formData.educationLevel}
                onChange={(e) => updateField('educationLevel', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="">Select level</option>
                <option value="10th">Class 10th</option>
                <option value="11th">Class 11th</option>
                <option value="12th">Class 12th</option>
                <option value="graduation">Graduation</option>
                <option value="postgraduation">Post Graduation</option>
              </select>
            </div>
            
            <div className={`grid ${formData.educationLevel === '10th' ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Board/University
                </label>
                <select
                  value={formData.board}
                  onChange={(e) => updateField('board', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                >
                  <option value="">Select board</option>
                  <option value="CBSE">CBSE</option>
                  <option value="ICSE">ICSE</option>
                  <option value="State Board">State Board</option>
                  <option value="IB">IB</option>
                  <option value="Cambridge">Cambridge</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              {/* Stream: only show for 11th and above (10th students haven't chosen a stream yet) */}
              {formData.educationLevel && formData.educationLevel !== '10th' && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    Stream
                  </label>
                  <select
                    value={formData.stream}
                    onChange={(e) => updateField('stream', e.target.value)}
                    className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  >
                    <option value="">Select stream</option>
                    <option value="Science (PCM)">Science (PCM)</option>
                    <option value="Science (PCB)">Science (PCB)</option>
                    <option value="Science (PCMB)">Science (PCMB)</option>
                    <option value="Commerce">Commerce</option>
                    <option value="Arts/Humanities">Arts/Humanities</option>
                    <option value="Not Applicable">Not Applicable</option>
                  </select>
                </div>
              )}
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                School/College Name
              </label>
              <input
                type="text"
                value={formData.schoolCollege}
                onChange={(e) => updateField('schoolCollege', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="Enter school/college name"
              />
            </div>
            
            {/* Marks/CGPA fields: show only what's relevant based on education level
                - 10th: No marks (still studying, hasn't completed 10th yet)
                - 11th: 10th % only (completed 10th)
                - 12th: 10th % only (completed 10th, still studying 12th)
                - graduation: 10th % + 12th % (completed both)
                - postgraduation: 10th % + 12th % + Grad CGPA (completed all)
            */}
            {formData.educationLevel && formData.educationLevel !== '10th' && (
              <div className={`grid ${
                formData.educationLevel === 'postgraduation' ? 'grid-cols-3' :
                ['graduation'].includes(formData.educationLevel) ? 'grid-cols-2' :
                'grid-cols-1'
              } gap-4`}>
                {/* 10th % — shown for 11th, 12th, graduation, postgraduation */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    10th Percentage
                  </label>
                  <input
                    type="number"
                    value={formData.percentage10th}
                    onChange={(e) => updateField('percentage10th', e.target.value)}
                    className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    placeholder="0-100"
                    min="0"
                    max="100"
                  />
                </div>
                {/* 12th % — shown for graduation, postgraduation */}
                {(formData.educationLevel === 'graduation' || formData.educationLevel === 'postgraduation') && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      12th Percentage
                    </label>
                    <input
                      type="number"
                      value={formData.percentage12th}
                      onChange={(e) => updateField('percentage12th', e.target.value)}
                      className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="0-100"
                      min="0"
                      max="100"
                    />
                  </div>
                )}
                {/* Grad CGPA — shown for postgraduation only */}
                {formData.educationLevel === 'postgraduation' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      Graduation CGPA
                    </label>
                    <input
                      type="number"
                      value={formData.graduationCgpa}
                      onChange={(e) => updateField('graduationCgpa', e.target.value)}
                      className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      placeholder="0-10"
                      min="0"
                      max="10"
                      step="0.1"
                    />
                  </div>
                )}
              </div>
            )}
            {formData.educationLevel === '10th' && (
              <p className="text-sm text-gray-500 dark:text-gray-400 italic bg-blue-50 dark:bg-blue-900/20 px-4 py-3 rounded-lg">
                📝 Since you're currently in 10th standard, marks fields will appear once you complete your exams and update your education level.
              </p>
            )}
            
            {(formData.educationLevel === 'graduation' || formData.educationLevel === 'postgraduation') && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                  Graduation Field
                </label>
                <input
                  type="text"
                  value={formData.graduationField}
                  onChange={(e) => updateField('graduationField', e.target.value)}
                  className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  placeholder="e.g., B.Tech Computer Science, B.Com, BA English"
                />
              </div>
            )}
          </div>
        );
        
      case 3:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Strong Subjects (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {subjects.map(subject => (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => toggleArrayItem('strongSubjects', subject)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.strongSubjects.includes(subject)
                        ? 'bg-green-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Subjects You Find Challenging
              </label>
              <div className="flex flex-wrap gap-2">
                {subjects.map(subject => (
                  <button
                    key={subject}
                    type="button"
                    onClick={() => toggleArrayItem('weakSubjects', subject)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.weakSubjects.includes(subject)
                        ? 'bg-orange-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {subject}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                How do you learn best?
              </label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'visual', label: 'Visual', desc: 'Videos, diagrams, charts' },
                  { value: 'auditory', label: 'Auditory', desc: 'Lectures, podcasts, discussions' },
                  { value: 'kinesthetic', label: 'Hands-on', desc: 'Practice, experiments, activities' },
                  { value: 'reading_writing', label: 'Reading/Writing', desc: 'Books, notes, written exercises' },
                ].map(style => (
                  <button
                    key={style.value}
                    type="button"
                    onClick={() => updateField('learningStyle', style.value)}
                    className={`p-3 rounded-lg border-2 text-left transition-colors ${
                      formData.learningStyle === style.value
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <div className="font-medium text-gray-900 dark:text-white">{style.label}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{style.desc}</div>
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
        
      case 4:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Describe Your Career Goals
              </label>
              <textarea
                value={formData.careerGoals}
                onChange={(e) => updateField('careerGoals', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                placeholder="What do you want to achieve in your career? What's your dream job?"
                rows={3}
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Preferred Career Paths
              </label>
              <div className="flex flex-wrap gap-2">
                {careers.map(career => (
                  <button
                    key={career}
                    type="button"
                    onClick={() => toggleArrayItem('preferredCareers', career)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.preferredCareers.includes(career)
                        ? 'bg-purple-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {career}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Target Competitive Exams
              </label>
              <div className="flex flex-wrap gap-2">
                {exams.map(exam => (
                  <button
                    key={exam}
                    type="button"
                    onClick={() => toggleArrayItem('targetExams', exam)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.targetExams.includes(exam)
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {exam}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Currently Preparing For
              </label>
              <div className="flex flex-wrap gap-2">
                {exams.map(exam => (
                  <button
                    key={exam}
                    type="button"
                    onClick={() => toggleArrayItem('examsPreparing', exam)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.examsPreparing.includes(exam)
                        ? 'bg-cyan-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {exam}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
        
      case 5:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Your Interests
              </label>
              <div className="flex flex-wrap gap-2">
                {interestsList.map(interest => (
                  <button
                    key={interest}
                    type="button"
                    onClick={() => toggleArrayItem('interests', interest)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.interests.includes(interest)
                        ? 'bg-pink-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {interest}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Technical Skills
              </label>
              <div className="flex flex-wrap gap-2">
                {technicalSkillsList.map(skill => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleArrayItem('technicalSkills', skill)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.technicalSkills.includes(skill)
                        ? 'bg-indigo-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                Soft Skills
              </label>
              <div className="flex flex-wrap gap-2">
                {softSkillsList.map(skill => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => toggleArrayItem('softSkills', skill)}
                    className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                      formData.softSkills.includes(skill)
                        ? 'bg-teal-500 text-white'
                        : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:bg-gray-700 dark:text-gray-300'
                    }`}
                  >
                    {skill}
                  </button>
                ))}
              </div>
            </div>
          </div>
        );
        
      case 6:
        return (
          <div className="space-y-6">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Category
              </label>
              <select
                value={formData.category}
                onChange={(e) => updateField('category', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="">Select category</option>
                <option value="General">General</option>
                <option value="OBC">OBC</option>
                <option value="SC">SC</option>
                <option value="ST">ST</option>
                <option value="EWS">EWS</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Family Annual Income Range
              </label>
              <select
                value={formData.familyIncomeRange}
                onChange={(e) => updateField('familyIncomeRange', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="">Select range</option>
                <option value="below_1_lakh">Below ₹1 Lakh</option>
                <option value="1_to_3_lakh">₹1-3 Lakh</option>
                <option value="3_to_6_lakh">₹3-6 Lakh</option>
                <option value="6_to_10_lakh">₹6-10 Lakh</option>
                <option value="above_10_lakh">Above ₹10 Lakh</option>
              </select>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Budget for Education (Per Year)
              </label>
              <select
                value={formData.budgetForEducation}
                onChange={(e) => updateField('budgetForEducation', e.target.value)}
                className="w-full px-4 py-2 border dark:border-gray-700 rounded-lg focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
              >
                <option value="">Select budget</option>
                <option value="below_50k">Below ₹50,000</option>
                <option value="50k_to_2_lakh">₹50,000 - ₹2 Lakh</option>
                <option value="2_to_5_lakh">₹2 - ₹5 Lakh</option>
                <option value="5_to_10_lakh">₹5 - ₹10 Lakh</option>
                <option value="above_10_lakh">Above ₹10 Lakh</option>
              </select>
            </div>
            
            <div className="space-y-3">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.needScholarship}
                  onChange={(e) => updateField('needScholarship', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 dark:text-blue-400 focus:ring-blue-500"
                />
                <span className="text-gray-700 dark:text-gray-300">I need scholarship information</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.needEducationLoan}
                  onChange={(e) => updateField('needEducationLoan', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 dark:text-blue-400 focus:ring-blue-500"
                />
                <span className="text-gray-700 dark:text-gray-300">I may need education loan</span>
              </label>
              
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData.canRelocate}
                  onChange={(e) => updateField('canRelocate', e.target.checked)}
                  className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 dark:text-blue-400 focus:ring-blue-500"
                />
                <span className="text-gray-700 dark:text-gray-300">I can relocate to another city for education</span>
              </label>
            </div>
          </div>
        );
        
      case 7:
        return (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 p-4 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Sparkles className="h-5 w-5 text-purple-500" />
                <span className="font-medium text-gray-900 dark:text-white">AI-Powered Guidance</span>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Based on your profile, our AI will provide personalized guidance. Tell us what areas you need help with.
              </p>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                What guidance do you need? (Select all that apply)
              </label>
              <div className="grid grid-cols-2 gap-3">
                {guidanceAreasList.map(area => (
                  <button
                    key={area.value}
                    type="button"
                    onClick={() => toggleArrayItem('guidanceAreas', area.value)}
                    className={`p-3 rounded-lg border-2 text-left transition-colors ${
                      formData.guidanceAreas.includes(area.value)
                        ? 'border-purple-500 bg-purple-50 dark:bg-purple-900/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <div className="font-medium text-gray-900 dark:text-white text-sm">{area.label}</div>
                  </button>
                ))}
              </div>
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                How would you like AI to communicate with you?
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[
                  { value: 'detailed', label: 'Detailed', desc: 'In-depth explanations' },
                  { value: 'concise', label: 'Concise', desc: 'Brief & to the point' },
                  { value: 'visual', label: 'Visual', desc: 'With examples & lists' },
                ].map(pref => (
                  <button
                    key={pref.value}
                    type="button"
                    onClick={() => updateField('communicationPreference', pref.value)}
                    className={`p-3 rounded-lg border-2 text-center transition-colors ${
                      formData.communicationPreference === pref.value
                        ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/30'
                        : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:border-gray-600'
                    }`}
                  >
                    <div className="font-medium text-gray-900 dark:text-white">{pref.label}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400">{pref.desc}</div>
                  </button>
                ))}
              </div>
            </div>
            
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={formData.mentorshipNeeded}
                onChange={(e) => updateField('mentorshipNeeded', e.target.checked)}
                className="w-5 h-5 rounded border-gray-300 dark:border-gray-600 text-blue-600 dark:text-blue-400 focus:ring-blue-500"
              />
              <span className="text-gray-700 dark:text-gray-300">I would like mentorship/counseling sessions</span>
            </label>
          </div>
        );
        
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Complete Your Profile
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Help us understand you better for personalized AI guidance
          </p>
        </div>
        
        {/* Progress Steps */}
        <div className="flex items-center justify-between mb-8 overflow-x-auto pb-2">
          {steps.map((step, index) => {
            const Icon = step.icon;
            const isCompleted = currentStep > step.id;
            const isCurrent = currentStep === step.id;
            
            return (
              <React.Fragment key={step.id}>
                <div className="flex flex-col items-center min-w-[80px]">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
                      isCompleted
                        ? 'bg-green-500 text-white'
                        : isCurrent
                        ? 'bg-blue-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 dark:bg-gray-700'
                    }`}
                  >
                    {isCompleted ? <Check size={20} /> : <Icon size={20} />}
                  </div>
                  <span className={`text-xs mt-1 text-center ${
                    isCurrent ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {step.title}
                  </span>
                </div>
                {index < steps.length - 1 && (
                  <div className={`flex-1 h-1 mx-2 rounded ${
                    currentStep > step.id ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-700'
                  }`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
        
        {/* Form Card */}
        <motion.div
          key={currentStep}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg dark:shadow-gray-900/30 p-6 mb-6"
        >
          <div className="mb-6">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
              {steps[currentStep - 1].title}
            </h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {steps[currentStep - 1].description}
            </p>
          </div>
          
          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-900/30 border dark:border-gray-700 border-red-200 dark:border-red-800 rounded-lg flex items-center gap-2 text-red-700 dark:text-red-400">
              <AlertCircle size={18} />
              {error}
            </div>
          )}
          
          {renderStepContent()}
        </motion.div>
        
        {/* Navigation Buttons */}
        <div className="flex items-center justify-between">
          <button
            onClick={handleBack}
            disabled={currentStep === 1}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
              currentStep === 1
                ? 'text-gray-400 cursor-not-allowed'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 dark:bg-gray-800 dark:hover:bg-gray-700 dark:text-gray-400 dark:hover:bg-gray-800'
            }`}
          >
            <ChevronLeft size={20} />
            Previous
          </button>
          
          <div className="flex items-center gap-3">
            {onSkip && (
              <button
                onClick={onSkip}
                className="px-4 py-2 text-gray-500 dark:text-gray-400 hover:text-gray-700 dark:text-gray-400"
              >
                Skip for now
              </button>
            )}
            
            <button
              onClick={handleNext}
              disabled={saving}
              className="flex items-center gap-2 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white border-t dark:border-gray-700-transparent rounded-full animate-spin" />
                  Saving...
                </>
              ) : currentStep === 7 ? (
                <>
                  <Check size={20} />
                  Complete Profile
                </>
              ) : (
                <>
                  Save & Continue
                  <ChevronRight size={20} />
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentProfileOnboarding;
