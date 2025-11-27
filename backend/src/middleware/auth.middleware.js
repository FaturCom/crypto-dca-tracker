import jwt from 'jsonwebtoken';

export function authMiddleware(req, res, next) {
    const authHeader = req.headers.authorization;
    if(!authHeader || !authHeader.startsWith('Bearer ')) return res.status(401).json({ error: "Unauthorized" });
    
    const token = authHeader.split(" ")[1];
    if (!token) return res.status(401).json({ message: "Invalid token format" });
    
    try {
        const decoded = jwt.verify(token, process.env.ACCESS_KEY);
        req.userId = decoded.id;
        next();    
    } catch (error) {
        return res.status(403).json({ message: "Invalid token" });
    }
}