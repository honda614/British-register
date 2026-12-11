import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { ComparePage } from './components/ComparePage';
import { ConversationView } from './components/ConversationView';
import { ExercisesPage } from './components/ExercisesPage';
import { Footer } from './components/Footer';
import { HomePage } from './components/HomePage';
import { ListeningPracticePage } from './components/ListeningPracticePage';
import { Navbar } from './components/Navbar';
import { SpeakingPracticePage } from './components/SpeakingPracticePage';
import type { RegisterStyle } from './data/learningContent';
import type { SectionId } from './types/navigation';

export default function App() {
  const [activeSection, setActiveSection] = useState<SectionId>('home');
  const [listeningOption, setListeningOption] =
    useState<RegisterStyle>('informal');

  const handleOpenListening = (option: RegisterStyle) => {
    setListeningOption(option);
    setActiveSection('listening');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC] text-[#0F172A]">
      <Navbar activeSection={activeSection} onNavigate={setActiveSection} />

      <main className="flex-1">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeSection}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -4 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
          >
            {activeSection === 'home' && (
              <HomePage onNavigate={setActiveSection} />
            )}

            {activeSection === 'informal' && (
              <ConversationView
                mode="informal"
                onNavigate={setActiveSection}
                onOpenListening={handleOpenListening}
              />
            )}

            {activeSection === 'formal' && (
              <ConversationView
                mode="formal"
                onNavigate={setActiveSection}
                onOpenListening={handleOpenListening}
              />
            )}

            {activeSection === 'compare' && (
              <ComparePage onNavigate={setActiveSection} />
            )}

            {activeSection === 'listening' && (
              <ListeningPracticePage
                selectedOption={listeningOption}
                onSelectOption={setListeningOption}
              />
            )}

            {activeSection === 'exercises' && <ExercisesPage />}

            {activeSection === 'speaking' && <SpeakingPracticePage />}
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer onNavigate={setActiveSection} />
    </div>
  );
}
