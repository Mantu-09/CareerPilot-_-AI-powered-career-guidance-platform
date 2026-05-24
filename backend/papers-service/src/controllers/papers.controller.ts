import { Request, Response } from 'express';
import { Op } from 'sequelize';
import { 
  Paper, 
  PaperCategory, 
  ExamType, 
  Board, 
  Subject, 
  PaperDownload, 
  SavedPaper,
  PaperRating 
} from '../models';
import { logger } from '../utils/logger';

export class PapersController {
  
  // Get all categories with counts
  async getCategories(req: Request, res: Response) {
    try {
      const categories = await PaperCategory.findAll({
        where: { isActive: true },
        order: [['order', 'ASC']],
        include: [
          {
            model: ExamType,
            as: 'examTypes',
            where: { isActive: true },
            required: false,
          },
        ],
      });

      // Get paper counts for each category
      const categoriesWithCounts = await Promise.all(
        categories.map(async (category) => {
          const paperCount = await Paper.count({
            where: { categoryId: category.id, isActive: true },
          });
          return {
            ...category.toJSON(),
            paperCount,
          };
        })
      );

      res.json({
        success: true,
        data: categoriesWithCounts,
      });
    } catch (error) {
      logger.error('Error fetching categories:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch categories',
      });
    }
  }

  // Get exam types by category
  async getExamTypes(req: Request, res: Response) {
    try {
      const { categorySlug } = req.params;

      let whereClause: any = { isActive: true };

      if (categorySlug) {
        const category = await PaperCategory.findOne({
          where: { slug: categorySlug },
        });
        if (category) {
          whereClause.categoryId = category.id;
        }
      }

      const examTypes = await ExamType.findAll({
        where: whereClause,
        include: [
          {
            model: PaperCategory,
            as: 'category',
            attributes: ['id', 'name', 'slug'],
          },
        ],
      });

      res.json({
        success: true,
        data: examTypes,
      });
    } catch (error) {
      logger.error('Error fetching exam types:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch exam types',
      });
    }
  }

  // Get all boards
  async getBoards(req: Request, res: Response) {
    try {
      const { type, state } = req.query;

      let whereClause: any = { isActive: true };

      if (type) whereClause.type = type;
      if (state) whereClause.state = state;

      const boards = await Board.findAll({
        where: whereClause,
        order: [['name', 'ASC']],
      });

      res.json({
        success: true,
        data: boards,
      });
    } catch (error) {
      logger.error('Error fetching boards:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch boards',
      });
    }
  }

  // Get all subjects
  async getSubjects(req: Request, res: Response) {
    try {
      const subjects = await Subject.findAll({
        where: { isActive: true },
        order: [['name', 'ASC']],
      });

      res.json({
        success: true,
        data: subjects,
      });
    } catch (error) {
      logger.error('Error fetching subjects:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch subjects',
      });
    }
  }

  // Search papers with filters
  async searchPapers(req: Request, res: Response) {
    try {
      const {
        query,
        category,
        examType,
        board,
        subject,
        year,
        classLevel,
        stream,
        semester,
        course,
        language,
        hasSolution,
        page = 1,
        limit = 20,
        sortBy = 'year',
        sortOrder = 'desc',
      } = req.query;

      const offset = (Number(page) - 1) * Number(limit);

      // Build where clause
      let whereClause: any = { isActive: true };

      // Text search
      if (query) {
        whereClause[Op.or] = [
          { title: { [Op.iLike]: `%${query}%` } },
          { description: { [Op.iLike]: `%${query}%` } },
          { tags: { [Op.iLike]: `%${query}%` } },
        ];
      }

      // Filters
      if (year) whereClause.year = Number(year);
      if (classLevel) whereClause.classLevel = classLevel;
      if (stream) whereClause.stream = stream;
      if (semester) whereClause.semester = Number(semester);
      if (course) whereClause.course = { [Op.iLike]: `%${course}%` };
      if (language) whereClause.language = language;
      if (hasSolution === 'true') whereClause.hasSolution = true;

      // Include filters for related tables
      const includeOptions: any[] = [
        {
          model: PaperCategory,
          as: 'category',
          attributes: ['id', 'name', 'slug', 'icon'],
          where: category ? { slug: category } : undefined,
        },
        {
          model: ExamType,
          as: 'examType',
          attributes: ['id', 'name', 'slug', 'difficulty'],
          where: examType ? { slug: examType } : undefined,
        },
        {
          model: Board,
          as: 'board',
          attributes: ['id', 'name', 'shortName', 'type', 'state'],
          where: board ? { slug: board } : undefined,
          required: false,
        },
        {
          model: Subject,
          as: 'subject',
          attributes: ['id', 'name', 'slug', 'icon', 'color'],
          where: subject ? { slug: subject } : undefined,
        },
      ];

      // Sorting
      const order: any[] = [];
      if (sortBy === 'year') order.push(['year', sortOrder === 'asc' ? 'ASC' : 'DESC']);
      else if (sortBy === 'downloads') order.push(['downloadCount', 'DESC']);
      else if (sortBy === 'rating') order.push(['rating', 'DESC']);
      else if (sortBy === 'recent') order.push(['createdAt', 'DESC']);
      else order.push(['year', 'DESC']);

      const { rows: papers, count: total } = await Paper.findAndCountAll({
        where: whereClause,
        include: includeOptions,
        order,
        limit: Number(limit),
        offset,
        distinct: true,
      });

      res.json({
        success: true,
        data: {
          papers,
          pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            totalPages: Math.ceil(total / Number(limit)),
          },
        },
      });
    } catch (error) {
      logger.error('Error searching papers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to search papers',
      });
    }
  }

  // Get paper by ID or slug
  async getPaper(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const paper = await Paper.findOne({
        where: {
          [Op.or]: [{ id }, { slug: id }],
          isActive: true,
        },
        include: [
          { model: PaperCategory, as: 'category' },
          { model: ExamType, as: 'examType' },
          { model: Board, as: 'board' },
          { model: Subject, as: 'subject' },
        ],
      });

      if (!paper) {
        return res.status(404).json({
          success: false,
          message: 'Paper not found',
        });
      }

      // Increment view count
      await paper.increment('viewCount');

      res.json({
        success: true,
        data: paper,
      });
    } catch (error) {
      logger.error('Error fetching paper:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch paper',
      });
    }
  }

  // Track paper download
  async downloadPaper(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).userId; // From auth middleware if authenticated

      const paper = await Paper.findByPk(id);

      if (!paper) {
        return res.status(404).json({
          success: false,
          message: 'Paper not found',
        });
      }

      // Track download
      await PaperDownload.create({
        paperId: id,
        userId,
        ipAddress: req.ip,
        userAgent: req.get('User-Agent'),
      });

      // Increment download count
      await paper.increment('downloadCount');

      const downloadUrl = (paper as any).languageEnUrl || paper.fileUrl;
      res.json({
        success: true,
        data: {
          fileUrl: downloadUrl,
          fileName: `${paper.title}.${paper.fileType}`,
        },
      });
    } catch (error) {
      logger.error('Error downloading paper:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to process download',
      });
    }
  }

  // Get featured papers
  async getFeaturedPapers(req: Request, res: Response) {
    try {
      const { limit = 10 } = req.query;

      const papers = await Paper.findAll({
        where: { isActive: true, isFeatured: true },
        include: [
          { model: PaperCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
          { model: ExamType, as: 'examType', attributes: ['id', 'name', 'slug'] },
          { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug', 'color'] },
        ],
        order: [['downloadCount', 'DESC']],
        limit: Number(limit),
      });

      res.json({
        success: true,
        data: papers,
      });
    } catch (error) {
      logger.error('Error fetching featured papers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch featured papers',
      });
    }
  }

  // Get popular papers (most downloaded)
  async getPopularPapers(req: Request, res: Response) {
    try {
      const { limit = 10, category } = req.query;

      let whereClause: any = { isActive: true };

      if (category) {
        const cat = await PaperCategory.findOne({ where: { slug: String(category) } });
        if (cat) whereClause.categoryId = cat.id;
      }

      const papers = await Paper.findAll({
        where: whereClause,
        include: [
          { model: PaperCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
          { model: ExamType, as: 'examType', attributes: ['id', 'name', 'slug'] },
          { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug', 'color'] },
          { model: Board, as: 'board', attributes: ['id', 'name', 'shortName'] },
        ],
        order: [['downloadCount', 'DESC']],
        limit: Number(limit),
      });

      res.json({
        success: true,
        data: papers,
      });
    } catch (error) {
      logger.error('Error fetching popular papers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch popular papers',
      });
    }
  }

  // Get recent papers
  async getRecentPapers(req: Request, res: Response) {
    try {
      const { limit = 10, category } = req.query;

      let whereClause: any = { isActive: true };

      if (category) {
        const cat = await PaperCategory.findOne({ where: { slug: String(category) } });
        if (cat) whereClause.categoryId = cat.id;
      }

      const papers = await Paper.findAll({
        where: whereClause,
        include: [
          { model: PaperCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
          { model: ExamType, as: 'examType', attributes: ['id', 'name', 'slug'] },
          { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug', 'color'] },
        ],
        order: [['createdAt', 'DESC']],
        limit: Number(limit),
      });

      res.json({
        success: true,
        data: papers,
      });
    } catch (error) {
      logger.error('Error fetching recent papers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch recent papers',
      });
    }
  }

  // Get available years for filtering
  async getAvailableYears(req: Request, res: Response) {
    try {
      const { category, examType } = req.query;

      let whereClause: any = { isActive: true };

      if (category) {
        const cat = await PaperCategory.findOne({ where: { slug: String(category) } });
        if (cat) whereClause.categoryId = cat.id;
      }

      if (examType) {
        const exam = await ExamType.findOne({ where: { slug: String(examType) } });
        if (exam) whereClause.examTypeId = exam.id;
      }

      const papers = await Paper.findAll({
        where: whereClause,
        attributes: ['year'],
        group: ['year'],
        order: [['year', 'DESC']],
      });

      const years = papers.map((p) => p.year);

      res.json({
        success: true,
        data: years,
      });
    } catch (error) {
      logger.error('Error fetching available years:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch available years',
      });
    }
  }

  // Save/Bookmark paper
  async savePaper(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const userId = (req as any).userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      const paper = await Paper.findByPk(id);
      if (!paper) {
        return res.status(404).json({
          success: false,
          message: 'Paper not found',
        });
      }

      // Check if already saved
      const existing = await SavedPaper.findOne({
        where: { userId, paperId: id },
      });

      if (existing) {
        // Remove from saved
        await existing.destroy();
        return res.json({
          success: true,
          message: 'Paper removed from saved',
          saved: false,
        });
      }

      // Save paper
      await SavedPaper.create({
        userId,
        paperId: id,
        notes: req.body.notes,
      });

      res.json({
        success: true,
        message: 'Paper saved successfully',
        saved: true,
      });
    } catch (error) {
      logger.error('Error saving paper:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to save paper',
      });
    }
  }

  // Get user's saved papers
  async getSavedPapers(req: Request, res: Response) {
    try {
      const userId = (req as any).userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      const savedPapers = await SavedPaper.findAll({
        where: { userId },
        include: [
          {
            model: Paper,
            as: 'paper',
            include: [
              { model: PaperCategory, as: 'category', attributes: ['id', 'name', 'slug'] },
              { model: ExamType, as: 'examType', attributes: ['id', 'name', 'slug'] },
              { model: Subject, as: 'subject', attributes: ['id', 'name', 'slug', 'color'] },
            ],
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      res.json({
        success: true,
        data: savedPapers,
      });
    } catch (error) {
      logger.error('Error fetching saved papers:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch saved papers',
      });
    }
  }

  // Rate paper
  async ratePaper(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { rating, review } = req.body;
      const userId = (req as any).userId;

      if (!userId) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required',
        });
      }

      if (rating < 1 || rating > 5) {
        return res.status(400).json({
          success: false,
          message: 'Rating must be between 1 and 5',
        });
      }

      const paper = await Paper.findByPk(id);
      if (!paper) {
        return res.status(404).json({
          success: false,
          message: 'Paper not found',
        });
      }

      // Upsert rating
      const [paperRating, created] = await PaperRating.upsert({
        paperId: id,
        userId,
        rating,
        review,
      } as any);

      // Recalculate average rating
      const ratings = await PaperRating.findAll({
        where: { paperId: id },
      });

      const avgRating = ratings.reduce((sum, r) => sum + r.rating, 0) / ratings.length;

      await paper.update({
        rating: avgRating,
        ratingCount: ratings.length,
      });

      res.json({
        success: true,
        message: created ? 'Rating added' : 'Rating updated',
        data: {
          rating: avgRating,
          ratingCount: ratings.length,
        },
      });
    } catch (error) {
      logger.error('Error rating paper:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to rate paper',
      });
    }
  }

  // Get papers statistics
  async getStats(req: Request, res: Response) {
    try {
      const totalPapers = await Paper.count({ where: { isActive: true } });
      const totalDownloads = await Paper.sum('downloadCount', { where: { isActive: true } });
      const totalCategories = await PaperCategory.count({ where: { isActive: true } });
      const totalBoards = await Board.count({ where: { isActive: true } });
      const totalSubjects = await Subject.count({ where: { isActive: true } });

      // Papers by category
      const categories = await PaperCategory.findAll({
        where: { isActive: true },
        attributes: ['id', 'name', 'slug'],
      });

      const categoryStats = await Promise.all(
        categories.map(async (cat) => ({
          ...cat.toJSON(),
          paperCount: await Paper.count({ where: { categoryId: cat.id, isActive: true } }),
        }))
      );

      res.json({
        success: true,
        data: {
          totalPapers,
          totalDownloads: totalDownloads || 0,
          totalCategories,
          totalBoards,
          totalSubjects,
          categoryStats,
        },
      });
    } catch (error) {
      logger.error('Error fetching stats:', error);
      res.status(500).json({
        success: false,
        message: 'Failed to fetch statistics',
      });
    }
  }
}

export default new PapersController();
