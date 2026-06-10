import { useState, useCallback } from 'react';
import { EXAM_POOL } from '../data/examData';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function useGameState() {
  const [currentLevel, setCurrentLevel] = useState(0);
  const [scores, setScores] = useState([0, 0, 0, 0]);
  const [selectedExams, setSelectedExams] = useState(null);
  const [gameStarted, setGameStarted] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);
  const [startTime, setStartTime] = useState(null);

  const startGame = useCallback(() => {
    const exams = {
      level1: pickRandom(EXAM_POOL.level1),
      level2: pickRandom(EXAM_POOL.level2),
      level3: pickRandom(EXAM_POOL.level3),
      level4: pickRandom(EXAM_POOL.level4),
    };
    setSelectedExams(exams);
    setCurrentLevel(1);
    setScores([0, 0, 0, 0]);
    setGameStarted(true);
    setGameFinished(false);
    setStartTime(Date.now());
  }, []);

  const completeLevel = useCallback((levelIndex, pts) => {
    setScores(prev => {
      const next = [...prev];
      next[levelIndex] = pts;
      if (levelIndex === 3) {
        const total = next.reduce((a, b) => a + b, 0);
        const best = parseFloat(localStorage.getItem('smicro_high_score') || '0');
        if (total > best) {
          localStorage.setItem('smicro_high_score', total.toString());
        }
      }
      return next;
    });
    if (levelIndex === 3) {
      setGameFinished(true);
    }
  }, []);

  const advanceLevel = useCallback(() => {
    if (currentLevel < 4) {
      setCurrentLevel(prev => prev + 1);
    }
  }, [currentLevel]);

  const resetGame = useCallback(() => {
    setCurrentLevel(0);
    setScores([0, 0, 0, 0]);
    setSelectedExams(null);
    setGameStarted(false);
    setGameFinished(false);
    setStartTime(null);
  }, []);

  const totalScore = scores.reduce((a, b) => a + b, 0);

  return {
    currentLevel,
    scores,
    totalScore,
    selectedExams,
    gameStarted,
    gameFinished,
    startTime,
    startGame,
    completeLevel,
    advanceLevel,
    resetGame,
  };
}
