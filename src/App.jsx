import { useState } from 'react';
import HomeScreen from './components/HomeScreen';
import GameLayout from './components/GameLayout';
import Level1_Excepciones from './components/Level1_Excepciones';
import Level2_Conexion from './components/Level2_Conexion';
import Level3_Mapa from './components/Level3_Mapa';
import Level4_Temporal from './components/Level4_Temporal';
import ResultScreen from './components/ResultScreen';
import { useGameState } from './hooks/useGameState';

const LEVEL_COMPONENTS = {
  1: Level1_Excepciones,
  2: Level2_Conexion,
  3: Level3_Mapa,
  4: Level4_Temporal,
};

const EXAM_KEYS = ['level1', 'level2', 'level3', 'level4'];

function App() {
  const game = useGameState();
  const [levelSubmitted, setLevelSubmitted] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const handleLevelComplete = (pts) => {
    game.completeLevel(game.currentLevel - 1, pts);
    setLevelSubmitted(true);
  };

  const handleNextLevel = () => {
    setLevelSubmitted(false);
    if (game.currentLevel === 4) {
      setShowResults(true);
    } else {
      game.advanceLevel();
    }
  };

  const handleRestart = () => {
    setLevelSubmitted(false);
    setShowResults(false);
    game.resetGame();
  };

  if (!game.gameStarted) {
    return <HomeScreen onStart={() => { setLevelSubmitted(false); setShowResults(false); game.startGame(); }} />;
  }

  if (showResults) {
    return <ResultScreen scores={game.scores} onRestart={handleRestart} />;
  }

  const LevelComponent = LEVEL_COMPONENTS[game.currentLevel];
  const examData = game.selectedExams?.[EXAM_KEYS[game.currentLevel - 1]];

  if (!LevelComponent || !examData) {
    return <ResultScreen scores={game.scores} onRestart={handleRestart} />;
  }

  return (
    <GameLayout
      currentLevel={game.currentLevel}
      totalScore={game.totalScore}
      showNext={levelSubmitted}
      gameFinished={false}
      onNextLevel={handleNextLevel}
    >
      <LevelComponent
        key={`level-${game.currentLevel}`}
        examData={examData}
        onComplete={handleLevelComplete}
      />
    </GameLayout>
  );
}

export default App;
