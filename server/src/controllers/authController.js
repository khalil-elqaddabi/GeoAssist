import loginUser from  "../services/authService.js"

const login = async (req,res,next) => {
    try {
        const {email,password} =req.body
        if(!email || !password) {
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
export {login}