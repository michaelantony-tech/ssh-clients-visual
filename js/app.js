/* ============================================================
   ssh-clients-visual — interactive diagram logic
   Pure vanilla JS. No dependencies.
   - 8 cumulative steps (each step keeps everything before it)
   - Auto-play every 5 seconds, Reset / Previous / Next
   - Light/dark toggle, copy-commands, keyboard navigation
   - Respects prefers-reduced-motion (no auto-play, movers paused)
   ============================================================ */

"use strict";

var AUTO_PLAY_MS = 5000;

var STEPS = [
  {
    title: "EC2 and Key Pair",
    subtitle: "Leo's shop, its address and its key",
    heading: "1. EC2 and Key Pair — Leo's Shop and Its Key",
    plain:
      "Leo has rented a shop in the cloud. The shop has an address (the public IPv4), " +
      "a staff entrance (port 22), a manager's name (ec2-user), and one special key " +
      "(the .pem file) that only Leo holds. Without that key, nobody gets in — not even Leo.",
    technical:
      "The Amazon Linux EC2 instance is running with a public IPv4 address. SSH listens on " +
      "TCP port 22, the default login user for Amazon Linux is ec2-user, and key.pem is the " +
      "private half of the key pair created at launch. AWS keeps the public half on the " +
      "instance; the .pem is downloaded only once, so store it safely and never share it.",
    commands: [
      "AWS Console -> EC2 -> Launch instance (Amazon Linux)",
      "Key pair: create new -> download key.pem (once only!)",
      "Note the instance Public IPv4 address, e.g. 54.12.34.56"
    ],
    watch:
      "Find the EC2 shop on the right with its PORT 22 staff entrance, and follow the gold " +
      "key travelling from Leo's key.pem file to the door. That key is authentication: " +
      "it proves the visitor is really Leo."
  },
  {
    title: "CMD",
    subtitle: "Windows Command Prompt",
    heading: "2. CMD — Entering with Windows Command Prompt",
    plain:
      "Leo opens Command Prompt on his home computer, walks to the folder where the shop " +
      "key is kept, and knocks on the staff entrance using the shop address and the " +
      "manager's name. The first time, the shop asks \"do you trust this door?\" — Leo types yes.",
    technical:
      "Windows 10/11 includes the OpenSSH client, so CMD can run ssh directly. The -i flag " +
      "points to the identity (private key) file. On first connection SSH shows the host " +
      "key fingerprint; typing yes stores it in known_hosts so future visits are verified " +
      "automatically. Replace PUBLIC-IP with your instance's public IPv4 address.",
    commands: [
      "cd Downloads",
      'ssh -i "key.pem" ec2-user@PUBLIC-IP',
      "First time only, when asked: type yes and press Enter"
    ],
    watch:
      "The CMD window appears in the client area, and the gold envelope — Leo's SSH " +
      "request — starts travelling across the internet toward the shop door."
  },
  {
    title: "Git Bash",
    subtitle: "Same command, Unix style",
    heading: "3. Git Bash — The Same Key, a Unix-Style Doorbell",
    plain:
      "Git Bash is another window on Leo's computer that speaks the Linux language. The " +
      "knock is exactly the same ssh command. If the key looks too exposed, Leo first " +
      "tightens its permissions so only he can read it.",
    technical:
      "Git Bash ships with OpenSSH, so the command is identical to CMD. If you see " +
      "\"WARNING: UNPROTECTED PRIVATE KEY FILE\" or \"Permissions are too open\", run " +
      "chmod 400 key.pem so the key is read-only for its owner; SSH refuses keys that " +
      "other users could read.",
    commands: [
      "cd ~/Downloads",
      "chmod 400 key.pem        (only if a permission error appears)",
      'ssh -i "key.pem" ec2-user@PUBLIC-IP'
    ],
    watch:
      "A second client window joins the first — Leo now has two ways in, both using the " +
      "same key and the same envelope route to the shop."
  },
  {
    title: "MobaXterm",
    subtitle: "Click, tick, connect",
    heading: "4. MobaXterm — Entering by Clicking",
    plain:
      "MobaXterm replaces typing with a form. Leo creates a new SSH session, writes the " +
      "shop address and the manager's name, ticks \"Use private key\", picks his key.pem, " +
      "and clicks Connect. Same door, friendlier handle.",
    technical:
      "In MobaXterm: Session -> SSH, enter the public IPv4 as Remote host, tick Specify " +
      "username and enter ec2-user, then under Advanced SSH settings tick Use private key " +
      "and select the .pem file. MobaXterm reads .pem keys directly — no conversion needed. " +
      "Save the session to reconnect in one click next time.",
    commands: [
      "Session -> SSH",
      "Remote host: PUBLIC-IP",
      "Specify username: ec2-user",
      "Advanced SSH settings -> [x] Use private key -> select key.pem",
      "Click OK / Connect"
    ],
    watch:
      "The MobaXterm card shows the filled form: address, username, the ticked private-key " +
      "box, and the green Connect button."
  },
  {
    title: "PuTTY",
    subtitle: "Convert .pem to .ppk first",
    heading: "5. PuTTY — First Reshape the Key",
    plain:
      "PuTTY is an older, trusted doorman, but it does not accept Leo's key shape. Leo " +
      "first uses PuTTYgen to reshape key.pem into key.ppk — the same key, cut for " +
      "PuTTY's lock — then tells PuTTY the address, port 22, and where the reshaped key is.",
    technical:
      "PuTTY cannot use .pem files directly. Open PuTTYgen, Load key.pem (set the file " +
      "filter to All Files), then Save private key as key.ppk. In PuTTY, set Host Name to " +
      "ec2-user@PUBLIC-IP with port 22 and SSH selected, then go to Connection -> SSH -> " +
      "Auth (Credentials in newer versions) and select key.ppk before clicking Open. " +
      "Accept the host key alert on first connection.",
    commands: [
      "PuTTYgen: Load key.pem -> Save private key -> key.ppk",
      "PuTTY: Host Name = ec2-user@PUBLIC-IP, Port = 22, SSH",
      "Connection -> SSH -> Auth -> select key.ppk",
      "Click Open"
    ],
    watch:
      "The PuTTY card shows the .pem -> .ppk conversion pill at the top — that one extra " +
      "step is the only real difference from the other three clients."
  },
  {
    title: "Security Group",
    subtitle: "The gatekeeper on port 22",
    heading: "6. Security Group — The Gatekeeper",
    plain:
      "Before anyone reaches the shop door, a gatekeeper checks their home address. " +
      "Only Leo's own IP address is on the list for the staff entrance. Everyone else " +
      "is turned away — even with the right key. If Leo's home IP changes, he must " +
      "update the list or he will lock himself out.",
    technical:
      "The EC2 security group is a virtual firewall. The inbound rule SSH / TCP / 22 with " +
      "source My IP (your address as a /32) allows only your current public IP. If your " +
      "ISP changes your IP, connections time out until you edit the rule to the new My IP. " +
      "Avoid opening port 22 to 0.0.0.0/0 (the whole internet) except briefly for testing.",
    commands: [
      "EC2 -> Security Groups -> Inbound rules -> Edit",
      "Type: SSH | Protocol: TCP | Port: 22 | Source: My IP",
      "If your IP changes: edit the rule and choose My IP again"
    ],
    watch:
      "The gate appears between the clients and the shop. The lock patrols it, Leo's " +
      "envelope passes through, and the red cross shows a stranger's IP being blocked."
  },
  {
    title: "Common Errors",
    subtitle: "Five fixes that solve most problems",
    heading: "7. Common Errors — When the Door Won't Open",
    plain:
      "Almost every failed entry is one of five things: the wrong key, the wrong manager " +
      "name, a key left too exposed, a gatekeeper list with an old address, or a key that " +
      "does not belong to this shop. Check them in order before panicking.",
    technical:
      "\"Permission denied (publickey)\" means the key or username is wrong — Amazon Linux " +
      "uses ec2-user, Ubuntu uses ubuntu. A timeout usually means the security group, a " +
      "changed home IP, a stopped instance, or a new public IP after stop/start. " +
      "\"Unprotected private key file\" needs chmod 400. And only the key pair chosen at " +
      "launch (or its .ppk conversion) will ever work for that instance.",
    commands: [
      "Permission denied  -> check username (ec2-user) and key file",
      "Timed out          -> security group port 22 = your current My IP",
      "Unprotected key    -> chmod 400 key.pem",
      "Wrong username     -> Amazon Linux: ec2-user | Ubuntu: ubuntu",
      "Wrong key          -> use the .pem/.ppk from this instance's key pair"
    ],
    watch:
      "The magnifying glass scans the five error cards at the bottom — troubleshooting is " +
      "just checking each suspect one by one."
  },
  {
    title: "Complete Workflow",
    subtitle: "Home to EC2 terminal",
    heading: "8. Complete Workflow — Leo Is Inside",
    plain:
      "Whichever client Leo picks, the journey is the same: home computer, SSH client, " +
      "encrypted tunnel across the internet, gatekeeper check on port 22, key check at " +
      "the door — and Leo is standing inside his shop, ready to work.",
    technical:
      "All four clients speak the same SSH protocol: they open an encrypted connection to " +
      "TCP port 22, the security group filters by source IP, and the private key proves " +
      "identity without ever being sent. You land at the [ec2-user@... ~]$ prompt. Type " +
      "exit to leave and close the tunnel.",
    commands: [
      'Any client:  ssh -i "key.pem" ec2-user@PUBLIC-IP',
      "whoami        (confirm you are ec2-user)",
      "exit          (leave the shop and close the tunnel)"
    ],
    watch:
      "Follow the green check along the bottom chain — Home computer, SSH client, " +
      "Internet, Security Group, EC2 terminal — and spot the CONNECTED badge on the shop."
  }
];

/* ---------- Element references ---------- */
var stepListEl = document.getElementById("step-list");
var diagramEl = document.getElementById("diagram");
var captionCardEl = document.querySelector(".caption-card");
var captionCountEl = document.getElementById("caption-step-count");
var captionTitleEl = document.getElementById("caption-title");
var captionPlainEl = document.getElementById("caption-plain");
var captionTechnicalEl = document.getElementById("caption-technical");
var captionCommandsEl = document.getElementById("caption-commands");
var captionWatchEl = document.getElementById("caption-watch");
var btnPrev = document.getElementById("btn-prev");
var btnNext = document.getElementById("btn-next");
var btnPlay = document.getElementById("btn-play");
var btnReset = document.getElementById("btn-reset");
var btnCopy = document.getElementById("btn-copy");
var btnTheme = document.getElementById("theme-toggle");
var progressBarEl = document.getElementById("progress-bar");

var reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

var currentStep = 1;
var isPlaying = false;
var progressTimer = null;
var progressStartedAt = 0;
var stepButtons = [];

/* ---------- Build the sidebar step buttons ---------- */
function buildStepButtons() {
  STEPS.forEach(function (step, index) {
    var stepNumber = index + 1;

    var li = document.createElement("li");
    var button = document.createElement("button");
    button.type = "button";
    button.className = "step-btn";
    button.dataset.stepNumber = String(stepNumber);
    button.setAttribute(
      "aria-label",
      "Step " + stepNumber + ": " + step.title + " — " + step.subtitle
    );

    var num = document.createElement("span");
    num.className = "step-num";
    num.textContent = String(stepNumber);
    num.setAttribute("aria-hidden", "true");

    var text = document.createElement("span");
    text.className = "step-text";

    var title = document.createElement("span");
    title.className = "step-title";
    title.textContent = step.title;

    var subtitle = document.createElement("span");
    subtitle.className = "step-subtitle";
    subtitle.textContent = step.subtitle;

    text.appendChild(title);
    text.appendChild(subtitle);
    button.appendChild(num);
    button.appendChild(text);

    button.addEventListener("click", function () {
      stopAutoPlay();
      setStep(stepNumber);
    });

    li.appendChild(button);
    stepListEl.appendChild(li);
    stepButtons.push(button);
  });
}

/* ---------- Show a step (cumulative) ---------- */
function setStep(stepNumber) {
  currentStep = Math.min(Math.max(stepNumber, 1), STEPS.length);
  var step = STEPS[currentStep - 1];

  /* Sidebar buttons */
  stepButtons.forEach(function (button, index) {
    var n = index + 1;
    button.classList.toggle("is-active", n === currentStep);
    button.classList.toggle("is-done", n < currentStep);
    if (n === currentStep) {
      button.setAttribute("aria-current", "step");
    } else {
      button.removeAttribute("aria-current");
    }
  });

  /* SVG groups: everything up to this step stays visible;
     the newly added group fades in with a glow. */
  var groups = diagramEl.querySelectorAll("[data-step]");
  groups.forEach(function (group) {
    var n = Number(group.dataset.step);
    group.classList.toggle("is-visible", n <= currentStep);
    group.classList.remove("is-new");
  });
  window.requestAnimationFrame(function () {
    groups.forEach(function (group) {
      if (Number(group.dataset.step) === currentStep) {
        group.classList.add("is-new");
      }
    });
  });

  /* Caption card */
  captionCountEl.textContent = "Step " + currentStep + " of " + STEPS.length;
  captionTitleEl.textContent = step.heading;
  captionPlainEl.textContent = step.plain;
  captionTechnicalEl.textContent = step.technical;
  captionCommandsEl.textContent = step.commands.join("\n");
  captionWatchEl.textContent = step.watch;

  captionCardEl.classList.remove("is-updating");
  void captionCardEl.offsetWidth; /* restart the fade animation */
  captionCardEl.classList.add("is-updating");

  /* Controls */
  btnPrev.disabled = currentStep === 1;
  btnNext.disabled = currentStep === STEPS.length;
  updatePlayButton();
}

/* ---------- Auto-play (every 5 seconds) ---------- */
function updatePlayButton() {
  if (isPlaying) {
    btnPlay.innerHTML = "&#10074;&#10074; Pause";
    btnPlay.setAttribute("aria-label", "Pause auto-play");
  } else if (currentStep === STEPS.length) {
    btnPlay.innerHTML = "&#8635; Replay";
    btnPlay.setAttribute("aria-label", "Replay from step 1");
  } else {
    btnPlay.innerHTML = "&#9654; Play";
    btnPlay.setAttribute("aria-label", "Play auto-play");
  }
}

function startAutoPlay() {
  if (isPlaying) return;
  isPlaying = true;
  progressStartedAt = Date.now();
  progressBarEl.style.width = "0%";
  updatePlayButton();

  progressTimer = window.setInterval(function () {
    var elapsed = Date.now() - progressStartedAt;
    var percent = Math.min(100, (elapsed / AUTO_PLAY_MS) * 100);
    progressBarEl.style.width = percent + "%";

    if (elapsed >= AUTO_PLAY_MS) {
      if (currentStep < STEPS.length) {
        /* Advance; the final step also gets its full 5 seconds
           before the next tick stops auto-play on it. */
        setStep(currentStep + 1);
        progressStartedAt = Date.now();
        progressBarEl.style.width = "0%";
      } else {
        stopAutoPlay();
        progressBarEl.style.width = "100%";
      }
    }
  }, 100);
}

function stopAutoPlay() {
  isPlaying = false;
  if (progressTimer !== null) {
    window.clearInterval(progressTimer);
    progressTimer = null;
  }
  if (currentStep !== STEPS.length) {
    progressBarEl.style.width = "0%";
  }
  updatePlayButton();
}

/* ---------- Controls ---------- */
btnPrev.addEventListener("click", function () {
  stopAutoPlay();
  setStep(currentStep - 1);
});

btnNext.addEventListener("click", function () {
  stopAutoPlay();
  setStep(currentStep + 1);
});

btnReset.addEventListener("click", function () {
  stopAutoPlay();
  setStep(1);
  if (!reducedMotionQuery.matches) {
    startAutoPlay();
  }
});

btnPlay.addEventListener("click", function () {
  if (isPlaying) {
    stopAutoPlay();
  } else {
    if (currentStep === STEPS.length) {
      setStep(1);
    }
    startAutoPlay();
  }
});

document.addEventListener("keydown", function (event) {
  if (event.metaKey || event.ctrlKey || event.altKey) return;
  var tag = event.target && event.target.tagName;
  if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

  if (event.key === "ArrowRight") {
    stopAutoPlay();
    setStep(currentStep + 1);
  } else if (event.key === "ArrowLeft") {
    stopAutoPlay();
    setStep(currentStep - 1);
  } else if (event.key === "Home") {
    stopAutoPlay();
    setStep(1);
  } else if (event.key === "End") {
    stopAutoPlay();
    setStep(STEPS.length);
  }
});

/* ---------- Copy commands ---------- */
btnCopy.addEventListener("click", function () {
  var text = captionCommandsEl.textContent;
  function showCopied() {
    btnCopy.textContent = "Copied ✓";
    window.setTimeout(function () {
      btnCopy.textContent = "Copy";
    }, 1600);
  }
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(showCopied, function () {
      fallbackCopy(text);
      showCopied();
    });
  } else {
    fallbackCopy(text);
    showCopied();
  }
});

function fallbackCopy(text) {
  var textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "absolute";
  textarea.style.left = "-9999px";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    document.execCommand("copy");
  } catch (error) {
    /* Clipboard unavailable; the commands remain visible to copy manually. */
  }
  document.body.removeChild(textarea);
}

/* ---------- Light / dark theme ---------- */
var THEME_KEY = "ssh-clients-visual-theme";

function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  var isLight = theme === "light";
  btnTheme.innerHTML = isLight ? "&#9789; Dark mode" : "&#9788; Light mode";
  btnTheme.setAttribute("aria-pressed", String(isLight));
  btnTheme.setAttribute(
    "aria-label",
    isLight ? "Switch to dark mode" : "Switch to light mode"
  );
}

btnTheme.addEventListener("click", function () {
  var next =
    document.documentElement.dataset.theme === "light" ? "dark" : "light";
  applyTheme(next);
  try {
    window.localStorage.setItem(THEME_KEY, next);
  } catch (error) {
    /* Storage unavailable (e.g. private mode); theme still applies. */
  }
});

function initTheme() {
  var saved = null;
  try {
    saved = window.localStorage.getItem(THEME_KEY);
  } catch (error) {
    saved = null;
  }
  applyTheme(saved === "light" ? "light" : "dark");
}

/* ---------- Reduced motion ---------- */
function applyMotionPreference() {
  if (reducedMotionQuery.matches) {
    stopAutoPlay();
    if (diagramEl.pauseAnimations) {
      diagramEl.pauseAnimations(); /* freeze the SVG movers */
    }
  } else if (diagramEl.unpauseAnimations) {
    diagramEl.unpauseAnimations();
  }
}

if (reducedMotionQuery.addEventListener) {
  reducedMotionQuery.addEventListener("change", applyMotionPreference);
}

/* ---------- Init ---------- */
buildStepButtons();
initTheme();
setStep(1);
applyMotionPreference();
if (!reducedMotionQuery.matches) {
  startAutoPlay();
}
