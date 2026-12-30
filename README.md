# SSH Clients Visual — Four Ways Into Your EC2 Shop

An animated, beginner-friendly interactive diagram that explains how four SSH
clients — **CMD, Git Bash, MobaXterm, and PuTTY** — connect to an **AWS EC2**
instance.

Pure HTML, CSS, and JavaScript. No dependencies, no build step, GitHub Pages
ready.

**#Buildwithvinit**

---

## The story

Leo owns a shop, but the shop is rented in the AWS cloud — it is his EC2
instance. He needs to enter it from his home computer, securely.

| In the story | In AWS / SSH |
| --- | --- |
| Leo's rented shop | EC2 instance (Amazon Linux) |
| Secure key-door | SSH (Secure Shell) |
| Staff entrance | TCP port 22 |
| Shop key | The `.pem` private key file |
| Shop manager's name | `ec2-user` (default Amazon Linux user) |
| Shop address | The instance's public IPv4 address |
| Gatekeeper with a guest list | Security group (SSH allowed from *My IP* only) |

The four ways Leo can enter are **CMD**, **Git Bash**, **MobaXterm**, and
**PuTTY**. All four speak the same SSH protocol — only the handle on the door
changes.

## What you will learn

- What a key pair is, and why the `.pem` file is downloaded only once
- The exact `ssh` command for CMD and Git Bash
- How to connect with MobaXterm's graphical session form
- Why PuTTY needs a `.ppk` file, and how PuTTYgen creates it
- How the security group filters visitors on port 22
- The five most common SSH errors and how to fix each one
- The complete journey: home computer → SSH client → internet → security
  group → EC2 terminal

## The 8 steps

Clicking a step shows everything from the previous steps; new components fade
in with a glow. The diagram auto-plays every 5 seconds and can be paused,
reset, or stepped through manually (including with the ← → arrow keys).

### 1. EC2 and Key Pair

Launch an Amazon Linux EC2 instance, create a key pair, and download
`key.pem` — this download happens **once only**. Note the instance's public
IPv4 address. SSH listens on TCP port 22, and the default user is `ec2-user`.

### 2. CMD (Windows Command Prompt)

Windows 10/11 includes the OpenSSH client, so CMD can connect directly:

```bat
cd Downloads
ssh -i "key.pem" ec2-user@PUBLIC-IP
```

The first time, SSH asks whether you trust the host fingerprint — type `yes`
and press Enter. Replace `PUBLIC-IP` with your instance's public IPv4 address,
and `key.pem` with your key file name.

### 3. Git Bash

Git Bash ships with OpenSSH, so the command is identical:

```bash
cd ~/Downloads
ssh -i "key.pem" ec2-user@PUBLIC-IP
```

If you see *"WARNING: UNPROTECTED PRIVATE KEY FILE"* or *"Permissions are too
open"*, tighten the key's permissions first:

```bash
chmod 400 key.pem
```

### 4. MobaXterm

MobaXterm uses a graphical form instead of a typed command:

1. **Session → SSH**
2. **Remote host:** your instance's public IPv4 address
3. Tick **Specify username** and enter `ec2-user`
4. Under **Advanced SSH settings**, tick **Use private key** and select your
   `key.pem` file
5. Click **OK / Connect**

MobaXterm reads `.pem` keys directly — no conversion needed.

### 5. PuTTY

PuTTY cannot use `.pem` files directly, so first reshape the key with
**PuTTYgen**:

1. Open **PuTTYgen** → **Load** → select `key.pem` (set the file filter to
   *All Files*)
2. **Save private key** as `key.ppk`
3. Open **PuTTY** and set **Host Name** to `ec2-user@PUBLIC-IP`, **Port** `22`,
   connection type **SSH**
4. Go to **Connection → SSH → Auth** (called *Credentials* in newer PuTTY
   versions) and select `key.ppk`
5. Click **Open** and accept the host key alert on first connection

### 6. Security Group

The security group is the gatekeeper in front of the shop. Its inbound rule
should allow SSH only from your own address:

- **Type:** SSH
- **Protocol:** TCP
- **Port:** 22
- **Source:** My IP (your current public IP as a `/32`)

If your home IP address changes, connections will time out until you edit the
rule and choose **My IP** again. Avoid opening port 22 to `0.0.0.0/0` (the
whole internet) except briefly for testing.

### 7. Common Errors

| Error | Likely cause | Fix |
| --- | --- | --- |
| Permission denied (publickey) | Wrong key or wrong username | Check the key file; Amazon Linux user is `ec2-user` (Ubuntu: `ubuntu`) |
| Connection timed out | Security group, changed home IP, stopped instance, or new public IP | Set the SSH rule source to your current *My IP*; confirm the instance is running and the IP is current |
| Unprotected private key file | Key permissions too open | `chmod 400 key.pem` |
| Wrong username | Using another distro's default user | Amazon Linux / RHEL: `ec2-user`, Ubuntu: `ubuntu`, Debian: `admin` |
| Wrong key | Key pair does not match this instance | Use the `.pem` (or its `.ppk` conversion) from the key pair chosen at launch |

### 8. Complete Workflow

```text
Home computer -> SSH client -> Internet (encrypted tunnel)
              -> Security Group (port 22, My IP only)
              -> EC2 terminal [ec2-user@... ~]$
```

Verify where you landed, then leave cleanly:

```bash
whoami   # should print: ec2-user
exit     # closes the SSH tunnel
```

## Legend — moving objects

| Moving object | Meaning |
| --- | --- |
| Gold key | Authentication — proving the visitor is really Leo |
| Gold envelope | The SSH request travelling to EC2 |
| Green check | Connected — Leo is inside the terminal |
| Red cross | Blocked — this visitor's IP is not allowed in |
| Lock | Security-group filtering at the gate |
| Magnifying glass | Troubleshooting common errors |

## Features

- One large inline SVG diagram (`viewBox="0 0 1100 620"`) with dashed flow
  paths and `animateMotion` + `mpath` moving objects
- Cumulative step build-up: each step keeps everything before it, and new
  components fade in with a glow
- Left sidebar with numbered step buttons (title + subtitle), auto-play every
  5 seconds with a progress bar, Reset and Previous/Next controls
- Caption card under the diagram: **Step Title, In Plain Words, Technical
  Explanation, Commands / Actions** (with a Copy button), and **Watch the
  Picture**
- Dark navy stage with a dot grid; blue AWS, teal EC2, gold SSH requests,
  green success, red errors
- Light/dark theme toggle (remembered in `localStorage`)
- Bricolage Grotesque with system fallbacks — no external font requests
- Accessible: keyboard navigation (←, →, Home, End), visible focus rings,
  ARIA labels, and `prefers-reduced-motion` support (auto-play off, moving
  objects frozen)
- Responsive: on mobile the step buttons and the SVG scroll horizontally

## Run it locally

No build step and no dependencies. Either open `index.html` directly in a
browser, or serve the folder:

```bash
# Python
python3 -m http.server 8000
# then visit http://localhost:8000

# Node (optional)
npx serve .
```

## Deploy to GitHub Pages

1. Create a new GitHub repository (for example `ssh-clients-visual`) and push
   these files to its `main` branch.
2. In the repository, go to **Settings → Pages**, choose **Deploy from a
   branch**, select `main` and `/ (root)`, then **Save**.
3. After a minute your site is live at
   `https://<your-username>.github.io/ssh-clients-visual/`.

The included `.nojekyll` file tells GitHub Pages to serve the files exactly
as they are.

## Project structure

```text
ssh-clients-visual/
├── index.html      # Page layout + the one large inline SVG diagram
├── css/
│   └── style.css   # Theme variables, layout, SVG styling, responsive rules
├── js/
│   └── app.js      # Step data, auto-play, controls, theme, copy button
├── .nojekyll       # Serve files as-is on GitHub Pages
├── LICENSE         # MIT
└── README.md       # This file
```

## Customization

- **Step text and commands:** edit the `STEPS` array at the top of
  `js/app.js`. Each step has `title`, `subtitle`, `heading`, `plain`,
  `technical`, `commands`, and `watch` fields.
- **Diagram components:** every SVG group in `index.html` carries a
  `data-step="N"` attribute. A component appears from step N onwards, so move
  it between steps by changing that number.
- **Colors:** all colors are CSS variables at the top of `css/style.css`
  (`--blue`, `--teal`, `--gold`, `--green`, `--red`, plus dark/light surface
  variables). The SVG reads the same variables, so both themes stay in sync.
- **Auto-play speed:** change `AUTO_PLAY_MS` in `js/app.js` (default `5000`).
- **Example IP addresses:** the diagram shows `54.12.34.56` (instance) and
  `203.0.113.10/32` (home) as learning examples — search and replace them in
  `index.html` and `js/app.js` if you want different ones.
- **Font:** the stack starts with `"Bricolage Grotesque"` and falls back to
  system fonts, keeping the project dependency-free. To load the real font,
  add a Google Fonts `<link>` in `index.html` — that is the only change
  needed.
- **Branding:** search for `#Buildwithvinit` in `index.html` and this README
  to swap in your own tag.

## Security notes

- Never share, commit, or upload your real `.pem` private key. Anyone with
  the key can enter the instance.
- Keep SSH restricted to **My IP** in the security group.
- The IP addresses in this project are fictional examples for learning.

## License

MIT — see [LICENSE](LICENSE).

---

Built for beginners learning AWS. **#Buildwithvinit**
