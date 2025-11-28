import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

const ACCESS_EXPIRES = "1h";
const REFRESH_EXPIRES = "7d";
const pepper = process.env.PEPPER_SECRET || '';

export async function registerUser(req, res) {
    try {
        const { username, email, password, confirmPassword } = req.body;

        if(!username || !email || !password || !confirmPassword){
            return res.status(400).json({ error: "All fields are required" });
        }

        if(username.length < 3){
            return res.status(400).json({ error: "Username must be at least 3 characters long" });
        }

        if(password !== confirmPassword){
            return res.status(400).json({ error: "Passwords do not match" });
        }

        if(password.length < 6){
            return res.status(400).json({ error: "Password must be at least 6 characters long" });
        }

        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({ error: "Email already in use" });
        }

        const hashedPassword = await bcrypt.hash(password + pepper, 10);
        
        const user = await User.create({
            username,
            email,
            password: hashedPassword
        })

        const refreshToken = jwt.sign({id: user._id}, process.env.REFRESH_KEY, {expiresIn: REFRESH_EXPIRES});

        const accessToken = jwt.sign({id: user._id}, process.env.ACCESS_KEY, {expiresIn: ACCESS_EXPIRES});

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(201).json({ message: "User registered successfully", accessToken });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function loginUser(req, res) {
    try {
        const { email, password } = req.body;
        
        const user = await User.findOne({email});
        if(!user){
            return res.status(400).json({ error: "Invalid email or password" });
        }

        if(password.length < 6){
            return res.status(400).json({ error: "Password must be at least 6 characters long" });
        }

        const isPasswordValid = await bcrypt.compare(password + pepper, user.password);
        if(!isPasswordValid){
            return res.status(400).json({ error: "Invalid email or password" });
        }

        const refreshToken = jwt.sign({id: user._id}, process.env.REFRESH_KEY, {expiresIn: REFRESH_EXPIRES});

        const accessToken = jwt.sign({id: user._id}, process.env.ACCESS_KEY, {expiresIn: ACCESS_EXPIRES});

        res.cookie('refreshToken', refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000
        })

        res.status(200).json({ message: "Login successful", accessToken });

    } catch (error) {
        res.status(500).json({ error: error.message });
    }
}

export async function logoutUser(req, res) {
    res.clearCookie('refreshToken', {
        httpOnly: true,
        secure: false,
        sameSite: "strict"
    });
    res.status(200).json({ message: "Logout successful" });
}

export async function refreshAccessToken(req, res) {
    const token = req.cookies.refreshToken;
    if(!token) return res.status(401).json({ message: "No refresh token" });

    try {
        const decoded = jwt.verify(token, process.env.REFRESH_KEY);
        const accessToken = jwt.sign({id: decoded.id}, process.env.ACCESS_KEY, {expiresIn: ACCESS_EXPIRES});
        res.status(200).json({ accessToken });        
    } catch (error) {
        res.status(403).json({ message: "Invalid refresh token" });
    }
}