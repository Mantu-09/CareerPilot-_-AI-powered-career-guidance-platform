# Find Roommate - Quick Start Guide

## 🚀 Getting Started

### Prerequisites
- ✅ Backend server running on port 3001
- ✅ Frontend server running on port 3000
- ✅ PostgreSQL database with roommate tables created
- ✅ User account (registered and logged in)

---

## 📝 Step-by-Step Usage Guide

### **Step 1: Access the Feature**
1. Open your browser and navigate to: **http://localhost:3000**
2. Login to your account (or create a new one if you don't have)
3. Look at the **Sidebar** → **Accommodation** section
4. Click on **"Find Roommate"** (blue "NEW" badge)

### **Step 2: Create Your Roommate Profile**

#### **Security Notice:**
Even though you're logged in, you need to create a **separate roommate profile** for security. This ensures only users interested in roommate matching share their information.

#### **Onboarding Steps:**

**Step 1/6: Basic Information**
- First Name (required)
- Last Name (required)
- Age (18-100, required)
- Gender (required)
- Phone Number (optional)

**Step 2/6: Location & Budget**
- Current City (required)
- Preferred City (required)
- Preferred Area (optional)
- Minimum Budget ₹/month (required)
- Maximum Budget ₹/month (required)
- Preferred Move-in Date (optional)

**Step 3/6: Accommodation Preferences**
- Room Type (Single, Shared, Studio, 1BHK, 2BHK, Any)
- Sharing Preference (Single, Double, Triple, Any)
- Furnishing Preference (Fully/Semi/Unfurnished, Any)

**Step 4/6: Lifestyle**
- Occupation (Student, Professional, Freelancer, etc.)
- Work Schedule (Day, Night, Flexible, WFH)
- Sleep Schedule (Early Bird, Night Owl, Flexible)
- Food Preference (Veg, Non-Veg, Vegan, Eggetarian, Jain)
- Cooking Habits (Daily, Occasionally, Order Out, Never)

**Step 5/6: Habits & Preferences**
- Smoking Preference (Non-Smoker, Occasional, Smoker, No Preference)
- Drinking Preference (Non-Drinker, Social, Regular, No Preference)
- Pet Friendly (Yes, No, Allergic, Negotiable)

**Step 6/6: Personality & Bio**
- Personality Type (Introvert, Extrovert, Ambivert)
- Cleanliness Level (1-10 slider)
- Social Level (1-10 slider)
- About You (Bio - minimum 50 characters)
- Privacy Level (Public, Moderate, Private)
- Show Phone Number to Matches (checkbox)

**Click "Create Profile"** to complete onboarding.

### **Step 3: Search for Roommates**

After profile creation, you'll be redirected to the **Search Page**.

#### **Filter Options:**
Click the **"Filters"** button to refine your search:
- City
- Budget Range (Min & Max)
- Gender
- Occupation
- Food Preference
- Smoking Preference
- Pet Friendly

Click **"Apply Filters"** to search or **"Reset"** to clear filters.

#### **Browse Profiles:**
Each profile card shows:
- **Match Score** (if calculated) - 0-100% compatibility
- Name, Age, Gender
- Location (City, Area)
- Budget Range
- Occupation
- Sleep Schedule
- Food Preference
- Personality Type
- Habits (Smoking, Drinking, Pets)
- Traits (Cleanliness & Social Level bars)
- Bio/About section

#### **Swipe Actions:**
At the bottom of each profile card:

1. **❌ PASS (Left Button - Red)**
   - Skip this profile
   - They won't know you passed
   - Move to next profile

2. **⭐ SUPER LIKE (Middle Button - Blue Gradient)**
   - Show strong interest
   - Increases your visibility to them
   - Creates match record with higher priority

3. **❤️ LIKE (Right Button - Green)**
   - Show interest in this profile
   - If they also like you → **Mutual Match!** 🎉
   - Otherwise, stored as pending like

#### **Mutual Match Notification:**
When both users like each other:
- ✅ Alert: "🎉 It's a Match! You and [Name] both liked each other!"
- ✅ Contact information shared (if enabled in privacy settings)
- ✅ Match appears in "My Matches" tab

### **Step 4: View Your Matches**

Click **"My Matches"** button in the top-right corner.

#### **Filter Tabs:**

1. **Mutual Matches (Green)**
   - Both users liked each other
   - Contact information visible (if shared)
   - Ready to connect!

2. **Liked (Blue)**
   - Profiles you liked
   - Waiting for them to like back
   - No mutual match yet

3. **Received Likes (Purple)**
   - Profiles that liked you
   - You haven't responded yet
   - Can like back to create mutual match

#### **Match Cards Display:**
- Match Score percentage
- "🎉 Mutual Match!" badge (if applicable)
- Profile preview: Name, Age, Gender
- Location & Budget
- Occupation badge
- Bio preview
- **Contact Info** (📱 Phone Number - only for mutual matches if enabled)
- Match date

#### **Actions (for Mutual Matches):**
- **Message** button - Contact via phone/email
- **View Full Profile** button - See complete details

### **Step 5: Manage Your Profile**

Click **"My Profile"** button to:
- View your current roommate profile
- Edit preferences, lifestyle, habits
- Update bio and privacy settings
- Change contact visibility
- Update budget or location preferences

---

## 🔐 Security Features

### **Two-Layer Authentication:**
1. **Main Platform Login** - Must be logged in to access any feature
2. **Separate Roommate Profile** - Must explicitly create roommate account

### **Privacy Controls:**
- **Public:** Anyone can see your full profile
- **Moderate:** Only matched users see details
- **Private:** Only mutual matches see contact info

### **Data Protection:**
- Phone numbers hidden unless you enable sharing
- Profile only visible to users in your preferred city (based on filters)
- Block functionality to prevent unwanted connections
- Secure JWT token-based authentication

---

## 💡 Tips for Better Matches

### **Complete Your Profile:**
- Fill all fields for better matching
- Write a detailed bio (100+ characters recommended)
- Be honest about your habits and preferences

### **Use Filters Wisely:**
- Set realistic budget ranges
- Be flexible with preferences
- Don't over-filter - you might miss great matches

### **Matching Algorithm:**
Your match score is calculated based on:
- **25% Lifestyle:** Occupation, work/sleep schedule
- **25% Habits:** Smoking, drinking, pets
- **25% Social:** Personality, cleanliness, social level
- **25% Preferences:** Food, cooking, privacy

### **Best Practices:**
- Update your profile regularly
- Respond to likes within a reasonable time
- Be respectful in your bio
- Only share contact info when comfortable
- Meet in public places for safety

---

## 📊 Understanding Match Scores

### **Score Ranges:**
- **80-100%** - Excellent Match! Very compatible
- **60-79%** - Good Match - Worth connecting
- **40-59%** - Moderate Match - Some differences
- **20-39%** - Low Match - Many differences
- **0-19%** - Poor Match - Not recommended

### **What Affects Your Score:**

**Higher Scores:**
- Similar sleep schedules
- Compatible food preferences
- Same smoking/drinking habits
- Similar cleanliness levels
- Matching personality types

**Lower Scores:**
- Conflicting schedules
- Incompatible habits
- Very different social levels
- Budget mismatch (handled by filters)

---

## ❓ Troubleshooting

### **Can't Access Find Roommate Page:**
- ✅ Make sure you're logged in
- ✅ Check if backend is running (port 3001)
- ✅ Clear browser cache and reload

### **Not Seeing Any Profiles:**
- Try adjusting your filters
- Check if your budget range is too narrow
- Expand your city preferences
- Click "Reset Filters" to start fresh

### **Match Not Showing:**
- Refresh the page
- Check "Received Likes" tab
- Ensure mutual like happened (both users liked)
- Wait a few seconds for database update

### **Profile Not Saving:**
- Check all required fields are filled
- Ensure age is between 18-100
- Verify budget min < budget max
- Bio must be at least 50 characters

---

## 🎯 Success Story Flow

### **Example User Journey:**

1. **Rahul (25, Software Engineer, Pune)**
   - Creates profile: ₹12,000-18,000 budget, Vegetarian, Non-Smoker
   - Sets privacy to "Moderate"
   - Enables phone number sharing

2. **Searches for Roommates:**
   - Filters: Pune, ₹10,000-20,000, Working Professional
   - Sees 15 profiles

3. **Finds Amit (26, Designer, Pune)**
   - Match Score: 87% (Excellent!)
   - Similar lifestyle, both vegetarian, non-smokers
   - Compatible sleep schedules

4. **Swipes Right (Like):**
   - Amit sees Rahul's profile
   - Amit also swipes right
   - **🎉 MUTUAL MATCH!**

5. **Contact Shared:**
   - Both see each other's phone numbers
   - Exchange WhatsApp messages
   - Arrange to meet at a café
   - Find apartment together!

---

## 📞 Support

### **Need Help?**
- Check documentation: `/docs/FIND_ROOMMATE_IMPLEMENTATION.md`
- View architecture: `/docs/FIND_ROOMMATE_ARCHITECTURE.md`
- Contact support: Available in app sidebar

### **Report Issues:**
- Frontend errors: Check browser console (F12)
- Backend errors: Check terminal logs
- Database issues: Verify PostgreSQL is running

---

## 🎉 Ready to Find Your Perfect Roommate!

**Quick Links:**
- **Access Feature:** http://localhost:3000 → Sidebar → "Find Roommate"
- **Create Profile:** First-time users automatically redirected
- **Search:** Filter and browse compatible roommates
- **Match:** Like profiles and get mutual matches
- **Connect:** Share contact info and coordinate

**Remember:** Safety first! Always meet in public places and verify identities before committing to shared accommodation.

---

**Happy Room Hunting!** 🏠✨
