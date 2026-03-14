const express = require('express');
const router = express.Router();
const goalController = require('../controllers/goalController');
const { authenticateToken } = require('../middleware/auth');

// Все маршруты защищены
router.use(authenticateToken);

router.get('/', goalController.getGoals);
router.get('/stats', goalController.getStats);
router.get('/:id', goalController.getGoal);
router.post('/', goalController.createGoal);
router.put('/:id', goalController.updateGoal);
router.delete('/:id', goalController.deleteGoal);

// Подцели
router.post('/:id/subgoals', goalController.addSubgoal);
router.put('/:goalId/subgoals/:subgoalId', goalController.updateSubgoal);
router.delete('/:goalId/subgoals/:subgoalId', goalController.deleteSubgoal);

module.exports = router;
