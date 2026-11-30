import express from 'express';
import * as messageController from '../controllers/messages.js';

const router = express.Router();

router.get('/:id', messageController.getAllMessages);
router.post('/:id', messageController.createMessage);

export default router;