import React, { useState, useEffect, useCallback, useRef } from 'react';
import { TECH_WORDS } from './constants';
import { CheckIcon, RefreshIcon, LightBulbIcon, XIcon } from './components/Icons';

const scrambleWord = (word: string): string => {
  const a = word.split('');
  const n = a.length;

  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }

  const scrambled = a.join('');
  if (scrambled === word) {
    return scrambleWord(word);
  }
  return scrambled;
};

const App: React.FC = () => {
  const [currentWord, setCurrentWord] = useState<string>('');
  const [scrambledWord, setScrambledWord] = useState<string>('');
  const [guess, setGuess] = useState<string>('');
  const [gameState, setGameState] = useState<'playing' | 'correct' | 'incorrect'>('playing');
  const [score, setScore] = useState<number>(0);
  const [hintIndices, setHintIndices] = useState<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  const setupNewWord = useCallback(() => {
    const randomIndex = Math.floor(Math.random() * TECH_WORDS.length);
    const newWord = TECH_WORDS[randomIndex];
    setCurrentWord(newWord);
    setScrambledWord(scrambleWord(newWord));
    setGuess('');
    setGameState('playing');
    setHintIndices([]);
    if (inputRef.current) {
        inputRef.current.focus();
    }
  }, []);

  useEffect(() => {
    setupNewWord();
  }, [setupNewWord]);

  const handleGuessChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setGuess(e.target.value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (guess.trim().toLowerCase() === currentWord.toLowerCase()) {
      setGameState('correct');
      setScore(prev => prev + 10);
    } else {
      setGameState('incorrect');
      setScore(prev => Math.max(0, prev - 5));
    }
  };

  const handleNewWord = () => {
    setupNewWord();
  };
  
  const handleHint = () => {
    if (gameState !== 'playing') return;

    const unrevealedIndices = currentWord
      .split('')
      .map((_, index) => index)
      .filter((index) => !hintIndices.includes(index));

    if (unrevealedIndices.length > 0) {
      const randomIndex = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
      setHintIndices((prev) => [...prev, randomIndex]);
      setScore((prev) => Math.max(0, prev - 2)); // Deduct 2 points for a hint
    }
  };

  const isGameOver = gameState === 'correct';
  const maxHints = currentWord ? Math.ceil(currentWord.length / 3) : 0;
  const hintsLeft = maxHints - hintIndices.length;

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col items-center justify-center p-4 font-sans">
      <div className="w-full max-w-2xl mx-auto">
        <header className="text-center mb-8">
          <h1 className="text-4xl md:text-5xl font-bold tracking-wider text-cyan-400 mb-2">
            Tech Word Scramble
          </h1>
          <p className="text-slate-400">Unscramble the letters to find the tech term!</p>
          <div className="mt-4 text-2xl font-bold text-white">Score: <span className="text-cyan-400">{score}</span></div>
        </header>
        
        <main className="bg-slate-800 p-6 md:p-10 rounded-xl shadow-2xl shadow-cyan-500/10 border border-slate-700">
          <div className="mb-8 min-h-[80px] flex items-center justify-center">
            {scrambledWord ? (
              <div className="flex flex-wrap gap-2 md:gap-3 justify-center">
                {scrambledWord.split('').map((char, index) => (
                  <span
                    key={index}
                    className="w-12 h-14 md:w-16 md:h-16 text-3xl md:text-4xl flex items-center justify-center bg-slate-700 text-cyan-300 rounded-md font-mono uppercase shadow-inner"
                  >
                    {char}
                  </span>
                ))}
              </div>
            ) : (
                <div className="text-slate-500">Loading...</div>
            )}
          </div>

          <div className="mb-6 flex justify-center gap-2">
            {currentWord.split('').map((char, index) => (
              <div key={index} className="w-10 h-12 md:w-12 md:h-14 bg-slate-900 rounded-md flex items-center justify-center text-2xl md:text-3xl font-mono uppercase text-yellow-300">
                {hintIndices.includes(index) ? char : ''}
              </div>
            ))}
          </div>
          
          <form onSubmit={handleSubmit} className="flex flex-col gap-4">
            <input
              ref={inputRef}
              type="text"
              value={guess}
              onChange={handleGuessChange}
              placeholder="Your guess..."
              disabled={isGameOver}
              className="w-full px-4 py-3 bg-slate-900 border-2 border-slate-600 rounded-lg text-center text-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-cyan-500 focus:border-cyan-500 outline-none transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
              aria-label="Enter your guess for the scrambled word"
            />
            <button
              type="submit"
              disabled={isGameOver || !guess.trim()}
              className="w-full bg-cyan-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-cyan-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-cyan-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Submit Guess
            </button>
          </form>

          <div className="mt-6 min-h-[40px] text-center">
            {gameState === 'correct' && (
              <div className="flex items-center justify-center gap-2 text-green-400 text-lg animate-pulse">
                <CheckIcon />
                <span>Correct! Well done!</span>
              </div>
            )}
            {gameState === 'incorrect' && (
              <div className="flex items-center justify-center gap-2 text-red-400 text-lg">
                <XIcon />
                <span>Incorrect. Try again!</span>
              </div>
            )}
          </div>

          <div className="mt-6 pt-6 border-t border-slate-700 flex flex-col sm:flex-row gap-4">
            <button
              onClick={handleNewWord}
              className="flex-1 flex items-center justify-center gap-2 bg-indigo-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-indigo-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-indigo-500 transition-all duration-300"
            >
              <RefreshIcon />
              New Word
            </button>
            <button
                onClick={handleHint}
                disabled={isGameOver || hintsLeft <= 0}
                className="flex-1 flex items-center justify-center gap-2 bg-slate-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-slate-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-slate-800 focus:ring-slate-500 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                <LightBulbIcon />
                Hint ({hintsLeft > 0 ? hintsLeft : 0} left)
            </button>
          </div>
        </main>
      </div>
    </div>
  );
};

export default App;
