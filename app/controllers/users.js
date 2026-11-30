import User from '../models/User.js';
import bcrypt from 'bcrypt';

export const createUser = async (req, res, next) => {
    const { userName, password } = req.body;
    if (!userName || !password) {
        return res.json({ error: 'Omple tots els camps' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    req.user = new User({ userName, password: hashedPassword });
    req.user.userId = req.user._id.toString();
    return next();
};


export const existsUser = async (req, res, next) => {
    try {
        const exists = await User.findOne({ userName: req.user.userName });
        if (exists) {
            return res.json({ error: `L'usuari ${req.user.userName} ja existeix` });
        }
        return next();
    } catch (error) {
        return res.json({ error: "Error en verificar l'usuari" });
    }
};

// save in db
export const saveUser = async (req, res, next) => {
    try {
        await req.user.save();
        return next();
    } catch (error) {
        return res.json({ error: "Error en desar l'usuari a la base de dades" });
    }
};

export const sendRegister = (req, res) => {
    return res.json({ message: 'Usuari registrat correctament' });
};


export const login = async (req, res, next) => {
    const { userName, password } = req.body;

    if (!userName || !password) {
        return res.json({ error: 'Omple tots els camps' });
    }

    const user = await User.findOne({ userName });

    if (!user) {
        return res.json({ error: 'Usuari o contrasenya incorrectes' });
    }

    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
        return res.json({ error: 'Usuari o contrasenya incorrectes' });
    }

    req.user = user;
    return next();
};

// create session
export const sendLogin = (req, res) => {
    req.session.userId = req.user._id.toString();
    req.session.userName = req.user.userName;
    return res.json({ message: 'Sessió iniciada correctament' });
};

// logout
export const logout = (req, res) => {
    req.session.destroy(function () {
        res.redirect('/base/login');
    });
};