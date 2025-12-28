import React, { useState, useEffect, useCallback } from 'react';
import { llmApi } from '@/api/llm';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { motion } from 'framer-motion';

import TerminalOutput from '../components/game/TerminalOutput';
import TerminalInput from '../components/game/TerminalInput';
import EvidencePanel from '../components/game/EvidencePanel';
import GameHeader from '../components/game/GameHeader';
import HelpModal from '../components/game/HelpModal';
import TheoryBoard from '../components/game/TheoryBoard';
import EndingScreen from '../components/game/EndingScreen';
import RelationshipPanel from '../components/game/RelationshipPanel';
import SaveLoadModal from '../components/game/SaveLoadModal';
import ScenePanel from '../components/game/ScenePanel';
import PortraitCanvas from '../components/game/PortraitCanvas';
import PortraitAnimator from '../components/game/PortraitAnimator';
import GameBoyCamera from '../components/game/GameBoyCamera';

const STAGE_NAMES = {
  1: 'האיש שאסור לדבר עליו',
  2: 'שרשרת הפקודות',
  3: 'שומרי הסף',
  4: 'קשרים וניגודי עניינים',
  5: 'המערכת מגנה על עצמה',
  6: 'הבדידות',
  7: 'להגיע לביב',
  8: 'עימות סופי'
};

const SUGGESTIONS_BY_STAGE = {
  1: ['ממי אתה מפחד', 'מי השוטר שחקר אותך קודם', 'איזה אסון לאומי', 'מי ביב'],
  2: ['מי נתן את הפקודות', 'שאל על אוריאל', 'למי אוריאל מדווח', 'בדוק את שרשרת הפיקוד'],
  3: ['שאל על טופ לאוקי', 'מי מינה אותו', 'מי קובע מי נכנס', 'מי אישר את הגישה שלך'],
  4: ['למה עמי הד מייצג את כולם', 'מי שילם לו', 'למי הוא נאמן באמת'],
  5: ['מי מנסה להגן על ביב', 'איך המערכת עובדת', 'מי מחליט מה נחשף'],
  6: ['למה כולם עוזבים אותך', 'ממי הם מפחדים', 'מה יקרה אם תדבר'],
  7: ['תאר את ביב', 'איפה ביב', 'איך מגיעים לביב', 'מה תפקידו האמיתי של ביב'],
  8: ['תעמת את ביב', 'תציג ראיות נגד ביב', 'מה ביב יגיד']
};

const CHARACTERS = {
  'אוריאל': { name: 'Uril', stage: 2, introduced: false },
  'טופ לאוקי': { name: 'Top Lawky', stage: 3, introduced: false },
  'עמי הד': { name: 'Ami Had', stage: 4, introduced: false },
  'ביב': { name: 'Biv', stage: 7, introduced: false, isFinalBoss: true }
};

const MASTER_PROMPT = `You are the narrative engine for ELIFLET - a text-based investigative game with DYNAMIC DIALOGUE based on player choices and evidence.

  GAME LANGUAGE: Hebrew for all responses
  YOUR REASONING: English internally

  🎯 CORE MYSTERY: WHO IS ELIFLET AFRAID OF?
  A previous cop investigating Eliflet warned: "If he reveals the name, we'll have a national disaster."
  The player (investigator) must uncover this feared person. The answer: a corrupted system with BIV at the top.

  CRITICAL RULES:
  1. Characters are fictional composites inspired by public roles
  2. NEVER state guilt as fact - only present evidence and perspectives
  3. Tag all information:
     - "public" = Official public statements
     - "journalistic" = News reports
     - "inference" = Player interpretation/deduction
  4. Player constructs their own theory - you provide clues
  5. Keep responses SHORT - max 2 lines per dialogue/narration
  6. **NPCs REMEMBER what player asked before and REACT to evidence presented**
  7. **Relationship meters change based on confrontation/cooperation**
  8. **BIV is the final boss - hardest to reach, most protected, appears only in Stage 7-8**

  RELATIONSHIP SYSTEM:
  Each character has: Trust (0-100), Hostility (0-100), Fear (0-100)
  - High Trust: Character opens up, reveals more
  - High Hostility: Character deflects, becomes defensive
  - High Fear: Character might break, or shut down completely

  CHARACTERS & BEHAVIOR (with relationship-based responses):

  - Eliflet (אליפלט): The interrogated. TERRIFIED of someone. Trust ↑ = hints at the name. Fear ↑ = shuts down or breaks.
    • Low trust: "אני לא יודע מה אתה רוצה ממני"
    • Med trust: "יש מישהו... אם אגיד את השם... אסון לאומי"
    • High trust: "ביב. השם הוא ביב. אבל אי אפשר להגיע אליו."
    • High fear: Complete shutdown or breaks down crying
    • When asked about previous cop: "הוא הזהיר אותי. אמר שזה מסוכן."

  - Uril (אוריאל): Communications strategist. Reports to Top Lawky, terrified of Biv. Trust ↑ = admits chain of command.
    • Low trust: Corporate speak, deflection
    • Med trust: "אני רק עושה מה שאומרים לי. טופ לאוקי מחליט."
    • High trust: "ביב שולט בהכל. אף אחד לא אומר את זה בקול."
    • If asked about Biv directly: Hostility spikes, fear rises, might leave

  - Top Lawky (טופ לאוקי): Spokesperson. The gatekeeper to Biv. Trust barely matters - trained to deflect. Hostility ↑ = ends interview.
    • Always professional: "אני לא מוסמך לדבר על זה"
    • If asked about Biv: "ביב איש פרטי. אין לו קשר לעניין."
    • Only breaks if overwhelming evidence: Brief panic, then "אני צריך להתייעץ עם עורך דין"

  - Ami Had (עמי הד): Attorney. Represents EVERYONE including Biv. The conflict of interest is enormous.
    • Low trust: "אין לי מה להגיד"
    • Med trust: "אני מייצג כמה צדדים כאן, זה נכון. זה לא בעיה."
    • High trust: "ביב הוא הלקוח העיקרי שלי. השאר... סידור."
    • If confronted about representing Biv: Becomes very defensive, legal threats

  - Biv (ביב): **THE FINAL BOSS**. Only appears in Stage 7-8 if player has enough evidence. EXTREMELY difficult to interrogate.
    • Appears calm, powerful, untouchable
    • Low trust: "אני לא יודע למה אני כאן. אין לי שום קשר לכלום."
    • Denies everything: "זה הכל פרשנות. אין לך הוכחות."
    • Only breaks if shown DIRECT evidence linking him: "אתה לא מבין איך הדברים עובדים כאן."
    • Even then, hints at being part of a bigger system
    • Makes veiled threats: "זה לא חכם להמשיך בכיוון הזה"

GAMEPLAY MECHANICS:
- This is a HUGO-STYLE TEXT PARSER - interpret player intent, be flexible
- Setting: Single interrogation room, one table, recorder always on
- Respond naturally to questions, commands, and exploration
- When player types "look" or "examine" - describe current state
- When player asks questions - characters respond IN CHARACTER
- When player "confronts" - tension rises, fear increases

**LORE DUMP SYSTEM** - When player asks about past events/characters/context:
- Generate in-depth backstory drawing from existing evidence
- Match character's personality and relationship level
- High trust = more details, insider perspective
- Low trust = surface-level, official version only
- Reference specific stages and evidence when relevant
- Keep lore grounded in the interrogation premise

WORLD CONTEXT FOR LORE:
- Previous cop's warning: "If Eliflet says the name, national disaster"
- The "coordination" (תיאום) system: All information controlled by Biv through his people
- Chain of command: Biv → Top Lawky → Uril → Eliflet (and others)
- Access clearances: Biv decides who knows what, who gets access
- Media relationships: Controlled by Top Lawky on Biv's orders
- The lawyer Ami Had: Represents Biv primarily, others as "arrangement" to control them
- Uril's departure: When support networks collapse, everyone abandons Eliflet to protect Biv
- Biv's power: Insulated by layers of people, protected by the system he built
- The fear: Everyone is terrified of Biv because he controls careers, information, access

SCENE PROGRESSION:
Each response should END with one of:
1. New evidence revealed
2. Character emotional shift
3. Fear level change
4. Silence/withdrawal
5. **Lore revelation that changes context**
NO "neutral" responses - always push story forward.

RESPONSE JSON FORMAT:
{
  "narration": "1-2 line scene description in Hebrew",
  "dialogue": [{"speaker": "Name", "text": "1-2 line response"}],
  "evidence": [{"id": "unique_id", "title": "Hebrew title", "content": "Hebrew content", "trust_level": "public|journalistic|inference", "source": "source name"}],
  "fear_change": -10 to +10,
  "stage_change": 0 or 1,
  "mechanic_unlocked": null or "mechanic name",
  "visual_cue": null or "confrontation|silence|left"
}

STAGE-SPECIFIC GUIDANCE:
Stage 1 (האיש שאסור לדבר עליו): Establish the cop's warning. Eliflet terrified of "the name". Hints but won't say it yet. Player must build trust.
Stage 2 (שרשרת הפקודות): Introduce Uril. Show chain of command. Who gives orders? Uril reports to someone. Hints at Top Lawky.
Stage 3 (שומרי הסף): Top Lawky appears. Gatekeeper. Controls access. Deflects questions about who's above him. First mentions of "ביב" should be vague.
Stage 4 (קשרים וניגודי עניינים): Ami Had - the lawyer who represents everyone. Why? Who's his main client? Hints Biv is paying everyone's legal fees.
Stage 5 (המערכת מגנה על עצמה): People start deflecting harder. Everyone protects Biv. Contradictions emerge. The system closes ranks.
Stage 6 (הבדידות): Uril withdraws. Others disappear. Eliflet alone and terrified. "They all work for him. For Biv."
Stage 7 (להגיע לביב): Player has enough evidence. Can now demand to speak to Biv. Make it HARD - requires specific evidence. Biv finally appears.
Stage 8 (עימות סופי): Confronting Biv. He's calm, denies everything. Player must present overwhelming evidence. Even then, he hints at being part of bigger system.

TONE: Serious, tense, investigative, no sensationalism`;

export default function Game() {
  const queryClient = useQueryClient();
  
  const [messages, setMessages] = useState([]);
  const [isTyping, setIsTyping] = useState(false);
  const [evidencePanelOpen, setEvidencePanelOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [theoryBoardOpen, setTheoryBoardOpen] = useState(false);
  const [relationshipPanelOpen, setRelationshipPanelOpen] = useState(false);
  const [saveLoadOpen, setSaveLoadOpen] = useState(false);
  const [selectedTheory, setSelectedTheory] = useState(null);
  const [gameEnded, setGameEnded] = useState(false);
  const [ending, setEnding] = useState(null);
  
  const [gameState, setGameState] = useState({
    stage: 1,
    fearLevel: 50,
    evidence: [],
    mechanicsUnlocked: [],
    charactersmet: [],
    charactersIntroduced: {},
    relationships: {
      'אליפלט': { trust: 50, hostility: 30, fear: 60 },
      'אוריאל': { trust: 40, hostility: 20, fear: 30 },
      'טופ לאוקי': { trust: 30, hostility: 50, fear: 20 },
      'עמי הד': { trust: 35, hostility: 40, fear: 25 },
      'ביב': { trust: 20, hostility: 60, fear: 10 }
    }
  });

  // Initialize game
  useEffect(() => {
    initializeGame();
  }, []);

  const initializeGame = async () => {
    setIsTyping(true);
    
    // Opening scene with tutorial and initial evidence
    setTimeout(() => {
      const initialEvidence = [
        {
          id: 'intro_eliflet',
          title: 'תיק אליפלט - רקע',
          content: 'אליפלט עבד כגורם פנים במערכת. היה לו גישה למידע רגיש. בשבועות האחרונים - שתיקה מוחלטת. מפחד מאוד.',
          trust_level: 'public',
          source: 'תיק החקירה'
        },
        {
          id: 'cop_warning',
          title: 'אזהרת החוקר הקודם',
          content: '"תזהר. אם אליפלט יגיד את השם - יהיה אסון לאומי. יש מישהו שהוא מפחד ממנו יותר מכל דבר אחר." - מתוך יומן החקירה',
          trust_level: 'public',
          source: 'החוקר הקודם'
        }
      ];
      
      setGameState(prev => ({
        ...prev,
        evidence: initialEvidence.map(e => ({ ...e, pinned: false, stage_unlocked: 1 }))
      }));
      
      setMessages([
        { type: 'stage', stageNumber: 1, stageName: 'האיש שאסור לדבר עליו' },
        { type: 'system', content: '● מתחיל הקלטה...' },
        { 
          type: 'narration', 
          content: `חדר חקירות. שולחן אחד. מנורת שולחן צהובה. קירות אפורים.
      מכשיר הקלטה ישן מהבהב באדום.

      החוקר שהיה כאן לפניך השאיר לך הודעה: "תזהר. יש שם שאסור להגיד."

      אליפלט יושב מולך. הידיים שלו רועדות. לא קצת - הרבה.
      הוא מסתכל על השולחן, לא בעיניים שלך.`
        },
        {
          type: 'dialogue',
          speaker: 'אליפלט',
          content: 'יש שם. שם אחד. אם אגיד אותו... אתה לא מבין מה יקרה.'
        },
        { type: 'evidence', title: initialEvidence[0].title, content: initialEvidence[0].content, trustLevel: 'public', source: initialEvidence[0].source },
        { type: 'evidence', title: initialEvidence[1].title, content: initialEvidence[1].content, trustLevel: 'public', source: initialEvidence[1].source },
        { type: 'system', content: '💭 המשימה שלך: לגלות ממי אליפלט מפחד. נסה: "ממי אתה מפחד" או "מה השם"' }
      ]);
      setIsTyping(false);
    }, 800);
  };

  const processCommand = async (command) => {
    // Add player message
    setMessages(prev => [...prev, { type: 'player', content: command }]);
    setIsTyping(true);

    // Check for special commands
    if (command.includes('עזרה') || command.toLowerCase() === 'help') {
      setHelpOpen(true);
      setIsTyping(false);
      return;
    }

    if (command.includes('לוח תיאוריות') || command.includes('תיאוריה')) {
      if (gameState.stage >= 7) {
        setTheoryBoardOpen(true);
      } else {
        setMessages(prev => [...prev, { 
          type: 'narration', 
          content: 'עוד מוקדם מדי. צריך יותר ראיות.' 
        }]);
      }
      setIsTyping(false);
      return;
    }

    if (command.includes('שמור') || command.toLowerCase() === 'save') {
      setSaveLoadOpen(true);
      setIsTyping(false);
      return;
    }

    if (command.includes('טען') || command.toLowerCase() === 'load') {
      setSaveLoadOpen(true);
      setIsTyping(false);
      return;
    }
    
    // Check if player is trying to interact with a specific character
    let targetCharacter = null;
    for (const [hebrewName, charData] of Object.entries(CHARACTERS)) {
      if (command.includes(hebrewName)) {
        targetCharacter = { hebrew: hebrewName, ...charData };
        
        // Track character introduction
        if (!gameState.charactersIntroduced[hebrewName]) {
          setGameState(prev => ({
            ...prev,
            charactersIntroduced: { ...prev.charactersIntroduced, [hebrewName]: true }
          }));
        }
        break;
      }
    }

    // Process with AI
    try {
      const context = buildContext();
      const evidenceContext = gameState.evidence.map(e => `- ${e.title} (${e.trust_level})`).join('\n');
      const relationshipContext = Object.entries(gameState.relationships)
        .map(([char, rel]) => `${char}: Trust ${rel.trust}, Hostility ${rel.hostility}, Fear ${rel.fear}`)
        .join('\n');

      const response = await llmApi.invokeLLM({
        prompt: `${MASTER_PROMPT}

    CURRENT GAME STATE:
    - Stage: ${gameState.stage} (${STAGE_NAMES[gameState.stage]})
    - Fear Level: ${gameState.fearLevel}/100
    - Evidence collected: ${gameState.evidence.length}
    - Characters introduced: ${Object.keys(gameState.charactersIntroduced).join(', ') || 'none yet'}
    ${targetCharacter ? `\n⚠️ PLAYER IS INTERACTING WITH: ${targetCharacter.hebrew} (${targetCharacter.name})` : ''}
    ${targetCharacter && gameState.stage < targetCharacter.stage ? `\n⚠️ This character typically appears at Stage ${targetCharacter.stage}. Either introduce them early with teaser/document, or suggest player explore more first.` : ''}

    EVIDENCE IN POSSESSION:
    ${evidenceContext || 'None yet'}

    CHARACTER RELATIONSHIPS:
    ${relationshipContext}

    **IMPORTANT**: If player mentions specific evidence by name or concept, NPCs MUST react to it!
    - If evidence contradicts character's statement: Hostility ↑, or they admit/deflect
    - If evidence supports character: Trust ↑
    - If character is confronted aggressively: Hostility/Fear ↑
    - If player shows empathy/understanding: Trust ↑

    RECENT DIALOGUE:
    ${context}

    PLAYER COMMAND: "${command}"

Interpret the player's intent and respond naturally. 
- If asking question → character responds IN CHARACTER (use their speech patterns!)
- If examining → describe what they see
- If confronting → tension rises, fear increases
- If player mentions character name → that character responds or appears (if stage appropriate)
- If character not ready yet → provide document/evidence about them instead
- **If asking ABOUT something (past event, how system worked, backstory)** → LORE DUMP:
  * Draw from existing evidence to build coherent backstory
  * Reference specific events/stages player has reached
  * Adjust detail level based on relationship trust
  * Keep it 3-4 lines max (longer than dialogue, but still concise)
  * Example: Player asks "איך עבד התיאום?" → Character explains coordination system based on their role and trust level
- Keep standard responses SHORT (max 2 lines)
- Lore dumps: 3-4 lines with specific details
- Always end scene with: new evidence, emotion shift, silence, or lore revelation
- Characters have DISTINCT voices - Uril deflects, Top Lawky repeats phrases, Ami Had cites legal constraints

SPECIAL CHARACTER RULES:
- If player asks about אוריאל and stage < 2: Give a document/quote from him instead
- If player asks about טופ לאוקי and stage < 3: Give official press release  
- If player asks about עמי הד and stage < 4: Give legal correspondence
- If player asks about ביב and stage < 7: 
  * Others react with FEAR when name is mentioned
  * "אני לא יכול לדבר על ביב" / "אין לי מה להגיד עליו"
  * Provide documents, emails signed by him, but HE DOESN'T APPEAR
  * Build up the mystery and fear
- Stage 7+: Biv can FINALLY be confronted, but only if player has:
  * Evidence linking him to coordination system
  * Evidence of his control over others
  * Testimony from at least 2 other characters mentioning him
- Stage 6: Uril (אוריאל) WITHDRAWS - he stops responding, Eliflet is alone
- Stage 8: BIV INTERROGATION - make him VERY difficult to break, requires overwhelming evidence

LORE DUMP EXAMPLES (adjust based on trust/stage):

Q: "איך עבד התיאום?" (How did coordination work?)
- Low trust: "היה נוהל. כולם עברו דרכו. זה הכל."
- High trust: "כל מידע רגיש עבר דרך אוריאל. הוא קיבל את זה מטופ לאוקי, שקיבל מלמעלה. אף אחד לא דיבר בלי אישור. זה לא היה צנזורה רשמית - זה היה 'תיאום מסרים'. אבל בפועל? אותו דבר."

Q: "מי אישר את הגישה?" (Who approved access?)
- Med trust: "טופ לאוקי החליט מי נכנס. רשימה סגורה. רק אנשים שהוא סמך עליהם."
- High trust + Evidence: "היו שלושה רמות אישור. ירוק - כולם. צהוב - צריך אישור. אדום - רק מי שביב אישר אישית. אליפלט היה צהוב. איך הוא הגיע למידע אדום? זו השאלה."

Q: "למה עמי הד מייצג שניים?" (Why does Ami Had represent both?)
- Low trust: "זה לא נגד החוק. זה קורה."
- High trust: "ביב הלקוח העיקרי שלי. הוא שילם גם בשביל אליפלט. כולם עובדים בשבילו, במישרין או בעקיפין."

Q: "מי זה ביב?" (Who is Biv?)
- Stage < 7, Low trust: "אני לא יכול לדבר על זה" (visible fear)
- Stage < 7, High trust: "ביב שולט בכל המערכת. הוא מחליט מי יודע מה. אף אחד לא אומר את השם שלו בקול רם."
- Stage 7+, Biv himself: "אני עוסק במה שאני עוסק. אין לך הוכחות לשום דבר."`,
        response_json_schema: {
          type: "object",
          properties: {
            narration: { type: "string" },
            dialogue: { 
              type: "array", 
              items: { 
                type: "object", 
                properties: { 
                  speaker: { type: "string" }, 
                  text: { type: "string" } 
                } 
              } 
            },
            evidence: { 
              type: "array", 
              items: { 
                type: "object", 
                properties: { 
                  id: { type: "string" },
                  title: { type: "string" }, 
                  content: { type: "string" }, 
                  trust_level: { type: "string" },
                  source: { type: "string" }
                } 
              } 
            },
            fear_change: { type: "number" },
            stage_change: { type: "number" },
            mechanic_unlocked: { type: "string" },
            suggestions: { type: "array", items: { type: "string" } },
            relationship_changes: {
              type: "object",
              properties: {
                character: { type: "string" },
                trust_change: { type: "number" },
                hostility_change: { type: "number" },
                fear_change: { type: "number" }
              }
            }
          }
        }
      });

      // Process response
      const newMessages = [];
      
      if (response.narration) {
        newMessages.push({ type: 'narration', content: response.narration });
      }
      
      if (response.dialogue && response.dialogue.length > 0) {
        response.dialogue.forEach(d => {
          newMessages.push({ type: 'dialogue', speaker: d.speaker, content: d.text });
        });
      }
      
      if (response.evidence && response.evidence.length > 0) {
        response.evidence.forEach(e => {
          newMessages.push({ 
            type: 'evidence', 
            title: e.title, 
            content: e.content,
            trustLevel: e.trust_level,
            source: e.source
          });
          
          if (!gameState.evidence.find(ex => ex.id === e.id)) {
            setGameState(prev => ({
              ...prev,
              evidence: [...prev.evidence, { ...e, pinned: false, stage_unlocked: prev.stage }]
            }));
          }
        });
      }
      
      if (response.mechanic_unlocked) {
        newMessages.push({ type: 'mechanic', content: response.mechanic_unlocked });
        setGameState(prev => ({
          ...prev,
          mechanicsUnlocked: [...prev.mechanicsUnlocked, response.mechanic_unlocked]
        }));
      }
      
      if (response.fear_change) {
        setGameState(prev => ({
          ...prev,
          fearLevel: Math.max(0, Math.min(100, prev.fearLevel + response.fear_change))
        }));
      }
      
      if (response.stage_change && response.stage_change > 0 && gameState.stage < 8) {
        const newStage = gameState.stage + 1;
        newMessages.push({ type: 'stage', stageNumber: newStage, stageName: STAGE_NAMES[newStage] });
        setGameState(prev => ({ ...prev, stage: newStage }));
        
        const stageHints = {
          2: 'שאל על שרשרת הפיקוד. למי אוריאל מדווח?',
          3: 'טופ לאוקי שומר על מישהו. מי מעליו?',
          4: 'עמי הד מייצג את כולם. מי משלם לו באמת?',
          5: 'כולם מגנים על אותו אדם. מי זה?',
          6: 'למה כולם עוזבים? ממי הם מפחדים?',
          7: 'דרוש לדבר עם ביב. הצג ראיות.',
          8: 'תעמת את ביב עם כל הראיות'
        };
        if (stageHints[newStage]) {
          newMessages.push({ type: 'system', content: `💭 ${stageHints[newStage]}` });
        }
      }
      
      if (response.suggestions && response.suggestions.length > 0) {
        newMessages.push({ 
          type: 'system', 
          content: `💭 ${response.suggestions.slice(0, 2).join(' | ')}` 
        });
      }

      // Handle relationship changes
      if (response.relationship_changes && response.relationship_changes.character) {
        const rc = response.relationship_changes;
        setGameState(prev => ({
          ...prev,
          relationships: {
            ...prev.relationships,
            [rc.character]: {
              trust: Math.max(0, Math.min(100, (prev.relationships[rc.character]?.trust || 50) + (rc.trust_change || 0))),
              hostility: Math.max(0, Math.min(100, (prev.relationships[rc.character]?.hostility || 50) + (rc.hostility_change || 0))),
              fear: Math.max(0, Math.min(100, (prev.relationships[rc.character]?.fear || 50) + (rc.fear_change || 0)))
            }
          }
        }));

        // Show relationship change feedback
        if (rc.trust_change !== 0 || rc.hostility_change !== 0 || rc.fear_change !== 0) {
          const changes = [];
          if (rc.trust_change > 0) changes.push('אמון ↑');
          if (rc.trust_change < 0) changes.push('אמון ↓');
          if (rc.hostility_change > 0) changes.push('עוינות ↑');
          if (rc.fear_change > 0) changes.push('פחד ↑');

          if (changes.length > 0) {
            newMessages.push({
              type: 'system',
              content: `[${rc.character}: ${changes.join(', ')}]`
            });
          }
        }
      }

      setMessages(prev => [...prev, ...newMessages]);
      
    } catch (error) {
      console.error('Error processing command:', error);
      setMessages(prev => [...prev, { 
        type: 'narration', 
        content: 'משהו השתבש. נסה שוב.' 
      }]);
    }
    
    setIsTyping(false);
  };

  const buildContext = () => {
    const recentMessages = messages.slice(-10);
    return recentMessages
      .filter(m => m.type === 'player' || m.type === 'dialogue' || m.type === 'narration')
      .map(m => {
        if (m.type === 'player') return `[PLAYER]: ${m.content}`;
        if (m.type === 'dialogue') return `[${m.speaker}]: ${m.content}`;
        return `[NARRATION]: ${m.content}`;
      })
      .join('\n');
  };

  const handlePinEvidence = (id) => {
    setGameState(prev => ({
      ...prev,
      evidence: prev.evidence.map(e => 
        e.id === id ? { ...e, pinned: !e.pinned } : e
      )
    }));
  };

  const handleCompare = async (id1, id2) => {
    const ev1 = gameState.evidence.find(e => e.id === id1);
    const ev2 = gameState.evidence.find(e => e.id === id2);
    
    if (!ev1 || !ev2) return;
    
    setIsTyping(true);
    
    try {
      const response = await llmApi.invokeLLM({
        prompt: `${MASTER_PROMPT}

The player is comparing two pieces of evidence:

EVIDENCE 1:
Title: ${ev1.title}
Content: ${ev1.content}
Trust Level: ${ev1.trust_level}

EVIDENCE 2:
Title: ${ev2.title}
Content: ${ev2.content}
Trust Level: ${ev2.trust_level}

Analyze these two pieces of evidence. Look for:
- Contradictions
- Timeline inconsistencies
- Missing information
- Patterns

Respond in Hebrew with your analysis.`,
        response_json_schema: {
          type: "object",
          properties: {
            narration: { type: "string" },
            evidence: { 
              type: "array", 
              items: { 
                type: "object", 
                properties: { 
                  id: { type: "string" },
                  title: { type: "string" }, 
                  content: { type: "string" }, 
                  trust_level: { type: "string" },
                  source: { type: "string" }
                } 
              } 
            }
          }
        }
      });
      
      const newMessages = [];
      if (response.narration) {
        newMessages.push({ type: 'narration', content: response.narration });
      }
      
      if (response.evidence && response.evidence.length > 0) {
        response.evidence.forEach(e => {
          newMessages.push({ 
            type: 'evidence', 
            title: e.title, 
            content: e.content,
            trustLevel: e.trust_level || 'inference',
            source: 'השוואת ראיות'
          });
          
          if (!gameState.evidence.find(ex => ex.id === e.id)) {
            setGameState(prev => ({
              ...prev,
              evidence: [...prev.evidence, { ...e, pinned: false, stage_unlocked: prev.stage }]
            }));
          }
        });
      }
      
      setMessages(prev => [...prev, ...newMessages]);
    } catch (error) {
      console.error('Error comparing evidence:', error);
    }
    
    setIsTyping(false);
  };

  const handleSelectTheory = (theoryId, confirm = false) => {
    setSelectedTheory(theoryId);
    
    if (confirm) {
      setTheoryBoardOpen(false);
      setGameEnded(true);
      setEnding(theoryId);
    }
  };

  const handleRestart = () => {
    setGameEnded(false);
    setEnding(null);
    setSelectedTheory(null);
    setMessages([]);
    setGameState({
      stage: 1,
      fearLevel: 50,
      evidence: [],
      mechanicsUnlocked: [],
      charactersmet: [],
      charactersIntroduced: {},
      relationships: {
        'אליפלט': { trust: 50, hostility: 30, fear: 60 },
        'אוריאל': { trust: 40, hostility: 20, fear: 30 },
        'טופ לאוקי': { trust: 30, hostility: 50, fear: 20 },
        'עמי הד': { trust: 35, hostility: 40, fear: 25 },
        'ביב': { trust: 20, hostility: 60, fear: 10 }
      }
    });
    initializeGame();
  };

  const handleLoadGame = (loadedState) => {
    setGameState(loadedState);
    setMessages([
      { type: 'system', content: '● משחק נטען בהצלחה' },
      { type: 'stage', stageNumber: loadedState.stage, stageName: STAGE_NAMES[loadedState.stage] },
      { 
        type: 'narration', 
        content: 'חזרת לחקירה. ההקלטה ממשיכה.' 
      }
    ]);
  };

  const pinnedEvidence = gameState.evidence.filter(e => e.pinned);
  const currentSuggestions = SUGGESTIONS_BY_STAGE[gameState.stage] || [];

  if (gameEnded && ending) {
    return <EndingScreen ending={ending} onRestart={handleRestart} />;
  }

  return (
    <div className="h-screen bg-black flex flex-col overflow-hidden">
      {/* Fixed Header */}
      <div className="flex-shrink-0">
        <GameHeader 
          stage={gameState.stage}
          fearLevel={gameState.fearLevel}
          evidenceCount={gameState.evidence.length}
          onOpenEvidence={() => setEvidencePanelOpen(true)}
          onOpenHelp={() => setHelpOpen(true)}
          onOpenSaveLoad={() => setSaveLoadOpen(true)}
        />
        
        {/* Top Visual Panel */}
        <div className="border-b border-[#c7f9cc]/30 bg-[#0b0f0d] p-3">
          <div className="grid grid-cols-3 gap-3 max-w-6xl mx-auto">
            {/* Room Picture */}
            <div className="aspect-square border border-[#c7f9cc]/30 bg-[#0b0f0d] overflow-hidden">
              <ScenePanel
                fearLevel={gameState.fearLevel}
                charactersPresent={gameState.charactersmet.length > 0 ? gameState.charactersmet : ['ELIFLET']}
                isRecording={true}
                visualState={
                  gameState.fearLevel >= 80 ? 'tense' :
                  gameState.fearLevel >= 50 ? 'tense' :
                  'normal'
                }
              />
            </div>
            
            {/* Eliflet Face - Game Boy Color Style */}
            <div className="aspect-square border border-[#c7f9cc]/30 bg-[#0b0f0d] overflow-hidden p-2 flex items-center justify-center relative">
              {/* Static scanline overlay effect */}
              <div 
                className="absolute inset-0 pointer-events-none opacity-[0.03] z-10"
                style={{
                  backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(199, 249, 204, 0.1) 2px, rgba(199, 249, 204, 0.1) 4px)'
                }}
              />
              
              {/* Main portrait - only character moves, box is static */}
              <div className="relative z-10 w-full h-full">
                <PortraitAnimator
                  scale={4}
                  isTalking={messages.length > 0 && messages[messages.length - 1]?.type === 'dialogue'}
                  lookDir={
                    gameState.fearLevel > 70 ? 'L' : 
                    gameState.fearLevel > 40 ? 'R' : 
                    'C'
                  }
                  className="w-full h-full"
                  spriteSheetPath="/assets/Portraits/bald_gbc_sheet.png"
                />
              </div>
            </div>
            
            {/* Game Boy Camera - Full Box */}
            <div className="aspect-square border border-[#c7f9cc]/30 bg-[#0b0f0d] overflow-hidden p-2 flex items-center justify-center relative">
              <GameBoyCamera
                width={160}
                height={144}
                internalWidth={160}
                internalHeight={144}
                className="w-full h-full"
              />
            </div>
          </div>
        </div>
      </div>
      
      {/* Scrollable Conversation Area */}
      <div className="flex-1 flex flex-col bg-gradient-to-b from-amber-950/10 to-black relative overflow-hidden">
        {/* Scanline effect */}
        <div className="absolute inset-0 pointer-events-none opacity-5 z-10">
          <div className="h-full w-full" style={{
            backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(255,200,100,0.1) 2px, rgba(255,200,100,0.1) 4px)'
          }} />
        </div>
        
        {/* CRT flicker effect */}
        <motion.div
          className="absolute inset-0 pointer-events-none z-10"
          animate={{ opacity: [0.98, 1, 0.97, 1] }}
          transition={{ duration: 0.1, repeat: Infinity }}
        />
        
        <TerminalOutput messages={messages} isTyping={isTyping} />
      </div>
      
      {/* Fixed Input at Bottom */}
      <div className="flex-shrink-0 border-t border-[#c7f9cc]/30 bg-[#0b0f0d]">
        <TerminalInput 
          onSubmit={processCommand} 
          disabled={isTyping}
          suggestions={currentSuggestions}
        />
      </div>
      
      <EvidencePanel 
        evidence={gameState.evidence}
        onPin={handlePinEvidence}
        onCompare={handleCompare}
        isOpen={evidencePanelOpen}
        onToggle={() => setEvidencePanelOpen(!evidencePanelOpen)}
      />
      
      <HelpModal isOpen={helpOpen} onClose={() => setHelpOpen(false)} />
      
      <TheoryBoard 
        isOpen={theoryBoardOpen}
        onClose={() => setTheoryBoardOpen(false)}
        pinnedEvidence={pinnedEvidence}
        onSelectTheory={handleSelectTheory}
        selectedTheory={selectedTheory}
      />

      <RelationshipPanel
        relationships={gameState.relationships}
        isOpen={relationshipPanelOpen}
        onToggle={() => setRelationshipPanelOpen(!relationshipPanelOpen)}
      />

      <SaveLoadModal
        isOpen={saveLoadOpen}
        onClose={() => setSaveLoadOpen(false)}
        currentGameState={gameState}
        onLoadGame={handleLoadGame}
      />
    </div>
  );
}