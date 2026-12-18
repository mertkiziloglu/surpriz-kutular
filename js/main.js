// Uygulamanın giriş noktası: olayları bağlar ve oyun akışını yönetir.
import {
  PHASE,
  createGame,
  openBox,
  canOpen,
  findBox,
  isGiftBox,
  isBigGift,
  acceptOffer,
  rejectOffer,
  claimLastBox,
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
import { openModal, showOffer, showEnd, closeModal, closeAllModals } from './dialogs.js';
import { showRevealToast } from './toast.js';
import { sounds, toggleSound } from './sound.js';
import { launchConfetti } from './confetti.js';
import { byId } from './format.js';

const REVEAL_MS = 1500;
const RING_MS = 1100;
const LAST_MS = 900;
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

async function endGame() {
  render();
  sounds.win();
  launchConfetti();
  if (await waitSameGame(END_MS)) showEnd(state);
}

async function presentOffer() {
  sounds.ring();
  if (!(await waitSameGame(RING_MS))) return;
  if (state.phase === PHASE.OFFER) showOffer(state);
}

// Son tur bitince kısa bir duraklamadan sonra sona kalan kutu açılır.
async function revealLastBox() {
  render();
  if (!(await waitSameGame(LAST_MS))) return;
  claimLastBox(state);
  endGame();
}

const AFTER_REVEAL = {
  [PHASE.OFFER]: presentOffer,
  [PHASE.LAST]: revealLastBox,
};

async function revealBox(box) {
  busy = true;
  openBox(state, box);
  playRevealSound(box);
  render();
  showRevealToast(state, box);
  if (!(await waitSameGame(REVEAL_MS))) return;
  busy = false;
  await AFTER_REVEAL[state.phase]?.();
}

function onBoxClick(event) {
  const button = event.target.closest('.box');
  if (!button || busy) return;
  const box = findBox(state, Number(button.dataset.id));
  if (canOpen(state, box)) revealBox(box);
}

function onAccept() {
  closeModal('offer-dialog');
  acceptOffer(state);
  endGame();
}

function onReject() {
  closeModal('offer-dialog');
  rejectOffer(state);
  sounds.click();
  render();
}

function onRevealAll() {
  closeModal('end-dialog');
  revealEverything(state);
  render();
}

const PHASE_ACTIONS = {
  [PHASE.OFFER]: () => showOffer(state),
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
    'btn-again': startNewGame,
    'btn-reveal': onRevealAll,
    'btn-defaults': () => fillSetupForm(defaultSettings()),
    'btn-setup-cancel': () => closeModal('setup-dialog'),
  };
  Object.entries(handlers).forEach(([id, handler]) => byId(id).addEventListener('click', handler));
  byId('grid').addEventListener('click', onBoxClick);
  byId('setup-form').addEventListener('submit', onSetupSubmit);
  byId('offer-dialog').addEventListener('cancel', (event) => event.preventDefault());
}

bindEvents();
startNewGame();
// İlk ziyarette hediyeler oyun başlamadan girilsin diye liste açılır.
if (!hasSavedSettings()) openSetup();
