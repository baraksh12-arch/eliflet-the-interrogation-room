import React from 'react';
import { motion } from 'framer-motion';
import { RotateCcw } from 'lucide-react';

const ENDINGS = {
  biv_guilty: {
    title: 'ביב אשם',
    titleEn: 'Biv is Guilty',
    content: `חשפת את ביב.
הראיות ברורות.
הוא בנה את המערכת המושחתת.

אבל האם זה מספיק?
המערכת עדיין מגנה עליו.
השם נאמר. האסון עדיין לא הגיע.`,
    color: 'from-red-900/50'
  },
  biv_system: {
    title: 'ביב חלק מהמערכת',
    titleEn: 'Biv Part of System',
    content: `ביב לא פעל לבד.
הוא היה חלק ממשהו גדול יותר.
המערכת בנויה להגן על עצמה.

חשפת אותו, אבל יש עוד.
תמיד יש עוד מישהו למעלה.`,
    color: 'from-purple-900/50'
  },
  protected_biv: {
    title: 'ביב מוגן',
    titleEn: 'Biv is Protected',
    content: `יש ראיות.
יש עדויות.
אבל ביב מוגן מדי.

השכבות של הגנה עבות מדי.
העורך דין, הדובר, התקשורת.
הכל נבנה בשביל הרגע הזה.`,
    color: 'from-gray-700/50'
  },
  fear_control: {
    title: 'שליטה באמצעות פחד',
    titleEn: 'Control Through Fear',
    content: `ביב לא שלט בכוח.
הוא שלט בפחד.
כולם פחדו ממנו.

אפילו עכשיו, כשהשם נאמר,
הפחד נשאר.
זו הייתה השליטה האמיתית שלו.`,
    color: 'from-amber-900/50'
  },
  no_evidence: {
    title: 'אין מספיק ראיות',
    titleEn: 'Not Enough Evidence',
    content: `אתה יודע שביב מעורב.
אליפלט יודע.
כולם יודעים.

אבל אין הוכחות ישירות.
רק רמזים, רק פחד, רק שתיקות.
ביב יצא חופשי. הפעם.`,
    color: 'from-blue-900/50'
  }
};

export default function EndingScreen({ ending, onRestart }) {
  const endingData = ENDINGS[ending] || ENDINGS.no_evidence;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className={`fixed inset-0 bg-gradient-to-b ${endingData.color} to-black z-50 flex items-center justify-center p-4`}
      dir="rtl"
    >
      <div className="max-w-2xl text-center">
        <motion.div
          initial={{ y: -50, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="mb-8"
        >
          <div className="text-amber-500/60 text-sm mb-2">סיום</div>
          <h1 className="text-4xl md:text-5xl font-bold text-amber-400 mb-2">
            {endingData.title}
          </h1>
          <div className="text-amber-500/60 text-lg">{endingData.titleEn}</div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="bg-black/50 border border-amber-600/30 rounded-lg p-8 mb-8"
        >
          <pre className="text-amber-100 text-lg leading-relaxed whitespace-pre-wrap font-sans">
            {endingData.content}
          </pre>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="space-y-4"
        >
          <p className="text-amber-500/60 text-sm">
            זו לא האמת. זו הפרשנות שלך.
          </p>
          
          <button
            onClick={onRestart}
            className="inline-flex items-center gap-2 bg-amber-900/50 text-amber-400 px-6 py-3 rounded-lg hover:bg-amber-900/70 transition-colors border border-amber-600/30"
          >
            <RotateCcw size={18} />
            שחק שוב
          </button>
        </motion.div>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-12 text-amber-600/40 text-xs"
        >
          ELIFLET — The Interrogation Room
          <br />
          כל הדמויות בדיוניות ומבוססות על תפקידים ציבוריים
        </motion.div>
      </div>
    </motion.div>
  );
}