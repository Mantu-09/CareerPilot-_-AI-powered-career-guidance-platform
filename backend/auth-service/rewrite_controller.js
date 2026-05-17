const fs = require('fs');
const file = 'src/controllers/auth.controller.ts';
const content = fs.readFileSync(file, 'utf8');
const lines = content.split('\n');

// Find start of submitPGOwnerApplication function
let startLine = -1;
for (let i = 0; i < lines.length; i++) {
  if (lines[i].includes('export const submitPGOwnerApplication')) {
    startLine = i;
    break;
  }
}

console.log('Function starts at line:', startLine + 1);

// Keep everything before the function
const before = lines.slice(0, startLine).join('\n');

// New clean implementation
const newFunction = `export const submitPGOwnerApplication = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userId = (req as any).user.userId;
    
    const {
      firstName,
      lastName,
      phone,
      pgName,
      pgType,
      propertyType,
      address,
      city,
      state,
      pincode,
      landmark,
      ownerAadhar,
      ownerPan,
      experience,
      totalRooms,
      availableRooms,
      amenities,
      foodIncluded,
      mealTypes,
      roomTypes,
      priceRangeMin,
      priceRangeMax,
      bio,
      rules,
      nearbyPlaces
    } = req.body;

    await ensureConnection();

    // Find user
    const user = await User.findByPk(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    // Allow both pg_owner and pg_owner_pending roles
    const allowedRoles = [UserRole.PG_OWNER, 'pg_owner_pending'];
    if (!allowedRoles.includes(user.role)) {
      return res.status(403).json({
        success: false,
        message: 'Only PG owners can submit applications. Please register as a PG owner first.',
      });
    }

    // Validate required fields
    const missingFields: string[] = [];
    if (!pgName) missingFields.push('PG Name');
    if (!address) missingFields.push('Address');
    if (!city) missingFields.push('City');
    if (!state) missingFields.push('State');
    if (!pincode) missingFields.push('Pincode');
    if (!ownerAadhar) missingFields.push('Aadhar Number');
    if (!priceRangeMin || !priceRangeMax) missingFields.push('Price Range');
    if (!bio) missingFields.push('Description');
    if (missingFields.length > 0) {
      return res.status(400).json({
        success: false,
        message: \`Please fill in the required fields: \${missingFields.join(', ')}\`,
      });
    }

    // Parse array fields safely
    const parsedAmenities  = amenities     ? (Array.isArray(amenities)     ? amenities     : JSON.parse(amenities))     : [];
    const parsedMealTypes  = mealTypes     ? (Array.isArray(mealTypes)     ? mealTypes     : JSON.parse(mealTypes))     : [];
    const parsedRoomTypes  = roomTypes     ? (Array.isArray(roomTypes)     ? roomTypes     : JSON.parse(roomTypes))     : [];
    const parsedRules      = rules         ? (Array.isArray(rules)         ? rules         : JSON.parse(rules))         : [];
    const parsedNearbyPlaces = nearbyPlaces ? (Array.isArray(nearbyPlaces) ? nearbyPlaces : JSON.parse(nearbyPlaces)) : [];

    // Check for existing application — update instead of creating a duplicate
    const existingApplication = await PGOwnerApplication.findOne({ where: { userId } });
    if (existingApplication) {
      await existingApplication.update({
        name: \`\${firstName} \${lastName}\`,
        phone: phone || user.phone,
        pgName, pgType, propertyType, address, city, state, pincode, landmark,
        ownerAadhar, ownerPan,
        experience: parseInt(experience) || 0,
        totalRooms: parseInt(totalRooms) || 0,
        availableRooms: parseInt(availableRooms) || 0,
        amenities: parsedAmenities,
        foodIncluded: foodIncluded === true || foodIncluded === 'true',
        mealTypes: parsedMealTypes,
        roomTypes: parsedRoomTypes,
        priceRangeMin: parseFloat(priceRangeMin) || 0,
        priceRangeMax: parseFloat(priceRangeMax) || 0,
        bio: bio || '',
        rules: parsedRules,
        nearbyPlaces: parsedNearbyPlaces,
        status: 'pending',
      });

      return res.json({
        success: true,
        message: 'PG Owner application updated successfully. Our team will review your property within 2-3 business days.',
        data: { applicationStatus: 'pending', applicationId: existingApplication.id },
      });
    }

    // Generate unique application number with collision retry
    let applicationNumber = '';
    for (let attempt = 0; attempt < 5; attempt++) {
      const d = new Date();
      const yr = d.getFullYear().toString().slice(-2);
      const mo = (d.getMonth() + 1).toString().padStart(2, '0');
      const rnd = Math.floor(Math.random() * 100000).toString().padStart(5, '0');
      applicationNumber = \`PGO\${yr}\${mo}\${rnd}\`;
      const collision = await PGOwnerApplication.findOne({ where: { applicationNumber } });
      if (!collision) break;
    }

    // Create PG owner application record
    const application = await PGOwnerApplication.create({
      applicationNumber,
      userId,
      name: \`\${firstName} \${lastName}\`,
      email: user.email,
      phone: phone || user.phone || '',
      pgName, pgType, propertyType, address, city, state, pincode, landmark,
      ownerAadhar, ownerPan,
      experience: parseInt(experience) || 0,
      totalRooms: parseInt(totalRooms) || 0,
      availableRooms: parseInt(availableRooms) || 0,
      amenities: parsedAmenities,
      foodIncluded: foodIncluded === true || foodIncluded === 'true',
      mealTypes: parsedMealTypes,
      roomTypes: parsedRoomTypes,
      priceRangeMin: parseFloat(priceRangeMin) || 0,
      priceRangeMax: parseFloat(priceRangeMax) || 0,
      bio: bio || '',
      rules: parsedRules,
      nearbyPlaces: parsedNearbyPlaces,
      documents: {},
      status: 'pending',
    });

    // Update or create user profile
    let userProfile = await UserProfile.findOne({ where: { userId } });
    if (userProfile) {
      await userProfile.update({
        firstName: firstName || userProfile.firstName,
        lastName: lastName || userProfile.lastName,
        city: city || userProfile.city,
        state: state || userProfile.state,
      });
    } else {
      userProfile = await UserProfile.create({
        userId, firstName: firstName || '', lastName: lastName || '',
        city, state, country: 'India',
      });
    }

    // Update user status
    await user.update({ status: UserStatus.PENDING_VERIFICATION, phone: phone || user.phone });

    logger.info(\`PG Owner application submitted: \${user.email}, Application ID: \${application.id}\`);

    return res.json({
      success: true,
      message: 'PG Owner application submitted successfully. Our team will review your property within 2-3 business days.',
      data: {
        applicationStatus: 'pending',
        applicationId: application.id,
        applicationNumber: application.applicationNumber,
        user: {
          ...user.toJSON(),
          firstName: userProfile.firstName,
          lastName: userProfile.lastName,
          pgOwnerApplicationStatus: 'pending',
        },
      },
    });
  } catch (error: any) {
    logger.error('PG Owner application error:', error.message || error);
    logger.error('PG Owner application details:', JSON.stringify(error.errors || [], null, 2));

    if (error.name === 'SequelizeValidationError') {
      const messages = error.errors?.map((e: any) => e.message).join(', ') || 'Validation failed';
      return res.status(400).json({ success: false, message: messages });
    }
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(400).json({ success: false, message: 'Application already submitted. Please refresh and try again.' });
    }

    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to submit application. Please try again.',
    });
  }
};
`;

const newContent = before + '\n' + newFunction;
fs.writeFileSync(file, newContent, 'utf8');
const newLines = newContent.split('\n');
console.log('Done. Old lines:', lines.length, 'New lines:', newLines.length);
