import express from 'express';
var router = express.Router();

import lettersRouter from './controllers/letters.js';
import notesRouter from './controllers/notes.js';

router.use('/letters', lettersRouter);
router.use('/notes', notesRouter);

export default router;