import React, { useEffect, useState } from 'react'
import { useAuthContext } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const AuthLayout = ({children,authentication=true}) => {
    const[loader,setloader] = useState(true)
    const {authUser} = useAuthContext()
    const navigate = useNavigate()
    useEffect(()=>{
        if(authentication && !authUser){
            navigate("/login")
        }
        else if(!authentication && authUser){
            navigate("/")
        }
        setloader(false)
    },[authUser, authentication, navigate])
  return (
       loader ? <h1>loading...</h1> : <>{children}</>
  )
}

export default AuthLayout