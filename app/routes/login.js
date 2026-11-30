import express from 'express';
import { login, sendLogin, logout } from '../controllers/users.js';

const router = express.Router();

router.get('/login', (req, res) => {
    res.render('login', {error: ''});
});

router.post('/login', login, sendLogin);
router.get('/logout', logout);

export default router;