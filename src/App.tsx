import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  LayoutDashboard, 
  Settings, 
  Shield, 
  MessageSquare, 
  Users, 
  Zap, 
  ChevronRight,
  Bell,
  Search,
  Menu,
  Bot,
  Activity,
  Cpu,
  HardDrive,
  Globe,
  Terminal,
  Clock,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

// --- Types ---
interface Message {
  role: 'user' | 'bot';
  text: string;
}

interface LogEntry {
  id: string;
  time: string;
  level: 'info' | 'warn' | 'error';
  message: string;
  module: string;
}

interface Guild {
  id: string;
  name: string;
  icon: string;
  memberCount: number;
  channels: Channel[];
  users: User[];
}

interface Channel {
  id: string;
  name: string;
  type: 'text' | 'voice';
}

interface User {
  id: string;
  username: string;
  avatar: string;
  role: string;
  status: 'online' | 'idle' | 'dnd' | 'offline';
}

interface ScriptFile {
  name: string;
  size: string;
  type: string;
  lastModified: string;
}

// --- Mock Data ---
const MOCK_GUILDS: Guild[] = [
  {
    id: '1',
    name: 'Gaming Universe',
    icon: '🎮',
    memberCount: 1240,
    channels: [
      { id: 'c1', name: 'general', type: 'text' },
      { id: 'c2', name: 'announcements', type: 'text' },
      { id: 'c3', name: 'voice-chat', type: 'voice' },
    ],
    users: [
      { id: 'u1', username: 'ProGamer99', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ProGamer99', role: 'Admin', status: 'online' },
      { id: 'u2', username: 'NoobMaster', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=NoobMaster', role: 'Member', status: 'idle' },
      { id: 'u3', username: 'ToxicPlayer', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=ToxicPlayer', role: 'Member', status: 'online' },
    ]
  },
  {
    id: '2',
    name: 'Dev Community',
    icon: '💻',
    memberCount: 850,
    channels: [
      { id: 'c4', name: 'coding-help', type: 'text' },
      { id: 'c5', name: 'showcase', type: 'text' },
    ],
    users: [
      { id: 'u4', username: 'CodeWizard', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=CodeWizard', role: 'Moderator', status: 'dnd' },
      { id: 'u5', username: 'BugHunter', avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=BugHunter', role: 'Member', status: 'offline' },
    ]
  }
];

const MOCK_SCRIPTS: ScriptFile[] = [
  { name: 'auto_mod.js', size: '4.2kb', type: 'JavaScript', lastModified: '2024-03-18' },
  { name: 'welcome_msg.py', size: '1.8kb', type: 'Python', lastModified: '2024-03-15' },
  { name: 'backup_db.sh', size: '0.5kb', type: 'Shell', lastModified: '2024-03-10' },
];

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active?: boolean, onClick?: () => void }) => (
  <button
    onClick={onClick}
    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 ${
      active 
        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-500/20' 
        : 'text-zinc-400 hover:bg-zinc-800/50 hover:text-zinc-200'
    }`}
  >
    <Icon size={20} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ label, value, change, icon: Icon, color }: { label: string, value: string, change: string, icon: any, color: string }) => (
  <div className="bg-zinc-900/50 border border-zinc-800 p-5 rounded-2xl">
    <div className="flex items-center justify-between mb-4">
      <div className={`p-2 rounded-lg bg-${color}-500/10`}>
        <Icon className={`text-${color}-500`} size={20} />
      </div>
      <span className={`text-xs font-bold px-2 py-1 rounded-full ${
        change.startsWith('+') ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
      }`}>
        {change}
      </span>
    </div>
    <p className="text-zinc-500 text-sm font-medium">{label}</p>
    <h4 className="text-2xl font-bold mt-1">{value}</h4>
  </div>
);

export default function App() {
  const [view, setView] = useState<'dashboard' | 'chat' | 'settings' | 'logs' | 'management'>('dashboard');
  const [managementTab, setManagementTab] = useState<'chat' | 'scripts'>('chat');
  const [messages, setMessages] = useState<Message[]>([
    { role: 'bot', text: 'Monitoring system active. How can I assist you today?' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [uptime, setUptime] = useState('00:00:00');

  // Management State
  const [selectedGuild, setSelectedGuild] = useState<Guild | null>(null);
  const [selectedChannel, setSelectedChannel] = useState<Channel | null>(null);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [botMessage, setBotMessage] = useState('');

  // Script Runner State
  const [executingScript, setExecutingScript] = useState<string | null>(null);
  const [terminalOutput, setTerminalOutput] = useState<string[]>([]);

  // Mock Logs
  const [logs] = useState<LogEntry[]>([
    { id: '1', time: '14:20:01', level: 'info', message: 'Bot connected to Discord Gateway', module: 'Gateway' },
    { id: '2', time: '14:20:05', level: 'info', message: 'Loaded 42 commands successfully', module: 'Commands' },
    { id: '3', time: '14:22:15', level: 'warn', message: 'High latency detected in shard #1', module: 'Network' },
    { id: '4', time: '14:25:30', level: 'info', message: 'Auto-mod triggered: Spam link deleted', module: 'Moderation' },
    { id: '5', time: '14:30:00', level: 'error', message: 'Failed to fetch API endpoint: /v1/market', module: 'API' },
  ]);

  useEffect(() => {
    const start = Date.now();
    const timer = setInterval(() => {
      const diff = Date.now() - start;
      const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
      const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
      const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
      setUptime(`${h}:${m}:${s}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage = input.trim();
    setMessages(prev => [...prev, { role: 'user', text: userMessage }]);
    setInput('');
    setIsTyping(true);

    try {
      const { GoogleGenAI } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });
      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: userMessage,
        config: {
          systemInstruction: "You are a helpful Bot Monitoring Assistant. You provide status updates and answer technical questions about the bot's performance. Keep responses concise."
        }
      });
      
      setMessages(prev => [...prev, { role: 'bot', text: response.text || "I'm sorry, I couldn't process that." }]);
    } catch (error) {
      console.error("Gemini error:", error);
      setMessages(prev => [...prev, { role: 'bot', text: "Error connecting to AI module." }]);
    } finally {
      setIsTyping(false);
    }
  };

  const handleBotAction = (action: string, target: string) => {
    // Simulate bot action
    const time = new Date().toLocaleTimeString();
    console.log(`[${time}] Bot Action: ${action} on ${target}`);
    alert(`Action: ${action} executed on ${target}`);
  };

  const handleExecuteScript = (scriptName: string) => {
    setExecutingScript(scriptName);
    setTerminalOutput([`> Initializing execution of ${scriptName}...`]);
    
    setTimeout(() => {
      setTerminalOutput(prev => [...prev, `> Loading dependencies...`, `> Connecting to bot core...`]);
    }, 1000);

    setTimeout(() => {
      setTerminalOutput(prev => [...prev, `> Executing logic...`, `> [INFO] Processing server data...`]);
    }, 2500);

    setTimeout(() => {
      setTerminalOutput(prev => [...prev, `> SUCCESS: ${scriptName} executed successfully.`, `> Bot state updated.`]);
      setExecutingScript(null);
    }, 4500);
  };

  const DashboardView = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">System Overview</h1>
          <p className="text-zinc-500">Real-time performance and health monitoring.</p>
        </div>
        <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <span className="text-sm font-bold uppercase tracking-wider">System Online</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard label="Total Servers" value="1,429" change="+24" icon={Globe} color="indigo" />
        <StatCard label="Total Users" value="842.1k" change="+5.2%" icon={Users} color="violet" />
        <StatCard label="Commands Run" value="12.5M" change="+12.4%" icon={Terminal} color="emerald" />
        <StatCard label="Uptime" value={uptime} change="100%" icon={Clock} color="amber" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resource Usage */}
        <div className="lg:col-span-2 bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Activity size={20} className="text-indigo-500" />
            Resource Usage
          </h3>
          <div className="space-y-6">
            {[
              { label: 'CPU Usage', value: 34, icon: Cpu, color: 'indigo' },
              { label: 'Memory Usage', value: 62, icon: HardDrive, color: 'violet' },
              { label: 'Network Load', value: 18, icon: Globe, color: 'emerald' }
            ].map((item, i) => (
              <div key={i}>
                <div className="flex justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <item.icon size={16} className="text-zinc-500" />
                    <span className="text-sm font-medium text-zinc-300">{item.label}</span>
                  </div>
                  <span className="text-sm font-bold text-zinc-100">{item.value}%</span>
                </div>
                <div className="h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <motion.div 
                    initial={{ width: 0 }}
                    animate={{ width: `${item.value}%` }}
                    className={`h-full bg-${item.color}-500 shadow-[0_0_10px_rgba(99,102,241,0.3)]`}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shard Status */}
        <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <Shield size={20} className="text-indigo-500" />
            Shard Status
          </h3>
          <div className="space-y-4">
            {[1, 2, 3, 4].map((shard) => (
              <div key={shard} className="flex items-center justify-between p-3 bg-zinc-950 rounded-xl border border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-zinc-900 flex items-center justify-center text-xs font-bold text-zinc-500">
                    #{shard}
                  </div>
                  <div>
                    <p className="text-sm font-medium">Shard {shard}</p>
                    <p className="text-xs text-zinc-500">Latency: {Math.floor(Math.random() * 50) + 20}ms</p>
                  </div>
                </div>
                {shard === 3 ? <AlertCircle size={18} className="text-amber-500" /> : <CheckCircle2 size={18} className="text-emerald-500" />}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Executions */}
      <div className="bg-zinc-900/50 border border-zinc-800 rounded-2xl p-6">
        <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
          <Terminal size={20} className="text-indigo-500" />
          Recent Script Executions
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {MOCK_SCRIPTS.map((script, i) => (
            <div key={i} className="flex items-center justify-between p-4 bg-zinc-950 rounded-xl border border-zinc-800">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-indigo-500/10 text-indigo-500 rounded-lg">
                  <Terminal size={16} />
                </div>
                <div>
                  <p className="text-sm font-bold">{script.name}</p>
                  <p className="text-[10px] text-zinc-500">Last run: {script.lastModified}</p>
                </div>
              </div>
              <div className="flex items-center gap-1 text-emerald-500">
                <CheckCircle2 size={14} />
                <span className="text-[10px] font-bold uppercase">Success</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const ManagementView = () => (
    <div className="flex h-full gap-6">
      {/* Guilds Sidebar */}
      <div className="w-64 flex flex-col gap-4">
        <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest px-2">Servers</h3>
        <div className="space-y-2">
          {MOCK_GUILDS.map(guild => (
            <button
              key={guild.id}
              onClick={() => { setSelectedGuild(guild); setSelectedChannel(null); setSelectedUser(null); }}
              className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all ${
                selectedGuild?.id === guild.id 
                  ? 'bg-indigo-600 text-white shadow-lg' 
                  : 'bg-zinc-900/50 border border-zinc-800 text-zinc-400 hover:border-zinc-700'
              }`}
            >
              <span className="text-xl">{guild.icon}</span>
              <div className="text-left overflow-hidden">
                <p className="text-sm font-bold truncate">{guild.name}</p>
                <p className="text-[10px] opacity-60">{guild.memberCount} members</p>
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* Main Management Area */}
      <div className="flex-1 flex flex-col bg-zinc-900/30 border border-zinc-800 rounded-3xl overflow-hidden">
        {selectedGuild ? (
          <div className="flex flex-col h-full">
            {/* Tabs Header */}
            <div className="flex border-b border-zinc-800 bg-zinc-900/50 px-4">
              <button 
                onClick={() => setManagementTab('chat')}
                className={`px-4 py-3 text-sm font-bold transition-all border-b-2 ${
                  managementTab === 'chat' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Chat & Members
              </button>
              <button 
                onClick={() => setManagementTab('scripts')}
                className={`px-4 py-3 text-sm font-bold transition-all border-b-2 ${
                  managementTab === 'scripts' ? 'border-indigo-500 text-white' : 'border-transparent text-zinc-500 hover:text-zinc-300'
                }`}
              >
                Script Runner
              </button>
            </div>

            <div className="flex-1 overflow-hidden">
              {managementTab === 'chat' ? (
                <div className="flex h-full">
                  {/* Channels & Chat */}
                  <div className="flex-1 flex flex-col border-r border-zinc-800">
                    <div className="flex-1 flex">
                      {/* Channels List */}
                      <div className="w-48 border-r border-zinc-800 p-4 space-y-4 overflow-y-auto">
                        <p className="text-[10px] font-bold text-zinc-600 uppercase">Channels</p>
                        <div className="space-y-1">
                          {selectedGuild.channels.map(channel => (
                            <button
                              key={channel.id}
                              onClick={() => setSelectedChannel(channel)}
                              className={`w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm transition-colors ${
                                selectedChannel?.id === channel.id 
                                  ? 'bg-indigo-500/10 text-indigo-400' 
                                  : 'text-zinc-500 hover:bg-zinc-800 hover:text-zinc-300'
                              }`}
                            >
                              <span className="opacity-50">#</span>
                              {channel.name}
                            </button>
                          ))}
                        </div>
                      </div>

                      {/* Channel Actions */}
                      <div className="flex-1 flex flex-col p-6">
                        {selectedChannel ? (
                          <div className="flex flex-col h-full">
                            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-4">
                              <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-500">
                                <MessageSquare size={32} />
                              </div>
                              <div>
                                <h4 className="text-xl font-bold">#{selectedChannel.name}</h4>
                                <p className="text-zinc-500 text-sm">Send a message as the bot to this channel.</p>
                              </div>
                            </div>

                            <div className="mt-auto space-y-4">
                              <div className="p-4 bg-zinc-950 border border-zinc-800 rounded-2xl">
                                <textarea
                                  value={botMessage}
                                  onChange={(e) => setBotMessage(e.target.value)}
                                  placeholder={`Message #${selectedChannel.name}...`}
                                  className="w-full bg-transparent border-none focus:ring-0 text-zinc-200 resize-none h-24"
                                />
                                <div className="flex justify-between items-center mt-2 pt-2 border-t border-zinc-800">
                                  <div className="flex gap-2">
                                    <button className="p-1.5 text-zinc-500 hover:text-zinc-300"><Zap size={16} /></button>
                                    <button className="p-1.5 text-zinc-500 hover:text-zinc-300"><Activity size={16} /></button>
                                  </div>
                                  <button 
                                    onClick={() => { handleBotAction('Send Message', `#${selectedChannel.name}`); setBotMessage(''); }}
                                    className="px-4 py-2 bg-indigo-600 text-white rounded-lg text-sm font-bold hover:bg-indigo-500 transition-colors"
                                  >
                                    Send Message
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="flex-1 flex flex-col items-center justify-center text-zinc-600">
                            <ChevronRight size={48} className="opacity-10 mb-4" />
                            <p>Select a channel to interact</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Users List */}
                  <div className="w-64 flex flex-col bg-zinc-950/50">
                    <div className="p-4 border-b border-zinc-800">
                      <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-widest">Members</h4>
                    </div>
                    <div className="flex-1 overflow-y-auto p-2 space-y-1">
                      {selectedGuild.users.map(user => (
                        <button
                          key={user.id}
                          onClick={() => setSelectedUser(user)}
                          className={`w-full flex items-center gap-3 p-2 rounded-xl transition-colors ${
                            selectedUser?.id === user.id ? 'bg-zinc-800' : 'hover:bg-zinc-900'
                          }`}
                        >
                          <div className="relative">
                            <img src={user.avatar} alt={user.username} className="w-8 h-8 rounded-full" />
                            <div className={`absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full border-2 border-zinc-950 ${
                              user.status === 'online' ? 'bg-emerald-500' :
                              user.status === 'idle' ? 'bg-amber-500' :
                              user.status === 'dnd' ? 'bg-red-500' : 'bg-zinc-600'
                            }`} />
                          </div>
                          <div className="text-left">
                            <p className="text-sm font-bold truncate">{user.username}</p>
                            <p className="text-[10px] text-zinc-500">{user.role}</p>
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* User Actions Panel */}
                    <AnimatePresence>
                      {selectedUser && (
                        <motion.div
                          initial={{ y: '100%' }}
                          animate={{ y: 0 }}
                          exit={{ y: '100%' }}
                          className="p-4 bg-zinc-900 border-t border-zinc-800 space-y-4"
                        >
                          <div className="flex items-center gap-3">
                            <img src={selectedUser.avatar} className="w-10 h-10 rounded-full" />
                            <div>
                              <p className="font-bold">{selectedUser.username}</p>
                              <p className="text-xs text-zinc-500">ID: {selectedUser.id}</p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-2">
                            <button 
                              onClick={() => handleBotAction('Timeout', selectedUser.username)}
                              className="px-3 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 rounded-lg text-xs font-bold transition-colors"
                            >
                              Timeout
                            </button>
                            <button 
                              onClick={() => handleBotAction('Kick', selectedUser.username)}
                              className="px-3 py-2 bg-zinc-800 hover:bg-red-500/10 hover:text-red-500 rounded-lg text-xs font-bold transition-colors"
                            >
                              Kick
                            </button>
                            <button 
                              onClick={() => handleBotAction('Ban', selectedUser.username)}
                              className="col-span-2 px-3 py-2 bg-red-600 hover:bg-red-500 text-white rounded-lg text-xs font-bold transition-colors"
                            >
                              Ban User
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <div className="h-full flex flex-col p-6 gap-6 overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* File List */}
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 space-y-4">
                      <div className="flex items-center justify-between">
                        <h4 className="font-bold flex items-center gap-2">
                          <Terminal size={18} className="text-indigo-500" />
                          Available Scripts
                        </h4>
                        <button className="text-xs text-indigo-500 font-bold hover:underline">+ Upload File</button>
                      </div>
                      <div className="space-y-2">
                        {MOCK_SCRIPTS.map(file => (
                          <div key={file.name} className="flex items-center justify-between p-3 bg-zinc-900/50 border border-zinc-800 rounded-xl group hover:border-indigo-500/50 transition-all">
                            <div className="flex items-center gap-3">
                              <div className="p-2 bg-zinc-800 rounded-lg text-zinc-500 group-hover:text-indigo-400">
                                <Terminal size={16} />
                              </div>
                              <div>
                                <p className="text-sm font-bold">{file.name}</p>
                                <p className="text-[10px] text-zinc-500">{file.type} • {file.size}</p>
                              </div>
                            </div>
                            <button 
                              onClick={() => handleExecuteScript(file.name)}
                              disabled={executingScript !== null}
                              className="px-3 py-1.5 bg-indigo-600 text-white rounded-lg text-xs font-bold hover:bg-indigo-500 disabled:opacity-50 transition-colors"
                            >
                              Execute
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Terminal Output */}
                    <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-4 min-h-[300px]">
                      <h4 className="font-bold flex items-center gap-2">
                        <Activity size={18} className="text-indigo-500" />
                        Execution Terminal
                      </h4>
                      <div className="flex-1 bg-black rounded-xl p-4 font-mono text-xs text-emerald-500 overflow-y-auto space-y-1 border border-zinc-800">
                        {terminalOutput.length > 0 ? (
                          terminalOutput.map((line, i) => (
                            <motion.p 
                              key={i}
                              initial={{ opacity: 0, x: -5 }}
                              animate={{ opacity: 1, x: 0 }}
                            >
                              {line}
                            </motion.p>
                          ))
                        ) : (
                          <p className="text-zinc-700 italic">No active execution...</p>
                        )}
                        {executingScript && (
                          <div className="flex gap-1 mt-2">
                            <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse" />
                            <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse [animation-delay:0.2s]" />
                            <div className="w-1 h-1 bg-emerald-500 rounded-full animate-pulse [animation-delay:0.4s]" />
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-600 space-y-4">
            <Globe size={64} className="opacity-10" />
            <div className="text-center">
              <h3 className="text-xl font-bold text-zinc-400">Server Management</h3>
              <p className="text-sm">Select a server from the left to manage users and channels.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const ChatView = () => (
    <div className="flex flex-col h-full max-w-4xl mx-auto">
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-hide">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <div className={`max-w-[80%] p-4 rounded-2xl ${
              msg.role === 'user' 
                ? 'bg-indigo-600 text-white rounded-tr-none' 
                : 'bg-zinc-900 border border-zinc-800 text-zinc-200 rounded-tl-none'
            }`}>
              <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.text}</p>
            </div>
          </motion.div>
        ))}
        {isTyping && (
          <div className="flex justify-start">
            <div className="bg-zinc-900 border border-zinc-800 p-4 rounded-2xl rounded-tl-none">
              <div className="flex gap-1">
                <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce" />
                <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.2s]" />
                <div className="w-1.5 h-1.5 bg-zinc-500 rounded-full animate-bounce [animation-delay:0.4s]" />
              </div>
            </div>
          </div>
        )}
      </div>

      <form onSubmit={handleSendMessage} className="p-4 border-t border-zinc-800 bg-black/50 backdrop-blur-md">
        <div className="relative">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about system status..."
            className="w-full bg-zinc-900 border border-zinc-800 rounded-xl pl-4 pr-12 py-3 text-zinc-200 focus:outline-none focus:border-indigo-500 transition-colors"
          />
          <button
            type="submit"
            disabled={isTyping}
            className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-500 disabled:opacity-50 transition-colors"
          >
            <Zap size={18} />
          </button>
        </div>
      </form>
    </div>
  );

  return (
    <div className="min-h-screen bg-black text-zinc-100 flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-zinc-800 p-4 flex flex-col gap-8 hidden md:flex">
        <div className="flex items-center gap-3 px-2">
          <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
            <Bot size={24} />
          </div>
          <span className="font-bold text-xl tracking-tight">BotMonitor</span>
        </div>

        <nav className="flex-1 flex flex-col gap-2">
          <SidebarItem 
            icon={LayoutDashboard} 
            label="Dashboard" 
            active={view === 'dashboard'} 
            onClick={() => setView('dashboard')} 
          />
          <SidebarItem 
            icon={Globe} 
            label="Management" 
            active={view === 'management'} 
            onClick={() => setView('management')} 
          />
          <SidebarItem 
            icon={MessageSquare} 
            label="AI Assistant" 
            active={view === 'chat'} 
            onClick={() => setView('chat')} 
          />
          <SidebarItem 
            icon={Terminal} 
            label="System Logs" 
            active={view === 'logs'} 
            onClick={() => setView('logs')} 
          />
          <SidebarItem 
            icon={Settings} 
            label="Settings" 
            active={view === 'settings'} 
            onClick={() => setView('settings')} 
          />
        </nav>

        <div className="p-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-2 h-2 bg-emerald-500 rounded-full" />
            <span className="text-xs font-bold text-zinc-400 uppercase">Core v2.4.0</span>
          </div>
          <p className="text-[10px] text-zinc-600 leading-tight">All systems operational. No critical errors detected in the last 24h.</p>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-zinc-800 flex items-center justify-between px-6 bg-black/50 backdrop-blur-xl z-10">
          <div className="flex items-center gap-4">
            <button className="md:hidden text-zinc-400">
              <Menu size={24} />
            </button>
            <h2 className="text-lg font-semibold text-zinc-200 capitalize">
              {view}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="relative hidden sm:block">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" size={16} />
              <input 
                type="text" 
                placeholder="Search metrics..." 
                className="bg-zinc-900 border border-zinc-800 rounded-lg pl-10 pr-4 py-1.5 text-sm focus:outline-none focus:border-indigo-500 transition-colors w-64"
              />
            </div>
            <button className="p-2 text-zinc-400 hover:text-zinc-100 transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-indigo-500 rounded-full border-2 border-black" />
            </button>
            <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center font-bold text-xs">
              AD
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden p-6">
          <AnimatePresence mode="wait">
            {view === 'dashboard' && (
              <motion.div
                key="dashboard"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="h-full overflow-y-auto scrollbar-hide"
              >
                <DashboardView />
              </motion.div>
            )}
            {view === 'management' && (
              <motion.div
                key="management"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full"
              >
                <ManagementView />
              </motion.div>
            )}
            {view === 'chat' && (
              <motion.div
                key="chat"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
                className="h-full"
              >
                <ChatView />
              </motion.div>
            )}
            {(view === 'logs' || view === 'settings') && (
              <motion.div
                key="placeholder"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex flex-col items-center justify-center h-full text-zinc-500"
              >
                <Terminal size={48} className="mb-4 opacity-20" />
                <p className="text-lg font-medium">This module is under maintenance.</p>
                <button onClick={() => setView('dashboard')} className="mt-4 text-indigo-500 hover:underline">Return to Dashboard</button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
