import React from 'react'
import { useState } from "react";

const [formData, setFormData] = useState<
    Record<string, string | number>
>({
    key: "",
    val: 0,
});

const Ccount = () => {

    const [sentence, setSentence] = useState<string>("");


  return (
    <div>
        <textarea
    rows={5}
    cols={50}
    placeholder="Enter your sentence here..."
    value={sentence}
    onChange={(e) => setSentence(e.target.value)}
/>
        
        t</div>


  )
}

export default Ccount



