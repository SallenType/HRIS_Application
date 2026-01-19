import React from 'react'
import Sidebar from "./Sidebar"
import Topbar from "./Topbar"
import Footer from "./Footer"

function Layout({children}) {
  return (
    <div className="flex">
        <Sidebar/>
        <div className="flex-1 flex flex-col min-h-screen bg-gray-100">
            <Topbar/>
            <main className="flex-1 p-6">{children}</main>
            <Footer/>
        </div>
    </div>
  )
}

export default Layout
