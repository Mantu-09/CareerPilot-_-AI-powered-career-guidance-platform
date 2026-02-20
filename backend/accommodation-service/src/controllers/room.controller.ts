import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { Room, Property } from '../models';

// Room type labels for display
const ROOM_TYPE_LABELS: Record<string, string> = {
  'single': 'Single Occupancy',
  'sharing_2': 'Double Sharing',
  'sharing_3': 'Triple Sharing',
  'sharing_4': 'Four Sharing',
  'dormitory': 'Dormitory'
};

const ROOM_TYPE_BEDS: Record<string, number> = {
  'single': 1,
  'sharing_2': 2,
  'sharing_3': 3,
  'sharing_4': 4,
  'dormitory': 6
};

/**
 * Get all rooms for a property
 */
export const getRoomsByProperty = async (req: Request, res: Response) => {
  try {
    const { propertyId } = req.params;
    const { available_only } = req.query;

    const where: any = { property_id: propertyId };
    if (available_only === 'true') {
      where.is_available = true;
      where.available_beds = { [Op.gt]: 0 };
    }

    const rooms = await Room.findAll({
      where,
      order: [
        ['room_type', 'ASC'],
        ['floor_number', 'ASC'],
        ['rent_per_bed', 'ASC']
      ]
    });

    res.json({
      success: true,
      data: {
        rooms,
        total: rooms.length
      }
    });
  } catch (error) {
    console.error('Error fetching rooms:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch rooms',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get room summary grouped by type - for property listing display
 */
export const getRoomSummary = async (req: Request, res: Response) => {
  try {
    const { propertyId } = req.params;

    // Get all rooms for the property
    const rooms = await Room.findAll({
      where: { 
        property_id: propertyId,
        is_available: true
      },
      order: [['rent_per_bed', 'ASC']]
    });

    // Group by room_type
    const roomsByType: Record<string, {
      room_type: string;
      room_type_label: string;
      total_rooms: number;
      total_beds: number;
      available_beds: number;
      min_rent: number;
      max_rent: number;
      features: {
        has_attached_bathroom: boolean;
        has_ac: boolean;
        has_balcony: boolean;
        is_furnished: boolean;
      };
      rooms: any[];
    }> = {};

    rooms.forEach((room: any) => {
      const type = room.room_type;
      if (!roomsByType[type]) {
        roomsByType[type] = {
          room_type: type,
          room_type_label: ROOM_TYPE_LABELS[type] || type,
          total_rooms: 0,
          total_beds: 0,
          available_beds: 0,
          min_rent: room.rent_per_bed,
          max_rent: room.rent_per_bed,
          features: {
            has_attached_bathroom: false,
            has_ac: false,
            has_balcony: false,
            is_furnished: false
          },
          rooms: []
        };
      }

      roomsByType[type].total_rooms++;
      roomsByType[type].total_beds += room.total_beds;
      roomsByType[type].available_beds += room.available_beds;
      roomsByType[type].min_rent = Math.min(roomsByType[type].min_rent, room.rent_per_bed);
      roomsByType[type].max_rent = Math.max(roomsByType[type].max_rent, room.rent_per_bed);
      
      // Aggregate features (if any room has the feature, show it)
      if (room.is_attached_bathroom) roomsByType[type].features.has_attached_bathroom = true;
      if (room.is_ac) roomsByType[type].features.has_ac = true;
      if (room.is_balcony) roomsByType[type].features.has_balcony = true;
      if (room.is_furnished) roomsByType[type].features.is_furnished = true;

      roomsByType[type].rooms.push({
        id: room.id,
        room_name: room.room_name,
        room_number: room.room_number,
        floor_number: room.floor_number,
        total_beds: room.total_beds,
        available_beds: room.available_beds,
        rent_per_bed: room.rent_per_bed,
        rent_per_room: room.rent_per_room,
        is_attached_bathroom: room.is_attached_bathroom,
        is_ac: room.is_ac,
        is_balcony: room.is_balcony,
        is_furnished: room.is_furnished,
        room_size_sqft: room.room_size_sqft,
        images: room.getImagesArray ? room.getImagesArray() : []
      });
    });

    // Sort room types by sharing count
    const sortOrder = ['single', 'sharing_2', 'sharing_3', 'sharing_4', 'dormitory'];
    const sortedSummary = sortOrder
      .filter(type => roomsByType[type])
      .map(type => roomsByType[type]);

    // Calculate totals
    const totals = {
      total_rooms: Object.values(roomsByType).reduce((sum, rt) => sum + rt.total_rooms, 0),
      total_beds: Object.values(roomsByType).reduce((sum, rt) => sum + rt.total_beds, 0),
      available_beds: Object.values(roomsByType).reduce((sum, rt) => sum + rt.available_beds, 0),
      min_rent: sortedSummary.length > 0 ? Math.min(...sortedSummary.map(rt => rt.min_rent)) : 0,
      max_rent: sortedSummary.length > 0 ? Math.max(...sortedSummary.map(rt => rt.max_rent)) : 0
    };

    res.json({
      success: true,
      data: {
        summary: sortedSummary,
        totals,
        room_types: sortedSummary.map(rt => ({
          value: rt.room_type,
          label: rt.room_type_label,
          available: rt.available_beds
        }))
      }
    });
  } catch (error) {
    console.error('Error fetching room summary:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch room summary',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Get single room by ID
 */
export const getRoomById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const room = await Room.findByPk(id, {
      include: [{
        model: Property,
        as: 'property',
        attributes: ['id', 'property_name', 'city', 'locality']
      }]
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      data: { room }
    });
  } catch (error) {
    console.error('Error fetching room:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch room',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Create a new room
 */
export const createRoom = async (req: Request, res: Response) => {
  try {
    const {
      property_id,
      room_number,
      room_name,
      floor_number,
      room_type,
      total_beds,
      available_beds,
      room_size_sqft,
      rent_per_bed,
      rent_per_room,
      is_attached_bathroom,
      is_balcony,
      is_ac,
      is_furnished,
      furnishing_details,
      images
    } = req.body;

    // Verify property exists
    const property = await Property.findByPk(property_id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    // Set default beds based on room type if not provided
    const defaultBeds = ROOM_TYPE_BEDS[room_type] || 1;

    const room = await Room.create({
      property_id,
      room_number,
      room_name: room_name || `${ROOM_TYPE_LABELS[room_type]} Room`,
      floor_number: floor_number || 0,
      room_type: room_type || 'single',
      total_beds: total_beds || defaultBeds,
      available_beds: available_beds !== undefined ? available_beds : (total_beds || defaultBeds),
      room_size_sqft,
      rent_per_bed,
      rent_per_room,
      is_attached_bathroom: is_attached_bathroom || false,
      is_balcony: is_balcony || false,
      is_ac: is_ac || false,
      is_furnished: is_furnished || false,
      furnishing_details: furnishing_details ? JSON.stringify(furnishing_details) : undefined,
      images: images ? JSON.stringify(images) : undefined,
      is_available: true
    });

    // Update property totals
    await updatePropertyTotals(property_id);

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: { room }
    });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create room',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Update a room
 */
export const updateRoom = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    const room = await Room.findByPk(id);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Handle JSON fields
    if (updates.furnishing_details && typeof updates.furnishing_details !== 'string') {
      updates.furnishing_details = JSON.stringify(updates.furnishing_details);
    }
    if (updates.images && typeof updates.images !== 'string') {
      updates.images = JSON.stringify(updates.images);
    }

    await room.update(updates);

    // Update property totals
    await updatePropertyTotals(room.property_id);

    res.json({
      success: true,
      message: 'Room updated successfully',
      data: { room }
    });
  } catch (error) {
    console.error('Error updating room:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update room',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Delete a room
 */
export const deleteRoom = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    const room = await Room.findByPk(id);
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    const propertyId = room.property_id;
    await room.destroy();

    // Update property totals
    await updatePropertyTotals(propertyId);

    res.json({
      success: true,
      message: 'Room deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting room:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to delete room',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Create multiple rooms at once
 */
export const createBulkRooms = async (req: Request, res: Response) => {
  try {
    const { property_id, rooms } = req.body;

    if (!rooms || !Array.isArray(rooms) || rooms.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Rooms array is required'
      });
    }

    // Verify property exists
    const property = await Property.findByPk(property_id);
    if (!property) {
      return res.status(404).json({
        success: false,
        message: 'Property not found'
      });
    }

    const createdRooms = await Promise.all(
      rooms.map(async (roomData: any) => {
        const defaultBeds = ROOM_TYPE_BEDS[roomData.room_type] || 1;
        return Room.create({
          property_id,
          room_number: roomData.room_number,
          room_name: roomData.room_name || `${ROOM_TYPE_LABELS[roomData.room_type]} Room`,
          floor_number: roomData.floor_number || 0,
          room_type: roomData.room_type || 'single',
          total_beds: roomData.total_beds || defaultBeds,
          available_beds: roomData.available_beds !== undefined ? roomData.available_beds : (roomData.total_beds || defaultBeds),
          room_size_sqft: roomData.room_size_sqft,
          rent_per_bed: roomData.rent_per_bed,
          rent_per_room: roomData.rent_per_room,
          is_attached_bathroom: roomData.is_attached_bathroom || false,
          is_balcony: roomData.is_balcony || false,
          is_ac: roomData.is_ac || false,
          is_furnished: roomData.is_furnished || false,
          is_available: true
        });
      })
    );

    // Update property totals
    await updatePropertyTotals(property_id);

    res.status(201).json({
      success: true,
      message: `${createdRooms.length} rooms created successfully`,
      data: { rooms: createdRooms }
    });
  } catch (error) {
    console.error('Error creating bulk rooms:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create rooms',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Update room availability for a property
 */
export const updateRoomAvailability = async (req: Request, res: Response) => {
  try {
    const { propertyId } = req.params;
    const { updates } = req.body; // Array of { room_id, available_beds }

    if (!updates || !Array.isArray(updates)) {
      return res.status(400).json({
        success: false,
        message: 'Updates array is required'
      });
    }

    await Promise.all(
      updates.map(async (update: { room_id: string; available_beds: number }) => {
        const room = await Room.findOne({
          where: { id: update.room_id, property_id: propertyId }
        });
        if (room) {
          await room.update({ 
            available_beds: Math.min(update.available_beds, room.total_beds),
            is_available: update.available_beds > 0
          });
        }
      })
    );

    // Update property totals
    await updatePropertyTotals(propertyId);

    res.json({
      success: true,
      message: 'Room availability updated successfully'
    });
  } catch (error) {
    console.error('Error updating room availability:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update room availability',
      error: error instanceof Error ? error.message : 'Unknown error'
    });
  }
};

/**
 * Helper function to update property totals based on rooms
 */
async function updatePropertyTotals(propertyId: string) {
  try {
    const rooms = await Room.findAll({
      where: { property_id: propertyId }
    });

    const totals = rooms.reduce((acc, room: any) => {
      acc.total_rooms++;
      acc.total_beds += room.total_beds;
      acc.available_beds += room.available_beds;
      if (room.available_beds > 0) acc.available_rooms++;
      acc.min_rent = acc.min_rent === 0 ? room.rent_per_bed : Math.min(acc.min_rent, room.rent_per_bed);
      acc.max_rent = Math.max(acc.max_rent, room.rent_per_bed);
      return acc;
    }, {
      total_rooms: 0,
      available_rooms: 0,
      total_beds: 0,
      available_beds: 0,
      min_rent: 0,
      max_rent: 0
    });

    await Property.update({
      total_rooms: totals.total_rooms,
      available_rooms: totals.available_rooms,
      total_beds: totals.total_beds,
      available_beds: totals.available_beds,
      min_rent: totals.min_rent,
      max_rent: totals.max_rent
    }, {
      where: { id: propertyId }
    });
  } catch (error) {
    console.error('Error updating property totals:', error);
  }
}
