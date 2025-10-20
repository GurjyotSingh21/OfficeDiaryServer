import express from 'express';
import { requireAuth} from '../../auth/middlewares/auth.middleware.js';
import { getEmployeeListWithStatus, searchEmployees,   addTeamMember,
  assignTeamRole,
  removeTeamMember,
  blockTeamMember,
  getTeamMembers } from '../controllers/employee.controller.js';

const router = express.Router();

router.get('/', requireAuth, getEmployeeListWithStatus);
router.get('/test', getEmployeeListWithStatus);
router.get('/search', requireAuth, searchEmployees);
// Add a member to a team
router.post('/teams/:team_id/add-member', addTeamMember);

// Assign or update a member's role
router.patch('/teams/:team_id/assign-role', assignTeamRole);

// Remove a member from a team
router.delete('/teams/:team_id/remove-member', removeTeamMember);

// Block a member in a team
router.patch('/teams/:team_id/block-member', blockTeamMember);

// Get all members of a team with name and profile
router.get('/teams/:team_id/members', getTeamMembers);
export default router;
