import { useState } from 'react'

import './App.css'
import Webapi from './Components/webapi'


function App() {
  const [count, setCount] = useState(0)

  return (
    <>
    <Webapi  />
    </>
  )
}

export default App
