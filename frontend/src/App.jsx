import React, { useState, useEffect, useCallback } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FlaskConical, ArrowRight } from 'lucide-react';
import ParticleField from './components/ParticleField';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import DecisionInputPage from './pages/DecisionInputPage';
import SimulationLoadingPage from './pages/SimulationLoadingPage';
import ParallelWorldsPage from './pages/ParallelWorldsPage';
import ControlRoomPage from './pages/ControlRoomPage';
import ButterflyEffectPage from './pages/ButterflyEffectPage';
import FutureTimelinePage from './pages/FutureTimelinePage';
import ReportPage from './pages/ReportPage';
import {
  BURGER_EXAMPLE_DECISION,
} from './data/sampleSimulation';
import {
  analyzeDecision,
  simulateWhatIf,
  buildDemoSimulation,
} from './services/api';

const STORAGE_KEY = 'decverse_ai_session_v1';

function loadPersistedSession() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

export default function App() {
  const persisted = loadPersistedSession();

  const [currentPage, setCurrentPage] = useState(
    persisted?.currentPage && persisted.currentPage !== 'loading'
      ? persisted.currentPage
      : 'landing'
  );
  const [decisionForm, setDecisionForm] = useState(
    persisted?.decisionForm || {
      decision: '',
      category: 'Business',
      budget: '',
      currency: 'Rs.',
      timeHorizon: '12 months',
      context: '',
    }
  );
  const [simulation, setSimulation] = useState(persisted?.simulation || null);
  const [previousWorlds, setPreviousWorlds] = useState(persisted?.previousWorlds || null);
  const [whatIfHistory, setWhatIfHistory] = useState(persisted?.whatIfHistory || []);
  const [isDemoMode, setIsDemoMode] = useState(Boolean(persisted?.isDemoMode));

  // Loading & Error states
  const [loadingStatus, setLoadingStatus] = useState('loading');
  const [loadingError, setLoadingError] = useState(null);
  const [isSimulatingWhatIf, setIsSimulatingWhatIf] = useState(false);
  const [whatIfError, setWhatIfError] = useState(null);

  // Persist session to localStorage
  useEffect(() => {
    try {
      const toSave = {
        currentPage: currentPage === 'loading' ? 'input' : currentPage,
        decisionForm,
        simulation,
        previousWorlds,
        whatIfHistory,
        isDemoMode,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
    } catch {
      // Ignore storage quota errors
    }
  }, [currentPage, decisionForm, simulation, previousWorlds, whatIfHistory, isDemoMode]);

  const navigate = useCallback((page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const executeAnalysis = useCallback(
    async (formInput, forceDemo = false) => {
      setDecisionForm(formInput);
      setLoadingError(null);
      setLoadingStatus('loading');
      navigate('loading');

      if (forceDemo || isDemoMode) {
        await new Promise((r) => setTimeout(r, 1500));
        const demoSim = buildDemoSimulation(formInput);
        setIsDemoMode(true);
        setSimulation(demoSim);
        setPreviousWorlds(null);
        setWhatIfHistory([]);
        setLoadingStatus('splitting');
        await new Promise((r) => setTimeout(r, 750));
        navigate('worlds');
        return;
      }

      try {
        const result = await analyzeDecision(formInput);
        setSimulation(result);
        setPreviousWorlds(null);
        setWhatIfHistory([]);
        setLoadingStatus('splitting');
        await new Promise((r) => setTimeout(r, 750));
        navigate('worlds');
      } catch (err) {
        setLoadingError({
          message: err.message,
          endpoint: err.endpoint,
        });
        setLoadingStatus('error');
      }
    },
    [isDemoMode, navigate]
  );

  const handleUseDemoFallback = useCallback(async () => {
    setLoadingError(null);
    setLoadingStatus('splitting');
    setIsDemoMode(true);
    const demoSim = buildDemoSimulation(
      decisionForm?.decision ? decisionForm : BURGER_EXAMPLE_DECISION
    );
    setSimulation(demoSim);
    setPreviousWorlds(null);
    setWhatIfHistory([]);
    await new Promise((r) => setTimeout(r, 650));
    navigate('worlds');
  }, [decisionForm, navigate]);

  const handleLaunchBurgerDemo = useCallback(() => {
    setIsDemoMode(true);
    executeAnalysis(BURGER_EXAMPLE_DECISION, true);
  }, [executeAnalysis]);

  const handleSelectLandingExample = useCallback(
    (ex) => {
      setDecisionForm({
        decision: ex.decision,
        category: ex.category,
        budget: ex.budget,
        currency: ex.currency,
        timeHorizon: ex.timeHorizon,
        context: ex.context,
      });
      navigate('input');
    },
    [navigate]
  );

  const handleRunWhatIf = useCallback(
    async (updatedVariablesMap) => {
      if (!simulation) return;
      setIsSimulatingWhatIf(true);
      setWhatIfError(null);

      try {
        const result = await simulateWhatIf({
          simulation,
          updatedVariables: updatedVariablesMap,
          isDemoMode,
        });

        setPreviousWorlds(simulation.worlds);

        const updatedSim = {
          ...simulation,
          variables: simulation.variables.map((v) => ({
            ...v,
            value:
              updatedVariablesMap[v.key] !== undefined
                ? Number(updatedVariablesMap[v.key])
                : v.value,
          })),
          worlds: result.worlds,
          engine: result.engine ?? simulation.engine ?? null,
        };

        const experimentRecord = {
          id: `exp-${Date.now()}`,
          timestamp: new Date().toISOString(),
          source: result.source,
          explanation: result.explanation,
          insights: result.insights,
          butterflySummary: result.butterflySummary,
        };

        setSimulation(updatedSim);
        setWhatIfHistory((prev) => [experimentRecord, ...prev]);
      } catch (err) {
        setWhatIfError(err.message);
      } finally {
        setIsSimulatingWhatIf(false);
      }
    },
    [simulation, isDemoMode]
  );

  const handleEnableDemoMode = useCallback(() => {
    setIsDemoMode(true);
    setWhatIfError(null);
    if (simulation && simulation.source !== 'demo') {
      // Keep existing user inputs but switch simulation source cleanly if needed
      setSimulation((prev) => (prev ? { ...prev, source: 'demo' } : prev));
    }
  }, [simulation]);

  const handleTriggerRentDemoShock = useCallback(() => {
    if (!simulation) return;
    setIsDemoMode(true);
    const currentMap = Object.fromEntries(simulation.variables.map((v) => [v.key, v.value]));
    handleRunWhatIf({
      ...currentMap,
      monthlyRent: 80000,
    });
  }, [simulation, handleRunWhatIf]);

  const handleResetSession = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    setSimulation(null);
    setPreviousWorlds(null);
    setWhatIfHistory([]);
    setWhatIfError(null);
    setDecisionForm({
      decision: '',
      category: 'Business',
      budget: '',
      currency: 'Rs.',
      timeHorizon: '12 months',
      context: '',
    });
    navigate('input');
  }, [navigate]);

  const handleToggleDemoMode = useCallback(() => {
    setIsDemoMode((prev) => {
      const next = !prev;
      if (next && !simulation) {
        const sample = buildDemoSimulation(BURGER_EXAMPLE_DECISION);
        setDecisionForm(BURGER_EXAMPLE_DECISION);
        setSimulation(sample);
      }
      return next;
    });
  }, [simulation]);

  const activeDemoBanner =
    isDemoMode || (simulation && simulation.source === 'demo' && currentPage !== 'landing');

  return (
    <div className="relative min-h-screen bg-[#030712] text-slate-100">
      <ParticleField />

      <Navbar
        currentPage={currentPage}
        onNavigate={navigate}
        hasSimulation={Boolean(simulation)}
        isDemoMode={isDemoMode || simulation?.source === 'demo'}
        onToggleDemoMode={handleToggleDemoMode}
        onResetSession={handleResetSession}
        onLoadSample={handleLaunchBurgerDemo}
      />

      {/* Explicit Demo Mode Banner */}
      {activeDemoBanner && currentPage !== 'loading' && (
        <div className="relative z-20 border-b border-amber-400/20 bg-amber-500/10 px-4 py-2 text-center text-xs text-amber-200 no-print">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-center gap-2">
            <FlaskConical className="h-3.5 w-3.5 text-amber-300" />
            <span>
              <strong>Demo Mode Active:</strong> Displaying deterministic sample projections (backend API is offline or bypassed).
            </span>
            {currentPage === 'landing' && (
              <button
                type="button"
                onClick={() => navigate('worlds')}
                className="inline-flex items-center gap-1 font-semibold text-amber-100 underline"
              >
                View Sample Worlds <ArrowRight className="h-3 w-3" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Main Routed View */}
      <main className="relative z-10">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentPage}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22 }}
          >
            {currentPage === 'landing' && (
              <LandingPage
                onStartSimulate={() => navigate('input')}
                onSelectExample={handleSelectLandingExample}
                onLaunchBurgerDemo={handleLaunchBurgerDemo}
                hasSimulation={Boolean(simulation)}
                onContinueSession={() => navigate('worlds')}
              />
            )}

            {currentPage === 'input' && (
              <DecisionInputPage
                initialForm={decisionForm}
                onSubmitDecision={(form) => executeAnalysis(form, false)}
                onRunDemoImmediately={(form) => executeAnalysis(form, true)}
              />
            )}

            {currentPage === 'loading' && (
              <SimulationLoadingPage
                decisionInput={decisionForm}
                status={loadingStatus}
                errorDetails={loadingError}
                onRetry={() => executeAnalysis(decisionForm, false)}
                onUseDemoFallback={handleUseDemoFallback}
                onBackToInput={() => navigate('input')}
              />
            )}

            {currentPage === 'worlds' && (
              <ParallelWorldsPage
                simulation={simulation}
                onNavigate={navigate}
                isDemoMode={isDemoMode}
              />
            )}

            {currentPage === 'control-room' && (
              <ControlRoomPage
                simulation={simulation}
                previousWorlds={previousWorlds}
                lastWhatIf={whatIfHistory[0] || null}
                isSimulatingWhatIf={isSimulatingWhatIf}
                whatIfError={whatIfError}
                isDemoMode={isDemoMode}
                onRunWhatIf={handleRunWhatIf}
                onEnableDemoMode={handleEnableDemoMode}
                onNavigate={navigate}
              />
            )}

            {currentPage === 'butterfly' && (
              <ButterflyEffectPage
                simulation={simulation}
                whatIfHistory={whatIfHistory}
                isDemoMode={isDemoMode}
                onTriggerRentDemoShock={handleTriggerRentDemoShock}
                onNavigate={navigate}
              />
            )}

            {currentPage === 'timeline' && (
              <FutureTimelinePage simulation={simulation} onNavigate={navigate} />
            )}

            {currentPage === 'report' && (
              <ReportPage
                simulation={simulation}
                whatIfHistory={whatIfHistory}
                isDemoMode={isDemoMode}
              />
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
