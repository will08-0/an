import { useState } from 'react';

type PopupState = 'initial' | 'second_chance' | 'confession';

export function ProposalPopup() {
    const [popupState, setPopupState] = useState<PopupState>('initial');

    const handleNoClick = () => {
        setPopupState('second_chance');
    };

    const handleYesClick = () => {
        setPopupState('confession');
    }

    const renderInitial = () => (
        <>
            <img 
                alt="bears kissing"
                src="https://media.tenor.com/gUiu1zyxfzYAAAAi/bear-kiss-bear-kisses.gif"
            />
            <h2>Mă iubești?</h2>
            <div className="popup-buttons">
                <button
                    className="yes-button"
                    style={{ fontSize: 16, padding: `10px 20px` }}
                    onClick={handleYesClick}
                >
                    Da
                </button>
                <button
                    onClick={handleNoClick}
                    className="no-button"
                >
                    Nu
                </button>
            </div>
        </>
    );

    const renderSecondChance = () => (
        <>
            <img 
                alt="please"
                src="https://media.tenor.com/s--312__jnoAAAAi/tkthao219-bubududu.gif"
            />
            <h2>Haide, știu că mă iubești!</h2>
            <p>Deci, mă iubești?</p>
            <div className="popup-buttons">
                <button className="yes-button" onClick={handleYesClick}>Da</button>
                <button className="yes-button" onClick={handleYesClick}>Da</button>
            </div>
        </>
    );

    const renderConfession = () => (
        <>
            <img 
                alt="love"
                src="https://media.tenor.com/E-3_e4-i2w4AAAAi/love-you.gif"
            />
            <div className="final-message">Și eu te iubesc!!! ❤️</div>
        </>
    );

    const renderContent = () => {
        switch (popupState) {
            case 'initial':
                return renderInitial();
            case 'second_chance':
                return renderSecondChance();
            case 'confession':
                return renderConfession();
            default:
                return renderInitial();
        }
    }

    return (
        <div className="popup-overlay">
            <div className="popup">
                {renderContent()}
            </div>
        </div>
    );
}
