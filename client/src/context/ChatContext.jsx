import React from 'react'
import { useState } from 'react'
import { createContext } from 'react'
import { useAuthContext } from './AuthContext'

export const chatContext = createContext()

const [message,setMessage] = useState([])
const [users,setUsers]=useState([])
const [unseenmessage,setUnseenMessage] = useState({})
const [selectedUsers,setSelectedUser] = useState(null)

const{axios,socket} = useAuthContext()

export const ChatContextProvider = ({children}) => {
   
    const getUsers=()=>{
        try{
            const {data} = await axios.get("messages/getsidebarusers")
            if(data.success){
                setUsers(data.data.filteredUsers)
                setUnseenMessage(data.data.unseenMessages)
            }
        }  catch (error) {
      toast.error(error.message);
    } 
    }

    // function to get messages by a particular user
    const getMessages =(userId)=>{
        try{
            const {data} = await axios.get(`messages/getmessage/${userId}`)
            if(data.success){
               setMessage(data.data.messages)
            }
        }  catch (error) {
      toast.error(error.message);
    } 
    }
    
    //function to send messages to a particular user
    const sendMessage = (userId,formData)=>{
         try{
            const {data} = await axios.post(`messages/sendmsg/${userId}`,formData)
            if(data.success){
               setMessage((previousMessage)=>[...previousMessage,data.data.message])
            }
            else{
                toast.error(data.message);
            }
        }  catch (error) {
      toast.error(error.message);
    } 
    }


    


  return (
    <chatContext.Provider value={value}>
        {children}
    </chatContext.Provider>
  )
}

export default ChatContext