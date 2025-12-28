import './App.css'
import Pages from "@/pages/index.jsx"
import { Toaster } from "@/components/ui/toaster"

/**
 * PortraitAnimator Usage Example:
 * 
 * import PortraitAnimator from '@/components/game/PortraitAnimator';
 * 
 * function Example() {
 *   const [isTalking, setIsTalking] = useState(false);
 *   const [lookDir, setLookDir] = useState('C'); // 'L' | 'R' | 'C'
 * 
 *   return (
 *     <div>
 *       <PortraitAnimator
 *         scale={6}                    // Display scale (default: 6)
 *         isTalking={isTalking}         // Triggers talk animation
 *         lookDir={lookDir}            // 'L' | 'R' | 'C' (default: 'C')
 *         className="portrait"         // Optional CSS class
 *         spriteSheetPath="/assets/Portraits/bald_gbc_sheet.png"
 *       />
 *       <button onClick={() => setIsTalking(!isTalking)}>
 *         Toggle Talk
 *       </button>
 *       <button onClick={() => setLookDir('L')}>Look Left</button>
 *       <button onClick={() => setLookDir('R')}>Look Right</button>
 *       <button onClick={() => setLookDir('C')}>Look Center</button>
 *     </div>
 *   );
 * }
 */

function App() {
  return (
    <>
      <Pages />
      <Toaster />
    </>
  )
}

export default App 