import { useState } from 'react'
import { Outlet } from 'react-router-dom'
import { Toaster } from "react-hot-toast"
import bgImage from './assets/bgImage.svg' 

function App() {
  return (
    <div 
      className="min-h-screen"
      style={{ backgroundImage: `url(${bgImage})` }}
    >
      <Toaster/>
      <main>
        <Outlet/>
      </main>
    </div>
  )
}

export default App