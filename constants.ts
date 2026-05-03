export const getBritishVoice = () => {
  const voices = window.speechSynthesis.getVoices();
  return voices.find(v => v.lang === 'en-GB' && v.name.includes('Google')) || 
         voices.find(v => v.lang === 'en-GB') || 
         voices[0];
};

export const speak = (text: string) => {
  if (!window.speechSynthesis) return;
  window.speechSynthesis.cancel();
  const utterance = new SpeechSynthesisUtterance(text);
  utterance.voice = getBritishVoice();
  utterance.rate = 0.9; // Slightly slower for learning
  window.speechSynthesis.speak(utterance);
};

export const createSpeechRecognition = () => {
  const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
  if (!SpeechRecognition) return null;
  const recognition = new SpeechRecognition();
  recognition.lang = 'en-GB';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  return recognition;
};
