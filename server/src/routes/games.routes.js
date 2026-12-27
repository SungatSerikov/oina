import { Router } from 'express';
import { list, getOne } from '../controllers/games.controller.js';
import validateId from '../middleware/validateId.js';

const router = Router();

router.get('/', list);
router.get('/:id', validateId, getOne);

export default router;