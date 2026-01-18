import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';

// ============================================
// RentMate - Profile Creation/Edit Page
// Multi-step form for roommate profile setup
// ============================================

// Types
interface ProfileFormData {
  // Basic Info
  display_name: string;
  age: number;
  gender: 'male' | 'female' | 'non_binary' | 'prefer_not_to_say';
  occupation: 'student' | 'working_professional' | 'freelancer' | 'business_owner' | 'other';
  institution_or_company: string;
  
  // Location & Budget
  preferred_cities: string[];
  preferred_localities: string[];
  budget_min: number;
  budget_max: number;
  move_in_date: string;
  stay_duration: 'short_term' | 'long_term' | 'flexible';
  
  // Lifestyle
  sleep_schedule: 'early_bird' | 'night_owl' | 'flexible';
  wake_up_time: string;
  sleep_time: string;
  work_from_home: boolean;
  
  // Habits
  cleanliness_level: number;
  noise_tolerance: number;
  guest_frequency: 'never' | 'rarely' | 'sometimes' | 'frequently';
  party_habits: 'never' | 'occasionally' | 'weekends' | 'frequently';
  
  // Food & Kitchen
  food_preference: 'vegetarian' | 'non_vegetarian' | 'vegan' | 'eggetarian' | 'no_preference';
  cooking_frequency: 'daily' | 'few_times_week' | 'rarely' | 'never';
  shared_groceries: boolean;
  
  // Smoking & Drinking
  smoking: 'never' | 'outside_only' | 'sometimes' | 'regularly';
  drinking: 'never' | 'socially' | 'regularly';
  
  // Pets
  has_pets: boolean;
  pet_type: string;
  pet_friendly: boolean;
  
  // Personality
  personality_type: 'introvert' | 'extrovert' | 'ambivert';
  social_level: number;
  
  // Additional
  ac_preference: boolean;
  room_temperature: 'cold' | 'moderate' | 'warm';
  
  // Bio & Interests
  bio: string;
  interests: string[];
  languages: string[];
  
  // Looking For
  looking_for_gender: 'male' | 'female' | 'any' | 'same_gender';
}

type Step = {
  id: number;
  title: string;
  description: string;
};

const steps: Step[] = [
  { id: 1, title: 'Basic Info', description: 'Tell us about yourself' },
  { id: 2, title: 'Location & Budget', description: 'Where are you looking?' },
  { id: 3, title: 'Lifestyle', description: 'Your daily routine' },
  { id: 4, title: 'Habits', description: 'Living preferences' },
  { id: 5, title: 'Food & More', description: 'Kitchen & lifestyle' },
  { id: 6, title: 'Personality', description: 'Social preferences' },
  { id: 7, title: 'About You', description: 'Bio & interests' },
];

// Icons
const CheckIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const ArrowLeftIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
  </svg>
);

const ArrowRightIcon = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3" />
  </svg>
);

// City Options
const cityOptions = [
  'Delhi', 'Mumbai', 'Bangalore', 'Hyderabad', 'Chennai', 'Kolkata', 
  'Pune', 'Ahmedabad', 'Jaipur', 'Lucknow', 'Noida', 'Gurgaon'
];

// Interest Options
const interestOptions = [
  'Reading', 'Gaming', 'Music', 'Sports', 'Cooking', 'Travel', 
  'Photography', 'Fitness', 'Movies', 'Art', 'Dancing', 'Yoga',
  'Coding', 'Writing', 'Gardening', 'Pets', 'Meditation', 'Fashion'
];

// Language Options
const languageOptions = [
  'English', 'Hindi', 'Tamil', 'Telugu', 'Kannada', 'Malayalam',
  'Bengali', 'Marathi', 'Gujarati', 'Punjabi', 'Odia', 'Assamese'
];

// Slider Component
const RangeSlider: React.FC<{
  value: number;
  onChange: (value: number) => void;
  min: number;
  max: number;
  step?: number;
  labels?: string[];
}> = ({ value, onChange, min, max, step = 1, labels }) => {
  return (
    <div className="w-full">
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label="Range slider"
        className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-purple-600"
      />
      {labels && (
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          {labels.map((label, i) => (
            <span key={i}>{label}</span>
          ))}
        </div>
      )}
    </div>
  );
};

// Toggle Switch Component
const ToggleSwitch: React.FC<{
  enabled: boolean;
  onChange: (enabled: boolean) => void;
  label: string;
}> = ({ enabled, onChange, label }) => (
  <label className="flex items-center justify-between cursor-pointer">
    <span className="text-gray-700">{label}</span>
    <div className="relative">
      <input
        type="checkbox"
        className="sr-only"
        checked={enabled}
        onChange={(e) => onChange(e.target.checked)}
      />
      <div className={`w-11 h-6 rounded-full transition-colors ${enabled ? 'bg-purple-600' : 'bg-gray-300'}`}>
        <div className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${enabled ? 'translate-x-5' : ''}`} />
      </div>
    </div>
  </label>
);

// Option Button Component
const OptionButton: React.FC<{
  selected: boolean;
  onClick: () => void;
  children: React.ReactNode;
  icon?: string;
}> = ({ selected, onClick, children, icon }) => (
  <button
    type="button"
    onClick={onClick}
    className={`px-4 py-3 rounded-xl border-2 transition-all flex items-center gap-2 ${
      selected 
        ? 'border-purple-500 bg-purple-50 text-purple-700' 
        : 'border-gray-200 bg-white text-gray-700 hover:border-gray-300'
    }`}
  >
    {icon && <span>{icon}</span>}
    {children}
  </button>
);

// Multi-Select Chip Component
const ChipSelector: React.FC<{
  options: string[];
  selected: string[];
  onChange: (selected: string[]) => void;
  maxSelect?: number;
}> = ({ options, selected, onChange, maxSelect }) => {
  const toggleOption = (option: string) => {
    if (selected.includes(option)) {
      onChange(selected.filter(s => s !== option));
    } else if (!maxSelect || selected.length < maxSelect) {
      onChange([...selected, option]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map(option => (
        <button
          key={option}
          type="button"
          onClick={() => toggleOption(option)}
          className={`px-3 py-1.5 rounded-full text-sm transition-all ${
            selected.includes(option)
              ? 'bg-purple-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {option}
        </button>
      ))}
    </div>
  );
};

const RentMateProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [formData, setFormData] = useState<ProfileFormData>({
    display_name: '',
    age: 22,
    gender: 'prefer_not_to_say',
    occupation: 'student',
    institution_or_company: '',
    preferred_cities: [],
    preferred_localities: [],
    budget_min: 5000,
    budget_max: 15000,
    move_in_date: '',
    stay_duration: 'flexible',
    sleep_schedule: 'flexible',
    wake_up_time: '07:00',
    sleep_time: '23:00',
    work_from_home: false,
    cleanliness_level: 3,
    noise_tolerance: 3,
    guest_frequency: 'sometimes',
    party_habits: 'occasionally',
    food_preference: 'no_preference',
    cooking_frequency: 'few_times_week',
    shared_groceries: true,
    smoking: 'never',
    drinking: 'socially',
    has_pets: false,
    pet_type: '',
    pet_friendly: true,
    personality_type: 'ambivert',
    social_level: 3,
    ac_preference: true,
    room_temperature: 'moderate',
    bio: '',
    interests: [],
    languages: [],
    looking_for_gender: 'any'
  });

  const updateFormData = (field: keyof ProfileFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleNext = () => {
    if (currentStep < steps.length) {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSubmit = async () => {
    setIsSubmitting(true);
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1500));
    navigate('/accommodation/rentmate');
  };

  // Progress percentage
  const progress = (currentStep / steps.length) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-50">
        <div className="max-w-lg mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <button
              onClick={() => currentStep === 1 ? navigate(-1) : handleBack()}
              className="text-gray-600 hover:text-gray-800"
              aria-label={currentStep === 1 ? 'Go back' : 'Previous step'}
            >
              <ArrowLeftIcon />
            </button>
            <h1 className="text-lg font-semibold text-gray-800">
              {steps[currentStep - 1].title}
            </h1>
            <span className="text-sm text-gray-500">
              {currentStep}/{steps.length}
            </span>
          </div>
          
          {/* Progress Bar */}
          <div className="mt-3 h-1.5 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-purple-500 to-pink-500 rounded-full"
              animate={{ width: `${progress}%` }}
              transition={{ duration: 0.3 }}
            />
          </div>
        </div>
      </header>

      {/* Step Indicators */}
      <div className="max-w-lg mx-auto px-4 py-4">
        <div className="flex justify-between">
          {steps.map((step, index) => (
            <div
              key={step.id}
              className={`flex flex-col items-center ${index + 1 <= currentStep ? 'text-purple-600' : 'text-gray-400'}`}
            >
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                  index + 1 < currentStep
                    ? 'bg-purple-600 text-white'
                    : index + 1 === currentStep
                    ? 'bg-purple-100 text-purple-600 border-2 border-purple-600'
                    : 'bg-gray-200 text-gray-500'
                }`}
              >
                {index + 1 < currentStep ? <CheckIcon /> : step.id}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Form Content */}
      <main className="max-w-lg mx-auto px-4 pb-32">
        <div className="bg-white rounded-2xl shadow-md p-6">
          <p className="text-gray-500 text-sm mb-6">{steps[currentStep - 1].description}</p>

          <AnimatePresence mode="wait">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Display Name *
                  </label>
                  <input
                    type="text"
                    value={formData.display_name}
                    onChange={(e) => updateFormData('display_name', e.target.value)}
                    placeholder="How you want to be called"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <p className="text-xs text-gray-500 mt-1">This will be visible to other users</p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Age: {formData.age}
                  </label>
                  <RangeSlider
                    value={formData.age}
                    onChange={(value) => updateFormData('age', value)}
                    min={18}
                    max={50}
                    labels={['18', '30', '40', '50']}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Gender
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      selected={formData.gender === 'male'}
                      onClick={() => updateFormData('gender', 'male')}
                      icon="👨"
                    >
                      Male
                    </OptionButton>
                    <OptionButton
                      selected={formData.gender === 'female'}
                      onClick={() => updateFormData('gender', 'female')}
                      icon="👩"
                    >
                      Female
                    </OptionButton>
                    <OptionButton
                      selected={formData.gender === 'non_binary'}
                      onClick={() => updateFormData('gender', 'non_binary')}
                      icon="🧑"
                    >
                      Non-Binary
                    </OptionButton>
                    <OptionButton
                      selected={formData.gender === 'prefer_not_to_say'}
                      onClick={() => updateFormData('gender', 'prefer_not_to_say')}
                      icon="🤐"
                    >
                      Prefer not to say
                    </OptionButton>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Occupation
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      selected={formData.occupation === 'student'}
                      onClick={() => updateFormData('occupation', 'student')}
                      icon="🎓"
                    >
                      Student
                    </OptionButton>
                    <OptionButton
                      selected={formData.occupation === 'working_professional'}
                      onClick={() => updateFormData('occupation', 'working_professional')}
                      icon="💼"
                    >
                      Working
                    </OptionButton>
                    <OptionButton
                      selected={formData.occupation === 'freelancer'}
                      onClick={() => updateFormData('occupation', 'freelancer')}
                      icon="💻"
                    >
                      Freelancer
                    </OptionButton>
                    <OptionButton
                      selected={formData.occupation === 'business_owner'}
                      onClick={() => updateFormData('occupation', 'business_owner')}
                      icon="🏢"
                    >
                      Business
                    </OptionButton>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Institution / Company
                  </label>
                  <input
                    type="text"
                    value={formData.institution_or_company}
                    onChange={(e) => updateFormData('institution_or_company', e.target.value)}
                    placeholder="Where do you study/work?"
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>
              </motion.div>
            )}

            {/* Step 2: Location & Budget */}
            {currentStep === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Preferred Cities (Select up to 3)
                  </label>
                  <ChipSelector
                    options={cityOptions}
                    selected={formData.preferred_cities}
                    onChange={(cities) => updateFormData('preferred_cities', cities)}
                    maxSelect={3}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Monthly Budget Range
                  </label>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="budget-min" className="text-xs text-gray-500">Minimum (₹)</label>
                      <input
                        id="budget-min"
                        type="number"
                        value={formData.budget_min}
                        onChange={(e) => updateFormData('budget_min', Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                    <div>
                      <label htmlFor="budget-max" className="text-xs text-gray-500">Maximum (₹)</label>
                      <input
                        id="budget-max"
                        type="number"
                        value={formData.budget_max}
                        onChange={(e) => updateFormData('budget_max', Number(e.target.value))}
                        className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label htmlFor="move-in-date" className="block text-sm font-medium text-gray-700 mb-2">
                    Move-in Date
                  </label>
                  <input
                    id="move-in-date"
                    type="date"
                    value={formData.move_in_date}
                    onChange={(e) => updateFormData('move_in_date', e.target.value)}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stay Duration
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <OptionButton
                      selected={formData.stay_duration === 'short_term'}
                      onClick={() => updateFormData('stay_duration', 'short_term')}
                    >
                      &lt; 6 months
                    </OptionButton>
                    <OptionButton
                      selected={formData.stay_duration === 'long_term'}
                      onClick={() => updateFormData('stay_duration', 'long_term')}
                    >
                      6+ months
                    </OptionButton>
                    <OptionButton
                      selected={formData.stay_duration === 'flexible'}
                      onClick={() => updateFormData('stay_duration', 'flexible')}
                    >
                      Flexible
                    </OptionButton>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Looking for roommate who is
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      selected={formData.looking_for_gender === 'any'}
                      onClick={() => updateFormData('looking_for_gender', 'any')}
                    >
                      Any Gender
                    </OptionButton>
                    <OptionButton
                      selected={formData.looking_for_gender === 'same_gender'}
                      onClick={() => updateFormData('looking_for_gender', 'same_gender')}
                    >
                      Same Gender
                    </OptionButton>
                    <OptionButton
                      selected={formData.looking_for_gender === 'male'}
                      onClick={() => updateFormData('looking_for_gender', 'male')}
                    >
                      Male Only
                    </OptionButton>
                    <OptionButton
                      selected={formData.looking_for_gender === 'female'}
                      onClick={() => updateFormData('looking_for_gender', 'female')}
                    >
                      Female Only
                    </OptionButton>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 3: Lifestyle */}
            {currentStep === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Sleep Schedule
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <OptionButton
                      selected={formData.sleep_schedule === 'early_bird'}
                      onClick={() => updateFormData('sleep_schedule', 'early_bird')}
                      icon="🌅"
                    >
                      Early Bird
                    </OptionButton>
                    <OptionButton
                      selected={formData.sleep_schedule === 'night_owl'}
                      onClick={() => updateFormData('sleep_schedule', 'night_owl')}
                      icon="🦉"
                    >
                      Night Owl
                    </OptionButton>
                    <OptionButton
                      selected={formData.sleep_schedule === 'flexible'}
                      onClick={() => updateFormData('sleep_schedule', 'flexible')}
                      icon="⚖️"
                    >
                      Flexible
                    </OptionButton>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="wake-up-time" className="block text-sm font-medium text-gray-700 mb-2">
                      Wake Up Time
                    </label>
                    <input
                      id="wake-up-time"
                      type="time"
                      value={formData.wake_up_time}
                      onChange={(e) => updateFormData('wake_up_time', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label htmlFor="sleep-time" className="block text-sm font-medium text-gray-700 mb-2">
                      Sleep Time
                    </label>
                    <input
                      id="sleep-time"
                      type="time"
                      value={formData.sleep_time}
                      onChange={(e) => updateFormData('sleep_time', e.target.value)}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  </div>
                </div>

                <ToggleSwitch
                  enabled={formData.work_from_home}
                  onChange={(enabled) => updateFormData('work_from_home', enabled)}
                  label="I work/study from home"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Room Temperature Preference
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <OptionButton
                      selected={formData.room_temperature === 'cold'}
                      onClick={() => updateFormData('room_temperature', 'cold')}
                      icon="❄️"
                    >
                      Cold
                    </OptionButton>
                    <OptionButton
                      selected={formData.room_temperature === 'moderate'}
                      onClick={() => updateFormData('room_temperature', 'moderate')}
                      icon="🌤️"
                    >
                      Moderate
                    </OptionButton>
                    <OptionButton
                      selected={formData.room_temperature === 'warm'}
                      onClick={() => updateFormData('room_temperature', 'warm')}
                      icon="☀️"
                    >
                      Warm
                    </OptionButton>
                  </div>
                </div>

                <ToggleSwitch
                  enabled={formData.ac_preference}
                  onChange={(enabled) => updateFormData('ac_preference', enabled)}
                  label="AC is a must-have"
                />
              </motion.div>
            )}

            {/* Step 4: Habits */}
            {currentStep === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Cleanliness Level: {['Very Relaxed', 'Relaxed', 'Moderate', 'Clean', 'Very Tidy'][formData.cleanliness_level - 1]}
                  </label>
                  <RangeSlider
                    value={formData.cleanliness_level}
                    onChange={(value) => updateFormData('cleanliness_level', value)}
                    min={1}
                    max={5}
                    labels={['🙈 Relaxed', '🧹 Moderate', '✨ Very Tidy']}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Noise Tolerance: {['Silent', 'Quiet', 'Moderate', 'Doesn\'t Mind', 'Any Noise OK'][formData.noise_tolerance - 1]}
                  </label>
                  <RangeSlider
                    value={formData.noise_tolerance}
                    onChange={(value) => updateFormData('noise_tolerance', value)}
                    min={1}
                    max={5}
                    labels={['🤫 Silent', '🔈 Moderate', '🔊 Any']}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    How often do you have guests over?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      selected={formData.guest_frequency === 'never'}
                      onClick={() => updateFormData('guest_frequency', 'never')}
                    >
                      Never
                    </OptionButton>
                    <OptionButton
                      selected={formData.guest_frequency === 'rarely'}
                      onClick={() => updateFormData('guest_frequency', 'rarely')}
                    >
                      Rarely
                    </OptionButton>
                    <OptionButton
                      selected={formData.guest_frequency === 'sometimes'}
                      onClick={() => updateFormData('guest_frequency', 'sometimes')}
                    >
                      Sometimes
                    </OptionButton>
                    <OptionButton
                      selected={formData.guest_frequency === 'frequently'}
                      onClick={() => updateFormData('guest_frequency', 'frequently')}
                    >
                      Frequently
                    </OptionButton>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Party/Social Gatherings
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      selected={formData.party_habits === 'never'}
                      onClick={() => updateFormData('party_habits', 'never')}
                      icon="🏠"
                    >
                      Never
                    </OptionButton>
                    <OptionButton
                      selected={formData.party_habits === 'occasionally'}
                      onClick={() => updateFormData('party_habits', 'occasionally')}
                      icon="🎈"
                    >
                      Occasionally
                    </OptionButton>
                    <OptionButton
                      selected={formData.party_habits === 'weekends'}
                      onClick={() => updateFormData('party_habits', 'weekends')}
                      icon="🎉"
                    >
                      Weekends
                    </OptionButton>
                    <OptionButton
                      selected={formData.party_habits === 'frequently'}
                      onClick={() => updateFormData('party_habits', 'frequently')}
                      icon="🪩"
                    >
                      Frequently
                    </OptionButton>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 5: Food & More */}
            {currentStep === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Food Preference
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      selected={formData.food_preference === 'vegetarian'}
                      onClick={() => updateFormData('food_preference', 'vegetarian')}
                      icon="🥗"
                    >
                      Vegetarian
                    </OptionButton>
                    <OptionButton
                      selected={formData.food_preference === 'non_vegetarian'}
                      onClick={() => updateFormData('food_preference', 'non_vegetarian')}
                      icon="🍗"
                    >
                      Non-Veg
                    </OptionButton>
                    <OptionButton
                      selected={formData.food_preference === 'vegan'}
                      onClick={() => updateFormData('food_preference', 'vegan')}
                      icon="🌱"
                    >
                      Vegan
                    </OptionButton>
                    <OptionButton
                      selected={formData.food_preference === 'eggetarian'}
                      onClick={() => updateFormData('food_preference', 'eggetarian')}
                      icon="🥚"
                    >
                      Eggetarian
                    </OptionButton>
                    <OptionButton
                      selected={formData.food_preference === 'no_preference'}
                      onClick={() => updateFormData('food_preference', 'no_preference')}
                      icon="🍽️"
                    >
                      No Preference
                    </OptionButton>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    How often do you cook?
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      selected={formData.cooking_frequency === 'daily'}
                      onClick={() => updateFormData('cooking_frequency', 'daily')}
                    >
                      Daily
                    </OptionButton>
                    <OptionButton
                      selected={formData.cooking_frequency === 'few_times_week'}
                      onClick={() => updateFormData('cooking_frequency', 'few_times_week')}
                    >
                      Few times/week
                    </OptionButton>
                    <OptionButton
                      selected={formData.cooking_frequency === 'rarely'}
                      onClick={() => updateFormData('cooking_frequency', 'rarely')}
                    >
                      Rarely
                    </OptionButton>
                    <OptionButton
                      selected={formData.cooking_frequency === 'never'}
                      onClick={() => updateFormData('cooking_frequency', 'never')}
                    >
                      Never
                    </OptionButton>
                  </div>
                </div>

                <ToggleSwitch
                  enabled={formData.shared_groceries}
                  onChange={(enabled) => updateFormData('shared_groceries', enabled)}
                  label="Open to sharing groceries"
                />

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Smoking
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <OptionButton
                      selected={formData.smoking === 'never'}
                      onClick={() => updateFormData('smoking', 'never')}
                      icon="🚭"
                    >
                      Never
                    </OptionButton>
                    <OptionButton
                      selected={formData.smoking === 'outside_only'}
                      onClick={() => updateFormData('smoking', 'outside_only')}
                      icon="🚪"
                    >
                      Outside Only
                    </OptionButton>
                    <OptionButton
                      selected={formData.smoking === 'sometimes'}
                      onClick={() => updateFormData('smoking', 'sometimes')}
                      icon="🚬"
                    >
                      Sometimes
                    </OptionButton>
                    <OptionButton
                      selected={formData.smoking === 'regularly'}
                      onClick={() => updateFormData('smoking', 'regularly')}
                      icon="💨"
                    >
                      Regularly
                    </OptionButton>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Drinking
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <OptionButton
                      selected={formData.drinking === 'never'}
                      onClick={() => updateFormData('drinking', 'never')}
                    >
                      Never
                    </OptionButton>
                    <OptionButton
                      selected={formData.drinking === 'socially'}
                      onClick={() => updateFormData('drinking', 'socially')}
                    >
                      Socially
                    </OptionButton>
                    <OptionButton
                      selected={formData.drinking === 'regularly'}
                      onClick={() => updateFormData('drinking', 'regularly')}
                    >
                      Regularly
                    </OptionButton>
                  </div>
                </div>
              </motion.div>
            )}

            {/* Step 6: Personality */}
            {currentStep === 6 && (
              <motion.div
                key="step6"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Personality Type
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    <OptionButton
                      selected={formData.personality_type === 'introvert'}
                      onClick={() => updateFormData('personality_type', 'introvert')}
                      icon="🏠"
                    >
                      Introvert
                    </OptionButton>
                    <OptionButton
                      selected={formData.personality_type === 'ambivert'}
                      onClick={() => updateFormData('personality_type', 'ambivert')}
                      icon="⚖️"
                    >
                      Ambivert
                    </OptionButton>
                    <OptionButton
                      selected={formData.personality_type === 'extrovert'}
                      onClick={() => updateFormData('personality_type', 'extrovert')}
                      icon="🎉"
                    >
                      Extrovert
                    </OptionButton>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Social Level: {['Very Private', 'Private', 'Moderate', 'Social', 'Very Social'][formData.social_level - 1]}
                  </label>
                  <RangeSlider
                    value={formData.social_level}
                    onChange={(value) => updateFormData('social_level', value)}
                    min={1}
                    max={5}
                    labels={['🔒 Private', '🤝 Moderate', '🎊 Very Social']}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Do you have pets?
                  </label>
                  <div className="flex gap-4 mb-3">
                    <OptionButton
                      selected={formData.has_pets}
                      onClick={() => updateFormData('has_pets', true)}
                      icon="🐾"
                    >
                      Yes
                    </OptionButton>
                    <OptionButton
                      selected={!formData.has_pets}
                      onClick={() => updateFormData('has_pets', false)}
                    >
                      No
                    </OptionButton>
                  </div>
                  {formData.has_pets && (
                    <input
                      type="text"
                      value={formData.pet_type}
                      onChange={(e) => updateFormData('pet_type', e.target.value)}
                      placeholder="What kind of pet? (e.g., Dog, Cat)"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    />
                  )}
                </div>

                <ToggleSwitch
                  enabled={formData.pet_friendly}
                  onChange={(enabled) => updateFormData('pet_friendly', enabled)}
                  label="I'm okay living with pets"
                />
              </motion.div>
            )}

            {/* Step 7: About You */}
            {currentStep === 7 && (
              <motion.div
                key="step7"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    About You
                  </label>
                  <textarea
                    value={formData.bio}
                    onChange={(e) => updateFormData('bio', e.target.value)}
                    placeholder="Write a short bio about yourself. What makes you a great roommate? What are you looking for?"
                    rows={4}
                    maxLength={300}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />
                  <p className="text-xs text-gray-500 text-right mt-1">
                    {formData.bio.length}/300 characters
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Your Interests (Select up to 6)
                  </label>
                  <ChipSelector
                    options={interestOptions}
                    selected={formData.interests}
                    onChange={(interests) => updateFormData('interests', interests)}
                    maxSelect={6}
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Languages You Speak
                  </label>
                  <ChipSelector
                    options={languageOptions}
                    selected={formData.languages}
                    onChange={(languages) => updateFormData('languages', languages)}
                  />
                </div>

                <div className="bg-purple-50 rounded-xl p-4">
                  <h4 className="font-medium text-purple-800 mb-2">✨ Profile Tips</h4>
                  <ul className="text-sm text-purple-700 space-y-1">
                    <li>• Add a friendly bio to stand out</li>
                    <li>• Select interests to find like-minded roommates</li>
                    <li>• Be honest about your preferences for better matches</li>
                  </ul>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Navigation Buttons */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t shadow-lg">
        <div className="max-w-lg mx-auto px-4 py-4 flex gap-4">
          {currentStep > 1 && (
            <button
              onClick={handleBack}
              className="flex-1 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-colors flex items-center justify-center gap-2"
            >
              <ArrowLeftIcon />
              Back
            </button>
          )}
          
          {currentStep < steps.length ? (
            <button
              onClick={handleNext}
              className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
            >
              Next
              <ArrowRightIcon />
            </button>
          ) : (
            <button
              onClick={handleSubmit}
              disabled={isSubmitting}
              className="flex-1 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-xl font-semibold hover:opacity-90 transition-opacity flex items-center justify-center gap-2 disabled:opacity-50"
            >
              {isSubmitting ? (
                <>
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                  />
                  Creating Profile...
                </>
              ) : (
                <>
                  <CheckIcon />
                  Create Profile
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default RentMateProfilePage;
