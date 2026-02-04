import React, { useState, useRef, useEffect } from 'react';
import './ValentinePopup.css';
import FallingHearts from './FallingHearts';

// --- Tipuri de date ---
type LetterType = 'question' | 'writable' | 'standard';

interface LetterData {
  id: number;
  type: LetterType;
  text: string;
  cite: string;
}

interface LetterState extends LetterData {
  rotation: number;
  x: number;
  y: number;
  isDragged: boolean;
  zIndex: number;
}

// --- Datele Scrisorilor ---
const RAW_LETTERS: LetterData[] = [
  // Acestea două vor fi mereu primele
  { id: 1, type: 'question', text: "Vrei sa fii partenera mea de Sf. Valentin?", cite: "Alex" },
  { 
    id: 2, 
    type: 'standard', // Changed from writable to standard
    text: "Te iubesc mult! Mă bucur enorm că ești iubita mea de 5 ani și sunt cel mai fericit de pe pământ că te-am întâlnit.", 
    cite: "Pentru totdeauna" 
  },
  // // Restul scrisorilor (de umplutură)
  // { id: 3, type: 'standard', text: "From the moment our paths intertwined, you filled my days with laughter.", cite: "Amelia Rose" },
  // { id: 4, type: 'standard', text: "Every shared glance adds another verse to our endless love song.", cite: "Oliver James" },
  // { id: 5, type: 'standard', text: "In your arms, I find both comfort and adventure.", cite: "Isabella Grace" },
  // { id: 6, type: 'standard', text: "Your love is as sweet as a box of chocolates.", cite: "William Arthur" },
  // { id: 7, type: 'standard', text: "Your heart is the cosy haven where mine finds solace.", cite: "Henry Oliver" },
  // { id: 8, type: 'standard', text: "I love the way you light up my life like a burst of glitter.", cite: "Sophia Lily" }
];

// --- Datele Quiz-ului ---
const QUIZ_QUESTIONS = [
  {
    question: "Am fost la Twenty de Valentines?",
    options: ["Da", "Nu"],
    correctAnswer: "Da"
  },
  {
    question: "Te enerva când veneam după tine ca milogul până la tren?",
    options: ["Da", "Nu"],
    correctAnswer: "Nu"
  },
  {
    question: "Crezi că pot trăi fără tine?",
    options: ["Da", "Nu"],
    correctAnswer: "Nu"
  }
];

export function ValentinePopup() {
  // --- State Joc/Flow ---
  const [isConfirmed, setIsConfirmed] = useState(false);
  const [showHearts, setShowHearts] = useState(false);
  const [showProgressBar, setShowProgressBar] = useState(false);
  const [showQuiz, setShowQuiz] = useState(false);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [feedback, setFeedback] = useState('');
  const [frogPosition, setFrogPosition] = useState(5);
  const [loveLevel, setLoveLevel] = useState(100);
  const [barWidth, setBarWidth] = useState(20);
  const [showSecondPopup, setShowSecondPopup] = useState(false);
  const [reverseButtons, setReverseButtons] = useState(false);
  const [showMobileMessage, setShowMobileMessage] = useState(false); // New state for mobile check
  
  // State blocant pentru ecrane foarte mici
  const [isMobileDevice, setIsMobileDevice] = useState(false);

  // --- State Plic/Scrisori ---
  const [isEnvelopeOpen, setIsEnvelopeOpen] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const [globalZIndex, setGlobalZIndex] = useState(100); 
  
  // Inițializăm scrisorile 
  const [letters, setLetters] = useState<LetterState[]>(() => {
    // 1. Separăm scrisorile importante de celelalte
    const special = RAW_LETTERS.filter(l => l.type !== 'standard');
    const standard = RAW_LETTERS.filter(l => l.type === 'standard');
    
    // 2. Amestecăm DOAR scrisorile standard
    const shuffledStandard = [...standard].sort(() => Math.random() - 0.5);
    
    // 3. Le unim: Speciale primele, apoi cele amestecate
    const finalOrder = [...special, ...shuffledStandard];

    return finalOrder.map((l, i) => ({
      ...l,
      rotation: (Math.random() * 6) - 3,
      x: 0, 
      y: 0,
      isDragged: false,
      zIndex: i + 2
    }));
  });

  const intervalRef = useRef<number | null>(null);
  const dragRef = useRef<{ id: number; offsetX: number; offsetY: number } | null>(null);

  // Curățare interval la unmount + Verificare Rezoluție
  useEffect(() => {
    const checkScreenSize = () => {
      // Dacă lățimea e sub 1024px (include majoritatea tabletelor/iPad), considerăm că e mobile
      setIsMobileDevice(window.innerWidth < 1024);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      window.removeEventListener('resize', checkScreenSize);
    };
  }, []);

  // --- Handlers Joc ---
  
  const handleAnswerClick = (answer: string) => {
    if (answer === QUIZ_QUESTIONS[currentQuestionIndex].correctAnswer) {
      setFeedback('Corect! ❤️');
      setFrogPosition(5 + ((currentQuestionIndex + 1) / QUIZ_QUESTIONS.length) * 80);
      
      setTimeout(() => {
        if (currentQuestionIndex + 1 < QUIZ_QUESTIONS.length) {
          setCurrentQuestionIndex(prev => prev + 1);
          setFeedback('');
        } else {
          setIsConfirmed(true);
          setShowHearts(true);
          setShowQuiz(false);
        }
      }, 1000);
    } else {
      setFeedback('Greșit! Mai încearcă. 😉');
      setTimeout(() => setFeedback(''), 1500);
    }
  };

  const startIncreasingLove = () => {
    if (intervalRef.current) return;
    intervalRef.current = window.setInterval(() => {
      setLoveLevel(prev => Math.floor(prev * 1.1));
      setBarWidth(prev => Math.min(prev + 2, 180));
    }, 100);
  };

  const stopIncreasingLove = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }
  };

  // --- Handlers Plic & Drag ---

  const handleEnvelopeClick = () => {
    // Double safeguard for dragging logic inside the component
    if (window.innerWidth < 1024) {
      setShowMobileMessage(true);
      return;
    }

    if (!isEnvelopeOpen) {
      setIsEnvelopeOpen(true);
      // Scoatem primele 2 scrisori (cele speciale)
      setTimeout(() => {
        setVisibleCount(prev => Math.min(prev + 2, letters.length));
      }, 500);
    } else {
      // Scoatem încă 2 scrisori la click ulterior
      setVisibleCount(prev => Math.min(prev + 2, letters.length));
    }
  };

  const handleMouseDown = (e: React.MouseEvent, id: number) => {
    const target = e.target as HTMLElement;
    if (target.tagName === "BUTTON" || target.tagName === "TEXTAREA") return;

    e.preventDefault();
    const element = e.currentTarget as HTMLElement;
    const rect = element.getBoundingClientRect();

    dragRef.current = {
      id,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top
    };

    setGlobalZIndex(prev => prev + 1);
    
    setLetters(prev => prev.map(l => {
      if (l.id === id) {
        return {
          ...l,
          isDragged: true,
          zIndex: globalZIndex + 1,
          x: rect.left,
          y: rect.top
        };
      }
      return l;
    }));

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!dragRef.current) return;

    const { id, offsetX, offsetY } = dragRef.current;
    
    setLetters(prev => prev.map(l => {
      if (l.id === id) {
        return {
          ...l,
          x: e.clientX - offsetX,
          y: e.clientY - offsetY
        };
      }
      return l;
    }));
  };

  const handleMouseUp = () => {
    dragRef.current = null;
    document.removeEventListener('mousemove', handleMouseMove);
    document.removeEventListener('mouseup', handleMouseUp);
  };

  const closeLetter = (e: React.MouseEvent) => {
    e.stopPropagation();
    const target = (e.target as HTMLElement).closest('.letter') as HTMLElement;
    if (target) target.style.display = 'none';
  };

  // Funcție nouă pentru a permite scrierea în textarea
  const handleTextChange = (id: number, newText: string) => {
    setLetters(prev => prev.map(l => {
      if (l.id === id) {
        return { ...l, text: newText };
      }
      return l;
    }));
  };

  // --- Render ---

  // 1. Verificare Mobile (Blocare completă)
  if (isMobileDevice) {
    return (
      <div className="popup-overlay" style={{ zIndex: 99999, backgroundColor: '#2d0a0a', position: 'fixed', top: 0, left: 0, width: '100%', height: '100%' }}>
        <div className="popup-content" style={{ background: 'transparent', boxShadow: 'none', border: 'none', maxWidth: '85%' }}>
          <img src="https://media.tenor.com/WqFC7X9Xp6QAAAAi/mochi-cat.gif" alt="Laptop please" style={{width: '150px', marginBottom: '20px', borderRadius: '15px'}}/>
          <h1 style={{color: '#ff6b6b', fontSize: '1.8rem', marginBottom: '15px'}}>Te rog intră de pe Laptop! 💻</h1>
          <p style={{color: '#ffcccc', fontSize: '1.1rem', lineHeight: '1.5'}}>
            Această surpriză este prea mare pentru un ecran de telefon sau tabletă (iPad). 
            Te rog să deschizi link-ul pe un ecran mai mare pentru a vedea totul corect! ❤️
          </p>
        </div>
      </div>
    );
  }

  // 2. Etapa Quiz & Intro
  if (!isConfirmed) {
    return (
      <>
        {!showProgressBar && !showQuiz && (
            <div className="popup-overlay">
            <div className="popup-content">
              <img src="https://media.tenor.com/gUiu1zyxfzYAAAAi/bear-kiss-bear-kisses.gif" alt="Bears" />
              <h2>Mă iubești?</h2>
              <div className="buttons">
                <button className="yes-button" onClick={() => { setShowSecondPopup(false); setShowProgressBar(true); }}>Da</button>
                <button className="no-button" onClick={() => setShowSecondPopup(true)}>Nu</button>
              </div>
            </div>
            {showSecondPopup && (
               <div className="popup-overlay second-popup">
               <div className="popup-content">
                 <img src="https://media.tenor.com/s--312__jnoAAAAi/tkthao219-bubududu.gif" alt="Please" />
                 <h2>Haide, știu că mă iubești!</h2>
                 <div className="buttons">
                    {reverseButtons ? (
                        <>
                        <button className="no-button" onClick={() => setReverseButtons(!reverseButtons)}>Nu</button>
                        <button className="yes-button" onClick={() => {setShowSecondPopup(false); setShowProgressBar(true);}}>Da</button>
                        </>
                    ) : (
                        <>
                        <button className="yes-button" onClick={() => {setShowSecondPopup(false); setShowProgressBar(true);}}>Da</button>
                        <button className="no-button" onClick={() => setReverseButtons(!reverseButtons)}>Nu</button>
                        </>
                    )}
                 </div>
               </div>
             </div>
            )}
          </div>
        )}

        {showProgressBar && (
            <div className="popup-overlay">
            <div className="popup-content">
              <h2>Nivelul de iubire:</h2>
              <div className="progress-container">
                <div className="progress-bar" style={{ width: `${barWidth}%` }}>
                  {barWidth >= 180 ? '∞' : `${loveLevel.toLocaleString()}%`}
                </div>
              </div>
              <p>Ține apăsat pentru a crește iubirea!</p>
              <button
                className="yes-button" style={{ marginTop: '20px' }}
                onMouseDown={startIncreasingLove} onMouseUp={stopIncreasingLove} onMouseLeave={stopIncreasingLove}
                onTouchStart={startIncreasingLove} onTouchEnd={stopIncreasingLove}
              >
                Mărește Iubirea
              </button>
              <button className="yes-button" style={{marginTop: '20px', marginLeft: '10px'}} onClick={() => {stopIncreasingLove(); setShowProgressBar(false); setShowQuiz(true);}}>Continuă</button>
            </div>
          </div>
        )}

        {showQuiz && (
            <div className="popup-overlay">
            <img src="https://media.tenor.com/R2fa_xgYp9AAAAAi/frog.gif" alt="frog" className="frog-background" style={{ left: `${frogPosition}%` }} />
            <div className="popup-content">
              <div className="quiz-container">
                <p className="quiz-question">{QUIZ_QUESTIONS[currentQuestionIndex].question}</p>
                <div className="quiz-options">
                  {QUIZ_QUESTIONS[currentQuestionIndex].options.map(op => (
                    <button key={op} className="quiz-option" onClick={() => handleAnswerClick(op)}>{op}</button>
                  ))}
                </div>
                <p className={`quiz-feedback ${feedback.includes('Corect') ? 'feedback-correct' : 'feedback-incorrect'}`}>{feedback}</p>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }

  // 2. Etapa Finală: Plicul și Scrisorile
  return (
    <div className="popup-overlay final-confirmation">
      {showHearts && <FallingHearts />}
      
      {showMobileMessage && (
        <div className="popup-overlay" style={{ zIndex: 10000, backgroundColor: 'rgba(0,0,0,0.8)' }}>
          <div className="popup-content">
            <img src="https://media.tenor.com/WqFC7X9Xp6QAAAAi/mochi-cat.gif" alt="Laptop please" style={{width: '150px', marginBottom: '1rem'}}/>
            <h2 style={{color: '#d32f2f'}}>Te rog intră de pe Laptop! 💻</h2>
            <p>Această surpriză este prea mare pentru un ecran mic. Pe telefon e prea înghesuit pentru toată iubirea asta! ❤️</p>
            <button className="yes-button" onClick={() => setShowMobileMessage(false)}>Am înțeles</button>
          </div>
        </div>
      )}

      <section className="cssletter">
        <div className={`envelope ${isEnvelopeOpen ? 'active' : ''}`}>
          <div className="envelope-back"></div>
          
          <button className="envelope-heart" onClick={handleEnvelopeClick}>
            <span className="envelope-heart-text">{isEnvelopeOpen ? 'Next' : 'Open'}</span>
          </button>
          
          <div className="envelope-flap"></div>
          
          <div className="envelope-folds">
            <div className="envelope-left"></div>
            <div className="envelope-right"></div>
            <div className="envelope-bottom"></div>
          </div>
        </div>

        <div className="letters-wrapper">
            {letters.map((letter, index) => {
              const isRevealed = index < visibleCount;
              const isVisible = isEnvelopeOpen; 
              
              if (!isVisible) return null;

              return (
                <blockquote
                  key={letter.id}
                  className="letter"
                  onMouseDown={(e) => handleMouseDown(e, letter.id)}
                  style={{
                    position: letter.isDragged ? 'fixed' : 'absolute',
                    left: letter.isDragged ? `${letter.x}px` : '50%',
                    top: letter.isDragged ? `${letter.y}px` : '50%',
                    
                    // Modificare importantă: Când ies din plic, le coborâm puțin (100px)
                    transform: letter.isDragged 
                      ? 'none' 
                      : `translate(-50%, ${isRevealed ? `calc(-50% + 100px - ${index * 15}px)` : '20%'}) rotate(${letter.rotation}deg)`,
                    
                    zIndex: letter.isDragged ? letter.zIndex : (isRevealed ? 50 + index : 1),
                    opacity: isRevealed ? 1 : 0, 
                    
                    transition: letter.isDragged ? 'none' : 'transform 0.5s ease, opacity 0.5s ease, top 0.1s'
                  }}
                >
                  <button className="closeLetter" onClick={(e) => closeLetter(e)}>X</button>
                  
                  {letter.type === 'writable' ? (
                     <textarea 
                        className="letter-textarea" 
                        value={letter.text} // Folosim value pentru a controla textul
                        onChange={(e) => handleTextChange(letter.id, e.target.value)} // Actualizăm state-ul când scrii
                        onMouseDown={(e) => e.stopPropagation()}
                        style={{width: '90%', height: '100px', resize: 'none', border: 'none', background: 'transparent', outline: 'none', textAlign: 'center', fontFamily: 'inherit', fontSize: '1.1rem'}} 
                     />
                  ) : letter.type === 'question' ? (
                     <p style={{fontWeight: 'bold', fontSize: '1.5rem', color: '#d32f2f'}}>{letter.text}</p>
                  ) : (
                     <p>{letter.text}</p>
                  )}
                  
                  <cite>{letter.cite}</cite>
                </blockquote>
              );
            })}
        </div>
      </section>
    </div>
  );
}