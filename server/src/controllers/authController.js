import loginUser from  "../services/authService.js"

const login = async (req,res,next) => {
    try {
        const { email, password } = req.body || {};
        if (typeof email !== "string" || !email.trim() || typeof password !== "string" || !password) {
            return res.status(400).json({
                message:"email and password are required"
            })
        }

        const result = await loginUser(email, password)
        return res.status(200).json({
            message:"login successful",
            ...result            
        })
    }catch(error){
        next(error)
    }
}


const getMe = async (req, res, next) => {
    try {
        return res.status(200).json({
            user: {
                id: req.user._id,
                name: req.user.name,
                email: req.user.email,
                role: req.user.role,
                availability: req.user.availability,
                location: req.user.location,
            }
        });
    } catch (error) {
        next(error);
    }
};

export { login, getMe };
