'use client';
import { useState } from 'react';
import Sidebar from '@/components/Sidebar';
import DynamicBackground from '@/components/DynamicBackground';
import UploadLibrary from '@/components/uploads/UploadLibrary';
import PersonaPanel from '@/components/uploads/PersonaPanel';
import styles from '@/components/uploads/Uploads.module.css';
export default function UploadsPage() {
    const [tab, setTab] = useState('images');
    return <div className="relative min-h-screen w-full overflow-x-hidden bg-[#08080A] text-sm text-white"><DynamicBackground /><Sidebar><div className={styles.page}>
        <div role="tablist" aria-label="Your saved images" className={styles.tabs}><button type="button" role="tab" id="uploads-tab" aria-selected={tab === 'images'} aria-controls="uploads-panel" onClick={() => setTab('images')}>Your uploads</button><button type="button" role="tab" id="personas-tab" aria-selected={tab === 'personas'} aria-controls="personas-panel" onClick={() => setTab('personas')}>Personas</button></div>
        {tab === 'images' ? <div id="uploads-panel" role="tabpanel" aria-labelledby="uploads-tab"><UploadLibrary /></div> : <div id="personas-panel" role="tabpanel" aria-labelledby="personas-tab" className={styles.pagePersonas}><PersonaPanel /></div>}
    </div></Sidebar></div>;
}
