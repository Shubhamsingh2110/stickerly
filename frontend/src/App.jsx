import { useState } from 'react';
import LandingPage from './component/landing/LandingPage';
import CanvasEditor from './component/canvas/CanvasEditor';

function App() {
  const [isDesigning, setIsDesigning] = useState(false);

  return isDesigning ? (
    <CanvasEditor onBack={() => setIsDesigning(false)} />
  ) : (
    <LandingPage onStartDesigning={() => setIsDesigning(true)} />
  );
}

export default App;
