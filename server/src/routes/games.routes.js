import { Router } from 'express';
import { list, getOne } from '../controllers/games.controller.js';
import validateId from '../middleware/validateId.js';
import { create, update, _delete } from '../controllers/games.controller.js';
import validateGame from '../middleware/validateGame.js';

const router = Router();

router.get('/', list);
router.get('/:id', validateId, getOne);
router.post('/', validateGame, create)
router.put('/:id', validateId, validateGame, update)
router.delete('/:id', validateId, _delete)
export default router;