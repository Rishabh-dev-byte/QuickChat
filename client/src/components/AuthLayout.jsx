import React, { useEffect, useState } from 'react'
import { useAuthContext } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

const AuthLayout = ({children,authentication=true}) => {
    const[loader,setloader] = useState(false)
    const {authUser} = useAuthContext()
    const navigate = useNavigate()
    useEffect(()=>{
        if(authentication && authUser!=authentication){
            navigate("/login")
        }
        else if(!authentication && authUser != authentication){
            navigate("/")
        }
        setloader(false)
    },[])
  return (
       loader ? <h1>loading...</h1> : <>{children}</>
  )
}

export default AuthLayout