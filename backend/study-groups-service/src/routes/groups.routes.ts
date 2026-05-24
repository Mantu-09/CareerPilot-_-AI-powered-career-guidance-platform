import { Router } from 'express';
import { authenticate, optionalAuth } from '../middleware/auth';
import groupsController from '../controllers/groups.controller';

const router = Router();

router.post('/create',                authenticate, groupsController.create.bind(groupsController));
router.post('/join',                  authenticate, groupsController.join.bind(groupsController));
router.get('/my',                     authenticate, groupsController.myGroups.bind(groupsController));
router.get('/invite/:code',           optionalAuth,  groupsController.getByInviteCode.bind(groupsController));
router.get('/:id',                    authenticate, groupsController.getGroup.bind(groupsController));
router.post('/:id/start',             authenticate, groupsController.start.bind(groupsController));
router.post('/:id/submit',            authenticate, groupsController.submitScore.bind(groupsController));
router.get('/:id/leaderboard',        authenticate, groupsController.leaderboard.bind(groupsController));

export default router;
