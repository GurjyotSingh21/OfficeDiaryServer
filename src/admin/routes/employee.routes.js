import express from 'express';
import { requireAuth } from '../../auth/middlewares/auth.middleware.js';
import {
  getEmployeeListWithStatus,
  addTeamMember,
  assignTeamRole,
  removeTeamMember,
  blockTeamMember,
  getTeamMembers,
  createProjectByAdmin,
  createTeam,
  getAllTeams,
  getMyTeams,
  deleteTeam,
  getAllProjects,
  getMyProjects,
  deleteProject,
  getTeamList,
  getEmployeeListByTeamWithStatus
} from '../controllers/employee.controller.js';

const router = express.Router();

// 🔍 Employee status
router.get('/', requireAuth, getEmployeeListWithStatus);
router.get('/test', getEmployeeListWithStatus);

// 👥 Team Management
router.post('/teams/create', requireAuth, createTeam); // ✅ NEW: Create team with optional team leader
router.post('/teams/:team_id/add-member', requireAuth, addTeamMember);
router.patch('/teams/:team_id/assign-role', requireAuth, assignTeamRole);
router.delete('/teams/:team_id/remove-member', requireAuth, removeTeamMember);
router.patch('/teams/:team_id/block-member', requireAuth, blockTeamMember);
router.get('/teams/:team_id/members', requireAuth, getTeamMembers);
router.get('/teams', requireAuth, getAllTeams);
router.get('/my-teams', requireAuth, getMyTeams); // ✅ NEW: Get teams for logged-in employee
router.delete('/teams/:team_id/delete', requireAuth, deleteTeam);
router.get('/teams/list', getTeamList);
router.get('/employees/team', requireAuth, getEmployeeListByTeamWithStatus);

// 📁 Project Management
router.post('/projects/create', requireAuth, createProjectByAdmin);
router.get('/projects/all', requireAuth, getAllProjects);
router.get('/projects/my', requireAuth, getMyProjects);
router.delete('/projects/:id', requireAuth, deleteProject);


export default router;
