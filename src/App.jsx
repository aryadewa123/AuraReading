import React, { useState, useRef, useEffect } from 'react';
import * as pdfjsLib from 'pdfjs-dist';
import './App.css';

pdfjsLib.GlobalWorkerOptions.workerSrc = new URL( 'pdfjs-dist/build/pdf.worker.min.mjs', import.meta.url ).toString();
const splitIntoSentences = (text) => {
  if (!text) return [];

  // This more advanced regex handles cases like abbreviations (e.g., "Mr. Smith")
  // and other scenarios where a period doesn't mark the end of a sentence.
  // It looks for punctuation that is likely to be the end of a sentence.
  // Regex credit: https://stackoverflow.com/a/25736082
  const sentences = text.match(/[^.!?\s][^.!?]*(?:[.!?](?!['"]?\s|$)[^.!?]*)*[.!?]?['"]?(?=\s|$)/g);

  if (!sentences) {
    // If no sentences are found (e.g., single-word text), return the whole text as one sentence.
    const trimmedText = text.trim();
    return trimmedText ? [trimmedText] : [];
  }

  // The regex can sometimes capture trailing whitespace, so we trim each sentence
  // and filter out any empty ones.
  return sentences.map(s => s.trim()).filter(s => s.length > 0);
};

function App() {
  const [pdf, setPdf] = useState(null);
  const [sentences, setSentences] = useState([]);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(-1);
  const [isLoading, setIsLoading] = useState(false);
  const canvasRef = useRef(null);

  // State for pagination
  const [numPages, setNumPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(0);

  // State for Text-to-Speech
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState([]);
  const [selectedVoice, setSelectedVoice] = useState(null);

  // Load voices
  useEffect(() => {
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setVoices(availableVoices);
        setSelectedVoice(current => current || availableVoices[0]);
      }
    };
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices(); // Also try to load them immediately
    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  // Cleanup speech synthesis on component unmount
  useEffect(() => {
    // Stop speaking when the page changes
    speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    setCurrentSentenceIndex(-1);

    return () => {
      speechSynthesis.cancel();
    };
  }, [currentPage]);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (file && file.type === 'application/pdf') {
      // Reset state and start loading
      setPdf(null);
      setNumPages(0);
      setCurrentPage(0);
      setSentences([]);
      setIsLoading(true);

      const fileReader = new FileReader();
      fileReader.onload = async function() {
        const typedarray = new Uint8Array(this.result);
        try {
          const pdfDoc = await pdfjsLib.getDocument({ data: typedarray }).promise;

          // Stop any currently playing audio
          if (isSpeaking) {
            speechSynthesis.cancel();
            setIsSpeaking(false);
            setIsPaused(false);
            setCurrentSentenceIndex(-1);
          }

          setPdf(pdfDoc);
          setNumPages(pdfDoc.numPages);

          await goToPage(pdfDoc, 1);
        } catch (error) {
          console.error('Error loading PDF:', error);
          alert('Sorry, there was an error loading the PDF.');
        } finally {
          setIsLoading(false);
        }
      };
      fileReader.readAsArrayBuffer(file);
    }
  };

  const goToPage = async (pdfDoc, pageNum) => {
    if (!pdfDoc || pageNum < 1 || pageNum > pdfDoc.numPages) {
      return;
    }

    if (isSpeaking) {
      handleStop();
    }

    setCurrentPage(pageNum);
    await renderPage(pdfDoc, pageNum);
    await extractText(pdfDoc, pageNum);
  };

  const renderPage = async (pdfDoc, pageNum) => {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = canvasRef.current;
    const context = canvas.getContext('2d');
    canvas.height = viewport.height;
    canvas.width = viewport.width;

    const renderContext = {
      canvasContext: context,
      viewport: viewport,
    };
    await page.render(renderContext).promise;
  };

  const extractText = async (pdfDoc, pageNum) => {
    const page = await pdfDoc.getPage(pageNum);
    const textContent = await page.getTextContent();
    const pageText = textContent.items.map(item => item.str).join(' ');
    setSentences(splitIntoSentences(pageText));
    setCurrentSentenceIndex(-1); // Reset highlight
  }

  const handlePlay = () => {
    if (!('speechSynthesis' in window)) {
      alert('Sorry, your browser does not support text-to-speech.');
      return;
    }

    if (isPaused) {
      speechSynthesis.resume();
      setIsPaused(false);
      return;
    }

    const fullText = sentences.join(' ');
    if (isSpeaking || !fullText.trim()) return;

    const utterance = new SpeechSynthesisUtterance(fullText);
    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    // Pre-calculate sentence start indices to map charIndex to sentenceIndex
    const sentenceStartIndices = sentences.reduce((acc, sentence, i) => {
      if (i === 0) {
        acc.push(0);
      } else {
        // Previous sentence length + 1 for the space
        const prevEnd = acc[i - 1] + sentences[i - 1].length + 1;
        acc.push(prevEnd);
      }
      return acc;
    }, []);

    utterance.onboundary = (event) => {
      // 'sentence' boundary is not universally supported, 'word' is more reliable.
      if (event.name === 'word') {
        const charIndex = event.charIndex;
        let currentIndex = -1;
        for (let i = sentenceStartIndices.length - 1; i >= 0; i--) {
          if (charIndex >= sentenceStartIndices[i]) {
            currentIndex = i;
            break;
          }
        }
        setCurrentSentenceIndex(currentIndex);
      }
    };

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
      setCurrentSentenceIndex(0);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
      setCurrentSentenceIndex(-1);
    };

    speechSynthesis.speak(utterance);
  };

  const handlePause = () => {
    speechSynthesis.pause();
    setIsPaused(true);
  };

  const handleStop = () => {
    speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
    setCurrentSentenceIndex(-1);
  };

  const handlePrevPage = () => {
    if (currentPage > 1) {
      goToPage(pdf, currentPage - 1);
    }
  };

  const handleNextPage = () => {
    if (currentPage < numPages) {
      goToPage(pdf, currentPage + 1);
    }
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>AuraRead</h1>
        <p>Immersive AI-powered audiobook reader</p>
      </header>
      <main>
        <div className="file-uploader">
          <label htmlFor="pdf-upload">Upload a PDF to get started</label>
          <input id="pdf-upload" type="file" onChange={handleFileChange} accept="application/pdf" disabled={isLoading} />
        </div>
        
        {isLoading && (
          <div className="loading-indicator">
            <div className="spinner"></div>
            <p>Processing your PDF...</p>
          </div>
        )}

        {pdf && !isLoading && (
          <>
            <div className="pdf-viewer">
              <h2>
                PDF Preview (Page {currentPage} of {numPages})
              </h2>
              <canvas ref={canvasRef}></canvas>
            </div>

            {numPages > 1 && (
              <div className="pagination-controls">
                <button onClick={handlePrevPage} disabled={currentPage <= 1}>
                  Previous
                </button>
                <span>
                  Page {currentPage} of {numPages}
                </span>
                <button onClick={handleNextPage} disabled={currentPage >= numPages}>
                  Next
                </button>
              </div>
            )}

            {sentences.length > 0 && (
              <div className="reader-container">
                <div className="reader-content">
                  {sentences.map((sentence, index) => (
                    <span
                      key={index}
                      className={`sentence-span ${index === currentSentenceIndex ? 'speaking' : ''}`}
                    >
                      {sentence}{' '}
                    </span>
                  ))}
                </div>

                <div className="audio-controls">
                  <h2>Audiobook Controls</h2>
                  <div>
                    <button onClick={isSpeaking && !isPaused ? handlePause : handlePlay} disabled={sentences.length === 0}>
                      {isSpeaking && !isPaused ? 'Pause' : 'Play'}
                    </button>
                    <button onClick={handleStop} disabled={!isSpeaking}>
                      Stop
                    </button>
                  </div>
                  {voices.length > 0 && (
                    <div className="voice-selector">
                      <label htmlFor="voice-select">Voice:</label>
                      <select
                        id="voice-select"
                        value={selectedVoice ? selectedVoice.name : ''}
                        onChange={(e) => {
                          if (isSpeaking) {
                            handleStop();
                          }
                          const voice = voices.find(v => v.name === e.target.value);
                          setSelectedVoice(voice);
                        }}
                      >
                        {voices.map((voice) => (
                          <option key={voice.name} value={voice.name}>
                            {`${voice.name} (${voice.lang})`}
                          </option>
                        ))}
                      </select>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

      </main>
    </div>
  );
}

export default App;