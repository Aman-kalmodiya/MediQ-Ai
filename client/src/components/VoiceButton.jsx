import { useRef, useState } from 'react';

const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

export default function VoiceButton({ onText, onError, className }) {
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);

  const toggle = () => {
    if (listening) {
      recognitionRef.current?.stop();
      return;
    }
    if (!SpeechRecognition) {
      onError('Voice input is not supported in this browser. Please type.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'hi-IN';
    recognition.interimResults = false;
    recognition.onstart = () => setListening(true);
    recognition.onend = () => setListening(false);
    recognition.onerror = () => {
      setListening(false);
      onError('Could not hear you. Please try again or type.');
    };
    recognition.onresult = (event) => onText(event.results[0][0].transcript);
    recognitionRef.current = recognition;
    recognition.start();
  };

  return (
    <button type="button" className={className} onClick={toggle}>
      {listening ? 'Stop' : 'Speak'}
    </button>
  );
}