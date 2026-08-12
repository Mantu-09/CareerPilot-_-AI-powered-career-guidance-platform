import { Router } from 'express';
import propertyRoutes from './property.routes';
import searchRoutes from './search.routes';
import ownerRoutes from './owner.routes';
import bookingRoutes from './booking.routes';
import interactionRoutes from './interaction.routes';
import roommateRoutes from './roommate.routes';
import roomRoutes from './room.routes';
import adminRoutes from './admin.routes';
import connectionRoutes from './connection.routes';
import discoverRoutes from './discover.routes';
import chatRoutes from './chat.routes';
import safetyRoutes from './safety.routes';
import notificationRoutes from './notification.routes';
import deviceRoutes from './device.routes';
import { Amenity } from '../models';

const router = Router();

// Mount routes
router.use('/properties', propertyRoutes);
router.use('/rooms', roomRoutes);
router.use('/search', searchRoutes);
router.use('/owners', ownerRoutes);
router.use('/bookings', bookingRoutes);
router.use('/', interactionRoutes); // Inquiries, wishlist, reviews
router.use('/roommates', roommateRoutes); // RentMate - Roommate Matching
router.use('/admin', adminRoutes); // Admin routes for managing properties and owners

// ============================================
// RentMate Enhanced Routes
// ============================================
router.use('/connections', connectionRoutes);     // Connection request system
router.use('/rentmate/discover', discoverRoutes); // Discover/browse profiles
router.use('/chat', chatRoutes);                  // Chat/DM system
router.use('/safety', safetyRoutes);              // Block & report
router.use('/notifications', notificationRoutes); // Notifications
router.use('/devices', deviceRoutes);             // FCM device token registration

// Amenities route
router.get('/amenities', async (req, res) => {
  try {
    const { category, popular_only } = req.query;
    
    const where: any = { is_active: true };
    if (category) where.category = category;
    if (popular_only === 'true') where.is_popular = true;

    const amenities = await Amenity.findAll({
      where,
      order: [['display_order', 'ASC']]
    });

    // Group by category
    const grouped = amenities.reduce((acc: any, amenity) => {
      const cat = amenity.category;
      if (!acc[cat]) acc[cat] = [];
      acc[cat].push(amenity);
      return acc;
    }, {});

    res.json({
      success: true,
      data: {
        amenities,
        grouped
      }
    });
  } catch (error) {
    console.error('Error fetching amenities:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch amenities'
    });
  }
});

export default router;
