import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Volume2, ChevronRight, Mic, Send, MessageSquare, BookOpen, GraduationCap, Globe, Coffee, MapPin, ShoppingBag } from 'lucide-react';
import { speak, createSpeechRecognition } from '../lib/speech';
import { speakWithVoiceTutor, evaluatePronunciation } from '../services/geminiService';
import { ALPHABET, CATEGORIES, Letter, IMERSIVE_SCENARIOS } from '../constants';
import { savePerformance, getProgress, getRecommendations } from '../services/learningService';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

// --- Navbar ---
const Navbar = ({ activeTab, setActiveTab }: { activeTab: string, setActiveTab: (t: string) => void }) => {
  const tabs = [
    { id: 'journey', icon: GraduationCap, label: '学习旅程' },
    { id: 'alphabet', icon: BookOpen, label: '字母发音' },
    { id: 'vocab', icon: Coffee, label: '地道短语' },
    { id: 'immersive', icon: Globe, label: '沉浸场景' },
    { id: 'practice', icon: Mic, label: '口语实验室' },
    { id: 'tutor', icon: MessageSquare, label: '语音私教' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 z-50 px-4 py-2 flex justify-around md:relative md:top-0 md:bg-dark md:border-none md:flex-col md:justify-start md:w-64 md:h-screen transition-all shadow-xl md:shadow-none shrink-0">
      <div className="hidden md:flex p-8 items-center gap-3 text-white mb-8">
        <div className="w-12 h-12 bg-rose-500 rounded-2xl overflow-hidden shadow-lg shadow-rose-900/30 flex items-center justify-center border-2 border-white/20">
          <img 
            src="https://raw.githubusercontent.com/googlefonts/noto-emoji/main/png/512/emoji_u1f412.png" 
            alt="Monkey Logo" 
            className="w-10 h-10 object-contain p-1"
            referrerPolicy="no-referrer"
          />
        </div>
        <div className="flex flex-col">
          <span className="text-xl font-bold tracking-tight leading-none">Zin&小红</span>
          <span className="text-[10px] text-white/50 font-medium tracking-widest mt-1 uppercase">British English</span>
        </div>
      </div>
      <div className="flex w-full justify-around md:flex-col md:px-4 md:gap-1">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            id={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1 p-2 transition-all md:flex-row md:gap-3 md:px-4 md:py-3 md:rounded-lg ${
              activeTab === tab.id 
                ? 'text-accent md:bg-white/10 md:text-white' 
                : 'text-slate-400 hover:text-slate-900 md:hover:text-white md:hover:bg-white/5'
            }`}
          >
            <tab.icon size={20} className={activeTab === tab.id ? 'text-accent md:text-white' : ''} />
            <span className="text-[10px] font-bold tracking-tighter md:text-sm md:font-medium md:tracking-normal">{tab.label}</span>
          </button>
        ))}
      </div>
      <div className="hidden md:block mt-auto p-4 w-full">
        <div className="bg-slate-800 rounded-xl p-4 border border-slate-700/50">
          <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-2">每日目标</p>
          <div className="h-1.5 w-full bg-slate-700 rounded-full mb-2 overflow-hidden">
            <div className="h-full bg-accent rounded-full transition-all duration-1000" style={{ width: `${Math.min((getProgress().records.filter(r => new Date(r.timestamp).toDateString() === new Date().toDateString()).length / 5) * 100, 100)}%` }}></div>
          </div>
          <p className="text-white text-[11px] font-medium">{getProgress().records.filter(r => new Date(r.timestamp).toDateString() === new Date().toDateString()).length} / 5 个练习</p>
        </div>
      </div>
    </nav>
  );
};

// --- Alphabet Module ---
const AlphabetModule = () => {
  return (
    <div className="max-w-5xl mx-auto py-4 px-4">
      <div className="mb-10">
        <span className="bg-rose-50 text-accent text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">音标追踪</span>
        <h2 className="serif-display mt-4">英文字母音标</h2>
        <p className="text-slate-500 mt-2 text-sm">掌握标准英式发音 (RP) 的基础。</p>
      </div>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {ALPHABET.map((item) => (
          <motion.div
            key={item.char}
            whileHover={{ y: -4, scale: 1.02 }}
            onClick={() => speak(item.char)}
            className="card-british cursor-pointer flex flex-col items-center p-5 group relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-2 opacity-0 group-hover:opacity-100 transition-opacity">
              <Volume2 size={12} className="text-accent" />
            </div>
            <span className="text-4xl font-serif text-slate-900 group-hover:text-accent transition-colors">{item.char}</span>
            <span className="text-xs font-mono text-slate-400 mt-1">{item.phonetic}</span>
            <div className="mt-4 pt-4 border-t border-slate-50 w-full text-center">
              <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block mb-1">例句</span>
              <span className="text-xs font-medium text-slate-700">{item.example}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- Vocab Module ---
const VocabModule = () => {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [recordingId, setRecordingId] = useState<string | null>(null);
  const [scores, setScores] = useState<Record<string, { score: number, feedback: string }>>({});
  const [isProcessing, setIsProcessing] = useState(false);

  const handlePractice = (e: React.MouseEvent, english: string) => {
    e.stopPropagation();
    const recognition = createSpeechRecognition();
    if (!recognition) return;

    setRecordingId(english);
    
    recognition.onresult = async (event: any) => {
      const text = event.results[0][0].transcript;
      setRecordingId(null);
      setIsProcessing(true);

      const result = await evaluatePronunciation(english, text);
      if (result) {
        setScores(prev => ({
          ...prev,
          [english]: { score: result.score, feedback: result.feedback }
        }));
        
        // Save to performance tracker
        savePerformance({
          id: english,
          type: 'vocab',
          score: result.score,
          category: activeCategory
        });
      }
      setIsProcessing(false);
    };

    recognition.onerror = () => {
      setRecordingId(null);
      setIsProcessing(false);
    };

    recognition.start();
  };

  return (
    <div className="max-w-5xl mx-auto py-4 px-4 overflow-x-hidden">
      <div className="mb-10">
        <span className="bg-rose-50 text-accent text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">语言库</span>
        <h2 className="serif-display mt-4">地道英式短语</h2>
        <p className="text-slate-500 mt-2 text-sm">掌握标准英音的语调、连读和日常表达。</p>
      </div>

      <div className="flex gap-2 mb-8 overflow-x-auto pb-4 no-scrollbar">
        {CATEGORIES.map(cat => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`whitespace-nowrap px-5 py-2.5 rounded-xl text-sm font-semibold transition-all shadow-sm ${
              activeCategory === cat.id 
                ? 'bg-dark text-white shadow-slate-900/10' 
                : 'bg-white border border-slate-200 text-slate-500 hover:border-slate-400 hover:text-slate-800'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {CATEGORIES.find(c => c.id === activeCategory)?.items.map((item, idx) => (
          <motion.div
            key={idx}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: idx * 0.05 }}
            className="card-british group cursor-pointer border-l-4 border-l-transparent hover:border-l-accent"
            onClick={() => speak(item.english)}
          >
            <div className="flex justify-between items-start mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <span className="text-lg font-bold text-slate-900 group-hover:text-accent transition-colors">{item.english}</span>
                  <div className="w-8 h-8 rounded-full bg-slate-50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all">
                    <Volume2 size={14} className="text-accent" />
                  </div>
                </div>
                <p className="text-sm font-medium text-slate-600">{item.pinyin}</p>
              </div>

              <div className="flex flex-col items-end gap-2">
                {scores[item.english] && (
                  <div className={`px-2 py-1 rounded text-[10px] font-bold border ${
                    scores[item.english].score > 80 ? 'bg-green-50 border-green-200 text-green-600' : 'bg-amber-50 border-amber-200 text-amber-600'
                  }`}>
                    {scores[item.english].score}%
                  </div>
                )}
                <button
                  onClick={(e) => handlePractice(e, item.english)}
                  disabled={isProcessing}
                  className={`p-2 rounded-xl transition-all ${
                    recordingId === item.english 
                      ? 'bg-accent text-white recording-pulse' 
                      : 'bg-slate-50 text-slate-400 hover:bg-slate-100'
                  }`}
                >
                  <Mic size={16} />
                </button>
              </div>
            </div>
            
            <p className="text-xs text-slate-400 italic mt-2 bg-slate-50 p-2 rounded-lg leading-relaxed">{item.note}</p>
            {scores[item.english] && (
              <p className="mt-2 text-[10px] text-slate-500 font-medium px-2 border-l-2 border-slate-200">
                建议: {scores[item.english].feedback}
              </p>
            )}
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- Immersive Module ---
const ImmersiveModule = () => {
  const [selectedScenario, setSelectedScenario] = useState<typeof IMERSIVE_SCENARIOS[0] | null>(null);

  if (selectedScenario) {
    return (
      <div className="max-w-5xl mx-auto py-4 px-4 overflow-x-hidden">
        <button 
          onClick={() => setSelectedScenario(null)}
          className="mb-6 text-slate-500 hover:text-dark flex items-center gap-2 text-sm font-bold uppercase tracking-wider"
        >
          &larr; 返回场景列表
        </button>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Left: Dialogue */}
          <div className="card-british flex flex-col gap-6">
            <h3 className="text-xl font-serif font-bold text-slate-900">对话剧本</h3>
            <div className="space-y-4">
              {selectedScenario.dialogue.map((line, idx) => (
                <div key={idx} className={`p-4 rounded-xl ${line.role === 'You' ? 'bg-rose-50 border border-rose-100' : 'bg-slate-50 border border-slate-100'}`}>
                  <p className="text-[10px] font-bold uppercase tracking-widest text-slate-400 mb-1">{line.role}</p>
                  <p className="text-slate-800 leading-relaxed font-medium italic">"{line.text}"</p>
                  <button 
                    onClick={() => speak(line.text)}
                    className="mt-2 text-slate-400 hover:text-accent transition-colors"
                  >
                    <Volume2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Key Phrases & Practice */}
          <div className="space-y-6">
            <div className="card-british">
              <h3 className="text-xl font-serif font-bold text-slate-900 mb-6">核心文化短语</h3>
              <div className="space-y-4">
                {selectedScenario.keyPhrases.map((kp, idx) => (
                  <div key={idx} className="group flex justify-between items-start gap-4 p-3 hover:bg-slate-50 rounded-xl transition-colors cursor-pointer" onClick={() => speak(kp.audio)}>
                    <div>
                      <p className="font-bold text-slate-900 group-hover:text-accent transition-colors">{kp.phrase}</p>
                      <p className="text-xs text-slate-500 mt-1">{kp.meaning}</p>
                    </div>
                    <Volume2 size={16} className="text-slate-300 group-hover:text-accent" />
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-dark rounded-3xl p-8 text-white relative overflow-hidden">
               <div className="absolute top-0 right-0 p-8 opacity-10">
                 <Mic size={120} />
               </div>
                <h4 className="text-lg font-bold mb-2">角色扮演挑战</h4>
                <p className="text-slate-400 text-sm mb-6">扮演对话中的 'You'，在口语实验室中练习并获取 AI 反馈。</p>
                <button 
                  className="btn-primary !bg-accent w-full"
                  onClick={() => speak("Let's practice the dialogue. Start with your first line.")}
                >
                  开始尝试
                </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto py-4 px-4">
      <div className="mb-10">
        <span className="bg-rose-50 text-accent text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">现实情境</span>
        <h2 className="serif-display mt-4">沉浸式场景练习</h2>
        <p className="text-slate-500 mt-2 text-sm">在真实的英国生活场景中开口练习。</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {IMERSIVE_SCENARIOS.map((scenario) => (
          <motion.div
            key={scenario.id}
            whileHover={{ y: -5 }}
            onClick={() => setSelectedScenario(scenario)}
            className="card-british cursor-pointer flex flex-col group h-full"
          >
            <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mb-6 group-hover:bg-accent group-hover:text-white transition-all">
              {scenario.id === 'cafe' && <Coffee size={24} />}
              {scenario.id === 'pub' && <ShoppingBag size={24} />}
              {scenario.id === 'directions' && <MapPin size={24} />}
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">{scenario.title}</h3>
            <p className="text-sm text-slate-500 leading-relaxed flex-1">{scenario.description}</p>
            <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">{scenario.keyPhrases.length} Modules</span>
              <ChevronRight size={16} className="text-accent transform group-hover:translate-x-1 transition-transform" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// --- Practice Module (Shadowing) ---
const PracticeModule = () => {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [feedback, setFeedback] = useState<{ score: number, feedback: string, improvements: string[], comparison: string } | null>(null);
  const [transcription, setTranscription] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const recognitionRef = React.useRef<any>(null);

  const practiceItems = CATEGORIES.flatMap(c => c.items);
  const currentItem = practiceItems[currentIdx];

  const startRecording = () => {
    const recognition = createSpeechRecognition();
    if (!recognition) {
      alert('Speech recognition not supported in this browser.');
      return;
    }

    recognition.continuous = true;
    recognition.interimResults = true;
    let finalTranscript = '';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setTranscription(finalTranscript + interimTranscript);
    };

    recognition.onend = async () => {
      if (finalTranscript.trim() && !isRecording) {
        setIsLoading(true);
        const result = await evaluatePronunciation(currentItem.english, finalTranscript.trim());
        setFeedback(result);
        setIsLoading(false);

        // Save to performance tracker
        const parentCategory = CATEGORIES.find(c => c.items.some(i => i.english === currentItem.english));
        savePerformance({
          id: currentItem.english,
          type: 'shadowing',
          score: result.score,
          category: parentCategory?.id
        });
      } else if (!isRecording) {
        setIsLoading(false);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsRecording(false);
      setIsLoading(false);
    };

    try {
      recognitionRef.current = recognition;
      recognition.start();
      setIsRecording(true);
      setFeedback(null);
      setTranscription('');
    } catch (e) {
      console.error('Failed to start recognition', e);
    }
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-4 px-4 flex flex-col items-center">
      <div className="w-full mb-10">
        <span className="bg-rose-50 text-accent text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">发音纠正</span>
        <h2 className="serif-display mt-4">口语实验室</h2>
      </div>
      
      <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/50 border border-slate-100 w-full min-h-[450px] flex flex-col p-8 md:p-12 relative overflow-hidden">
        <div className="absolute top-0 left-0 h-1.5 bg-accent/20 w-full">
           <div className="h-full bg-accent transition-all duration-500 ease-out" style={{ width: `${((currentIdx + 1) / practiceItems.length) * 100}%` }} />
        </div>
        
        <div className="flex-1 flex flex-col items-center justify-center text-center px-4 md:px-12">
          <p className="text-xs uppercase tracking-widest text-slate-400 font-bold mb-6">聆听并跟读</p>
          <h3 className="text-3xl md:text-5xl font-serif italic text-slate-800 leading-tight mb-4">
            "{currentItem.english}"
          </h3>
          <p className="text-slate-500 text-lg">{currentItem.pinyin}</p>
          
          <div className="mt-12 flex gap-6 items-center">
            <button 
              onClick={() => speak(currentItem.english)}
              className="w-16 h-16 bg-slate-50 border border-slate-100 text-slate-600 rounded-full flex items-center justify-center hover:bg-slate-100 transition-all hover:scale-110 active:scale-95"
            >
              <Volume2 size={28} />
            </button>
            
            <button 
              onClick={toggleRecording}
              disabled={isLoading}
              className={`w-20 h-20 rounded-full flex items-center justify-center shadow-xl transition-all hover:scale-105 active:scale-95 ${
                isRecording ? 'bg-accent recording-pulse' : 'bg-dark shadow-slate-900/20'
              } ${isLoading ? 'opacity-50 cursor-not-allowed' : ''}`}
            >
              {isLoading ? (
                <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
              ) : isRecording ? (
                <div className="w-8 h-8 bg-white rounded-sm" />
              ) : (
                <Mic size={32} className="text-white" />
              )}
            </button>
          </div>
        </div>

        <AnimatePresence>
          {(transcription || isLoading || feedback) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-8 bg-slate-50 border border-dashed border-slate-200 p-8 rounded-3xl w-full"
            >
              <div className="grid md:grid-cols-2 gap-8 divide-y md:divide-y-0 md:divide-x divide-slate-200">
                <div className="space-y-4">
                  <div className="flex justify-between items-end">
                    <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">发音得分</p>
                    {feedback && <span className={`text-2xl font-bold ${feedback.score > 80 ? 'text-green-600' : 'text-amber-500'}`}>{feedback.score}%</span>}
                  </div>
                  <p className="font-serif italic text-slate-700 text-xl leading-relaxed">
                     {isLoading ? 'Oliver 正在认真倾听...' : transcription ? `"${transcription}"` : '等待你的声音...'}
                  </p>
                  {feedback?.comparison && (
                    <div className="bg-white p-3 rounded-xl border border-slate-100 text-xs font-mono text-slate-500">
                      {feedback.comparison}
                    </div>
                  )}
                </div>

                {feedback && (
                  <div className="md:pl-8 space-y-4 pt-4 md:pt-0">
                    <p className="text-[10px] uppercase font-bold text-accent tracking-widest">发音建议</p>
                    <p className="text-sm text-slate-800 leading-relaxed font-semibold">
                      {feedback.feedback}
                    </p>
                    <ul className="space-y-2">
                       {feedback.improvements.map((tip, i) => (
                         <li key={i} className="text-xs text-slate-600 flex items-start gap-2">
                           <span className="w-1.5 h-1.5 bg-accent rounded-full mt-1 shrink-0" />
                           {tip}
                         </li>
                       ))}
                    </ul>
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-10 flex gap-4 w-full justify-between items-center">
        <button 
          onClick={() => {
            setCurrentIdx((prev) => (prev > 0 ? prev - 1 : practiceItems.length - 1));
            setFeedback(null);
            setTranscription('');
          }}
          className="px-6 py-2.5 text-slate-500 font-bold text-sm hover:text-dark transition-colors flex items-center gap-2"
        >
          &larr; 上一个音标
        </button>
        <button 
          onClick={() => {
            setCurrentIdx((prev) => (prev < practiceItems.length - 1 ? prev + 1 : 0));
            setFeedback(null);
            setTranscription('');
          }}
          className="bg-dark text-white px-8 py-2.5 rounded-xl text-sm font-bold shadow-lg shadow-slate-900/10 hover:bg-accent transition-all flex items-center gap-2"
        >
          下一个挑战 &rarr;
        </button>
      </div>
    </div>
  );
};

// --- Tutor Module (Voice Chat) ---
const TutorModule = () => {
  const [messages, setMessages] = useState<{ role: 'user' | 'model', parts: { text: string }[], correction?: string, score?: number }[]>([
    { role: 'model', parts: [{ text: "Hello! I'm Oliver. Ready to practice your British English through voice? Just tap the microphone to start speaking, and tap it again when you're finished." }] }
  ]);
  const [isRecording, setIsRecording] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [transcription, setTranscription] = useState('');
  const recognitionRef = React.useRef<any>(null);

  const startRecording = () => {
    const recognition = createSpeechRecognition();
    if (!recognition) {
      alert('Speech recognition not supported.');
      return;
    }

    // Set recognition settings for manual control
    recognition.continuous = true;
    recognition.interimResults = true;
    
    let finalTranscript = '';

    recognition.onresult = (event: any) => {
      let interimTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }
      setTranscription(finalTranscript + interimTranscript);
    };

    recognition.onend = async () => {
      // If we are still marked as recording but it ended (browser timeout), 
      // or if it ended naturally via .stop()
      if (finalTranscript.trim()) {
        processVoiceCommand(finalTranscript.trim());
      } else {
        setIsRecording(false);
        setIsProcessing(false);
      }
    };

    recognition.onerror = (event: any) => {
      console.error('Speech recognition error', event.error);
      setIsRecording(false);
    };

    recognitionRef.current = recognition;
    recognition.start();
    setIsRecording(true);
    setTranscription('');
  };

  const stopRecording = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsRecording(false);
      setIsProcessing(true);
    }
  };

  const processVoiceCommand = async (text: string) => {
    setIsProcessing(true);
    // Add user message to UI immediately
    const userMsgIndex = messages.length;
    setMessages(prev => [...prev, { role: 'user', parts: [{ text }] }]);

    try {
      const result = await speakWithVoiceTutor(messages.map(({role, parts}) => ({role, parts})), text);
      
      // Update the user's message with the score, and add AI response
      setMessages(prev => {
        const newMsg = [...prev];
        if (newMsg[userMsgIndex]) {
          newMsg[userMsgIndex] = { ...newMsg[userMsgIndex], score: result.pronunciationScore };
          
          // Save to performance tracker with extracted issues
          savePerformance({
            id: 'tutor_session',
            type: 'tutor',
            score: result.pronunciationScore,
            metadata: {
              feedback: result.feedback,
              // Heuristic: check if feedback contains common keywords for grammar/tense in English or Chinese
              grammarIssues: result.feedback.toLowerCase().includes('grammar') || result.feedback.includes('语法') ? [result.feedback] : [],
              tenseIssues: result.feedback.toLowerCase().includes('tense') || result.feedback.includes('时态') ? [result.feedback] : []
            }
          });
        }
        return [...newMsg, { 
          role: 'model', 
          parts: [{ text: result.response }],
          correction: result.correction 
        }];
      });

      // Speak the response
      speak(result.response);
    } catch (e) {
      console.error(e);
    } finally {
      setIsProcessing(false);
      setTranscription('');
    }
  };

  const toggleRecording = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="max-w-4xl mx-auto h-[calc(100vh-140px)] flex flex-col md:h-screen p-4 md:p-8">
      <div className="flex items-center justify-between mb-8 pb-8 border-b border-slate-200">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-16 h-16 bg-slate-900 rounded-2xl flex items-center justify-center text-3xl shadow-lg border-2 border-white">
              🇬🇧
            </div>
            <div className="absolute -bottom-1 -right-1 w-5 h-5 bg-green-500 border-4 border-[var(--color-bg)] rounded-full"></div>
          </div>
          <div>
            <h2 className="serif-display !text-3xl">AI 语音私教</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Oliver • 智能语音对练</p>
          </div>
        </div>
        <div className="hidden md:flex flex-col items-end">
           <span className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1">麦克风</span>
           <span className={`text-xs font-bold px-3 py-1 rounded-full border ${isRecording ? 'text-red-600 bg-red-50 border-red-100 animate-pulse' : 'text-slate-400 bg-slate-50 border-slate-100'}`}>
             {isRecording ? '正在录音...' : '待机'}
           </span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto px-2 space-y-6 no-scrollbar pb-10">
        {messages.map((msg, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className={`group relative max-w-[80%] px-6 py-4 transition-all duration-300 ${
              msg.role === 'user' 
                ? 'bg-dark text-white rounded-2xl rounded-tr-none shadow-xl shadow-slate-900/10' 
                : 'bg-white text-slate-800 rounded-2xl rounded-tl-none border border-slate-200 shadow-sm'
            }`}>
              <p className="text-[15px] leading-relaxed">{msg.parts[0].text}</p>
              
              {msg.role === 'user' && msg.score !== undefined && (
                <div className={`absolute -left-12 bottom-0 w-10 h-10 rounded-full flex items-center justify-center text-[10px] font-bold border-2 ${
                  msg.score > 80 ? 'text-green-500 border-green-500 bg-green-50' : 'text-amber-500 border-amber-500 bg-amber-50'
                }`}>
                  {msg.score}%
                </div>
              )}

              {msg.role === 'model' && (
                <button 
                  onClick={() => speak(msg.parts[0].text)}
                  className="absolute -right-10 top-2 p-2 text-slate-300 hover:text-accent transition-colors opacity-0 group-hover:opacity-100"
                >
                  <Volume2 size={16} />
                </button>
              )}
            </div>
            
            {msg.correction && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="mt-2 ml-4 flex items-start gap-2 bg-rose-50 border border-rose-100 p-2 rounded-lg text-[11px] text-rose-600 font-medium"
              >
                <div className="mt-0.5"><GraduationCap size={12} /></div>
                <span>{msg.correction}</span>
              </motion.div>
            )}
          </motion.div>
        ))}
        {isProcessing && (
          <div className="flex justify-start">
             <div className="bg-white px-5 py-3 rounded-2xl rounded-tl-none border border-slate-200 italic text-xs text-slate-400">
                Oliver 正在思考你的话...
             </div>
          </div>
        )}
      </div>

      <div className="mt-8 flex flex-col items-center gap-4 relative z-10">
        {isRecording && (
          <div className="bg-rose-50 border border-rose-100 rounded-2xl px-6 py-3 text-sm font-serif italic text-slate-700 shadow-sm max-w-md text-center">
            "{transcription || '请说话，我正在听...'}"
          </div>
        )}
        
        <button
          onClick={toggleRecording}
          disabled={isProcessing}
          className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all active:scale-95 ${
            isRecording ? 'bg-accent recording-pulse' : 'bg-dark hover:scale-105'
          } ${isProcessing ? 'opacity-50 cursor-not-allowed' : ''}`}
        >
          {isProcessing ? (
            <div className="w-8 h-8 border-4 border-white/20 border-t-white rounded-full animate-spin" />
          ) : isRecording ? (
             <div className="w-8 h-8 bg-white rounded-sm" />
          ) : (
            <Mic size={40} className="text-white" />
          )}
        </button>
        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest">
          {isRecording ? '点击结束说话' : '点击开始说话'}
        </p>
      </div>
    </div>
  );
};

// --- Journey Module (Personalized Learning Path) ---
const JourneyModule = ({ setActiveTab }: { setActiveTab: (t: string) => void }) => {
  const progress = getProgress();
  const recommendations = getRecommendations(CATEGORIES);
  
  const recentRecords = progress.records.slice(-10).reverse();
  const avgScore = progress.records.length > 0 
    ? Math.round(progress.records.reduce((acc, curr) => acc + curr.score, 0) / progress.records.length)
    : 0;

  const data = progress.records.slice(-10).map((r, i) => ({
    name: i + 1,
    score: r.score,
  }));

  const COLORS = ['#ef4444', '#f59e0b', '#10b981', '#3b82f6'];

  return (
    <div className="max-w-5xl mx-auto py-4 px-4 pb-20">
      <div className="mb-10 flex justify-between items-end">
        <div>
          <span className="bg-rose-50 text-accent text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">学习进度</span>
          <h2 className="serif-display mt-4">学习旅程</h2>
          <p className="text-slate-500 mt-2 text-sm">Oliver 正在分析并为您量身定制学习内容。</p>
        </div>
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex items-center gap-4">
          <div className="text-right">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">连续练习</p>
            <p className="text-2xl font-bold text-dark">{progress.streaks} 天</p>
          </div>
          <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center text-accent">
            <GraduationCap size={24} />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6 mb-10">
        <div className="card-british md:col-span-2">
          <h3 className="text-lg font-bold text-slate-900 mb-6">近期表现</h3>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={data}>
                <XAxis dataKey="name" hide />
                <YAxis hide domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                  labelStyle={{ display: 'none' }}
                />
                <Bar dataKey="score" fill="#ef4444" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
        <div className="card-british flex flex-col justify-center items-center text-center">
          <div className="relative w-32 h-32 mb-4">
             <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={[{ value: avgScore }, { value: 100 - avgScore }]}
                    innerRadius={40}
                    outerRadius={55}
                    paddingAngle={5}
                    dataKey="value"
                    startAngle={90}
                    endAngle={450}
                  >
                    <Cell fill="#ef4444" />
                    <Cell fill="#f1f5f9" />
                  </Pie>
                </PieChart>
             </ResponsiveContainer>
             <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold text-dark">{avgScore}%</span>
                <span className="text-[8px] font-bold text-slate-400 uppercase tracking-widest">掌握程度</span>
             </div>
          </div>
          <p className="text-sm font-medium text-slate-600">练习成效显著！继续加强薄弱环节的练习吧。</p>
        </div>
      </div>

      {recommendations && (
        <div className="mb-10">
           <div className="flex items-center gap-3 mb-6">
              <div className="w-1.5 h-6 bg-accent rounded-full" />
              <h3 className="text-xl font-serif font-bold text-slate-900">为您推荐</h3>
           </div>
           <div className="bg-dark rounded-3xl p-8 text-white relative overflow-hidden mb-6">
              <div className="relative z-10">
                <span className="bg-white/10 text-white/80 text-[10px] font-bold px-3 py-1 rounded-full uppercase tracking-wider border border-white/10">重难点领域: {recommendations.category}</span>
                <h4 className="text-2xl font-serif italic mt-4 mb-2">"攻克 {recommendations.category}"</h4>
                <p className="text-slate-400 text-sm mb-8 max-w-lg">{recommendations.message || "我们注意到您在这些短语上有些困难。花 5 分钟来完善它们吧。"}</p>
                
                <div className="grid sm:grid-cols-3 gap-4">
                  {recommendations.items.map((item: any, i: number) => (
                    <button 
                      key={i}
                      onClick={() => speak(item.english)}
                      className="bg-white/5 hover:bg-white/10 border border-white/10 p-4 rounded-2xl text-left transition-all"
                    >
                      <p className="font-bold text-sm mb-1">{item.english}</p>
                      <p className="text-[10px] text-slate-500">{item.pinyin}</p>
                    </button>
                  ))}
                </div>

                <button 
                  onClick={() => {
                    setActiveTab('vocab');
                  }}
                  className="mt-8 px-8 py-3 bg-accent hover:bg-rose-500 text-white rounded-xl text-sm font-bold transition-all shadow-xl shadow-rose-900/20"
                >
                  开始练习
                </button>
              </div>
              <div className="absolute top-0 right-0 p-8 opacity-10">
                <GraduationCap size={160} />
              </div>
           </div>
        </div>
      )}

      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-6">最近活动</h3>
        <div className="space-y-3">
          {recentRecords.length > 0 ? recentRecords.map((record, i) => (
            <div key={i} className="card-british flex items-center justify-between !py-3">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                  record.type === 'vocab' ? 'bg-blue-50 text-blue-500' : 
                  record.type === 'shadowing' ? 'bg-amber-50 text-amber-500' : 'bg-green-50 text-green-500'
                }`}>
                  {record.type === 'vocab' && <BookOpen size={18} />}
                  {record.type === 'shadowing' && <Mic size={18} />}
                  {record.type === 'tutor' && <MessageSquare size={18} />}
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 line-clamp-1">{record.id === 'tutor_session' ? 'AI 语音对话' : record.id}</p>
                  <p className="text-[10px] text-slate-400 font-medium">{new Date(record.timestamp).toLocaleTimeString()}</p>
                  {record.metadata && (record.metadata.grammarIssues?.length || record.metadata.tenseIssues?.length) && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {record.metadata.grammarIssues?.length > 0 && (
                        <span className="bg-rose-100 text-rose-600 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">语法问题</span>
                      )}
                      {record.metadata.tenseIssues?.length > 0 && (
                        <span className="bg-blue-100 text-blue-600 text-[8px] font-bold px-1.5 py-0.5 rounded uppercase">时态错误</span>
                      )}
                    </div>
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className={`text-sm font-bold ${record.score > 80 ? 'text-green-500' : 'text-amber-500'}`}>
                  {record.score}%
                </div>
                {record.metadata?.feedback && (
                   <p className="text-[10px] text-slate-400 mt-1 max-w-[150px] truncate italic">{record.metadata.feedback}</p>
                )}
              </div>
            </div>
          )) : (
            <div className="text-center py-10 bg-slate-50 rounded-3xl border border-dashed border-slate-200">
               <p className="text-slate-400 text-sm">暂无活动记录。开始练习以开启你的成长旅程！</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const MainLayout = () => {
  const [activeTab, setActiveTab] = useState('journey');

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-[#F8FAFC]">
      <Navbar activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="flex-1 pb-24 md:pb-0 md:h-screen overflow-y-auto no-scrollbar">
        <header className="hidden md:flex justify-between items-center px-12 py-8 bg-white/50 backdrop-blur-sm border-b border-slate-100 sticky top-0 z-40">
          <div>
            <h1 className="serif-display !text-2xl">下午好，同学</h1>
            <p className="text-slate-500 text-sm mt-1">继续你的标准英音 (Received Pronunciation) 学习之旅。</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex -space-x-2">
              <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-xs shadow-sm">🇬🇧</div>
              <div className="w-8 h-8 rounded-full border-2 border-white bg-slate-300 shadow-sm"></div>
            </div>
            <button className="px-5 py-2 bg-dark text-white rounded-xl text-xs font-bold hover:bg-accent transition-all shadow-lg shadow-slate-900/10">Premium RP Flow</button>
          </div>
        </header>
        <div className="pt-4 px-4 md:px-0">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === 'journey' && <JourneyModule setActiveTab={setActiveTab} />}
              {activeTab === 'alphabet' && <AlphabetModule />}
              {activeTab === 'vocab' && <VocabModule />}
              {activeTab === 'immersive' && <ImmersiveModule />}
              {activeTab === 'practice' && <PracticeModule />}
              {activeTab === 'tutor' && <TutorModule />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
};
