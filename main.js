// ===================== DATABASE (localStorage) =====================
const DB = {
  get: (key) => { try { return JSON.parse(localStorage.getItem('rwe_' + key) || 'null'); } catch(e) { return null; } },
  set: (key, val) => { localStorage.setItem('rwe_' + key, JSON.stringify(val)); },

  getAllBookings: () => DB.get('bookings') || [],

  // FIX 2: filter bookings by userId so each account sees only its own
  getBookings: (userId) => {
    if (!userId) return [];
    return DB.getAllBookings().filter(b => b.userId === userId);
  },

  saveBooking: (b) => {
    const arr = DB.getAllBookings();
    arr.unshift(b);
    DB.set('bookings', arr);
  },

  cancelBooking: (pnr, userId) => {
    let cancelled = null;
    const arr = DB.getAllBookings().map(b => {
      if (b.pnr === pnr && b.userId === userId) {
        cancelled = { ...b, status: 'cancelled', cancelledAt: new Date().toISOString() };
        return cancelled;
      }
      return b;
    });
    DB.set('bookings', arr);
    return cancelled;
  }
};

// ===================== AUTH DATABASE =====================
const AuthDB = {
  getUsers:       ()      => { try { return JSON.parse(localStorage.getItem('rwe_users') || '[]'); } catch(e) { return []; } },
  saveUsers:      (u)     => localStorage.setItem('rwe_users', JSON.stringify(u)),
  getSession:     ()      => { try { return JSON.parse(localStorage.getItem('rwe_session') || 'null'); } catch(e) { return null; } },
  saveSession:    (u)     => localStorage.setItem('rwe_session', JSON.stringify(u)),
  clearSession:   ()      => localStorage.removeItem('rwe_session'),
  findByEmail:    (email) => AuthDB.getUsers().find(u => u.email.toLowerCase() === email.toLowerCase()),
  verifyPassword: (pw, hash) => simpleHash(pw) === hash,
  createUser: (data) => {
    const users = AuthDB.getUsers();
    const user = {
      user_id:       'USR' + Date.now(),
      first_name:    data.firstName,
      last_name:     data.lastName,
      full_name:     data.firstName + ' ' + data.lastName,
      email:         data.email.toLowerCase(),
      phone:         data.phone,
      password_hash: simpleHash(data.password),
      created_at:    new Date().toISOString()
    };
    users.push(user);
    AuthDB.saveUsers(users);
    return user;
  }
};

function simpleHash(str) {
  let h = 5381;
  for (let i = 0; i < str.length; i++) { h = ((h << 5) + h) + str.charCodeAt(i); h |= 0; }
  return 'h_' + Math.abs(h).toString(36) + '_' + str.length;
}

// ===================== TRAIN DATA =====================
const TRAINS_DB = [
  { id:'T001', name:'Rajdhani Express', number:'12301', from:'New Delhi', to:'Mumbai Central', dep:'16:55', arr:'08:15+1', duration:'15h 20m', days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], type:['superfast','daily'], classes:[ {code:'1A',name:'AC 1st',price:4560,avail:12}, {code:'2A',name:'AC 2nd',price:2350,avail:45}, {code:'3A',name:'AC 3rd',price:1680,avail:88} ] },
  { id:'T002', name:'Shatabdi Express', number:'12002', from:'New Delhi', to:'Agra', dep:'06:15', arr:'08:10', duration:'1h 55m', days:['Mon','Tue','Wed','Thu','Fri','Sat'], type:['superfast'], classes:[ {code:'CC',name:'Chair Car',price:540,avail:34}, {code:'EC',name:'Exec Chair',price:1080,avail:10} ] },
  { id:'T003', name:'Duronto Express', number:'12213', from:'Mumbai Central', to:'Kolkata Howrah', dep:'23:05', arr:'06:30+2', duration:'31h 25m', days:['Mon','Thu','Sun'], type:['superfast'], classes:[ {code:'1A',name:'AC 1st',price:5200,avail:6}, {code:'2A',name:'AC 2nd',price:2800,avail:30}, {code:'3A',name:'AC 3rd',price:1950,avail:62}, {code:'SL',name:'Sleeper',price:720,avail:220} ] },
  { id:'T004', name:'Kerala Express', number:'12625', from:'New Delhi', to:'Kochi', dep:'11:35', arr:'15:20+1', duration:'27h 45m', days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], type:['express','daily'], classes:[ {code:'2A',name:'AC 2nd',price:2100,avail:28}, {code:'3A',name:'AC 3rd',price:1450,avail:90}, {code:'SL',name:'Sleeper',price:560,avail:180}, {code:'GN',name:'General',price:290,avail:500} ] },
  { id:'T005', name:'Vande Bharat', number:'22436', from:'New Delhi', to:'Varanasi', dep:'06:00', arr:'14:00', duration:'8h 00m', days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], type:['superfast','daily'], classes:[ {code:'EC',name:'Exec Chair',price:2280,avail:22}, {code:'CC',name:'Chair Car',price:1380,avail:140} ] },
  { id:'T006', name:'Mysore Express', number:'12627', from:'Bangalore City', to:'Chennai Central', dep:'22:00', arr:'06:00+1', duration:'8h 00m', days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], type:['express','daily'], classes:[ {code:'1A',name:'AC 1st',price:2100,avail:8}, {code:'2A',name:'AC 2nd',price:1200,avail:40}, {code:'3A',name:'AC 3rd',price:850,avail:75}, {code:'SL',name:'Sleeper',price:280,avail:250} ] },
  { id:'T007', name:'Garib Rath Express', number:'12203', from:'Mumbai Central', to:'Ahmedabad', dep:'13:30', arr:'21:00', duration:'7h 30m', days:['Mon','Wed','Fri','Sun'], type:['express'], classes:[ {code:'3A',name:'AC 3rd',price:540,avail:120}, {code:'SL',name:'Sleeper',price:195,avail:300} ] },
  { id:'T008', name:'Tejas Express', number:'82501', from:'Ahmedabad', to:'Mumbai Central', dep:'07:10', arr:'14:25', duration:'7h 15m', days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], type:['superfast','daily'], classes:[ {code:'EC',name:'Exec Chair',price:1865,avail:18}, {code:'CC',name:'Chair Car',price:1135,avail:82} ] },
  { id:'T009', name:'Howrah Rajdhani', number:'12305', from:'Kolkata Howrah', to:'New Delhi', dep:'14:05', arr:'10:10+1', duration:'20h 05m', days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], type:['superfast','daily'], classes:[ {code:'1A',name:'AC 1st',price:4850,avail:9}, {code:'2A',name:'AC 2nd',price:2520,avail:38}, {code:'3A',name:'AC 3rd',price:1760,avail:72} ] },
  { id:'T010', name:'Golden Temple Mail', number:'12903', from:'Amritsar', to:'Mumbai Central', dep:'21:20', arr:'06:55+2', duration:'33h 35m', days:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], type:['express','daily'], classes:[ {code:'2A',name:'AC 2nd',price:1980,avail:42}, {code:'3A',name:'AC 3rd',price:1290,avail:95}, {code:'SL',name:'Sleeper',price:510,avail:200}, {code:'GN',name:'General',price:240,avail:800} ] },
];

// ===================== STATE =====================
let state = {
  searchFrom:'', searchTo:'', searchDate:'', searchPax:1,
  filteredTrains: [], selectedTrain: null, selectedClass: null,
  passengerCount: 1, currentPage:'home',
  bookingInProgress: false   // FIX 1: duplicate ticket guard
};

let confirmPendingPNR = null;
let currentUser = null;

// ===================== INIT =====================
document.addEventListener('DOMContentLoaded', () => {
  const today = new Date();
  const yyyy  = today.getFullYear();
  const mm    = String(today.getMonth()+1).padStart(2,'0');
  const dd    = String(today.getDate()).padStart(2,'0');
  document.getElementById('journey-date').value = `${yyyy}-${mm}-${dd}`;
  document.getElementById('journey-date').min   = `${yyyy}-${mm}-${dd}`;

  const session = AuthDB.getSession();
  if (session) { currentUser = session; applyLoggedInNav(session); }

  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === e.currentTarget) closeModal();
  });
});

// ===================== NAVIGATION =====================
function showPage(page) {
  if (page === 'auth-login')    { _rawShowPage('auth-login');    switchAuthTab('login');    return; }
  if (page === 'auth-register') { _rawShowPage('auth-login');    switchAuthTab('register'); return; }
  if (page === 'bookings' && !currentUser) {
    _rawShowPage('auth-login');
    switchAuthTab('login');
    showToast('Please login to view your bookings', 'error');
    return;
  }
  _rawShowPage(page);
}

function _rawShowPage(page) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  document.getElementById('page-' + page).classList.add('active');
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
  state.currentPage = page;
  if (page === 'bookings') { loadBookings(); }
  window.scrollTo(0, 0);
}

function requireLogin(page) {
  if (!currentUser) { showPage('auth-login'); showToast('Please login first', 'error'); return; }
  _rawShowPage(page);
}

// ===================== AUTH FUNCTIONS =====================
function applyLoggedInNav(user) {
  const initials = (user.first_name[0] + (user.last_name?.[0] || '')).toUpperCase();
  document.getElementById('nav-avatar').textContent = initials;
  document.getElementById('nav-name').textContent   = user.first_name;
  document.getElementById('nav-guest').style.display  = 'none';
  document.getElementById('nav-logged').style.display = 'flex';
}

function switchAuthTab(tab) {
  document.getElementById('tab-login').classList.toggle('active',    tab === 'login');
  document.getElementById('tab-register').classList.toggle('active', tab === 'register');
  document.getElementById('section-login').classList.toggle('active',    tab === 'login');
  document.getElementById('section-register').classList.toggle('active', tab === 'register');
  document.querySelectorAll('.field-error').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('.field input').forEach(e => e.classList.remove('error'));
}

function doLogin() {
  document.querySelectorAll('.field-error').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('.field input').forEach(e => e.classList.remove('error'));
  const email    = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value;
  let valid = true;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showFieldError('err-login-email','login-email'); valid=false; }
  if (!password) { showFieldError('err-login-password','login-password'); valid=false; }
  if (!valid) return;
  const user = AuthDB.findByEmail(email);
  if (!user) { showFieldError('err-login-email','login-email','No account found with this email.'); return; }
  if (!AuthDB.verifyPassword(password, user.password_hash)) { showFieldError('err-login-password','login-password','Incorrect password.'); return; }
  if (document.getElementById('remember-me').checked) AuthDB.saveSession(user);
  currentUser = user;
  applyLoggedInNav(user);
  showToast('Welcome back, ' + user.first_name + '!', 'success');
  _rawShowPage('home');
}

function doRegister() {
  document.querySelectorAll('.field-error').forEach(e => e.classList.remove('show'));
  document.querySelectorAll('.field input').forEach(e => e.classList.remove('error'));
  const firstName = document.getElementById('reg-first').value.trim();
  const lastName  = document.getElementById('reg-last').value.trim();
  const email     = document.getElementById('reg-email').value.trim();
  const phone     = document.getElementById('reg-phone').value.trim();
  const password  = document.getElementById('reg-password').value;
  const confirm   = document.getElementById('reg-confirm').value;
  let valid = true;
  if (!firstName) { showFieldError('err-reg-first','reg-first'); valid=false; }
  if (!lastName)  { showFieldError('err-reg-last','reg-last'); valid=false; }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showFieldError('err-reg-email','reg-email'); valid=false; }
  if (!/^[+]?[\d\s\-()+]{10,15}$/.test(phone)) { showFieldError('err-reg-phone','reg-phone'); valid=false; }
  if (password.length < 8) { showFieldError('err-reg-password','reg-password'); valid=false; }
  if (password !== confirm) { showFieldError('err-reg-confirm','reg-confirm'); valid=false; }
  if (!valid) return;
  if (AuthDB.findByEmail(email)) { showFieldError('err-reg-email','reg-email','Account already exists with this email.'); return; }
  const user = AuthDB.createUser({ firstName, lastName, email, phone, password });
  AuthDB.saveSession(user);
  currentUser = user;
  applyLoggedInNav(user);
  showToast('Account created! Welcome, ' + firstName + '!', 'success');
  _rawShowPage('home');
}

function logout() {
  AuthDB.clearSession();
  currentUser = null;
  document.getElementById('nav-guest').style.display  = 'inline-flex';
  document.getElementById('nav-logged').style.display = 'none';
  showToast('Logged out successfully.', 'success');
  _rawShowPage('home');
}

function showForgot() {
  const email = document.getElementById('login-email').value.trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showFieldError('err-login-email','login-email','Enter your email above first.'); return; }
  showToast('Password reset link sent to ' + email, 'success');
}

function checkStrength(pw) {
  let s=0;
  if(pw.length>=8) s++; if(pw.length>=12) s++;
  if(/[A-Z]/.test(pw)) s++; if(/[0-9]/.test(pw)) s++; if(/[^A-Za-z0-9]/.test(pw)) s++;
  const cs=[{w:'0%',bg:'#e05252',t:'Too short'},{w:'25%',bg:'#e05252',t:'Weak'},{w:'50%',bg:'#d4a853',t:'Fair'},{w:'75%',bg:'#4a9eff',t:'Good'},{w:'100%',bg:'#4caf7d',t:'Strong'}];
  const c=cs[Math.min(s,4)];
  document.getElementById('pw-fill').style.width=c.w;
  document.getElementById('pw-fill').style.background=c.bg;
  document.getElementById('pw-label').textContent=c.t;
  document.getElementById('pw-label').style.color=c.bg;
}

function togglePw(id, btn) {
  const el=document.getElementById(id);
  el.type = el.type==='password' ? 'text' : 'password';
  btn.textContent = el.type==='password' ? '👁' : '🙈';
}

function showFieldError(errId, inputId, msg) {
  const e=document.getElementById(errId);
  const i=document.getElementById(inputId);
  if(msg) e.textContent=msg;
  e.classList.add('show');
  i.classList.add('error');
}

// ===================== SEARCH =====================
function swapStations() {
  const f=document.getElementById('from-station');
  const t=document.getElementById('to-station');
  [f.value,t.value]=[t.value,f.value];
}

function searchTrains() {
  const from=document.getElementById('from-station').value.trim();
  const to=document.getElementById('to-station').value.trim();
  const date=document.getElementById('journey-date').value;
  const pax=parseInt(document.getElementById('passengers').value);
  if (!from) { showToast('Please enter departure station','error'); return; }
  if (!to)   { showToast('Please enter destination station','error'); return; }
  if (from.toLowerCase()===to.toLowerCase()) { showToast('From and To stations cannot be same','error'); return; }
  if (!date) { showToast('Please select a journey date','error'); return; }
  state.searchFrom=from; state.searchTo=to; state.searchDate=date; state.searchPax=pax;
  const match=(station,query)=>station.toLowerCase().includes(query.toLowerCase().split(' ')[0]);
  let results=TRAINS_DB.filter(t=>match(t.from,from)&&match(t.to,to));
  if (results.length===0) { results=TRAINS_DB.slice(0,6); showToast('No exact route found – showing popular trains','error'); }
  state.filteredTrains=results;
  const dayName=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][new Date(date).getDay()];
  document.getElementById('trains-heading').textContent=`Trains: ${from} → ${to}`;
  document.getElementById('trains-subheading').textContent=`${results.length} train(s) found · ${formatDate(date)} · ${pax} Passenger(s)`;
  document.getElementById('nav-trains').style.display='inline-block';
  renderTrains(results,dayName);
  showPage('trains');
}

function formatDate(d) {
  if (!d) return '';
  return new Date(d+'T00:00:00').toLocaleDateString('en-IN',{weekday:'long',year:'numeric',month:'long',day:'numeric'});
}

function renderTrains(trains, dayFilter) {
  const container=document.getElementById('trains-list');
  if (trains.length===0) { container.innerHTML=`<div class="empty-state"><div class="icon">🚂</div><h3>No trains found</h3><p>Try different stations or travel date</p></div>`; return; }
  container.innerHTML=trains.map(t=>`
    <div class="train-card" id="card-${t.id}">
      <div class="train-top">
        <div>
          <div class="train-name">${t.name}</div>
          <div class="train-number">#${t.number}</div>
          <div class="train-badges">${t.type.map(type=>`<span class="badge badge-${type}">${type}</span>`).join('')}</div>
        </div>
        <div style="text-align:right;font-size:0.78rem;color:var(--text-muted)">Runs: ${t.days.join(', ')}</div>
      </div>
      <div class="train-route">
        <div class="station-info"><div class="station-time">${t.dep}</div><div class="station-name">${t.from}</div></div>
        <div class="route-middle"><div class="route-line"></div><div class="route-duration">⏱ ${t.duration}</div></div>
        <div class="station-info" style="text-align:right"><div class="station-time">${t.arr}</div><div class="station-name">${t.to}</div></div>
      </div>
      <div class="train-footer">
        <div class="train-classes">
          ${t.classes.map(c=>`
            <div class="class-pill" id="pill-${t.id}-${c.code}" onclick="selectClass('${t.id}','${c.code}')">
              <div class="class-name">${c.code}</div>
              <div class="class-price">₹${c.price.toLocaleString('en-IN')}</div>
              <div class="class-avail ${c.avail<20?'low':''}">${c.avail<1?'Waitlist':c.avail+' seats'}</div>
            </div>`).join('')}
        </div>
        <button class="book-btn" onclick="proceedToBook('${t.id}')">Book Now →</button>
      </div>
    </div>`).join('');
}

function filterTrains(filter, btn) {
  document.querySelectorAll('.filter-chip').forEach(c=>c.classList.remove('active'));
  btn.classList.add('active');
  const trains=state.filteredTrains;
  if (filter==='all')       { renderTrains(trains,'all'); return; }
  if (filter==='morning')   { renderTrains(trains.filter(t=>{const h=parseInt(t.dep.split(':')[0]);return h>=5&&h<12;}),'all'); return; }
  if (filter==='afternoon') { renderTrains(trains.filter(t=>{const h=parseInt(t.dep.split(':')[0]);return h>=12&&h<18;}),'all'); return; }
  if (filter==='evening')   { renderTrains(trains.filter(t=>{const h=parseInt(t.dep.split(':')[0]);return h>=18;}),'all'); return; }
  if (filter==='ac')        { renderTrains(trains.filter(t=>t.classes.some(c=>['1A','2A','3A','EC','CC'].includes(c.code))),'all'); return; }
}

function selectClass(trainId, classCode) {
  const train=TRAINS_DB.find(t=>t.id===trainId);
  if (!train) return;
  train.classes.forEach(c=>{const pill=document.getElementById(`pill-${trainId}-${c.code}`);if(pill)pill.classList.remove('selected');});
  const pill=document.getElementById(`pill-${trainId}-${classCode}`);
  if (pill) pill.classList.add('selected');
  state.selectedTrain=train;
  state.selectedClass=train.classes.find(c=>c.code===classCode);
}

function proceedToBook(trainId) {
  const train=TRAINS_DB.find(t=>t.id===trainId);
  if (!train) return;
  if (!state.selectedClass||state.selectedTrain?.id!==trainId) {
    state.selectedTrain=train;
    state.selectedClass=train.classes[0];
    const pill=document.getElementById(`pill-${trainId}-${train.classes[0].code}`);
    if (pill) { train.classes.forEach(c=>{const p=document.getElementById(`pill-${trainId}-${c.code}`);if(p)p.classList.remove('selected');}); pill.classList.add('selected'); }
  }
  // FIX 1: reset guard each time a fresh booking begins
  state.bookingInProgress = false;
  setupBookingPage();
  showPage('booking');
}

// ===================== BOOKING PAGE =====================
function setupBookingPage() {
  const train=state.selectedTrain, cls=state.selectedClass, pax=state.searchPax;
  state.passengerCount=pax;
  document.getElementById('sum-train-name').textContent=train.name;
  document.getElementById('sum-route').textContent=`${train.from} → ${train.to}`;
  document.getElementById('sum-class').textContent=`${cls.name} (${cls.code})`;
  document.getElementById('sum-date').textContent=formatDate(state.searchDate);
  document.getElementById('sum-pax').textContent=pax;
  const container=document.getElementById('passengers-forms');
  container.innerHTML='';
  for(let i=1;i<=pax;i++) addPassengerForm(i);
  document.getElementById('add-pax-btn').style.display=pax>=6?'none':'block';
  updatePricing();
}

function addPassengerForm(num) {
  const container=document.getElementById('passengers-forms');
  const div=document.createElement('div');
  div.className='passenger-card'; div.id=`pax-form-${num}`;
  div.innerHTML=`
    ${num>1?`<button class="remove-pax" onclick="removePassenger(${num})">✕</button>`:''}
    <div style="font-size:0.8rem;font-weight:700;color:var(--gold);margin-bottom:12px;text-transform:uppercase;letter-spacing:0.05em">Passenger ${num}</div>
    <div class="form-row">
      <div class="form-group"><label>Full Name</label><input type="text" class="pax-name" placeholder="As in ID proof"/></div>
      <div class="form-group"><label>Age</label><input type="number" class="pax-age" min="1" max="120" placeholder="25"/></div>
    </div>
    <div class="form-row">
      <div class="form-group"><label>Gender</label><select class="pax-gender"><option value="">Select</option><option>Male</option><option>Female</option><option>Other</option></select></div>
      <div class="form-group"><label>Berth Preference</label><select class="pax-berth"><option value="">No Preference</option><option>Lower</option><option>Middle</option><option>Upper</option><option>Side Lower</option><option>Side Upper</option></select></div>
    </div>`;
  container.appendChild(div);
}

function addPassenger() {
  state.passengerCount++;
  addPassengerForm(state.passengerCount);
  updatePricing();
  if(state.passengerCount>=6) document.getElementById('add-pax-btn').style.display='none';
}

function removePassenger(num) {
  document.getElementById(`pax-form-${num}`)?.remove();
  state.passengerCount--;
  updatePricing();
  document.getElementById('add-pax-btn').style.display='block';
}

function updatePricing() {
  const cls=state.selectedClass;
  const paxCount=document.querySelectorAll('.passenger-card').length;
  const base=cls.price*paxCount, fee=30*paxCount, gst=Math.round(base*0.05), total=base+fee+gst;
  document.getElementById('sum-base').textContent=`₹${base.toLocaleString('en-IN')}`;
  document.getElementById('sum-fee').textContent=`₹${fee.toLocaleString('en-IN')}`;
  document.getElementById('sum-gst').textContent=`₹${gst.toLocaleString('en-IN')}`;
  document.getElementById('sum-total').textContent=`₹${total.toLocaleString('en-IN')}`;
}

// ===================== CONFIRM BOOKING =====================
function confirmBooking() {
  // FIX 1: block if a booking is already being processed
  if (state.bookingInProgress) return;

  const passengers=[], forms=document.querySelectorAll('.passenger-card');
  let valid=true;
  forms.forEach(form=>{
    const name=form.querySelector('.pax-name').value.trim();
    const age=form.querySelector('.pax-age').value.trim();
    const gender=form.querySelector('.pax-gender').value;
    if(!name||!age||!gender){valid=false;return;}
    passengers.push({name,age,gender,berth:form.querySelector('.pax-berth').value||'No Preference'});
  });
  if(!valid){showToast('Please fill all passenger details','error');return;}
  const email=document.getElementById('contact-email').value.trim();
  const phone=document.getElementById('contact-phone').value.trim();
  if(!email||!phone){showToast('Please enter contact details','error');return;}

  // FIX 1: lock immediately — disable button and set flag
  state.bookingInProgress = true;
  const payBtn=document.querySelector('.pay-btn');
  if(payBtn){payBtn.disabled=true;payBtn.textContent='⏳ Processing...';}

  const train=state.selectedTrain, cls=state.selectedClass;
  const paxCount=passengers.length;
  const base=cls.price*paxCount, fee=30*paxCount, gst=Math.round(base*0.05), total=base+fee+gst;
  const pnr='PNR'+Math.floor(1000000000+Math.random()*9000000000);

  const booking={
    pnr, status:'confirmed',
    // FIX 2: tag every booking with the logged-in user's id
    userId: currentUser ? currentUser.user_id : 'guest',
    train:{id:train.id,name:train.name,number:train.number,from:train.from,to:train.to,dep:train.dep,arr:train.arr,duration:train.duration},
    cls:{code:cls.code,name:cls.name},
    date:state.searchDate,
    passengers, contact:{email,phone},
    fare:{base,fee,gst,total},
    bookedAt:new Date().toISOString()
  };

  DB.saveBooking(booking);

  document.getElementById('modal-icon').textContent='🎉';
  document.getElementById('modal-title').textContent='Booking Confirmed!';
  document.getElementById('modal-message').textContent=`Your journey on ${train.name} from ${train.from} to ${train.to} has been booked. Confirmation sent to ${email}.`;
  document.getElementById('modal-pnr-box').style.display='block';
  document.getElementById('modal-pnr').textContent=pnr;
  document.getElementById('modal-buttons').innerHTML=`
    <button class="modal-btn" onclick="closeModal(); showPage('bookings')">View Booking</button>
    <button class="modal-btn secondary" onclick="closeModal(); showPage('home')">Book Another</button>`;
  document.getElementById('modal-overlay').classList.add('open');
}

// ===================== MY BOOKINGS =====================
function loadBookings() {
  // FIX 2: only show bookings owned by the logged-in user
  const bookings = currentUser ? DB.getBookings(currentUser.user_id) : [];
  const container=document.getElementById('bookings-list');
  if(bookings.length===0){
    container.innerHTML=`<div class="empty-state"><div class="icon">🎫</div><h3>No bookings yet</h3><p>Your confirmed tickets will appear here</p></div>`;
    return;
  }
  container.innerHTML=bookings.map(b=>`
    <div class="booking-ticket">
      <div class="ticket-header">
        <div>
          <div class="ticket-pnr">${b.pnr}</div>
          <div style="font-size:0.78rem;color:var(--text-muted);margin-top:2px">${b.train.name} · #${b.train.number}</div>
        </div>
        <span class="ticket-status status-${b.status}">${b.status}</span>
      </div>
      <div class="ticket-body">
        <div class="ticket-route">
          <div><div class="ticket-city">${b.train.from}</div><div class="ticket-time">${b.train.dep}</div></div>
          <div class="ticket-arrow"></div>
          <div style="text-align:center;flex:0"><div style="font-size:0.75rem;color:var(--text-muted)">${b.train.duration}</div></div>
          <div class="ticket-arrow"></div>
          <div style="text-align:right"><div class="ticket-city">${b.train.to}</div><div class="ticket-time">${b.train.arr}</div></div>
        </div>
        <div class="ticket-details">
          <div class="ticket-detail"><span>Date</span><span>${formatDate(b.date)}</span></div>
          <div class="ticket-detail"><span>Class</span><span>${b.cls.name} (${b.cls.code})</span></div>
          <div class="ticket-detail"><span>Passengers</span><span>${b.passengers.length}</span></div>
          <div class="ticket-detail"><span>Total Paid</span><span style="color:var(--gold);font-weight:700">₹${b.fare.total.toLocaleString('en-IN')}</span></div>
        </div>
        <div style="margin-top:16px;font-size:0.82rem;color:var(--text-muted)">
          Passengers: ${b.passengers.map(p=>`${p.name} (${p.age}, ${p.gender})`).join(' · ')}
        </div>
        ${b.status==='cancelled'&&b.cancelledAt?`<div style="margin-top:10px;font-size:0.8rem;color:var(--red)">✕ Cancelled on ${new Date(b.cancelledAt).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</div>`:''}
      </div>
      <div class="ticket-actions">
        ${b.status==='confirmed'
          ?`<button class="action-btn danger" onclick="openCancelModal('${b.pnr}')">Cancel Booking</button>`
          :`<button class="action-btn" disabled style="opacity:0.4;cursor:default;">Cancelled</button>`}
        <button class="action-btn primary" onclick="downloadTicket('${b.pnr}')">⬇ Download</button>
      </div>
    </div>`).join('');
}

// ===================== CANCELLATION =====================
function openCancelModal(pnr) {
  confirmPendingPNR=pnr;
  // FIX 2: look up within current user's bookings only
  const booking=currentUser?DB.getBookings(currentUser.user_id).find(b=>b.pnr===pnr):null;
  if(!booking){showToast('Booking not found','error');return;}
  document.getElementById('modal-icon').textContent='⚠️';
  document.getElementById('modal-title').textContent='Cancel Booking?';
  document.getElementById('modal-message').innerHTML=
    `Cancel <strong style="color:var(--gold)">${booking.train.name}</strong> — ${booking.train.from} → ${booking.train.to}<br>
     PNR: <strong>${pnr}</strong><br><br>
     <span style="font-size:0.85em;color:var(--text-muted)">Refund of ₹${booking.fare.total.toLocaleString('en-IN')} within 5–7 business days (10% charge applies).</span>`;
  document.getElementById('modal-pnr-box').style.display='none';
  document.getElementById('modal-buttons').innerHTML=`
    <button class="modal-btn" onclick="executeCancellation()">Yes, Cancel</button>
    <button class="modal-btn secondary" onclick="closeModal()">Keep Booking</button>`;
  document.getElementById('modal-overlay').classList.add('open');
}

function executeCancellation() {
  if(!confirmPendingPNR){closeModal();return;}
  const pnr=confirmPendingPNR;
  // FIX 2: pass userId so only the owner can cancel
  const cancelled=DB.cancelBooking(pnr, currentUser?currentUser.user_id:null);
  if(!cancelled){showToast('Could not cancel. Please try again.','error');closeModal();return;}
  const charge=Math.round(cancelled.fare.total*0.10);
  const refund=cancelled.fare.total-charge;
  const refundDate=new Date(); refundDate.setDate(refundDate.getDate()+7);
  document.getElementById('modal-icon').textContent='✅';
  document.getElementById('modal-title').textContent='Booking Cancelled';
  document.getElementById('modal-message').textContent='Booking cancelled. Refund details are below.';
  document.getElementById('modal-pnr-box').style.display='block';
  document.getElementById('modal-pnr-box').innerHTML=`
    <div style="text-align:left;font-size:0.87rem;">
      <div style="display:flex;justify-content:space-between;margin-bottom:9px;"><span style="color:var(--text-muted)">PNR</span><span style="color:var(--gold);font-weight:700;">${cancelled.pnr}</span></div>
      <div style="display:flex;justify-content:space-between;margin-bottom:9px;"><span style="color:var(--text-muted)">Train</span><span>${cancelled.train.name}</span></div>
      <div style="display:flex;justify-content:space-between;margin-bottom:9px;"><span style="color:var(--text-muted)">Journey Date</span><span>${formatDate(cancelled.date)}</span></div>
      <div style="border-top:1px solid var(--border);margin:10px 0;"></div>
      <div style="display:flex;justify-content:space-between;margin-bottom:9px;"><span style="color:var(--text-muted)">Amount Paid</span><span>₹${cancelled.fare.total.toLocaleString('en-IN')}</span></div>
      <div style="display:flex;justify-content:space-between;margin-bottom:9px;"><span style="color:var(--text-muted)">Cancellation Fee (10%)</span><span style="color:var(--red);">− ₹${charge.toLocaleString('en-IN')}</span></div>
      <div style="border-top:1px solid var(--border);margin:10px 0;"></div>
      <div style="display:flex;justify-content:space-between;margin-bottom:9px;"><span style="font-weight:700;">Refund Amount</span><span style="color:var(--green);font-weight:700;font-size:1.05rem;">₹${refund.toLocaleString('en-IN')}</span></div>
      <div style="display:flex;justify-content:space-between;"><span style="color:var(--text-muted)">Expected by</span><span>${refundDate.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span></div>
    </div>`;
  document.getElementById('modal-buttons').innerHTML=`<button class="modal-btn" onclick="closeModal(); showPage('bookings')">View My Bookings</button>`;
  confirmPendingPNR=null;
  loadBookings();
  showToast('Booking cancelled. Refund initiated.','success');
}

// ===================== DOWNLOAD TICKET =====================
function downloadTicket(pnr) {
  // FIX 2: only find within current user's bookings
  const booking=currentUser?DB.getBookings(currentUser.user_id).find(b=>b.pnr===pnr):null;
  if(!booking) return;
  const content=`
RAILWAY EXPRESS - E-TICKET
===========================
PNR: ${booking.pnr}
Status: ${booking.status.toUpperCase()}

JOURNEY DETAILS
Train: ${booking.train.name} (#${booking.train.number})
From: ${booking.train.from} at ${booking.train.dep}
To:   ${booking.train.to} at ${booking.train.arr}
Date: ${formatDate(booking.date)}
Class: ${booking.cls.name} (${booking.cls.code})
Duration: ${booking.train.duration}

PASSENGERS
${booking.passengers.map((p,i)=>`${i+1}. ${p.name} | Age: ${p.age} | ${p.gender} | Berth: ${p.berth}`).join('\n')}

FARE DETAILS
Base Fare:        ₹${booking.fare.base.toLocaleString('en-IN')}
Reservation Fee:  ₹${booking.fare.fee.toLocaleString('en-IN')}
GST (5%):         ₹${booking.fare.gst.toLocaleString('en-IN')}
TOTAL PAID:       ₹${booking.fare.total.toLocaleString('en-IN')}

Contact: ${booking.contact.email} | ${booking.contact.phone}
Booked on: ${new Date(booking.bookedAt).toLocaleString('en-IN')}
${booking.cancelledAt?`Cancelled on: ${new Date(booking.cancelledAt).toLocaleString('en-IN')}`:''}

===========================
Have a safe journey!
  `.trim();
  const blob=new Blob([content],{type:'text/plain'});
  const a=document.createElement('a');
  a.href=URL.createObjectURL(blob);
  a.download=`ticket-${pnr}.txt`;
  a.click();
  showToast('Ticket downloaded!','success');
}

// ===================== MODAL CLOSE =====================
function closeModal() {
  document.getElementById('modal-overlay').classList.remove('open');
  confirmPendingPNR=null;
}

// ===================== TOAST =====================
function showToast(msg, type='success') {
  const t=document.getElementById('toast');
  t.innerHTML=`${type==='success'?'✅':'❌'} ${msg}`;
  t.className=`show ${type}`;
  setTimeout(()=>{t.className='';},3200);
}
