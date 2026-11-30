import express from 'express';
import chat from '../models/chat.js';

const router = express.Router();

function isAuthenticated(req, res, next) {
    if (req.session.userId) {
        next();
    } else {
        res.redirect('/base/login');
    }
}

router.get('/menu', function (req, res) {
    res.render('menu');
});

router.get('/chat', isAuthenticated, async function (req, res, next) {
    const chanelID = req.query.room;

    if(!chanelID){
        return res.redirect('/base/chats');
    }
    const room = await chat.findOne({
        chanelID,
        members: req.session.userId
    });

    if(!room){
        return res.redirect('/base/chats');
    }
    res.render('chatRoom');
});

router.get('/', function (req, res) {
    res.render('menu');
});

router.get('/chats', isAuthenticated, function (req, res) {
    res.render('chats');
});

router.get('/test-session', (req, res) => {
    res.send('User: ' + req.session.userName);
});

export default router;