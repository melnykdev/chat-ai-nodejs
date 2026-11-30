import express from 'express';
import * as userController from '../controllers/chats.js';

const router = express.Router();

function isAuthenticated(req, res, next){
    if(req.session.userId){
        next();
    } else{
        res.json({ error: "No tens autorització" });
    }
}

router.get('/', isAuthenticated, userController.getAllRooms);

router.post('/', isAuthenticated, userController.createRoom);

router.post('/join', isAuthenticated, userController.joinRoom);

router.delete('/', isAuthenticated, userController.deleteRoom);

export default router;