import express from 'express';
import { createUser, existsUser, saveUser, sendRegister } from '../controllers/users.js';

const router = express.Router();

router.get('/register', (req, res) => {
    res.render('register', {error: ''});
});

router.post('/register', createUser, existsUser, saveUser, sendRegister);

export default router;