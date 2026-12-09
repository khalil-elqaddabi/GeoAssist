import {Navigate} from "react-router-dom"


export default function ProtectedRoute({children, allowedRole}) {
    const Token = localStorage.getItem("token")
    const user = JSON.parse(localStorage.getItem("user")|| "null")

    if(!Token || !user) {
        return <Navigate to= "/login" replace/>
    }

    if(user.role !== allowedRole) {
        return <Navigate to= "/login" replace/>
    }
    return children
}