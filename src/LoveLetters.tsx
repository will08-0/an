import React, { useState, useRef } from "react";
import "./LoveLetters.css";

interface LetterData {
  id: number;
  text: string;
  sender: string;
  type?: 'question' | 'writable'; // Added type property
}

// Extended interface to hold stable rotation state
interface LetterState extends LetterData {
  rotation: number;
}

const LETTERS_DATA: LetterData[] = [
  { 
    id: 1, 
    type: 'question', 
    text: "Vrei sa fii partenera mea de Sf. Valentin?", 
    sender: "Alex" 
  },
  { 
    id: 2, 
    type: 'writable', 
    text: "Scrie-mi un mesaj...", 
    sender: "Cu drag," 
  },
  { 
    id: 3, 
    text: "From the moment our paths intertwined, you filled my days with laughter and my nights with sweet dreams.", 
    sender: "Te ador" 
  },
  { 
    id: 4, 
    text: "Every shared glance and whispered secret adds another verse to our endless love song.", 
    sender: "Noi doi" 
  },
];

const shuffleArray = <T,>(array: T[]): T[] => {
  const newArray = [...array];
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
  }
  return newArray;
};

const LoveLetters: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  
  // Initialize state lazily to avoid useEffect setState warning
  const [shuffledLetters] = useState<LetterState[]>(() => {
    const shuffled = shuffleArray(LETTERS_DATA);
    return shuffled.map((letter, index) => ({
      ...letter,
      rotation: (index % 2 === 0 ? -3 : 3) + (Math.random() * 4 - 2)
    }));
  });

  const [visibleLetters, setVisibleLetters] = useState<number[]>(() => 
    LETTERS_DATA.map((l) => l.id)
  );
  
  // Starea pentru z-index global (ca scrisoarea curentă să fie mereu prima)
  const [topIndex, setTopIndex] = useState(100);

  // Changed to HTMLElement to be more generic/compatible
  const dragItemRef = useRef<HTMLElement | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });

  const handleCloseLetter = (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    setVisibleLetters((prev) => prev.filter((pid) => pid !== id));
  };

  // Typings adjusted for the blockquote element
  const handleMouseDown = (e: React.MouseEvent<HTMLElement>) => {
    // Dacă am dat click pe butonul de închidere sau textarea, ignorăm drag-ul
    if (
      (e.target as HTMLElement).tagName === "BUTTON" || 
      (e.target as HTMLElement).tagName === "TEXTAREA"
    ) return;

    const element = e.currentTarget;
    const rect = element.getBoundingClientRect();

    // 1. Calculăm unde am dat click în interiorul elementului
    offsetRef.current = {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };

    dragItemRef.current = element;

    // 2. Aducem elementul în fața tuturor
    setTopIndex((prev) => prev + 1);
    element.style.zIndex = (topIndex + 1).toString();

    // 3. IMPORTANT: Înghețăm poziția curentă și eliminăm transform-ul CSS
    // Trecem pe 'fixed' ca să se miște liber peste tot ecranul
    element.style.position = "fixed";
    element.style.left = `${rect.left}px`;
    element.style.top = `${rect.top}px`;
    element.style.transform = "none"; // Anulăm centrarea CSS

    // Adăugăm listenerii globali
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!dragItemRef.current) return;
    e.preventDefault(); // Previne selecția textului

    const x = e.clientX - offsetRef.current.x;
    const y = e.clientY - offsetRef.current.y;

    dragItemRef.current.style.left = `${x}px`;
    dragItemRef.current.style.top = `${y}px`;
  };

  const handleMouseUp = () => {
    dragItemRef.current = null;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  return (
    <div className="love-letters-container">
      {/* PLICUL */}
      <div className={`envelope ${isOpen ? "is-open" : ""}`}>
        <div className="envelope-flap"></div>
        <button className="heart-btn" onClick={() => setIsOpen(true)}>
          Open
        </button>
      </div>

      {/* SCRISORILE - Se randează DOAR dacă plicul e deschis */}
      {isOpen && (
        <div className="letters-container">
          {shuffledLetters.map((letter) => {
            if (!visibleLetters.includes(letter.id)) return null;

            return (
              <blockquote
                key={letter.id}
                className="letter"
                onMouseDown={handleMouseDown}
                style={{
                  // Aplicăm transform doar dacă elementul NU e mutat manual încă
                  // Dar pentru simplitate, lăsăm CSS-ul să se ocupe de start
                  transform: `translate(-50%, -50%) rotate(${letter.rotation}deg)`,
                }}
              >
                <button
                  className="close-letter"
                  onClick={(e) => handleCloseLetter(e, letter.id)}
                >
                  X
                </button>
                
                {letter.type === 'writable' ? (
                  <textarea 
                    placeholder={letter.text}
                    style={{
                      width: '100%',
                      height: '100px',
                      background: 'transparent',
                      border: 'none',
                      resize: 'none',
                      fontFamily: 'inherit',
                      fontSize: 'inherit',
                      textAlign: 'center',
                      outline: 'none'
                    }}
                    onMouseDown={(e) => e.stopPropagation()} // Allow typing without dragging
                  />
                ) : letter.type === 'question' ? (
                  <p style={{ fontWeight: 'bold', fontSize: '1.4rem' }}>{letter.text}</p>
                ) : (
                  <p>{letter.text}</p>
                )}
                
                <cite>- {letter.sender}</cite>
              </blockquote>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default LoveLetters;
