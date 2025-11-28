import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type, Schema } from "@google/genai";
import { 
  Code, 
  Terminal, 
  Map, 
  Image as ImageIcon, 
  Video, 
  Cpu, 
  Play, 
  Download, 
  FileCode, 
  Plus, 
  Trash2, 
  RefreshCw, 
  MessageSquare,
  Sparkles,
  ChevronRight,
  ChevronDown,
  Layout,
  BookOpen,
  CheckSquare,
  PenTool,
  FolderPlus,
  FilePlus,
  Edit,
  X,
  PieChart,
  Save,
  MoreVertical,
  Paperclip
} from 'lucide-react';

// --- Types ---

interface ProjectFile {
  name: string;
  content: string;
  language: string;
}

interface ChatMessage {
  role: 'user' | 'model' | 'system';
  text: string;
}

interface RoadmapItem {
  module: string;
  topics: string[];
  duration: string;
  difficulty: string;
}

interface Task {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  dueDate: string;
  completed: boolean;
}

// --- Helper Functions ---

declare global {
  interface Window {
    JSZip: any;
    Prism: any;
    XLSX: any;
    // aistudio property is already declared globally with type AIStudio
  }
}

const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => resolve((reader.result as string).split(',')[1]);
    reader.onerror = error => reject(error);
  });
};

const DEFAULT_FILES: ProjectFile[] = [
  {
    name: 'index.html',
    language: 'html',
    content: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Preview</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <div class="container">
    <h1>Hello World</h1>
    <p>Welcome to CodeBot Preview</p>
    <button id="btn">Click Me</button>
  </div>
  <script src="script.js"></script>
</body>
</html>`
  },
  {
    name: 'style.css',
    language: 'css',
    content: `body {
  font-family: sans-serif;
  background: #f0f0f0;
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  margin: 0;
}
.container {
  background: white;
  padding: 2rem;
  border-radius: 8px;
  box-shadow: 0 4px 6px rgba(0,0,0,0.1);
  text-align: center;
}
button {
  background: #3b82f6;
  color: white;
  border: none;
  padding: 0.5rem 1rem;
  border-radius: 4px;
  cursor: pointer;
}
button:hover {
  background: #2563eb;
}`
  },
  {
    name: 'script.js',
    language: 'javascript',
    content: `document.getElementById('btn').addEventListener('click', () => {
  alert('Hello from JavaScript!');
});`
  }
];

// --- Components ---

// 1. Navbar
const Navbar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const tabs = [
    { id: 'home', label: 'Home', icon: Layout },
    { id: 'codebot', label: 'CodeBot IDE', icon: Terminal },
    { id: 'roadmap', label: 'Roadmap', icon: Map },
    { id: 'notes', label: 'AI Notes', icon: BookOpen },
    { id: 'tracker', label: 'Tracker', icon: CheckSquare },
    { id: 'prompt', label: 'Prompt Lab', icon: PenTool },
    { id: 'media', label: 'AI Media', icon: Sparkles },
  ];

  return (
    <nav className="glass-panel border-b border-white/10 p-4 sticky top-0 z-50 overflow-x-auto">
      <div className="max-w-[1920px] mx-auto flex justify-between items-center min-w-max">
        <div className="flex items-center space-x-2 text-cyan-400 mr-8">
          <Cpu className="w-8 h-8" />
          <span className="text-xl font-bold tracking-wider text-white">TECH<span className="text-cyan-400">LEARNER</span>.AI</span>
        </div>
        <div className="flex space-x-1">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-3 py-2 rounded-lg transition-all duration-300 whitespace-nowrap ${
                activeTab === tab.id 
                  ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/50' 
                  : 'text-slate-400 hover:text-white hover:bg-white/5'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </div>
    </nav>
  );
};

// 2. Home Section (Updated with AI Search)
const Home = ({ setActiveTab }: { setActiveTab: (t: string) => void }) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    setSearchResult('');
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: searchQuery,
        config: {
          systemInstruction: 'You are TechLearner AI, an intelligent coding companion. Answer technical questions concisely. If the user asks for code, provide a block. If the user asks for a roadmap, list steps.'
        }
      });
      setSearchResult(response.text);
    } catch (e) {
      console.error(e);
      setSearchResult('Error connecting to AI Agent. Please try again.');
    } finally {
      setIsSearching(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-8 animate-fade-in">
      <div className="text-center py-12 space-y-6">
        <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-purple-500 neon-text">
          MASTER THE FUTURE
        </h1>
        <p className="text-xl text-slate-400 max-w-2xl mx-auto">
          The ultimate AI-powered platform for developers. Ask anything, generate code, or start building.
        </p>

        {/* AI Search Bar */}
        <div className="max-w-3xl mx-auto relative z-10 mt-10">
           <div className="relative group">
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-400 to-purple-600 rounded-lg blur opacity-30 group-hover:opacity-60 transition duration-500"></div>
              <div className="relative flex bg-slate-900 rounded-lg p-2 items-center border border-white/10">
                 <div className="pl-4 text-slate-400"><Sparkles size={20}/></div>
                 <input 
                   value={searchQuery}
                   onChange={(e) => setSearchQuery(e.target.value)}
                   onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                   placeholder="Ask anything... (e.g., 'Explain React Hooks', 'Create a Python Roadmap')"
                   className="flex-1 bg-transparent border-none text-white px-4 py-3 focus:outline-none placeholder-slate-500 text-lg"
                 />
                 <button 
                   onClick={handleSearch}
                   disabled={isSearching}
                   className="px-6 py-2 bg-gradient-to-r from-cyan-600 to-purple-600 hover:from-cyan-500 hover:to-purple-500 text-white font-bold rounded-md transition-all flex items-center gap-2 disabled:opacity-50"
                 >
                   {isSearching ? 'Thinking...' : 'Ask AI'}
                 </button>
              </div>
           </div>
        </div>

        {/* Search Result */}
        {searchResult && (
           <div className="max-w-3xl mx-auto mt-8 glass-panel p-8 rounded-xl text-left border border-cyan-500/30 relative animate-fade-in shadow-[0_0_50px_rgba(8,145,178,0.2)]">
              <button onClick={() => setSearchResult('')} className="absolute top-4 right-4 text-slate-500 hover:text-white"><X size={20}/></button>
              <h3 className="text-lg font-bold text-cyan-400 mb-4 flex items-center gap-2"><Cpu size={18}/> AI Answer</h3>
              <div className="prose prose-invert max-w-none text-slate-300 whitespace-pre-wrap leading-relaxed">
                 {searchResult}
              </div>
           </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-16">
        <FeatureCard 
          icon={Terminal} 
          title="CodeBot IDE" 
          desc="Full-stack AI coding assistant with live preview and continuous development mode."
          color="text-cyan-400"
          onClick={() => setActiveTab('codebot')}
        />
        <FeatureCard 
          icon={Map} 
          title="Smart Roadmaps" 
          desc="Generate personalized learning paths for any tech stack or skill."
          color="text-purple-400"
          onClick={() => setActiveTab('roadmap')}
        />
        <FeatureCard 
          icon={BookOpen} 
          title="AI Notes" 
          desc="Instant study notes, interview questions, and examples for any topic."
          color="text-emerald-400"
          onClick={() => setActiveTab('notes')}
        />
        <FeatureCard 
          icon={CheckSquare} 
          title="Task Tracker" 
          desc="Manage learning goals with progress tracking and Excel export."
          color="text-orange-400"
          onClick={() => setActiveTab('tracker')}
        />
        <FeatureCard 
          icon={PenTool} 
          title="Prompt Lab" 
          desc="Engineer perfect AI prompts with templates and persona builders."
          color="text-red-400"
          onClick={() => setActiveTab('prompt')}
        />
        <FeatureCard 
          icon={Sparkles} 
          title="AI Media Suite" 
          desc="Generate assets, images, and videos (Veo) for your projects instantly."
          color="text-pink-400"
          onClick={() => setActiveTab('media')}
        />
      </div>
    </div>
  );
};

const FeatureCard = ({ icon: Icon, title, desc, color, onClick }: any) => (
  <div 
    onClick={onClick}
    className="glass-panel p-6 rounded-xl hover:border-cyan-500/30 transition-all cursor-pointer group hover:bg-white/5"
  >
    <div className={`p-3 rounded-lg bg-white/5 w-fit mb-4 group-hover:bg-white/10 transition-colors ${color}`}>
      <Icon className="w-8 h-8" />
    </div>
    <h3 className="text-xl font-bold text-white mb-2">{title}</h3>
    <p className="text-slate-400">{desc}</p>
  </div>
);

// 3. CodeBot IDE (Enhanced)
const CodeBot = () => {
  const [files, setFiles] = useState<ProjectFile[]>(DEFAULT_FILES);
  const [activeFileIndex, setActiveFileIndex] = useState(0);
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([
    { role: 'system', text: 'Welcome to CodeBot! I can help you write code, create files, and debug. Attach an image for reference if needed!' }
  ]);
  const [prompt, setPrompt] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [iframeSrc, setIframeSrc] = useState('');
  
  // File Explorer State
  const [editingFileIndex, setEditingFileIndex] = useState<number | null>(null);
  const [editName, setEditName] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState<number | null>(null);
  const [newFolderInput, setNewFolderInput] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');
  
  // Attachment State
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const activeFile = files[activeFileIndex] || files[0];

  useEffect(() => {
    if (window.Prism) window.Prism.highlightAll();
  }, [activeFile?.content, activeFileIndex]);

  useEffect(() => updatePreview(), [files]);

  const updatePreview = () => {
    if (files.length === 0) return;
    const htmlFile = files.find(f => f.name.endsWith('.html')) || files[0];
    const cssFile = files.find(f => f.name.endsWith('.css'));
    const jsFile = files.find(f => f.name.endsWith('.js'));
    if (!htmlFile) return;

    let content = htmlFile.content;
    if (cssFile) content = content.replace('</head>', `<style>${cssFile.content}</style></head>`);
    if (jsFile) content = content.replace('</body>', `<script>${jsFile.content}</script></body>`);
    setIframeSrc(content);
  };

  const handleChat = async () => {
    if (!prompt.trim() && !attachment) return;
    setIsProcessing(true);
    const userMsg = prompt;
    setChatHistory(prev => [...prev, { role: 'user', text: userMsg + (attachment ? ` [Attachment: ${attachment.name}]` : '') }]);
    setPrompt('');
    
    // Process Attachment
    let imagePart = null;
    if (attachment) {
      try {
        const base64 = await fileToBase64(attachment);
        imagePart = { inlineData: { data: base64, mimeType: attachment.type } };
      } catch (e) {
        console.error("Error reading file", e);
      }
      setAttachment(null);
    }

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const fileContext = files.map(f => `Filename: ${f.name}\nContent:\n${f.content}`).join('\n---\n');
      const systemInstruction = `You are CodeBot, an expert web developer.
      Current files:
      ${fileContext}
      User Request: ${userMsg}
      Respond in JSON:
      {
        "files": [ { "name": "path/filename.ext", "content": "full code", "language": "lang" } ],
        "explanation": "Brief summary"
      }
      Update existing files or create new ones. Do NOT omit code.`;

      // Construct contents with potential image
      const parts: any[] = [{ text: systemInstruction }];
      if (imagePart) parts.push(imagePart);

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: parts, // Pass array of parts
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              files: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING },
                    content: { type: Type.STRING },
                    language: { type: Type.STRING }
                  }
                }
              },
              explanation: { type: Type.STRING }
            }
          }
        }
      });

      const result = JSON.parse(response.text);
      if (result.files?.length) {
        const newFiles = [...files];
        result.files.forEach((updatedFile: ProjectFile) => {
          const idx = newFiles.findIndex(f => f.name === updatedFile.name);
          if (idx !== -1) newFiles[idx] = updatedFile;
          else newFiles.push(updatedFile);
        });
        setFiles(newFiles);
      }
      setChatHistory(prev => [...prev, { role: 'model', text: result.explanation }]);
    } catch (e) {
      setChatHistory(prev => [...prev, { role: 'model', text: 'Error generating code.' }]);
    } finally {
      setIsProcessing(false);
    }
  };

  // --- File System Operations ---

  const createNewFile = () => {
    const name = promptUser("Enter file name (e.g., js/app.js):", "newfile.js");
    if (name) {
      setFiles([...files, { name, content: '// New File', language: 'javascript' }]);
      setActiveFileIndex(files.length); // Select new file
    }
  };

  const createNewFolder = () => {
    setNewFolderInput(true);
  };

  const confirmNewFolder = () => {
    if (newFolderName) {
      // Create a .keep file to represent the folder
      setFiles([...files, { name: `${newFolderName}/.keep`, content: '', language: 'text' }]);
      setNewFolderName('');
      setNewFolderInput(false);
    }
  };

  const deleteFile = (index: number) => {
    setShowDeleteConfirm(index);
  };

  const confirmDelete = (index: number) => {
    const newFiles = files.filter((_, i) => i !== index);
    setFiles(newFiles);
    if (activeFileIndex >= newFiles.length) setActiveFileIndex(Math.max(0, newFiles.length - 1));
    setShowDeleteConfirm(null);
  };

  const startRename = (index: number) => {
    setEditingFileIndex(index);
    setEditName(files[index].name);
  };

  const saveRename = () => {
    if (editingFileIndex !== null && editName) {
      const newFiles = [...files];
      newFiles[editingFileIndex].name = editName;
      setFiles(newFiles);
      setEditingFileIndex(null);
      setEditName('');
    }
  };

  const promptUser = (msg: string, def: string) => {
    return window.prompt(msg, def);
  };

  const downloadProject = async () => {
    if (!window.JSZip) return;
    const zip = new window.JSZip();
    files.forEach(f => {
       if(!f.name.endsWith('.keep')) zip.file(f.name, f.content);
    });
    const content = await zip.generateAsync({ type: "blob" });
    const url = URL.createObjectURL(content);
    const a = document.createElement("a");
    a.href = url;
    a.download = "project.zip";
    a.click();
  };

  return (
    <div className="flex h-[calc(100vh-80px)] overflow-hidden">
      {/* Sidebar */}
      <div className="w-1/4 min-w-[300px] border-r border-white/10 flex flex-col bg-slate-900/50">
        <div className="p-3 border-b border-white/10 flex justify-between items-center bg-slate-900">
           <span className="font-bold text-cyan-400 text-sm flex items-center gap-2"><FileCode size={16}/> Explorer</span>
           <div className="flex gap-1">
             <button onClick={createNewFile} title="New File" className="p-1 hover:bg-white/10 rounded"><FilePlus size={14}/></button>
             <button onClick={createNewFolder} title="New Folder" className="p-1 hover:bg-white/10 rounded"><FolderPlus size={14}/></button>
             <button onClick={downloadProject} title="Download ZIP" className="p-1 hover:bg-white/10 rounded"><Download size={14}/></button>
           </div>
        </div>
        
        {/* New Folder Input */}
        {newFolderInput && (
          <div className="p-2 flex gap-2 bg-slate-800">
             <input autoFocus className="bg-slate-900 border border-slate-600 rounded px-2 py-1 text-xs flex-1" value={newFolderName} onChange={e => setNewFolderName(e.target.value)} placeholder="Folder name" onKeyDown={e => e.key === 'Enter' && confirmNewFolder()}/>
             <button onClick={confirmNewFolder} className="text-green-400"><CheckSquare size={14}/></button>
             <button onClick={() => setNewFolderInput(false)} className="text-red-400"><X size={14}/></button>
          </div>
        )}

        <div className="flex-1 overflow-y-auto p-2">
          {files.map((file, idx) => (
            <div 
              key={idx}
              onClick={() => setActiveFileIndex(idx)}
              className={`p-2 rounded cursor-pointer flex items-center justify-between group text-sm ${activeFileIndex === idx ? 'bg-cyan-900/30 text-cyan-300' : 'text-slate-400 hover:bg-white/5'}`}
            >
              <div className="flex items-center gap-2 overflow-hidden">
                {file.name.includes('/') ? <FolderPlus size={12} className="text-yellow-500 flex-shrink-0" /> : <Code size={12} className="flex-shrink-0" />}
                {editingFileIndex === idx ? (
                  <input 
                    className="bg-slate-800 text-white px-1 rounded w-full"
                    value={editName}
                    onChange={e => setEditName(e.target.value)}
                    onClick={e => e.stopPropagation()}
                    onKeyDown={e => e.key === 'Enter' && saveRename()}
                    onBlur={saveRename}
                    autoFocus
                  />
                ) : (
                  <span className="truncate">{file.name}</span>
                )}
              </div>
              
              <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                <Edit size={12} className="hover:text-cyan-400" onClick={(e) => { e.stopPropagation(); startRename(idx); }} />
                <Trash2 size={12} className="hover:text-red-400" onClick={(e) => { e.stopPropagation(); deleteFile(idx); }} />
              </div>
            </div>
          ))}
        </div>

        {/* Delete Modal */}
        {showDeleteConfirm !== null && (
          <div className="absolute inset-0 bg-black/50 flex items-center justify-center z-50">
             <div className="bg-slate-800 p-4 rounded border border-white/10 shadow-xl">
                <p className="text-sm mb-4">Are you sure you want to delete <b>{files[showDeleteConfirm].name}</b>?</p>
                <div className="flex justify-end gap-2">
                  <button onClick={() => setShowDeleteConfirm(null)} className="px-3 py-1 rounded bg-slate-700 hover:bg-slate-600 text-sm">Cancel</button>
                  <button onClick={() => confirmDelete(showDeleteConfirm)} className="px-3 py-1 rounded bg-red-600 hover:bg-red-500 text-sm">Delete</button>
                </div>
             </div>
          </div>
        )}

        {/* Chat Area */}
        <div className="h-1/2 border-t border-white/10 flex flex-col bg-black/20">
           <div className="flex-1 overflow-y-auto p-4 space-y-3">
             {chatHistory.map((msg, i) => (
               <div key={i} className={`p-2 rounded text-xs ${msg.role === 'user' ? 'bg-cyan-900/20 ml-4 border border-cyan-500/30' : 'bg-slate-800 mr-4'}`}>
                 {msg.text}
               </div>
             ))}
             {isProcessing && <div className="text-cyan-400 text-xs animate-pulse">Thinking...</div>}
           </div>
           
           {/* Attachment Badge */}
           {attachment && (
              <div className="px-3 py-1 bg-slate-800 flex items-center justify-between text-xs text-cyan-400 border-t border-white/5">
                 <span className="truncate max-w-[200px] flex items-center gap-1"><Paperclip size={10}/> {attachment.name}</span>
                 <button onClick={() => setAttachment(null)} className="hover:text-white"><X size={10}/></button>
              </div>
           )}

           <div className="p-3 border-t border-white/10 bg-slate-900">
             <div className="flex gap-2 items-center">
               <input 
                 type="file" 
                 ref={fileInputRef} 
                 onChange={(e) => e.target.files && setAttachment(e.target.files[0])} 
                 hidden 
                 accept="image/*"
               />
               <button onClick={() => fileInputRef.current?.click()} className="text-slate-400 hover:text-white p-1">
                 <Paperclip size={16} />
               </button>
               <input 
                 value={prompt}
                 onChange={(e) => setPrompt(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleChat()}
                 placeholder="Ask AI to generate code..."
                 className="flex-1 bg-slate-800 border-none rounded px-3 py-2 text-sm focus:ring-1 focus:ring-cyan-500"
               />
               <button onClick={handleChat} disabled={isProcessing} className="bg-cyan-600 p-2 rounded hover:bg-cyan-500">
                 <MessageSquare size={16} />
               </button>
             </div>
           </div>
        </div>
      </div>

      {/* Editor */}
      <div className="flex-1 flex flex-col border-r border-white/10 bg-[#1e1e1e]">
        {activeFile ? (
          <div className="relative flex-1 overflow-hidden">
            <textarea
              value={activeFile.content}
              onChange={(e) => {
                const newFiles = [...files];
                newFiles[activeFileIndex].content = e.target.value;
                setFiles(newFiles);
              }}
              className="absolute inset-0 w-full h-full bg-transparent text-transparent caret-white p-4 font-mono text-sm resize-none focus:outline-none z-10 leading-6"
              spellCheck="false"
            />
            <pre className="absolute inset-0 w-full h-full p-4 font-mono text-sm pointer-events-none m-0 leading-6">
              <code className={`language-${activeFile.language}`}>
                {activeFile.content}
              </code>
            </pre>
          </div>
        ) : (
           <div className="flex-1 flex items-center justify-center text-slate-500">Select a file to edit</div>
        )}
      </div>

      {/* Preview */}
      <div className="w-1/3 min-w-[300px] bg-white flex flex-col">
        <div className="bg-slate-100 border-b border-slate-200 p-2 flex justify-between items-center">
           <span className="text-xs font-bold text-slate-500 uppercase">Preview</span>
           <button onClick={updatePreview} className="text-slate-500 hover:text-slate-800"><RefreshCw size={14}/></button>
        </div>
        <iframe srcDoc={iframeSrc} className="flex-1 w-full h-full border-none" title="Preview" sandbox="allow-scripts allow-modals" />
      </div>
    </div>
  );
};

// 4. Task Tracker (Unchanged but included for context if needed, focusing on attachments mainly)
const Tracker = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [newTask, setNewTask] = useState('');
  const [priority, setPriority] = useState<'High' | 'Medium' | 'Low'>('Medium');
  const [dueDate, setDueDate] = useState('');

  const addTask = () => {
    if (!newTask) return;
    const task: Task = {
      id: Date.now().toString(),
      title: newTask,
      priority,
      dueDate: dueDate || new Date().toISOString().split('T')[0],
      completed: false
    };
    setTasks([...tasks, task]);
    setNewTask('');
  };

  const toggleTask = (id: string) => {
    setTasks(tasks.map(t => t.id === id ? { ...t, completed: !t.completed } : t));
  };

  const deleteTask = (id: string) => {
    setTasks(tasks.filter(t => t.id !== id));
  };

  const exportData = (type: 'xlsx' | 'csv') => {
    if (!window.XLSX) return alert('Export library loading...');
    const ws = window.XLSX.utils.json_to_sheet(tasks);
    const wb = window.XLSX.utils.book_new();
    window.XLSX.utils.book_append_sheet(wb, ws, "Tasks");
    window.XLSX.writeFile(wb, `tasks.${type}`);
  };

  const completedCount = tasks.filter(t => t.completed).length;
  const progress = tasks.length ? (completedCount / tasks.length) * 100 : 0;

  return (
    <div className="max-w-6xl mx-auto p-8 animate-fade-in">
       <div className="flex justify-between items-center mb-8">
         <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-red-500">Task Tracker</h2>
         <div className="flex gap-2">
            <button onClick={() => exportData('xlsx')} className="flex items-center gap-2 bg-green-700 hover:bg-green-600 px-4 py-2 rounded text-sm"><Download size={14}/> Export XLSX</button>
            <button onClick={() => exportData('csv')} className="flex items-center gap-2 bg-slate-700 hover:bg-slate-600 px-4 py-2 rounded text-sm"><Download size={14}/> CSV</button>
         </div>
       </div>

       <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
         {/* Input Section */}
         <div className="glass-panel p-6 rounded-xl h-fit">
           <h3 className="text-xl font-bold mb-4 flex items-center gap-2"><Plus size={20}/> Add Task</h3>
           <div className="space-y-4">
             <input value={newTask} onChange={e => setNewTask(e.target.value)} placeholder="Task Title" className="w-full bg-slate-800 border border-slate-700 rounded p-2 focus:ring-1 focus:ring-orange-500"/>
             <div className="flex gap-2">
                <select value={priority} onChange={(e: any) => setPriority(e.target.value)} className="bg-slate-800 border border-slate-700 rounded p-2 flex-1">
                   <option>High</option>
                   <option>Medium</option>
                   <option>Low</option>
                </select>
                <input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)} className="bg-slate-800 border border-slate-700 rounded p-2 flex-1"/>
             </div>
             <button onClick={addTask} className="w-full bg-orange-600 hover:bg-orange-500 py-2 rounded font-bold">Add Task</button>
           </div>
         </div>

         {/* List Section */}
         <div className="lg:col-span-2 space-y-6">
            {/* Progress */}
            <div className="glass-panel p-6 rounded-xl">
               <div className="flex justify-between mb-2 text-sm text-slate-400">
                  <span>Progress</span>
                  <span>{Math.round(progress)}%</span>
               </div>
               <div className="h-4 bg-slate-800 rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-orange-500 to-red-500 transition-all duration-500" style={{ width: `${progress}%` }}></div>
               </div>
            </div>

            {/* Task List */}
            <div className="glass-panel p-6 rounded-xl">
              <h3 className="text-xl font-bold mb-4">Your Tasks</h3>
              {tasks.length === 0 ? (
                <div className="text-slate-500 text-center py-8">No tasks yet. Start planning!</div>
              ) : (
                <div className="space-y-2">
                   {tasks.map(task => (
                      <div key={task.id} className={`flex items-center justify-between p-3 rounded border ${task.completed ? 'bg-green-900/10 border-green-900/30' : 'bg-slate-800/50 border-white/5'}`}>
                         <div className="flex items-center gap-3">
                            <button onClick={() => toggleTask(task.id)} className={`w-5 h-5 rounded border flex items-center justify-center ${task.completed ? 'bg-green-500 border-green-500 text-white' : 'border-slate-500'}`}>
                              {task.completed && <CheckSquare size={12}/>}
                            </button>
                            <div className={task.completed ? 'opacity-50 line-through' : ''}>
                               <div className="font-medium">{task.title}</div>
                               <div className="text-xs text-slate-400">{task.dueDate} • <span className={`${task.priority === 'High' ? 'text-red-400' : 'text-slate-400'}`}>{task.priority}</span></div>
                            </div>
                         </div>
                         <button onClick={() => deleteTask(task.id)} className="text-slate-500 hover:text-red-400"><Trash2 size={16}/></button>
                      </div>
                   ))}
                </div>
              )}
            </div>
         </div>
       </div>
    </div>
  );
};

// 5. Prompt Lab (Enhanced with Attachment)
const PromptLab = () => {
  const [activeTool, setActiveTool] = useState('templates');
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const tools = [
    { id: 'templates', label: 'Templates' },
    { id: 'rewrite', label: 'Rewrite' },
    { id: 'persona', label: 'Persona Builder' },
    { id: 'context', label: 'Context Engineer' },
  ];

  const handleGenerate = async () => {
    if (!input && !attachment) return;
    setLoading(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    let promptText = '';
    if (activeTool === 'rewrite') promptText = `Rewrite and optimize this prompt for better AI results. Explain why: ${input}`;
    else if (activeTool === 'persona') promptText = `Create a detailed System Instruction for an AI Persona described as: ${input}. Include tone, constraints, and knowledge base.`;
    else if (activeTool === 'context') promptText = `Enhance this prompt by adding necessary context, constraints, and output format requirements: ${input}`;
    else promptText = input;

    if (attachment) promptText += "\n\nRefer to the attached image for context.";

    try {
      let parts: any[] = [{ text: promptText }];
      if (attachment) {
         const base64 = await fileToBase64(attachment);
         parts.push({ inlineData: { data: base64, mimeType: attachment.type } });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: parts
      });
      setOutput(response.text);
    } catch (e) {
      setOutput('Error generating response.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-8 animate-fade-in">
       <div className="mb-8">
          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-pink-500 mb-6">Prompt Engineering Lab</h2>
          <div className="flex gap-2 border-b border-white/10 pb-4">
             {tools.map(t => (
               <button 
                 key={t.id} 
                 onClick={() => setActiveTool(t.id)} 
                 className={`px-4 py-2 rounded-lg transition-colors ${activeTool === t.id ? 'bg-red-500/20 text-red-300' : 'hover:bg-white/5 text-slate-400'}`}
               >
                 {t.label}
               </button>
             ))}
          </div>
       </div>

       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="glass-panel p-6 rounded-xl">
             <h3 className="text-lg font-bold mb-4 text-white">Input</h3>
             {activeTool === 'templates' ? (
                <div className="space-y-2">
                   {['Code Generation', 'Creative Writing', 'Data Analysis', 'Roleplay'].map(t => (
                      <div key={t} className="p-3 bg-slate-800 rounded cursor-pointer hover:bg-slate-700" onClick={() => setOutput(`Template for ${t}:\n\n"Act as an expert in ${t}..."`)}>
                         {t}
                      </div>
                   ))}
                </div>
             ) : (
                <>
                  <textarea 
                    value={input} 
                    onChange={e => setInput(e.target.value)} 
                    className="w-full h-48 bg-slate-900 border border-slate-700 rounded p-4 focus:ring-1 focus:ring-red-500 resize-none"
                    placeholder={`Enter your ${activeTool} details...`}
                  />
                  
                  {/* Attachment Section */}
                  <div className="mt-4 flex items-center gap-2">
                     <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={e => e.target.files && setAttachment(e.target.files[0])}/>
                     <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-3 py-1 bg-slate-800 rounded hover:bg-slate-700 border border-white/5 text-sm text-slate-400">
                        <Paperclip size={14}/> {attachment ? attachment.name : 'Attach Image'}
                     </button>
                     {attachment && <button onClick={() => setAttachment(null)} className="text-red-400"><X size={16}/></button>}
                  </div>

                  <button onClick={handleGenerate} disabled={loading} className="mt-4 w-full bg-red-600 hover:bg-red-500 py-2 rounded font-bold">
                    {loading ? 'Processing...' : 'Generate'}
                  </button>
                </>
             )}
          </div>
          <div className="glass-panel p-6 rounded-xl relative">
             <h3 className="text-lg font-bold mb-4 text-white">Output</h3>
             <textarea readOnly value={output} className="w-full h-64 bg-black/30 border border-white/5 rounded p-4 text-slate-300 resize-none focus:outline-none"/>
             <button onClick={() => navigator.clipboard.writeText(output)} className="absolute bottom-8 right-8 bg-white/10 hover:bg-white/20 px-3 py-1 rounded text-xs">Copy</button>
          </div>
       </div>
    </div>
  );
};

// 6. Notes Generator (Enhanced with Attachment)
const NotesGenerator = () => {
  const [topic, setTopic] = useState('');
  const [notes, setNotes] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateNotes = async () => {
    if (!topic && !attachment) return;
    setLoading(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    const promptText = `Generate comprehensive study notes for: ${topic} ${attachment ? 'based on the attached image' : ''}.
        Return JSON with fields: "title", "summary", "keyPoints" (array), "example", "useCases" (array), "interviewQuestions" (array).`;

    try {
      let parts: any[] = [{ text: promptText }];
      if (attachment) {
         const base64 = await fileToBase64(attachment);
         parts.push({ inlineData: { data: base64, mimeType: attachment.type } });
      }

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: parts,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              summary: { type: Type.STRING },
              keyPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
              example: { type: Type.STRING },
              useCases: { type: Type.ARRAY, items: { type: Type.STRING } },
              interviewQuestions: { type: Type.ARRAY, items: { type: Type.STRING } }
            }
          }
        }
      });
      setNotes(JSON.parse(response.text));
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const downloadNotes = (format: 'pdf' | 'docx') => {
    if (!notes) return;
    const content = `
      ${notes.title}
      \n\nSUMMARY:\n${notes.summary}
      \n\nKEY POINTS:\n${notes.keyPoints.join('\n- ')}
      \n\nEXAMPLE:\n${notes.example}
      \n\nUSE CASES:\n${notes.useCases.join('\n- ')}
      \n\nINTERVIEW QUESTIONS:\n${notes.interviewQuestions.join('\n- ')}
    `;
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${notes.title.replace(/\s+/g, '_')}_notes.${format === 'pdf' ? 'txt' : 'doc'}`;
    a.click();
  };

  return (
    <div className="max-w-4xl mx-auto p-8 animate-fade-in">
       <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-500 mb-4">AI Notes Generator</h2>
          <div className="max-w-lg mx-auto space-y-3">
             <div className="flex gap-2">
                <input value={topic} onChange={e => setTopic(e.target.value)} placeholder="Topic (e.g., React Hooks, Quantum Computing)" className="flex-1 bg-slate-800 border border-slate-700 rounded px-4 py-2"/>
                <button onClick={generateNotes} disabled={loading} className="bg-emerald-600 hover:bg-emerald-500 px-6 py-2 rounded font-bold">
                  {loading ? 'Generating...' : 'Generate'}
                </button>
             </div>
             <div className="flex justify-center">
                <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={e => e.target.files && setAttachment(e.target.files[0])}/>
                 <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-3 py-1 bg-slate-800 rounded hover:bg-slate-700 border border-white/5 text-sm text-slate-400">
                    <Paperclip size={14}/> {attachment ? attachment.name : 'Upload Reference Diagram/Image'}
                 </button>
                 {attachment && <button onClick={() => setAttachment(null)} className="ml-2 text-red-400"><X size={16}/></button>}
             </div>
          </div>
       </div>

       {notes && (
         <div className="glass-panel p-8 rounded-xl space-y-8 animate-fade-in">
            <div className="flex justify-between items-start border-b border-white/10 pb-4">
               <div>
                  <h1 className="text-4xl font-black text-white">{notes.title}</h1>
                  <p className="text-slate-400 mt-2">{notes.summary}</p>
               </div>
               <div className="flex gap-2">
                  <button onClick={() => downloadNotes('pdf')} className="p-2 bg-white/10 rounded hover:bg-white/20" title="Download PDF"><Download size={16}/></button>
                  <button onClick={() => downloadNotes('docx')} className="p-2 bg-white/10 rounded hover:bg-white/20" title="Download DOCX"><FileCode size={16}/></button>
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
               <div className="bg-emerald-900/10 p-4 rounded border border-emerald-500/20">
                  <h3 className="font-bold text-emerald-400 mb-3 flex items-center gap-2"><CheckSquare size={16}/> Key Points</h3>
                  <ul className="list-disc list-inside space-y-2 text-slate-300 text-sm">
                     {notes.keyPoints.map((p: string, i: number) => <li key={i}>{p}</li>)}
                  </ul>
               </div>
               <div className="bg-blue-900/10 p-4 rounded border border-blue-500/20">
                  <h3 className="font-bold text-blue-400 mb-3 flex items-center gap-2"><Code size={16}/> Example</h3>
                  <pre className="bg-black/30 p-2 rounded text-xs overflow-x-auto font-mono text-slate-300">
                     {notes.example}
                  </pre>
               </div>
            </div>

            <div className="space-y-4">
               <h3 className="font-bold text-purple-400 border-b border-white/5 pb-2">Common Interview Questions</h3>
               <div className="grid gap-2">
                  {notes.interviewQuestions.map((q: string, i: number) => (
                    <div key={i} className="bg-white/5 p-3 rounded text-sm text-slate-300 hover:bg-white/10 transition-colors">
                       <span className="text-purple-500 font-bold mr-2">Q{i+1}.</span> {q}
                    </div>
                  ))}
               </div>
            </div>
         </div>
       )}
    </div>
  );
};

// 7. Roadmap Generator (Existing)
const RoadmapGenerator = () => {
  const [topic, setTopic] = useState('');
  const [roadmap, setRoadmap] = useState<RoadmapItem[]>([]);
  const [loading, setLoading] = useState(false);

  const generateRoadmap = async () => {
    if (!topic) return;
    setLoading(true);
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: `Create a detailed learning roadmap for: ${topic}.
        Return a JSON object with a "steps" array. Each step should have: "module" (name), "topics" (array of strings), "duration", and "difficulty".`,
        config: {
          responseMimeType: 'application/json',
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              steps: {
                type: Type.ARRAY,
                items: {
                  type: Type.OBJECT,
                  properties: {
                    module: { type: Type.STRING },
                    topics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    duration: { type: Type.STRING },
                    difficulty: { type: Type.STRING }
                  }
                }
              }
            }
          }
        }
      });
      const data = JSON.parse(response.text);
      if (data.steps) setRoadmap(data.steps);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-8 animate-fade-in">
      <div className="text-center mb-12">
        <h2 className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-500 mb-4">
          AI Roadmap Generator
        </h2>
        <div className="mt-8 flex max-w-lg mx-auto gap-2">
          <input 
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Full Stack Python, Cloud Computing..." 
            className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 focus:outline-none focus:border-purple-500"
          />
          <button 
            onClick={generateRoadmap}
            disabled={loading}
            className="bg-purple-600 hover:bg-purple-500 px-6 py-3 rounded-lg font-bold disabled:opacity-50"
          >
            {loading ? 'Generating...' : 'Generate'}
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {roadmap.map((step, i) => (
          <div key={i} className="glass-panel p-6 rounded-xl border-l-4 border-purple-500 flex flex-col md:flex-row gap-6">
             <div className="flex-shrink-0 flex flex-col items-center justify-center w-24">
                <div className="text-3xl font-black text-white/20">0{i+1}</div>
                <div className="text-xs text-purple-400 font-bold uppercase">{step.difficulty}</div>
             </div>
             <div className="flex-1">
               <div className="flex justify-between items-start mb-4">
                 <h3 className="text-2xl font-bold text-white">{step.module}</h3>
                 <span className="bg-white/10 px-3 py-1 rounded text-sm">{step.duration}</span>
               </div>
               <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                 {step.topics.map((t, ti) => (
                   <div key={ti} className="flex items-center gap-2 text-slate-300">
                     <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                     {t}
                   </div>
                 ))}
               </div>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// 8. Media Suite (Enhanced with Attachment)
const MediaSuite = () => {
  const [mode, setMode] = useState<'image' | 'video'>('image');
  const [prompt, setPrompt] = useState('');
  const [loading, setLoading] = useState(false);
  const [resultUrl, setResultUrl] = useState('');
  const [status, setStatus] = useState('');
  const [attachment, setAttachment] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const generateMedia = async () => {
    if (!prompt) return;
    setLoading(true);
    setResultUrl('');
    setStatus('Initializing AI...');

    try {
      if (mode === 'image') {
        setStatus('Generating Image...');
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        
        let contents: any[] = [{ text: prompt }];
        if (attachment) {
           const base64 = await fileToBase64(attachment);
           contents.push({ inlineData: { data: base64, mimeType: attachment.type } });
        }

        const response = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image', // Supports editing if image input provided
          contents: contents,
        });
        
        const parts = response.candidates?.[0]?.content?.parts;
        if (parts) {
          for (const part of parts) {
            if (part.inlineData) {
              setResultUrl(`data:${part.inlineData.mimeType};base64,${part.inlineData.data}`);
              break;
            }
          }
        }
      } else {
        const hasKey = await window.aistudio?.hasSelectedApiKey();
        if (!hasKey) {
          await window.aistudio?.openSelectKey();
        }
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        setStatus('Requesting Video Generation...');
        
        // Prepare Video Config
        const videoConfig: any = {
           model: 'veo-3.1-fast-generate-preview',
           prompt: prompt,
           config: {
             numberOfVideos: 1,
             resolution: '720p',
             aspectRatio: '16:9'
           }
        };

        if (attachment) {
           const base64 = await fileToBase64(attachment);
           videoConfig.image = { imageBytes: base64, mimeType: attachment.type };
        }

        let operation = await ai.models.generateVideos(videoConfig);
        
        setStatus('Processing video...');
        while (!operation.done) {
          await new Promise(resolve => setTimeout(resolve, 5000));
          operation = await ai.operations.getVideosOperation({operation: operation});
          setStatus('Still processing...');
        }
        const videoUri = operation.response?.generatedVideos?.[0]?.video?.uri;
        if (videoUri) {
           const videoRes = await fetch(`${videoUri}&key=${process.env.API_KEY}`);
           const blob = await videoRes.blob();
           setResultUrl(URL.createObjectURL(blob));
        }
      }
    } catch (e) {
      console.error(e);
      setStatus('Error generating media.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto p-8 animate-fade-in">
       <div className="flex justify-center space-x-4 mb-8">
         <button onClick={() => setMode('image')} className={`px-6 py-3 rounded-lg flex items-center gap-2 ${mode === 'image' ? 'bg-pink-600 text-white' : 'glass-panel text-slate-400'}`}>
           <ImageIcon size={20} /> AI Image
         </button>
         <button onClick={() => setMode('video')} className={`px-6 py-3 rounded-lg flex items-center gap-2 ${mode === 'video' ? 'bg-pink-600 text-white' : 'glass-panel text-slate-400'}`}>
           <Video size={20} /> Veo Video
         </button>
       </div>

       <div className="glass-panel p-8 rounded-xl">
         <textarea 
           value={prompt}
           onChange={(e) => setPrompt(e.target.value)}
           placeholder={`Describe the ${mode} you want to create...`}
           className="w-full bg-slate-900/50 border border-white/10 rounded-lg p-4 mb-4 focus:outline-none focus:border-pink-500 h-32 resize-none"
         />

         <div className="flex justify-between items-center mb-4">
            <input type="file" ref={fileInputRef} hidden accept="image/*" onChange={e => e.target.files && setAttachment(e.target.files[0])}/>
            <button onClick={() => fileInputRef.current?.click()} className="flex items-center gap-2 px-3 py-2 bg-slate-800 rounded hover:bg-slate-700 border border-white/5 text-sm text-slate-400">
              <Paperclip size={16}/> {attachment ? attachment.name : 'Attach Reference Image'}
            </button>
            {attachment && <button onClick={() => setAttachment(null)} className="text-red-400"><X size={16}/></button>}
         </div>

         <div className="flex justify-between items-center">
           <span className="text-sm text-slate-500 italic">
             {mode === 'video' ? 'Note: Veo requires a paid API key.' : 'Gemini 2.5 Flash Image'}
           </span>
           <button onClick={generateMedia} disabled={loading} className="bg-pink-600 hover:bg-pink-500 px-8 py-3 rounded-lg font-bold flex items-center gap-2 disabled:opacity-50">
             <Sparkles size={18} /> {loading ? 'Generating...' : 'Generate Asset'}
           </button>
         </div>
       </div>

       {(loading || resultUrl) && (
         <div className="mt-8 glass-panel p-4 rounded-xl min-h-[300px] flex flex-col items-center justify-center">
            {loading ? (
              <div className="flex flex-col items-center space-y-4">
                <div className="w-12 h-12 border-4 border-pink-500 border-t-transparent rounded-full animate-spin"></div>
                <p className="text-pink-400 animate-pulse">{status}</p>
              </div>
            ) : (
              mode === 'image' ? (
                <img src={resultUrl} alt="Generated" className="max-w-full rounded shadow-2xl" />
              ) : (
                <video src={resultUrl} controls className="w-full rounded shadow-2xl" autoPlay />
              )
            )}
            {resultUrl && !loading && (
              <a href={resultUrl} download={`generated-media.${mode === 'image' ? 'png' : 'mp4'}`} className="mt-4 flex items-center gap-2 text-slate-400 hover:text-white">
                <Download size={16} /> Download
              </a>
            )}
         </div>
       )}
    </div>
  );
};

// --- Main App ---

const App = () => {
  const [activeTab, setActiveTab] = useState('home');

  return (
    <div className="min-h-screen bg-[#0f172a] text-slate-200">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <main className="relative pb-20">
        {activeTab === 'home' && <Home setActiveTab={setActiveTab} />}
        {activeTab === 'codebot' && <CodeBot />}
        {activeTab === 'roadmap' && <RoadmapGenerator />}
        {activeTab === 'notes' && <NotesGenerator />}
        {activeTab === 'tracker' && <Tracker />}
        {activeTab === 'prompt' && <PromptLab />}
        {activeTab === 'media' && <MediaSuite />}
      </main>
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);