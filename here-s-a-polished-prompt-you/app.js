import { initializeApp } from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-app.js';
import {
  EmailAuthProvider, getAuth, isSignInWithEmailLink, linkWithCredential,
  onAuthStateChanged, sendPasswordResetEmail, sendSignInLinkToEmail,
  signInWithEmailAndPassword, signInWithEmailLink, signOut, updatePassword
} from 'https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js';

// Firebase Web app config. Firebase's Web config is meant to be included in client code.
const firebaseConfig = {
  apiKey: 'AIzaSyAXmOenMJOZYEC96PDOow-NQ9BADIZYdK8',
  authDomain: 'top-five-lists.firebaseapp.com',
  projectId: 'top-five-lists',
  storageBucket: 'top-five-lists.firebasestorage.app',
  messagingSenderId: '333773560421',
  appId: '1:333773560421:web:cdfb4a28ed23dc0c2cc48c',
  measurementId: 'G-V6TD80RJLN'
};
const firebaseApp = initializeApp(firebaseConfig);
const auth = getAuth(firebaseApp);
let signedInUser = null;

const SITE_NAME = 'Top Five Lists'; // Change the shared site name here.
const fortunes = [
  'A small kindness you offer today may travel farther than you think.',
  'A new idea is waiting at the edge of a familiar routine.',
  'Give yourself the same patience you offer a good friend.',
  'A quiet beginning can lead to a bright and unexpected place.',
  'The next step does not need to be the whole staircase.',
  'A thoughtful pause can make a busy day feel more your own.',
  'Something you have been learning is beginning to take root.',
  'A little curiosity may open a door you had not noticed.',
  'There is more than one lovely way to reach your destination.',
  'Your steady effort is making a difference, even when it feels small.',
  'A good conversation may begin with one honest question.',
  'Let one simple pleasure be enough for this moment.',
  'You are allowed to change your mind as you learn more.',
  'Rest can be part of the journey, too.',
  'A familiar person may have a new story to share with you.',
  'Make room for a little wonder in an ordinary hour.',
  'The courage to begin often arrives after you do.',
  'A gentle answer can be stronger than a quick reaction.',
  'Notice how far you have come before choosing where to go next.',
  'Something good can grow from the time you give it today.'
];
const jokes = [
  'Why did the book join the gym? It wanted a stronger spine.',
  'What do you call a calm piece of toast? Bread at peace.',
  'Why did the calendar feel popular? It had a lot of dates.',
  'What did one egg say to the other? You crack me up.',
  'Why did the bicycle take a nap? It was two-tired.',
  'Why did the pencil bring a sweater? It was feeling a little sketchy.',
  'What kind of music do planets like? Neptunes.',
  'Why did the cookie go to the doctor? It was feeling crumby.',
  'What do you call a bear with no teeth? A gummy bear.',
  'Why was the math book sad? It had too many problems.',
  'What did the ocean say to the beach? Nothing, it just waved.',
  'Why did the tomato turn red? It saw the salad dressing.',
  'What do clouds wear under their raincoats? Thunderwear.',
  'Why was the broom late? It swept in.',
  'What do you call cheese that is not yours? Nacho cheese.',
  'Why did the music teacher need a ladder? To reach the high notes.',
  'What did the left eye say to the right eye? Between us, something smells.',
  'Why did the orange stop rolling? It ran out of juice.',
  'What has ears but cannot hear? A cornfield.',
  'Why did the little seed stay home? It wanted to put down roots.'
];
const reflectionTopics = [
  'What is one of your happiest memories, and what small detail makes it vivid?',
  'Which birthday do you remember most clearly, and why has it stayed with you?',
  'Who is a friend who has shaped the person you are today?',
  'What is one goal you would still like to make time for?',
  'What is a place where you feel especially at ease?',
  'Which family tradition or shared moment would you like to keep alive?',
  'What is something you learned the hard way that now helps you?',
  'When did you last feel proud of how you handled a difficult moment?',
  'What ordinary part of your day are you grateful to have?',
  'Who helped you feel welcome at a time when you needed it?',
  'What is one thing you would like to learn just for the joy of it?',
  'Which song brings a person or a season of life back to mind?',
  'What does a good day look and feel like for you?',
  'What is a kind thing someone did that you still remember?',
  'What part of your younger self would you like to make room for again?',
  'What is a small change that could make your week feel lighter?',
  'Which challenge taught you something useful about your own strength?',
  'What would you like the people closest to you to remember about this time?',
  'What is something you have made, grown, or cared for that means a lot to you?',
  'If you could give your future self one gentle reminder, what would it be?'
];

const STORAGE_PREFIX = 'topFiveDailySet:';
const EMAIL_KEY = 'topFiveEmailForSignIn';
const DAILY_INTENT_KEY = 'topFiveOpenDailyAfterLink';
const DAY_MS = 24 * 60 * 60 * 1000;
const readDailySet = uid => {
  try { return JSON.parse(localStorage.getItem(`${STORAGE_PREFIX}${uid}`) || 'null'); }
  catch { return null; }
};
const saveDailySet = (uid, data) => {
  localStorage.setItem(`${STORAGE_PREFIX}${uid}`, JSON.stringify(data));
  return data;
};
const remainingFor = record => Math.max(0, DAY_MS - (Date.now() - record.deliveredAt));
const pickOne = list => list[Math.floor(Math.random() * list.length)];
const createDailySetIfEligible = uid => {
  const previous = readDailySet(uid);
  if (previous && remainingFor(previous) > 0) return previous;
  return saveDailySet(uid, {
    deliveredAt: Date.now(),
    fortune: pickOne(fortunes),
    joke: pickOne(jokes),
    reflection: pickOne(reflectionTopics)
  });
};
const formatRemaining = milliseconds => {
  const total = Math.ceil(milliseconds / 1000);
  const hours = Math.floor(total / 3600);
  const minutes = Math.floor((total % 3600) / 60);
  const seconds = total % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

document.querySelectorAll('.brand > span:last-child').forEach(el => { el.innerHTML = SITE_NAME.replace('Top Five Lists', 'Top Five <i>Lists</i>'); });
document.querySelectorAll('.site-footer').forEach(el => { const year = el.querySelector('#year'); if (year) year.textContent = new Date().getFullYear(); });

const emailDialog = document.querySelector('#email-dialog');
const emailForm = document.querySelector('#email-form');
const passwordLoginForm = document.querySelector('#password-login-form');
const setPasswordForm = document.querySelector('#set-password-form');
const signedInPanel = document.querySelector('#signed-in-panel');
const emailStatus = document.querySelector('#email-status');
const accountButton = document.querySelector('#account-button');
const setAuthView = view => {
  if (!emailForm) return;
  emailForm.classList.toggle('hidden', view !== 'email');
  passwordLoginForm.classList.toggle('hidden', view !== 'login');
  setPasswordForm.classList.toggle('hidden', view !== 'set-password');
  signedInPanel.classList.toggle('hidden', view !== 'signed-in');
  if (emailStatus) emailStatus.textContent = '';
};
const openAuthDialog = (view = signedInUser ? (signedInUser.providerData.some(provider => provider.providerId === 'password') ? 'signed-in' : 'set-password') : 'email') => {
  if (!emailDialog) return;
  setAuthView(view);
  if (view === 'signed-in') {
    const signedInAs = document.querySelector('#signed-in-as');
    if (signedInAs) signedInAs.textContent = `Signed in as ${signedInUser?.email || 'your account'}.`;
  }
  if (!emailDialog.open) emailDialog.showModal();
};
accountButton?.addEventListener('click', () => openAuthDialog());
document.querySelector('#use-password-login')?.addEventListener('click', () => setAuthView('login'));
document.querySelector('#use-email-link')?.addEventListener('click', () => setAuthView('email'));
if (new URLSearchParams(window.location.search).has('account') && emailDialog) openAuthDialog('login');

const homeEmailForm = document.querySelector('#home-email-form');
const homeEntryStatus = document.querySelector('#home-entry-status');
const requestSignInLink = async (email, statusNode, dailyIntent = false) => {
  const actionCodeSettings = { url: `${window.location.origin}/`, handleCodeInApp: true };
  statusNode.textContent = 'Sending your secure sign-in link…';
  try {
    await sendSignInLinkToEmail(auth, email, actionCodeSettings);
    localStorage.setItem(EMAIL_KEY, email);
    if (dailyIntent) localStorage.setItem(DAILY_INTENT_KEY, String(Date.now()));
    statusNode.textContent = `Check ${email} and click the sign-in link. Then return here to continue.`;
  } catch (error) {
    statusNode.textContent = error.message || 'Could not send the sign-in link. Check Firebase email-link settings and authorized domains.';
  }
};
homeEmailForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const emailInput = document.querySelector('#home-email');
  if (!emailInput.reportValidity()) return;
  await requestSignInLink(emailInput.value.trim(), homeEntryStatus, true);
});
emailForm?.addEventListener('submit', async event => {
  event.preventDefault();
  const input = document.querySelector('#email-address');
  if (!input.reportValidity()) return;
  await requestSignInLink(input.value.trim(), emailStatus, false);
});

document.querySelector('#password-login-form')?.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  emailStatus.textContent = 'Signing in…';
  try {
    const result = await signInWithEmailAndPassword(auth, form.elements.email.value.trim(), form.elements.password.value);
    if (!result.user.emailVerified) { await signOut(auth); throw new Error('Please use the email sign-in link to verify this address before continuing.'); }
    renderDashboard(result.user);
    emailDialog.close();
    if (localStorage.getItem(DAILY_INTENT_KEY)) { localStorage.removeItem(DAILY_INTENT_KEY); window.location.assign('/daily/'); }
  } catch (error) { emailStatus.textContent = error.message || 'Could not sign in. Check your email and password.'; }
});
document.querySelector('#forgot-password')?.addEventListener('click', async () => {
  const email = document.querySelector('#login-email').value.trim();
  if (!email) { emailStatus.textContent = 'Enter your email address first.'; document.querySelector('#login-email').focus(); return; }
  try { await sendPasswordResetEmail(auth, email); emailStatus.textContent = 'If an account exists for that address, Firebase will send a password reset email.'; }
  catch (error) { emailStatus.textContent = error.message || 'Could not request a reset email.'; }
});
document.querySelector('#set-password-form')?.addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  if (!form.reportValidity()) return;
  const password = form.elements.password.value;
  if (password !== form.elements.confirmPassword.value) { emailStatus.textContent = 'Those passwords do not match.'; form.elements.confirmPassword.focus(); return; }
  if (!auth.currentUser) { emailStatus.textContent = 'Your sign-in session expired. Request a new email link.'; setAuthView('email'); return; }
  emailStatus.textContent = 'Saving your password…';
  try {
    const hasPassword = auth.currentUser.providerData.some(provider => provider.providerId === 'password');
    if (hasPassword) await updatePassword(auth.currentUser, password);
    else await linkWithCredential(auth.currentUser, EmailAuthProvider.credential(auth.currentUser.email, password));
    renderDashboard(auth.currentUser);
    emailDialog.close();
    if (localStorage.getItem(DAILY_INTENT_KEY)) {
      localStorage.removeItem(DAILY_INTENT_KEY);
      window.location.assign('/daily/');
    }
  } catch (error) { emailStatus.textContent = error.message || 'Could not save the password. Try signing in with your password instead.'; }
});
document.querySelector('#sign-out')?.addEventListener('click', async () => { await signOut(auth); emailDialog.close(); });

// Complete Firebase's email-link sign-in when the user returns from their inbox.
if (isSignInWithEmailLink(auth, window.location.href)) {
  let email = localStorage.getItem(EMAIL_KEY);
  if (!email) email = window.prompt('Confirm the email address where you received the sign-in link:')?.trim();
  if (email) {
    signInWithEmailLink(auth, email, window.location.href).then(result => {
      localStorage.removeItem(EMAIL_KEY);
      if (!emailDialog) return;
      if (!emailDialog.open) emailDialog.showModal();
      const hasPassword = result.user.providerData.some(provider => provider.providerId === 'password');
      if (hasPassword) {
        setAuthView('signed-in');
        const signedInAs = document.querySelector('#signed-in-as');
        if (signedInAs) signedInAs.textContent = `Signed in as ${result.user.email}.`;
        emailStatus.textContent = 'Your email is verified and you are signed in.';
        if (localStorage.getItem(DAILY_INTENT_KEY)) {
          localStorage.removeItem(DAILY_INTENT_KEY);
          window.location.assign('/daily/');
        } else {
          emailDialog.close();
          renderDashboard(result.user);
        }
      } else {
        setAuthView('set-password');
        emailStatus.textContent = 'Your email is verified. Set a password for future visits.';
      }
    }).catch(error => {
      console.error('Firebase email-link sign-in failed:', error);
      if (emailDialog) { if (!emailDialog.open) emailDialog.showModal(); emailStatus.textContent = error.message || 'That sign-in link is invalid or expired. Request a new one.'; }
    });
  }
}

// Homepage: show the email entry before sign-in, then the eligible daily action or cooldown.
const signedOutHome = document.querySelector('#signed-out-home');
const signedInHome = document.querySelector('#signed-in-home');
const getTodayButton = document.querySelector('#get-todays-three');
const cooldownCopy = document.querySelector('#cooldown-copy');
const viewLastSet = document.querySelector('#view-last-set');
let homeCountdownInterval = null;
const renderHome = user => {
  if (!signedOutHome || !signedInHome) return;
  clearInterval(homeCountdownInterval);
  const eligibleUser = user?.emailVerified && user.providerData.some(provider => provider.providerId === 'password');
  signedOutHome.classList.toggle('hidden', Boolean(user));
  signedInHome.classList.toggle('hidden', !user);
  if (!user) return;
  const greeting = document.querySelector('#home-greeting');
  if (greeting) greeting.textContent = `Welcome${user.displayName ? `, ${user.displayName}` : ''}. Your next little pause is here when you’re ready.`;
  if (!eligibleUser) {
    getTodayButton.classList.add('hidden');
    cooldownCopy.textContent = 'Finish setting a password to continue to your daily reflection.';
    viewLastSet.classList.add('hidden');
    return;
  }
  const record = readDailySet(user.uid);
  const updateCooldown = () => {
    const remaining = record ? remainingFor(record) : 0;
    if (remaining > 0) {
      getTodayButton.classList.add('hidden');
      cooldownCopy.textContent = `Your next set is ready in ${formatRemaining(remaining)}.`;
      viewLastSet.classList.remove('hidden');
    } else {
      clearInterval(homeCountdownInterval);
      getTodayButton.classList.remove('hidden');
      cooldownCopy.textContent = 'Your next fortune, joke, and reflection topic are ready.';
      viewLastSet.classList.add('hidden');
    }
  };
  updateCooldown();
  if (record && remainingFor(record) > 0) homeCountdownInterval = setInterval(updateCooldown, 1000);
};
getTodayButton?.addEventListener('click', () => {
  if (!signedInUser?.emailVerified) { openAuthDialog('email'); return; }
  createDailySetIfEligible(signedInUser.uid);
  window.location.assign('/daily/');
});

// Daily page: create at most one set per 24 hours per browser and Firebase user.
const dailyLoading = document.querySelector('#daily-loading');
const dailyContent = document.querySelector('#daily-content');
const dailyFortune = document.querySelector('#daily-fortune');
const dailyJoke = document.querySelector('#daily-joke');
const dailyTopic = document.querySelector('#daily-topic');
const dailyCooldown = document.querySelector('#daily-cooldown');
const showDailyPage = user => {
  if (!dailyContent) return;
  if (!user || !user.emailVerified || !user.providerData.some(provider => provider.providerId === 'password')) {
    localStorage.setItem(DAILY_INTENT_KEY, String(Date.now()));
    window.location.replace('/?account=1');
    return;
  }
  const record = createDailySetIfEligible(user.uid);
  dailyFortune.textContent = record.fortune;
  dailyJoke.textContent = record.joke;
  dailyTopic.textContent = record.reflection;
  dailyLoading.classList.add('hidden');
  dailyContent.classList.remove('hidden');
  const renderCooldown = () => {
    const remaining = remainingFor(record);
    dailyCooldown.textContent = remaining > 0
      ? `Your next set of three will be ready in ${formatRemaining(remaining)}. Come back tomorrow for a new one.`
      : 'Your next set is ready. Return Home to request it.';
  };
  renderCooldown();
  setInterval(renderCooldown, 1000);
};

const dailyTimerDisplay = document.querySelector('#daily-timer');
if (dailyTimerDisplay) {
  const start = document.querySelector('#daily-timer-start');
  const pause = document.querySelector('#daily-timer-pause');
  const reset = document.querySelector('#daily-timer-reset');
  const finished = document.querySelector('#timer-finished');
  let remaining = 600, interval = null, running = false, endsAt = null;
  const renderTimer = () => {
    const minutes = Math.floor(remaining / 60), seconds = remaining % 60;
    dailyTimerDisplay.textContent = `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
    dailyTimerDisplay.setAttribute('aria-label', `${minutes} minutes ${seconds} seconds remaining`);
  };
  const stopTimer = () => { clearInterval(interval); interval = null; running = false; };
  const tickTimer = () => {
    remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
    renderTimer();
    if (remaining === 0) {
      stopTimer(); pause.disabled = true; pause.textContent = 'Pause';
      start.textContent = 'Start again'; finished.classList.remove('hidden');
    }
  };
  start.addEventListener('click', () => {
    if (remaining <= 0) remaining = 600;
    finished.classList.add('hidden');
    if (!running) {
      running = true; endsAt = Date.now() + remaining * 1000;
      interval = setInterval(tickTimer, 250);
    }
    start.textContent = 'In progress'; pause.disabled = false; pause.textContent = 'Pause';
  });
  pause.addEventListener('click', () => {
    if (running) {
      remaining = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000)); renderTimer(); stopTimer();
      if (remaining === 0) { pause.disabled = true; start.textContent = 'Start again'; finished.classList.remove('hidden'); }
      else { pause.textContent = 'Resume'; start.textContent = 'Paused'; }
    }
    else if (remaining > 0) start.click();
  });
  reset.addEventListener('click', () => {
    stopTimer(); remaining = 600; endsAt = null; start.textContent = 'Start'; pause.textContent = 'Pause'; pause.disabled = true; finished.classList.add('hidden'); renderTimer();
  });
  renderTimer();
}

// Homepage personal dashboard. Storage is scoped to the signed-in Firebase UID.
const dashboardBoard = document.querySelector('#dashboard-board');
const dashboardNote = document.querySelector('#dashboard-auth-note');
const DASHBOARD_KEY_PREFIX = 'topFiveDashboard:';
const defaultPanelOrder = ['clock', 'birthdays', 'todo', 'emoji'];
const emptyDashboardData = () => ({ panelOrder: [...defaultPanelOrder], dob: '', todos: [] });
let dashboardData = emptyDashboardData();
let dashboardUid = null;
let editingTodoId = null;
let daylightLocation = null;

const canUseDashboard = () => Boolean(signedInUser?.emailVerified && signedInUser.providerData.some(provider => provider.providerId === 'password'));
const storageKeyFor = uid => `${DASHBOARD_KEY_PREFIX}${uid}`;
const loadDashboardData = uid => {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKeyFor(uid)) || 'null');
    if (!parsed || typeof parsed !== 'object') return emptyDashboardData();
    const existingOrder = Array.isArray(parsed.panelOrder) ? parsed.panelOrder.filter(id => defaultPanelOrder.includes(id)) : [];
    return {
      panelOrder: [...new Set([...existingOrder, ...defaultPanelOrder])],
      dob: typeof parsed.dob === 'string' ? parsed.dob : '',
      todos: Array.isArray(parsed.todos) ? parsed.todos : []
    };
  } catch { return emptyDashboardData(); }
};
const saveDashboardData = () => {
  if (!dashboardUid) return;
  try { localStorage.setItem(storageKeyFor(dashboardUid), JSON.stringify(dashboardData)); }
  catch { if (dashboardNote) dashboardNote.textContent = 'Your browser could not save these changes. Check its storage settings.'; }
};

const applyPanelOrder = order => {
  if (!dashboardBoard) return;
  const panels = new Map([...dashboardBoard.querySelectorAll('.dashboard-panel')].map(panel => [panel.dataset.panelId, panel]));
  order.forEach(id => { const panel = panels.get(id); if (panel) dashboardBoard.append(panel); });
  dashboardBoard.querySelectorAll('.dashboard-panel').forEach((panel, index) => {
    const number = panel.querySelector('.panel-number');
    if (number) number.textContent = String(index + 1).padStart(2, '0');
  });
};
const currentPanelOrder = () => dashboardBoard ? [...dashboardBoard.querySelectorAll('.dashboard-panel')].map(panel => panel.dataset.panelId) : [...defaultPanelOrder];
const persistPanelOrder = () => { dashboardData.panelOrder = currentPanelOrder(); saveDashboardData(); };
const movePanel = (panel, direction) => {
  if (!panel) return;
  if (direction === 'up' && panel.previousElementSibling) dashboardBoard.insertBefore(panel, panel.previousElementSibling);
  if (direction === 'down' && panel.nextElementSibling) dashboardBoard.insertBefore(panel.nextElementSibling, panel);
  applyPanelOrder(currentPanelOrder()); persistPanelOrder();
};

const setLocalDateMax = () => {
  const today = new Date();
  const value = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const input = document.querySelector('#my-birthday');
  if (input) input.max = value;
};
const ageFromDate = dateString => {
  if (!dateString) return null;
  const parts = dateString.split('-').map(Number);
  if (parts.length !== 3 || parts.some(part => !Number.isFinite(part))) return null;
  const [birthYear, birthMonthOne, birthDay] = parts;
  const birthMonth = birthMonthOne - 1;
  const now = new Date();
  const todayUtc = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  const daysInMonth = (year, month) => new Date(year, month + 1, 0).getDate();
  const clampedDate = (year, month, day) => {
    const normalizedYear = year + Math.floor(month / 12);
    const normalizedMonth = ((month % 12) + 12) % 12;
    return new Date(normalizedYear, normalizedMonth, Math.min(day, daysInMonth(normalizedYear, normalizedMonth)));
  };
  const utcDay = date => Date.UTC(date.getFullYear(), date.getMonth(), date.getDate());
  let years = now.getFullYear() - birthYear;
  if (utcDay(clampedDate(now.getFullYear(), birthMonth, birthDay)) > todayUtc) years--;
  if (years < 0) return null;
  const lastBirthday = clampedDate(birthYear + years, birthMonth, birthDay);
  let months = 0;
  while (months < 11 && utcDay(clampedDate(lastBirthday.getFullYear(), lastBirthday.getMonth() + months + 1, birthDay)) <= todayUtc) months++;
  const lastMonthMark = clampedDate(lastBirthday.getFullYear(), lastBirthday.getMonth() + months, birthDay);
  const days = Math.floor((todayUtc - utcDay(lastMonthMark)) / 86400000);
  return { years, months, days };
};
const ageLabel = dateString => {
  const age = ageFromDate(dateString);
  if (!age) return 'Birthday has not arrived yet.';
  return `${age.years} ${age.years === 1 ? 'year' : 'years'}, ${age.months} ${age.months === 1 ? 'month' : 'months'}, ${age.days} ${age.days === 1 ? 'day' : 'days'}`;
};

const renderMyAge = (syncInput = false) => {
  const input = document.querySelector('#my-birthday');
  const result = document.querySelector('#my-age');
  if (!input || !result) return;
  if (syncInput) input.value = dashboardData.dob || '';
  result.textContent = dashboardData.dob ? `You are ${ageLabel(dashboardData.dob)} old.` : 'Add your birthday to see your age here.';
};
const renderTodos = () => {
  const list = document.querySelector('#todo-list');
  const empty = document.querySelector('#todo-empty');
  if (!list || !empty) return;
  list.replaceChildren();
  empty.classList.toggle('hidden', dashboardData.todos.length > 0);
  dashboardData.todos.forEach((task, index) => {
    const row = document.createElement('li'); row.className = `todo-row ${task.status === 'done' ? 'is-done' : task.status === 'not-done' ? 'is-not-done' : ''}`;
    const number = document.createElement('span'); number.className = 'todo-number'; number.textContent = `${index + 1}.`;
    const text = document.createElement('span'); text.className = 'todo-text'; text.textContent = task.text;
    const actions = document.createElement('div'); actions.className = 'todo-actions';
    const done = document.createElement('button'); done.type = 'button'; done.className = 'todo-state'; done.dataset.needsAuth = ''; done.dataset.todoAction = 'done'; done.dataset.id = task.id; done.textContent = '✓'; done.setAttribute('aria-label', `Mark ${task.text} done`); done.setAttribute('aria-pressed', String(task.status === 'done'));
    const notDone = document.createElement('button'); notDone.type = 'button'; notDone.className = 'todo-state todo-state-no'; notDone.dataset.needsAuth = ''; notDone.dataset.todoAction = 'not-done'; notDone.dataset.id = task.id; notDone.textContent = '×'; notDone.setAttribute('aria-label', `Mark ${task.text} not done`); notDone.setAttribute('aria-pressed', String(task.status === 'not-done'));
    const edit = document.createElement('button'); edit.type = 'button'; edit.className = 'small-action'; edit.dataset.needsAuth = ''; edit.dataset.todoAction = 'edit'; edit.dataset.id = task.id; edit.textContent = 'Edit';
    const remove = document.createElement('button'); remove.type = 'button'; remove.className = 'small-action remove-action'; remove.dataset.needsAuth = ''; remove.dataset.todoAction = 'remove'; remove.dataset.id = task.id; remove.textContent = '×'; remove.setAttribute('aria-label', `Remove ${task.text}`);
    actions.append(done, notDone, edit, remove); row.append(number, text, actions); list.append(row);
  });
};
const renderDashboard = user => {
  if (!dashboardBoard) return;
  const hasAccess = Boolean(user?.emailVerified && user.providerData.some(provider => provider.providerId === 'password'));
  const nextUid = hasAccess ? user.uid : null;
  if (dashboardUid !== nextUid) {
    editingTodoId = null;
    document.querySelector('#my-birthday-form')?.reset();
    document.querySelector('#todo-form')?.reset();
    document.querySelector('#todo-submit').textContent = 'Add';
    document.querySelector('#todo-cancel-edit').classList.add('hidden');
    document.querySelector('#emoji-form')?.reset();
    document.querySelector('#emoji-result').textContent = 'Emoji suggestions will be available here later.';
  }
  dashboardUid = nextUid;
  dashboardData = hasAccess ? loadDashboardData(user.uid) : emptyDashboardData();
  applyPanelOrder(dashboardData.panelOrder);
  setLocalDateMax(); renderMyAge(true); renderTodos();
  if (dashboardNote) {
    dashboardNote.textContent = hasAccess
      ? `Signed in as ${user.email}. Your dashboard data is saved in this browser.`
      : user ? 'Verify your email and set a password to unlock your personal dashboard.' : 'Choose any widget button to sign in and keep your personal details private.';
  }
};

const gateDashboardAction = event => {
  if (!dashboardBoard || canUseDashboard()) return false;
  event.preventDefault(); event.stopPropagation(); event.stopImmediatePropagation();
  openAuthDialog();
  return true;
};
document.addEventListener('click', event => {
  if (event.target.closest('#dashboard-board [data-needs-auth]')) gateDashboardAction(event);
}, true);
document.addEventListener('submit', event => {
  if (event.target.matches('#dashboard-board form[data-needs-auth]')) gateDashboardAction(event);
}, true);

document.querySelector('#my-birthday-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#my-birthday');
  if (!input.reportValidity()) return;
  dashboardData.dob = input.value; saveDashboardData(); renderMyAge();
});
document.querySelector('#show-todo-form')?.addEventListener('click', () => {
  const form = document.querySelector('#todo-form'); form.classList.remove('hidden');
  document.querySelector('#todo-input').focus();
});
document.querySelector('#todo-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const input = document.querySelector('#todo-input');
  if (!input.reportValidity()) return;
  const text = input.value.trim(); if (!text) return;
  if (editingTodoId) {
    const task = dashboardData.todos.find(item => item.id === editingTodoId); if (task) task.text = text;
  } else dashboardData.todos.push({ id: crypto.randomUUID(), text, status: 'open' });
  editingTodoId = null; input.value = '';
  document.querySelector('#todo-submit').textContent = 'Add';
  document.querySelector('#todo-cancel-edit').classList.add('hidden');
  saveDashboardData(); renderTodos();
});
document.querySelector('#todo-cancel-edit')?.addEventListener('click', () => {
  editingTodoId = null; document.querySelector('#todo-input').value = '';
  document.querySelector('#todo-submit').textContent = 'Add';
  document.querySelector('#todo-cancel-edit').classList.add('hidden');
});
document.querySelector('#todo-list')?.addEventListener('click', event => {
  const button = event.target.closest('[data-todo-action]'); if (!button) return;
  const task = dashboardData.todos.find(item => item.id === button.dataset.id); if (!task) return;
  switch (button.dataset.todoAction) {
    case 'done': task.status = task.status === 'done' ? 'open' : 'done'; break;
    case 'not-done': task.status = task.status === 'not-done' ? 'open' : 'not-done'; break;
    case 'remove': dashboardData.todos = dashboardData.todos.filter(item => item.id !== task.id); break;
    case 'edit':
      editingTodoId = task.id; document.querySelector('#todo-input').value = task.text;
      document.querySelector('#todo-form').classList.remove('hidden');
      document.querySelector('#todo-submit').textContent = 'Save changes';
      document.querySelector('#todo-cancel-edit').classList.remove('hidden');
      document.querySelector('#todo-input').focus(); return;
  }
  saveDashboardData(); renderTodos();
});
document.querySelector('#emoji-form')?.addEventListener('submit', event => {
  event.preventDefault();
  const query = document.querySelector('#emoji-query'); if (!query.reportValidity()) return;
  document.querySelector('#emoji-result').textContent = 'Emoji suggestions will be connected here later. Your search has not been sent anywhere.';
});

dashboardBoard?.querySelectorAll('.panel-move').forEach(button => button.addEventListener('click', () => {
  movePanel(button.closest('.dashboard-panel'), button.dataset.direction);
}));
let draggedPanel = null;
dashboardBoard?.addEventListener('dragstart', event => {
  const handle = event.target.closest('.panel-drag-handle'); if (!handle) { event.preventDefault(); return; }
  if (!canUseDashboard()) { gateDashboardAction(event); return; }
  draggedPanel = handle.closest('.dashboard-panel'); draggedPanel.classList.add('is-dragging');
  event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', draggedPanel.dataset.panelId);
});
dashboardBoard?.addEventListener('dragover', event => {
  if (!draggedPanel) return;
  const target = event.target.closest('.dashboard-panel'); if (!target || target === draggedPanel) return;
  event.preventDefault(); target.classList.add('is-drop-target');
});
dashboardBoard?.addEventListener('dragleave', event => { event.target.closest('.dashboard-panel')?.classList.remove('is-drop-target'); });
dashboardBoard?.addEventListener('drop', event => {
  const target = event.target.closest('.dashboard-panel');
  if (!draggedPanel || !target || target === draggedPanel) return;
  event.preventDefault(); target.classList.remove('is-drop-target');
  const rect = target.getBoundingClientRect();
  if (event.clientY < rect.top + rect.height / 2) dashboardBoard.insertBefore(draggedPanel, target);
  else dashboardBoard.insertBefore(draggedPanel, target.nextElementSibling);
  applyPanelOrder(currentPanelOrder()); persistPanelOrder();
});
dashboardBoard?.addEventListener('dragend', () => {
  draggedPanel?.classList.remove('is-dragging');
  dashboardBoard.querySelectorAll('.is-drop-target').forEach(panel => panel.classList.remove('is-drop-target'));
  draggedPanel = null;
});

const renderClock = () => {
  const now = new Date();
  const time = document.querySelector('#local-time');
  const date = document.querySelector('#local-date');
  const remaining = document.querySelector('#time-left-day');
  if (!time || !date || !remaining) return;
  time.textContent = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit', second: '2-digit' }).format(now);
  time.dateTime = now.toISOString();
  date.textContent = new Intl.DateTimeFormat(undefined, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric', timeZoneName: 'short' }).format(now);
  const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  remaining.textContent = formatRemaining(midnight.getTime() - now.getTime());
};
const normalizeDegrees = value => ((value % 360) + 360) % 360;
const solarEventForUtcDate = (utcDate, latitude, longitude, sunrise) => {
  const radians = degrees => degrees * Math.PI / 180;
  const day = Math.floor((Date.UTC(utcDate.getUTCFullYear(), utcDate.getUTCMonth(), utcDate.getUTCDate()) - Date.UTC(utcDate.getUTCFullYear(), 0, 0)) / 86400000);
  const longitudeHour = longitude / 15;
  const approximate = day + ((sunrise ? 6 : 18) - longitudeHour) / 24;
  const meanAnomaly = 0.9856 * approximate - 3.289;
  let trueLongitude = normalizeDegrees(meanAnomaly + 1.916 * Math.sin(radians(meanAnomaly)) + 0.020 * Math.sin(2 * radians(meanAnomaly)) + 282.634);
  let rightAscension = normalizeDegrees(Math.atan(0.91764 * Math.tan(radians(trueLongitude))) * 180 / Math.PI);
  rightAscension += Math.floor(trueLongitude / 90) * 90 - Math.floor(rightAscension / 90) * 90;
  rightAscension /= 15;
  const sinDeclination = 0.39782 * Math.sin(radians(trueLongitude));
  const cosDeclination = Math.cos(Math.asin(sinDeclination));
  const cosHourAngle = (Math.cos(radians(90.833)) - sinDeclination * Math.sin(radians(latitude))) / (cosDeclination * Math.cos(radians(latitude)));
  if (cosHourAngle > 1) return { kind: 'polar-night' };
  if (cosHourAngle < -1) return { kind: 'polar-day' };
  const hourAngle = (sunrise ? 360 - Math.acos(cosHourAngle) * 180 / Math.PI : Math.acos(cosHourAngle) * 180 / Math.PI) / 15;
  const localMeanTime = hourAngle + rightAscension - 0.06571 * approximate - 6.622;
  const utcHour = ((localMeanTime - longitudeHour) % 24 + 24) % 24;
  return { time: new Date(Date.UTC(utcDate.getUTCFullYear(), utcDate.getUTCMonth(), utcDate.getUTCDate()) + utcHour * 3600000) };
};
const findLocalSunTimes = (date, latitude, longitude) => {
  const target = `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;
  const events = { sunrise: [], sunset: [] };
  let polarDay = false, polarNight = false;
  for (let offset = -1; offset <= 1; offset++) {
    const base = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate() + offset));
    for (const [name, isRise] of [['sunrise', true], ['sunset', false]]) {
      const event = solarEventForUtcDate(base, latitude, longitude, isRise);
      if (event.kind === 'polar-day') polarDay = true;
      else if (event.kind === 'polar-night') polarNight = true;
      else {
        const local = event.time;
        const localKey = `${local.getFullYear()}-${local.getMonth()}-${local.getDate()}`;
        if (localKey === target) events[name].push(local);
      }
    }
  }
  return { sunrise: events.sunrise.sort((a, b) => a - b)[0] || null, sunset: events.sunset.sort((a, b) => b - a)[0] || null, polarDay, polarNight };
};
const updateDaylight = () => {
  const value = document.querySelector('#daylight-value');
  const status = document.querySelector('#location-status');
  if (!value || !status) return;
  if (!daylightLocation) { value.textContent = 'Location needed'; return; }
  const now = new Date();
  const sun = findLocalSunTimes(now, daylightLocation.latitude, daylightLocation.longitude);
  if (sun.polarDay && !sun.sunset) { value.textContent = 'Daylight all day'; status.textContent = 'The sun stays above the horizon here today.'; return; }
  if (sun.polarNight && !sun.sunrise) { value.textContent = 'No daylight today'; status.textContent = 'The sun stays below the horizon here today.'; return; }
  if (!sun.sunrise || !sun.sunset) { value.textContent = 'Daylight unavailable'; status.textContent = 'Could not calculate today’s sun times for this location.'; return; }
  const formatter = new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' });
  const daylightLength = sun.sunset.getTime() - sun.sunrise.getTime();
  const dayHours = Math.floor(daylightLength / 3600000), dayMinutes = Math.floor((daylightLength % 3600000) / 60000);
  if (now < sun.sunrise) value.textContent = `Sunrise in ${formatRemaining(sun.sunrise - now)}`;
  else if (now < sun.sunset) value.textContent = `${formatRemaining(sun.sunset - now)} remaining`;
  else value.textContent = 'No daylight left today';
  status.textContent = `Sunrise ${formatter.format(sun.sunrise)} · Sunset ${formatter.format(sun.sunset)} · ${dayHours}h ${dayMinutes}m of daylight today.`;
};
renderClock(); setInterval(() => { renderClock(); updateDaylight(); }, 1000);
document.querySelector('#use-location')?.addEventListener('click', () => {
  const status = document.querySelector('#location-status');
  const value = document.querySelector('#daylight-value');
  if (!navigator.geolocation) { value.textContent = 'Location unavailable'; status.textContent = 'This browser does not provide location access. Your clock and day countdown still use local time.'; return; }
  value.textContent = 'Finding daylight…'; status.textContent = 'Allow location access when your browser asks. Coordinates are used only in this tab.';
  navigator.geolocation.getCurrentPosition(position => {
    daylightLocation = { latitude: position.coords.latitude, longitude: position.coords.longitude };
    updateDaylight();
  }, error => {
    value.textContent = 'Location needed';
    status.textContent = error.code === error.PERMISSION_DENIED
      ? 'Location permission was denied. Allow it in your browser settings to see daylight; your local clock still works.'
      : 'Could not get your location. Check your connection or browser permissions and try again.';
  }, { enableHighAccuracy: false, timeout: 12000, maximumAge: 300000 });
});

setInterval(() => {
  setLocalDateMax();
  if (!dashboardUid) return;
  renderMyAge();
}, 60000);

onAuthStateChanged(auth, user => {
  signedInUser = user;
  if (accountButton) accountButton.textContent = user ? 'Account' : 'Sign in';
  document.querySelectorAll('.account-link').forEach(link => { link.textContent = user ? 'Account' : 'Sign in'; });
  renderHome(user);
  renderDashboard(user);
  if (emailDialog?.open && user) {
    const hasPassword = user.providerData.some(provider => provider.providerId === 'password');
    setAuthView(hasPassword ? 'signed-in' : 'set-password');
    const signedInAs = document.querySelector('#signed-in-as');
    if (hasPassword && signedInAs) signedInAs.textContent = `Signed in as ${user.email}.`;
  }
  if (dailyContent) showDailyPage(user);
});

const pages = [...document.querySelectorAll('.article-page')];
if (pages.length) {
  let currentPage = 0;
  const indicator = document.querySelector('#page-indicator');
  const prev = document.querySelector('#prev-page'), next = document.querySelector('#next-page');
  const setCurrentPage = index => {
    currentPage = Math.max(0, Math.min(pages.length - 1, index));
    indicator.textContent = `Page ${currentPage + 1} of ${pages.length}`;
    prev.disabled = currentPage === 0; next.disabled = currentPage === pages.length - 1;
  };
  const showPage = index => {
    const target = Math.max(0, Math.min(pages.length - 1, index));
    setCurrentPage(target);
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    pages[target].scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  };
  const updatePageFromScroll = () => {
    const marker = Math.min(window.innerHeight * 0.38, 320);
    let closestIndex = 0, closestDistance = Infinity;
    pages.forEach((page, index) => {
      const rect = page.getBoundingClientRect();
      if (rect.top <= marker && rect.bottom > marker) { closestIndex = index; closestDistance = 0; return; }
      if (closestDistance !== 0) {
        const distance = Math.min(Math.abs(rect.top - marker), Math.abs(rect.bottom - marker));
        if (distance < closestDistance) { closestIndex = index; closestDistance = distance; }
      }
    });
    setCurrentPage(closestIndex);
  };
  let scrollFrame = 0;
  window.addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = window.requestAnimationFrame(() => { scrollFrame = 0; updatePageFromScroll(); });
  }, { passive: true });
  prev.addEventListener('click', () => showPage(currentPage - 1));
  next.addEventListener('click', () => showPage(currentPage + 1));
  document.addEventListener('keydown', event => {
    if (event.altKey && event.key === 'ArrowRight') showPage(currentPage + 1);
    if (event.altKey && event.key === 'ArrowLeft') showPage(currentPage - 1);
  });
  setCurrentPage(0);
}
