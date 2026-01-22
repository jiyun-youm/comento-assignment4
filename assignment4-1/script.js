const clockFrame = document.getElementById("clockFrame");
const batteryValueEl = document.getElementById("batteryValue");
const timeTextEl = document.getElementById("timeText");
const timeBoxEl = document.getElementById("timeBox");

const hEl = document.getElementById("h");
const mEl = document.getElementById("m");
const sEl = document.getElementById("s");
const addBtn = document.getElementById("addBtn");

const alarmListEl = document.getElementById("alarmList");
const emptyTextEl = document.getElementById("emptyText");
const hintEl = document.getElementById("hint");
const memoInput = document.getElementById("memo");



let battery = 100;           
let alarms = [];                  
let timerId = null;


function pad2(n) {
  return String(n).padStart(2, "0");
}

function formatDateTime(d) {
  const yyyy = d.getFullYear();
  const mm = pad2(d.getMonth() + 1);
  const dd = pad2(d.getDate());
  const hh = pad2(d.getHours());
  const mi = pad2(d.getMinutes());
  const ss = pad2(d.getSeconds());
  return `${yyyy}-${mm}-${dd} ${hh}:${mi}:${ss}`;
}

function isDead() {
  return battery <= 0;
}

//알람 생성 및 삭제
function renderAlarms() {
  alarmListEl.innerHTML = "";

  if (alarms.length === 0) {
    emptyTextEl.style.display = "block";
    return;
  }
  emptyTextEl.style.display = "none";

  alarms.forEach((a) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span class="alarm-memo">${a.memo || "메모 없음"}</span>
    `;

    const time = document.createElement("div");
    time.className = "time";
    time.textContent = `${pad2(a.h)}:${pad2(a.m)}:${pad2(a.s)}`;

    const actions = document.createElement("div");
    actions.className = "actions";

    const del = document.createElement("button");
    del.className = "del";
    del.type = "button";
    del.textContent = "삭제";
    del.addEventListener("click", () => {
      alarms = alarms.filter(x => x.id !== a.id);
      renderAlarms();
      hintEl.textContent = "알람 삭제";
    });

    actions.appendChild(del);
    li.appendChild(time);
    li.appendChild(actions);

    alarmListEl.appendChild(li);
  });
}


function tick() {
  const now = new Date();
  timeTextEl.textContent = formatDateTime(now);

  if (battery > 0) battery -= 1;
  if (battery < 0) battery = 0;
  batteryValueEl.textContent = battery;

  if (isDead()) {
    clockFrame.classList.add("dead");
    document.documentElement.classList.add("dead-mode");
  }

  const hh = now.getHours();
  const mm = now.getMinutes();
  const ss = now.getSeconds();

  const matched = alarms.find(a => a.h === hh && a.m === mm && a.s === ss);
  if (matched) {
    alert(`알람: ${pad2(matched.h)}:${pad2(matched.m)}:${pad2(matched.s)}`);
    alarms = alarms.filter(x => x.id !== matched.id);
    renderAlarms();
  }
}

function addAlarm() {
  if (isDead()) {
    hintEl.textContent = "배터리가 0%라서 알람 추가 불가";
    return;
  }

  if (alarms.length >= 3) {
    hintEl.textContent = "알람은 최대 3개";
    return;
  }

  const h = Number(hEl.value);
  const m = Number(mEl.value);
  const s = Number(sEl.value);
  const memo = memoInput.value.trim();

  const valid =
    Number.isInteger(h) && Number.isInteger(m) && Number.isInteger(s) &&
    h >= 0 && h <= 23 &&
    m >= 0 && m <= 59 &&
    s >= 0 && s <= 59;

  if (!valid) {
    hintEl.textContent = "양식 틀림";
    return;
  }

  const duplicated = alarms.some(a => a.h === h && a.m === m && a.s === s);
  if (duplicated) {
    hintEl.textContent = "같은 시간 알람 이미 존재";
    return;
  }

  alarms.push({ id: crypto.randomUUID(), h, m, s, memo });
  renderAlarms();
  hintEl.textContent = `알람 추가 완료: ${pad2(h)}:${pad2(m)}:${pad2(s)} \n ${memo} `;

  hEl.value = "";
  mEl.value = "";
  sEl.value = "";
  memoInput.value = "";
}

addBtn.addEventListener("click", addAlarm);

[hEl, mEl, sEl].forEach(el => {
  el.addEventListener("keydown", (e) => {
    if (e.key === "Enter") addAlarm();
  });
});

renderAlarms();
tick();
timerId = setInterval(tick, 1000);
