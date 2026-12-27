import { Router } from 'express';
import * as ideasController from '../controllers/ideasController.js';
import validateId from '../middleware/validateId.js';

const router = Router();

router.get('/', ideasController.list);
router.post('/', ideasController.create);
router.get('/:id', validateId, ideasController.getById);
router.patch('/:id', validateId, ideasController.update);
router.delete('/:id', validateId, ideasController.remove);

export default router;
