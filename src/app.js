'use strict'
const $ = (id) => document.getElementById(id)
const before = $('before'),
  after = $('after')
const original = before.getContext('2d'),
  result = after.getContext('2d')
const cat = new Image(),
  shrimp = new Image()
cat.src = '/cat.jpg'
shrimp.src = '/prawn.png'
let photo = cat,
  nameOfPhoto = 'cat.jpg',
  zoom = 1,
  x = 0,
  y = 0
let loaded = false,
  cooking = false,
  finished = false
let saved = null,
  level = 0
const statusText = (text) => ($('message').textContent = text)
function progress(n) {
  $('meter').value = n
  $('percent').textContent = n + '% Shrimp'
}

function drawPhoto() {
  const scale = Math.max(800 / photo.width, 660 / photo.height) * zoom
  const w = photo.width * scale,
    h = photo.height * scale
  x = Math.max(400 - w / 2, Math.min(w / 2 - 400, x))
  y = Math.max(330 - h / 2, Math.min(h / 2 - 330, y))
  original.clearRect(0, 0, 800, 660)
  original.drawImage(photo, 400 - w / 2 + x, 330 - h / 2 + y, w, h)
}

const catHead = new Path2D(
  'M98 265 Q88 208 106 156 Q111 136 130 153 L185 202 Q222 175 269 182 Q304 116 315 126 Q334 141 360 225 C455 307 413 436 271 454 C123 480 61 368 98 265',
)
function drawShrimp() {
  result.clearRect(0, 0, 800, 660)
  result.save()
  result.translate(751, 39)
  result.scale(-0.78, 0.78)
  result.drawImage(shrimp, 0, 0, 575, 800, 0, 0, 575, 800)
  result.restore()
  result.save()
  result.translate(268, 220)
  if (photo === cat && zoom === 1 && x === 0 && y === 0) {
    result.scale(1.13, 1.13)
    result.translate(-254, -288)
    result.clip(catHead)
    result.drawImage(cat, 0, 0, 550, 479)
  } else {
    result.beginPath()
    result.ellipse(0, 0, 198, 193, 0, 0, Math.PI * 2)
    result.clip()
    result.drawImage(before, 145, 75, 510, 510, -198, -198, 396, 396)
  }
  result.restore()
}
function adjust(factor = 1, dx = 0, dy = 0) {
  if (!loaded || cooking) return
  zoom = Math.max(1, Math.min(8, zoom * factor))
  x += dx
  y += dy
  level = 0
  drawPhoto()
  drawShrimp()
  finished = true
  progress(100)
  statusText('Zoom ' + Math.round(zoom * 100) + '%')
}
function reset() {
  x = y = 0
  zoom = 1
  adjust()
  statusText('Ready')
}
function demo() {
  if (!loaded || cooking) return
  photo = cat
  nameOfPhoto = 'cat.jpg'
  reset()
}
Promise.all([cat.decode(), shrimp.decode()])
  .then(() => {
    loaded = true
    demo()
  })
  .catch(() => statusText('Could not load the shrimp. Reload this page.'))

function drag(element, move) {
  element.addEventListener('pointerdown', (e) => {
    if (e.target.closest('button') || e.button !== 0 || !e.isPrimary) return
    element.setPointerCapture(e.pointerId)
    let left = e.clientX,
      top = e.clientY
    element.onpointermove = (event) => {
      move(event.clientX - left, event.clientY - top)
      left = event.clientX
      top = event.clientY
    }
    element.onlostpointercapture = () => (element.onpointermove = null)
  })
}
drag(before, (dx, dy) => adjust(1, (dx * 800) / before.clientWidth, (dy * 660) / before.clientHeight))
before.addEventListener(
  'wheel',
  (e) => {
    e.preventDefault()
    adjust(e.deltaY < 0 ? 1.12 : 1 / 1.12)
  },
  { passive: false },
)
before.onkeydown = (e) => {
  const change = {
    ArrowUp: [1, 0, -12],
    ArrowDown: [1, 0, 12],
    ArrowLeft: [1, -12],
    ArrowRight: [1, 12],
    '+': [1.15],
    '=': [1.15],
    '-': [1 / 1.15],
  }[e.key]
  if (change) {
    e.preventDefault()
    adjust(...change)
  }
}
async function openFile(file) {
  if (!file || !loaded || cooking) return
  if (!file.type.startsWith('image/') || file.size > 32 * 1024 * 1024) {
    notice('Invalid file', 'Choose an image under 32 MB. The shrimp has limited RAM.')
    return
  }
  const image = new Image()
  image.src = URL.createObjectURL(file)
  try {
    await image.decode()
    if (!image.width || !image.height) throw Error()
    if (cooking) return
    showEditor()
    level = 0
    photo = image
    nameOfPhoto = file.name
    x = y = 0
    zoom = 1
    drawPhoto()
    result.clearRect(0, 0, 800, 660)
    finished = false
    statusText('Drag to position. Click SHRIMPIFY!')
    progress(0)
  } catch {
    notice('Oops', 'Could not open this image. Try a JPG, PNG or WebP.')
  } finally {
    URL.revokeObjectURL(image.src)
  }
}
$('upload').onchange = (e) => {
  openFile(e.target.files[0])
  e.target.value = ''
}
document.ondragover = (e) => e.preventDefault()
document.ondrop = (e) => {
  e.preventDefault()
  openFile(e.dataTransfer.files[0])
}
document.onpaste = (e) => openFile(e.clipboardData.files[0])

let count = 0
try {
  count = Number(localStorage.getItem('shrimpCount')) || 0
} catch {}
function counter() {
  $('counter').replaceChildren(
    ...String(1337 + count)
      .padStart(7, '0')
      .split('')
      .map((digit) => {
        const span = document.createElement('span')
        span.textContent = digit
        return span
      }),
  )
}
counter()
function cook() {
  if (!loaded || cooking) return
  cooking = true
  finished = false
  const steps = [
    'Peeling pixels...',
    'Consulting the ocean...',
    'Installing legs...',
    'Removing spine...',
    'Adding cocktail sauce...',
  ]
  const start = performance.now()
  result.clearRect(0, 0, 800, 660)
  function frame(now) {
    const t = Math.min(1, (now - start) / 1650)
    progress(Math.floor(t * 100))
    if (t < 1) {
      statusText(steps[Math.floor(t * steps.length)])
      requestAnimationFrame(frame)
      return
    }
    drawShrimp()
    level++
    if (level > 1) {
      const copy = document.createElement('canvas')
      copy.width = after.width
      copy.height = after.height
      copy.getContext('2d').drawImage(after, 0, 0)
      for (let i = 0; i < Math.min(96, 2 ** level); i++) {
        const angle = i * 2.4
        const size = 120 + ((i * 79) % 140)
        result.save()
        result.translate(400 + Math.cos(angle) * (370 - size / 3), 330 + Math.sin(angle) * (300 - size / 3))
        result.rotate(angle)
        result.drawImage(copy, -size / 2, -size * 0.4125, size, size * 0.825)
        result.restore()
      }
    }
    finished = true
    cooking = false
    count++
    counter()
    try {
      localStorage.setItem('shrimpCount', String(count))
    } catch {}
    statusText(level === 1 ? 'Success! You made a shrimp.' : 'Infestation level ' + level)
    $('tip').textContent =
      level === 1 ? 'Whatever you do, do not click that button again.' : 'Oh god. What have we done?'
  }
  requestAnimationFrame(frame)
}
function save() {
  if (!finished) return notice('No shrimp found', 'Wait until your image is 100% shrimp before saving.')
  saved = after.toDataURL()
  const link = document.createElement('a')
  link.download = 'shrimpified.png'
  link.href = saved
  link.click()
  statusText('Saved as shrimpified.png')
}

const editor = $('editor')
let posX = 0,
  posY = 0
function positionWindow(dx = 0, dy = 0) {
  const box = editor.getBoundingClientRect()
  posX += Math.max(-box.left, Math.min(innerWidth - box.right, dx))
  posY += Math.max(-box.top, Math.min(innerHeight - 90 - box.top, dy))
  editor.style.transform = 'translate(' + posX + 'px,' + posY + 'px)'
}
drag($('handle'), (dx, dy) => {
  if (!document.body.classList.contains('big')) positionWindow(dx, dy)
})
function centerWindow() {
  posX = posY = 0
  editor.style.transform = ''
}
window.addEventListener('resize', centerWindow)
function showEditor(visible = true, closed = false) {
  editor.hidden = !visible
  $('task').hidden = closed
  $('task').setAttribute('aria-pressed', String(visible))
  if (!visible) {
    document.body.classList.remove('big')
    centerWindow()
  }
}
function maximize() {
  centerWindow()
  const big = document.body.classList.toggle('big')
  $('handle').querySelector('[data-action=max]').ariaLabel = big ? 'Restore' : 'Maximize'
}
$('handle').ondblclick = (e) => {
  if (!e.target.closest('button')) maximize()
}

function notice(title, text, src) {
  $('subject').textContent = title
  $('content').textContent = text
  if (src) {
    const image = new Image()
    image.alt = 'Most recently saved shrimp'
    image.src = src
    image.className = 'tiles'
    $('content').append(image)
  }
  $('dialog').showModal()
}
let tip = 0
const tips = [
  'Open an image or drop one on the desktop.',
  'Drag your photo to move it. Scroll to zoom, or use Edit.',
  'Save Image gives you a transparent PNG.',
  'I used to be a JPEG of a man named Steve.',
  'Please stop clicking me. I have 47 children.',
]
let audio, timer
function music() {
  if (audio) {
    clearInterval(timer)
    audio.close()
    audio = null
  } else {
    audio = new AudioContext()
    const melody = [
      76, 79, 81, 0, 79, 76, 72, 74, 76, 0, 74, 72, 69, 72, 0, 0, 74, 76, 79, 0, 76, 74, 71, 67, 69, 72, 71,
      67, 69, 0, 0, 0,
    ]
    let beat = 0
    function play(note, duration, type, volume) {
      const o = audio.createOscillator(),
        gain = audio.createGain(),
        now = audio.currentTime
      o.type = type
      o.frequency.value = 440 * 2 ** ((note - 69) / 12)
      gain.gain.setValueAtTime(volume, now)
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration)
      o.connect(gain).connect(audio.destination)
      o.start()
      o.stop(now + duration)
    }
    function tick() {
      if (melody[beat]) play(melody[beat], 0.28, 'square', 0.045)
      if (beat % 2 === 0) play([45, 41, 43, 45][beat >> 3], 0.38, 'triangle', 0.15)
      beat = (beat + 1) % melody.length
    }
    tick()
    timer = setInterval(tick, 160)
  }
  $('song').textContent = audio ? 'Pause.mp3' : 'shrimp.mp3'
  document.querySelector('.tray button').setAttribute('aria-pressed', String(!!audio))
  statusText(audio ? 'Playing shrimp.mp3' : 'Music off')
}
const actions = {
  open: () => $('upload').click(),
  save,
  go: cook,
  demo,
  reset,
  music,
  zoomIn: () => adjust(1.25),
  zoomOut: () => adjust(0.8),
  min: () => showEditor(false),
  close: () => showEditor(false, true),
  max: maximize,
  task: () => showEditor(editor.hidden),
  launch: () => showEditor(),
  ok: () => $('dialog').close(),
  hide: () => ($('buddy').hidden = true),
  tip: () => {
    $('buddy').classList.add('requested')
    $('buddy').hidden = false
    $('tip').textContent = tips[tip++ % tips.length]
  },
  pc: () =>
    notice(
      'My Computer',
      'ShrimpOS 98, Second Edition\n64 MB of RAM\n1 crustacean processor\n\nCurrent file: ' + nameOfPhoto,
    ),
  files: () =>
    notice(
      'My Shrimps',
      saved ? 'Last saved this session' : 'This folder is empty. Use Save Image to put a shrimp here.',
      saved,
    ),
  bin: () => notice('Recycle Bin', 'The bin is empty. The shrimp ate everything.'),
  read: () =>
    notice(
      'README.txt',
      'Open, paste or drop a photo. Center your face by dragging the image. Use the scroll wheel or Edit menu to zoom.\n\nClick SHRIMPIFY! Then use Save Image to download your shrimp as a PNG.\n\nYour photos stay in this browser.',
    ),
  privacy: () =>
    notice(
      'Privacy',
      'Shrimpify edits photos in your browser. The app keeps the last saved shrimp in this tab until you reload or close it. It stores a shrimp count in local storage. Clear site data to reset the count.\n\nVercel hosts the site and receives web requests when you load it.',
    ),
  credits: () => {
    notice('Image credits', '')
    for (const [label, url] of [
      ['Beach, ANWB / iStock', 'https://www.anwb.nl/vakantie/malediven/bezienswaardigheden'],
      ['Cat, Klev Club', 'https://memi.klev.club/11659-s-kotikami-na-avu.html'],
      [
        'Shrimp, Pikbest',
        'https://pikbest.com/png-images/orange-cooked-shrimp-with-curved-body-and-seafood-culinary-presentation_11841062.html',
      ],
      [
        'Assistant, Pikbest',
        'https://id.pikbest.com/png-images/shrimp-png-isolated-on-transparent-background-high-resolution_10991404.html',
      ],
    ]) {
      const link = document.createElement('a')
      link.href = url
      link.target = '_blank'
      link.rel = 'noreferrer'
      link.textContent = label
      $('content').append(link, document.createElement('br'))
    }
  },
  about: () =>
    notice(
      'About Shrimpify.exe',
      'Shrimpify! Professional Edition v2.0\nRegistered to: Unregistered User\n\nThe counter started at 1,337. You made ' +
        count +
        ' more on this device.',
    ),
}
const menus = {
  File: { 'Open Image...': 'open', 'Save Image': 'save', 'Load sample cat': 'demo', Exit: 'close' },
  Edit: { 'Zoom in': 'zoomIn', 'Zoom out': 'zoomOut', 'Reset crop': 'reset' },
  View: {
    'Maximize / Restore': 'max',
    'Center window': 'center',
    'Shrimp assistant': 'tip',
    'Play / pause music': 'music',
  },
  Help: { 'How to shrimp': 'read', 'Image credits': 'credits', Privacy: 'privacy', 'About Shrimpify': 'about' },
}
actions.center = centerWindow
function fillMenu(menu, entries) {
  for (const [text, action] of Object.entries(entries)) {
    const button = document.createElement('button')
    button.dataset.action = action
    button.textContent = text
    if (menu === $('programs')) {
      const icon = new Image()
      icon.alt = ''
      icon.src = '/' + ({ launch: 'favicon', files: 'shrimps', read: 'read' }[action] || action) + '.png'
      button.prepend(icon)
    }
    menu.append(button)
  }
}
for (const [title, entries] of Object.entries(menus)) {
  const group = document.createElement('div'),
    label = document.createElement('button'),
    menu = document.createElement('div')
  label.textContent = title
  label.setAttribute('aria-expanded', 'false')
  menu.className = 'popup'
  menu.hidden = true
  fillMenu(menu, entries)
  group.append(label, menu)
  $('menus').append(group)
}
fillMenu($('programs'), {
  'Shrimpify.exe': 'launch',
  'My Shrimps': 'files',
  'Play / pause music': 'music',
  'Read me': 'read',
  'My Computer': 'pc',
})
function closeMenus() {
  for (const node of document.querySelectorAll('.popup')) node.hidden = true
  for (const button of document.querySelectorAll('[aria-expanded=true]'))
    button.setAttribute('aria-expanded', 'false')
}
document.addEventListener('click', (e) => {
  const button = e.target.closest('button')
  const expanded = button?.getAttribute('aria-expanded')
  closeMenus()
  if (!button) return
  if (expanded === 'false') {
    const menu = button === $('start') ? $('programs') : button.nextElementSibling
    menu.hidden = false
    button.setAttribute('aria-expanded', 'true')
  } else if (expanded === null) actions[button.dataset.action]()
})
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeMenus()
})
function clock() {
  document.querySelector('time').textContent = new Date().toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  })
}
clock()
setInterval(clock, 10000)
