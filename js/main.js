// Uygulamanın giriş noktası: olayları bağlar ve oyun akışını yönetir.
import {
  PHASE,
  createGame,
  pickBox,
  openBox,
  canOpen,
  findBox,
  isGiftBox,
  isBigGift,
  acceptOffer,
  rejectOffer,
  keepOwnBox,
  swapBox,
  revealEverything,
} from './game.js';
import {
  loadSettings,
  saveSettings,
  defaultSettings,
  findSetupError,
  prepareCatalog,
  hasSavedSettings,
} from './settings.js';
import { fillSetupForm, readSetupForm, showSetupError } from './setup-form.js';
import { buildGrid, renderGrid } from './grid.js';
import { renderLedger } from './ledger.js';
import { renderStatus } from './status.js';
import { openModal, showOffer, showFinal, showEnd, closeModal, closeAllModals } from './dialogs.js';
import { showRevealToast } from './toast.js';
import { sounds, toggleSound } from './sound.js';
import { launchConfetti } from './confetti.js';
import { byId } from './format.js';

const REVEAL_MS = 1500;
const RING_MS = 1100;
const FINAL_MS = 700;
const END_MS = 900;

let settings = loadSettings();
let state = createGame(prepareCatalog(settings));
let busy = false;

const wait = (ms) => new Promise((resolve) => {
  setTimeout(resolve, ms);
});

// Bekleme sırasında yeni oyun başladıysa eski oyunun adımları iptal edilir.
async function waitSameGame(ms) {
  const game = state;
  await wait(ms);
  return game === state;
}

function render() {
  renderGrid(state);
  renderLedger(state);
  renderStatus(state);
}

function startNewGame() {
  state = createGame(prepareCatalog(settings));
  busy = false;
  closeAllModals();
  buildGrid(state);
  render();
}

function playRevealSound(box) {
  if (!isGiftBox(box)) {
    sounds.bonus();
    return;
  }
  const play = isBigGift(box.content.gift) ? sounds.bad : sounds.good;
  play();
}

async function presentOffer() {
  sounds.ring();
  if (!(await waitSameGame(RING_MS))) return;
  if (state.phase === PHASE.OFFER) showOffer(state);
}

async function revealBox(box) {
  busy = true;
  openBox(state, box);
  playRevealSound(box);
  render();
  showRevealToast(state, box);
  if (!(await waitSameGame(REVEAL_MS))) return;
  busy = false;
  if (state.phase === PHASE.OFFER) await presentOffer();
}

function choosePlayerBox(box) {
  pickBox(state, box);
  sounds.click();
  render();
}

function onBoxClick(event) {
  const button = event.target.closest('.box');
  if (!button || busy) return;
  const box = findBox(state, Number(button.dataset.id));
  if (state.phase === PHASE.PICK) {
    choosePlayerBox(box);
    return;
  }
  if (canOpen(state, box)) revealBox(box);
}

async function endGame() {
  render();
  sounds.win();
  launchConfetti();
  if (await waitSameGame(END_MS)) showEnd(state);
}

function onAccept() {
  closeModal('offer-dialog');
  acceptOffer(state);
  endGame();
}

async function onReject() {
  closeModal('offer-dialog');
  rejectOffer(state);
  sounds.click();
  render();
  if (state.phase !== PHASE.FINAL) return;
  if (await waitSameGame(FINAL_MS)) showFinal(state);
}

function settleFinal(decide) {
  closeModal('final-dialog');
  decide(state);
  endGame();
}

function onRevealAll() {
  closeModal('end-dialog');
  revealEverything(state);
  render();
}

const PHASE_ACTIONS = {
  [PHASE.OFFER]: () => showOffer(state),
  [PHASE.FINAL]: () => showFinal(state),
  [PHASE.END]: () => startNewGame(),
};

function onAction() {
  PHASE_ACTIONS[state.phase]?.();
}

function openSetup() {
  fillSetupForm(settings);
  openModal('setup-dialog');
}

function onSetupSubmit(event) {
  event.preventDefault();
  const draft = readSetupForm();
  const error = findSetupError(draft);
  showSetupError(error);
  if (error) return;
  settings = draft;
  saveSettings(settings);
  startNewGame();
  sounds.click();
}

function onSoundToggle(event) {
  const on = toggleSound();
  const button = event.currentTarget;
  button.textContent = on ? 'Ses açık' : 'Ses kapalı';
  button.setAttribute('aria-pressed', String(on));
}

function bindEvents() {
  const handlers = {
    'btn-setup': openSetup,
    'btn-help': () => openModal('help-dialog'),
    'btn-help-close': () => closeModal('help-dialog'),
    'btn-sound': onSoundToggle,
    'btn-action': onAction,
    'btn-accept': onAccept,
    'btn-reject': onReject,
    'btn-keep': () => settleFinal(keepOwnBox),
    'btn-swap': () => settleFinal(swapBox),
    'btn-again': startNewGame,
    'btn-reveal': onRevealAll,
    'btn-defaults': () => fillSetupForm(defaultSettings()),
    'btn-setup-cancel': () => closeModal('setup-dialog'),
  };
  Object.entries(handlers).forEach(([id, handler]) => byId(id).addEventListener('click', handler));
  byId('grid').addEventListener('click', onBoxClick);
  byId('setup-form').addEventListener('submit', onSetupSubmit);
  ['offer-dialog', 'final-dialog'].forEach((id) => {
    byId(id).addEventListener('cancel', (event) => event.preventDefault());
  });
}

bindEvents();
startNewGame();
// İlk ziyarette hediyeler oyun başlamadan girilsin diye liste açılır.
if (!hasSavedSettings()) openSetup();
