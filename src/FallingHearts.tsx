import { useMemo } from 'react';
import './ValentinePopup.css';

const FallingHearts = () => {
    const hearts = useMemo(() => {
        const heartCount = 30; // Numărul de inimioare
        return Array.from({ length: heartCount }).map((_, i) => {
            const style = {
                left: `${Math.random() * 100}vw`,
                animationDuration: `${Math.random() * 2 + 3}s`, // Durata căderii: între 3s și 5s
                animationDelay: `${Math.random() * 5}s`, // Întârziere: între 0s și 5s
            };
            return <div key={i} className="heart" style={style}></div>;
        });
    }, []);

    return <div className="hearts-container">{hearts}</div>;
};

export default FallingHearts;
