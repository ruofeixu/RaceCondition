export {
  createNewGame,
  beginTurn,
  advanceTurn,
  apForTurn,
  effectiveAp,
  validateAllocation,
  type AdvanceResult,
} from './GameEngine';
export { resolveTurn, type TurnReport } from './TurnResolver';
export { resolveEnding, shouldEndGame } from './EndingResolver';
export {
  computeGlitchStage,
  effectiveGlitchStage,
  computeGlitchPlan,
  corruptAllocation,
  glitchText,
  emptyGlitchPlan,
  type GlitchStage,
  type GlitchIntensity,
  type GlitchPlan,
  type GlitchPlanEventInput,
} from './GlitchController';
export { quarterLabel } from './quarter';
export {
  gatherIntel,
  intelUnavailableReason,
  type IntelAttemptResult,
} from './IntelSystem';
export * as Economy from './EconomyCalculator';
export {
  getElenaTrust,
  getElenaStage,
  getElenaDisappointmentCount,
  isElenaPresent,
  type ElenaStage,
} from './ElenaStateMachine';
