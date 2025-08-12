const express = require('express');
const router = express.Router();
const resourceController = require('../controllers/resourceController');
const { authenticate, isAdmin } = require('../middlewares/authMiddleware');

router.get('/', resourceController.getAllResources);
router.get('/add', authenticate, isAdmin, resourceController.showAddForm);
router.post('/', authenticate, isAdmin, resourceController.createResource);
router.get('/:id/edit', authenticate, isAdmin, resourceController.showEditForm);
router.put('/:id', authenticate, isAdmin, resourceController.updateResource);
router.delete('/:id', authenticate, isAdmin, resourceController.deleteResource);

module.exports = router;