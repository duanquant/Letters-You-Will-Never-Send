import express from 'express';
import authRouter from './controllers/auth.js';

var router = express.Router();

import lettersRouter from './controllers/letters.js';
import notesRouter from './controllers/notes.js';

router.use('/letters', lettersRouter);
router.use('/letters/:id/notes', notesRouter);
router.use('/auth', authRouter);

export default router;
