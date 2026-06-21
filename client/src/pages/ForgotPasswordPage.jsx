import { useState } from "react"
import { useNavigate } from "react-router-dom"

import toast from "react-hot-toast"
import assets from "../assets/assets"


const ForgotPasswordPage=() =>{
const {axios} = useAuthContext();
const[sent,setSent]=useState(false);
const[loading,setLoading]=useState(false)
const[email,setEmail]=useState("")
const navigate=useNavigate()

const handleSubmit =async(e)=>{
    e.preventDefault()
    setLoading(true)

     try {
        const {data} = await axios.post("auth/forgot-password",{ email })
        if(data.success){
            setSent(true)
            toast.success("Reset link sent!")
        }
     } catch (error) {
         toast.error(error.response?.data?.message || error.message)
        
     }
     finally{
        setLoading(false)
     }

}

  return (
 <div className="min-h-screen bg-cover bg-center flex items-center justify-center gap-8 backdrop-blur-2xl sm:justify-evenly max-sm:flex-col">
      <img src={assets.logo_big} alt="" className="max-w-50" />

      <form
        onSubmit={handleSubmit}
        className="border-2 bg-white/8 text-white border-gray-500 p-6 flex flex-col gap-6 rounded-lg shadow-lg"
      >
        <h2 className="font-bold">Forgot Password</h2>

        {sent ? (
          // show this after email is sent
          <div className="flex flex-col gap-4">
            <p className="text-sm text-gray-400">
              If <span className="text-violet-400">{email}</span> is registered,
              you'll receive a reset link shortly. Check your inbox.
            </p>
            <button
              type="button"
              onClick={() => navigate("/login")}
              className="py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer"
            >
              Back to Login
            </button>
          </div>
        ) : (
          // show email input
          <>
            <p className="text-sm text-gray-400">
              Enter your email and we'll send you a reset link.
            </p>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="p-2 border border-gray-500 rounded-md focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading}
              className="py-3 bg-gradient-to-r from-purple-400 to-violet-600 text-white rounded-md cursor-pointer disabled:opacity-50"
            >
              {loading ? "Sending..." : "Send Reset Link"}
            </button>
            <p
              onClick={() => navigate("/login")}
              className="text-sm text-violet-500 cursor-pointer text-center"
            >
              Back to Login
            </p>
          </>
        )}
      </form>
    </div>
  )
}

export default ForgotPasswordPage