import { projects } from './projects.js';

const grid = document.querySelector('#project-grid');
const filters = [...document.querySelectorAll('[data-filter]')];
const status = document.querySelector('#work-status');
const dialog = document.querySelector('.project-dialog');
const media = document.querySelector('#project-media');
const gearList = document.querySelector('#project-gear');
const previous = document.querySelector('#previous-project');
const next = document.querySelector('#next-project');
const close = document.querySelector('.dialog-close');
const hero = document.querySelector('.hero');
const header = document.querySelector('.header');
const progress = document.querySelector('.progress');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const hoverPointer = matchMedia('(hover: hover) and (pointer: fine)');
const menu = document.querySelector('.menu-toggle');
const nav = document.querySelector('#main-nav');
const navLinks = [...nav.querySelectorAll('a')];
let visibleProjects = projects;
let dialogProjects = [];
let currentIndex = 0;
let opener;
let previewTimer;
let activePreview;

const paletteCanvas = document.createElement('canvas');
paletteCanvas.width = 28;
paletteCanvas.height = 28;
const paletteContext = paletteCanvas.getContext('2d', { willReadFrequently: true });
const palettes = new Map();

function tintGlass(image) {
  const source = image.currentSrc || image.src;
  if (!image.naturalWidth) return;
  dialog.style.setProperty('--glass-image', `url("${source}")`);
  if (!paletteContext) return;
  if (!palettes.has(source)) {
    paletteContext.clearRect(0, 0, 28, 28);
    paletteContext.drawImage(image, 0, 0, 28, 28);
    const { data } = paletteContext.getImageData(0, 0, 28, 28);
    let red = 0, green = 0, blue = 0, total = 0;
    for (let i = 0; i < data.length; i += 4) {
      const [r, g, b, a] = data.subarray(i, i + 4);
      const peak = Math.max(r, g, b);
      const chroma = peak - Math.min(r, g, b);
      const weight = (a / 255) * (peak / 255) * (.08 + (chroma / 255) ** 2);
      red += r * weight;
      green += g * weight;
      blue += b * weight;
      total += weight;
    }
    if (total) {
      const maxChannel = Math.max(red, green, blue) / total;
      const lift = Math.max(1, 174 / Math.max(1, maxChannel));
      const channels = [red, green, blue].map(channel => Math.round(Math.min(255, channel / total * lift)));
      palettes.set(source, `rgb(${channels.join(' ')})`);
    }
  }
  dialog.style.setProperty('--glass-color', palettes.get(source) ?? '#d79c72');
}

function addDepthSurface(surface, strength) {
  let frame = 0;
  surface.addEventListener('pointermove', event => {
    if (frame || event.pointerType !== 'mouse' || !hoverPointer.matches || reduceMotion.matches) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      const rect = surface.getBoundingClientRect();
      const x = (event.clientX - rect.left) / rect.width;
      const y = (event.clientY - rect.top) / rect.height;
      surface.style.setProperty('--tilt-x', `${(.5 - y) * strength}deg`);
      surface.style.setProperty('--tilt-y', `${(x - .5) * strength}deg`);
      surface.style.setProperty('--look-x', `${(x - .5) * 30}px`);
      surface.style.setProperty('--look-y', `${(y - .5) * 22}px`);
      surface.style.setProperty('--light-x', `${x * 100}%`);
      surface.style.setProperty('--light-y', `${y * 100}%`);
    });
  }, { passive: true });
  surface.addEventListener('pointerleave', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const name of ['tilt-x', 'tilt-y', 'look-x', 'look-y', 'light-x', 'light-y']) {
      surface.style.removeProperty(`--${name}`);
    }
  });
}

function stopPreview() {
  clearTimeout(previewTimer);
  if (!activePreview) return;
  activePreview.pause();
  activePreview.remove();
  activePreview = undefined;
}

function addMotionPreview(button, frame, project) {
  button.addEventListener('pointerenter', () => {
    if (!hoverPointer.matches || reduceMotion.matches || dialog.open) return;
    stopPreview();
    previewTimer = setTimeout(() => {
      const video = document.createElement('video');
      video.className = 'card-preview';
      video.muted = true;
      video.playsInline = true;
      video.loop = true;
      video.setAttribute('aria-hidden', 'true');
      video.src = `media/${project.id}.mp4`;
      video.addEventListener('playing', () => video.classList.add('playing'), { once: true });
      activePreview = video;
      frame.append(video);
      video.play().catch(() => {
        if (activePreview === video) stopPreview();
      });
    }, 280);
  });
  button.addEventListener('pointerleave', stopPreview);
}

reduceMotion.addEventListener('change', () => {
  if (reduceMotion.matches) stopPreview();
});

const cardObserver = 'IntersectionObserver' in window && !reduceMotion.matches
  ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.remove('card-awaiting');
        cardObserver.unobserve(entry.target);
      }
    }, { rootMargin: '0px 0px -25px' })
  : null;

function createCard(project, index) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'card';
  button.dataset.project = project.id;
  if (project.artwork) button.dataset.artwork = '';
  button.style.setProperty('--delay', `${Math.min(index, 5) * 52}ms`);
  const frame = document.createElement('span');
  frame.className = 'card-frame';
  const image = new Image();
  image.src = project.cover ?? project.images?.[0]?.src ?? `media/${project.id}.webp`;
  image.alt = '';
  image.loading = 'lazy';
  image.decoding = 'async';
  if (project.position) image.style.setProperty('--position', project.position);

  const action = document.createElement('span');
  action.className = 'card-action';
  action.setAttribute('aria-hidden', 'true');
  if (project.category === 'motion') {
    const play = document.createElement('span');
    play.className = 'play';
    action.append(play);
    addMotionPreview(button, frame, project);
  } else {
    action.textContent = '↗';
  }
  frame.append(image, action);
  const shine = document.createElement('span');
  shine.className = 'card-shine';
  shine.setAttribute('aria-hidden', 'true');
  frame.append(shine);

  const meta = document.createElement('span');
  meta.className = 'card-meta';
  const title = document.createElement('span');
  title.className = 'card-title';
  title.textContent = project.title;
  const type = document.createElement('span');
  type.className = 'mono';
  type.textContent = project.type;
  meta.append(title, type);
  button.append(frame, meta);
  addDepthSurface(button, 13);
  return button;
}

function renderProjects(category) {
  stopPreview();
  cardObserver?.disconnect();
  visibleProjects = category === 'all' ? projects : projects.filter(project => project.category === category);
  const cards = visibleProjects.map(createCard);
  grid.replaceChildren(...cards);
  if (cardObserver && !reduceMotion.matches) {
    for (const card of cards) {
      if (card.getBoundingClientRect().top < innerHeight) continue;
      card.classList.add('card-awaiting');
      cardObserver.observe(card);
    }
  }
  for (const filter of filters) {
    filter.setAttribute('aria-pressed', String(filter.dataset.filter === category));
  }
  if (!visibleProjects.length) {
    const empty = document.createElement('div');
    empty.className = 'empty';
    const label = document.createElement('p');
    label.textContent = `${category === 'photo' ? 'Photography' : 'Design Theory'} projects are being added to this portfolio.`;
    const link = document.createElement('a');
    link.href = 'https://www.instagram.com/steenbeckeditor';
    link.textContent = 'Visit STEENBECKEDITOR on Instagram ↗';
    empty.append(label, link);
    grid.append(empty);
  }
  const count = visibleProjects.length;
  status.textContent = `${count} ${count === 1 ? 'project' : 'projects'} shown`;
}

function showImageProject(project) {
  const images = project.images ?? [{ src: project.image ?? project.cover, alt: project.alt ?? project.title }];
  const image = new Image();
  image.addEventListener('load', () => {
    if (!media.contains(image)) return;
    tintGlass(image);
    if (!reduceMotion.matches) {
      image.getAnimations().forEach(animation => animation.cancel());
      image.animate([{ opacity: .48, transform: 'scale(.975)' }, { opacity: 1, transform: 'scale(1)' }], {
        duration: 370, easing: 'cubic-bezier(.2,.7,.15,1)'
      });
    }
  });
  image.src = images[0].src;
  image.alt = images[0].alt;
  media.replaceChildren(image);
  if (images.length < 2) return;

  const thumbnails = document.createElement('div');
  thumbnails.className = 'gallery-thumbnails';
  thumbnails.setAttribute('role', 'group');
  thumbnails.setAttribute('aria-label', 'Images in this project');
  images.forEach(({ src, alt, thumbnail }, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', `View image ${index + 1} of ${images.length}`);
    button.setAttribute('aria-pressed', String(index === 0));
    const preview = new Image();
    preview.src = thumbnail ?? src;
    preview.alt = '';
    preview.loading = 'lazy';
    button.append(preview);
    button.addEventListener('click', () => {
      thumbnails.querySelector('[aria-pressed="true"]').setAttribute('aria-pressed', 'false');
      button.setAttribute('aria-pressed', 'true');
      image.src = src;
      image.alt = alt;
    });
    thumbnails.append(button);
  });
  media.append(thumbnails);
}

function showProject() {
  const project = dialogProjects[currentIndex];
  document.querySelector('#project-title').textContent = project.title;
  document.querySelector('#project-type').textContent = project.type;
  document.querySelector('#dialog-count').textContent = `${currentIndex + 1} / ${dialogProjects.length}`;
  previous.disabled = currentIndex === 0;
  next.disabled = currentIndex === dialogProjects.length - 1;
  media.querySelector('video')?.pause();
  gearList.replaceChildren(...(project.gear ?? []).map(name => {
    const item = document.createElement('li');
    item.textContent = name;
    return item;
  }));
  gearList.hidden = !project.gear;

  if (project.category === 'motion') {
    const video = document.createElement('video');
    video.controls = true;
    video.playsInline = true;
    video.preload = 'metadata';
    video.poster = project.cover ?? `media/${project.id}.webp`;
    const poster = new Image();
    poster.addEventListener('load', () => {
      if (media.contains(video)) tintGlass(poster);
    }, { once: true });
    poster.src = video.poster;
    video.src = `media/${project.id}.mp4`;
    video.setAttribute('aria-label', project.title);
    video.addEventListener('error', () => {
      if (!media.contains(video)) return;
      const message = document.createElement('p');
      message.append('The video couldn’t load. ');
      const link = document.createElement('a');
      link.href = `media/${project.id}.mp4`;
      link.textContent = 'Open the MP4.';
      link.style.textDecoration = 'underline';
      message.append(link);
      media.replaceChildren(message);
    });
    media.replaceChildren(video);
    video.play().catch(() => {});
  } else {
    showImageProject(project);
  }
}

for (const filter of filters) {
  filter.addEventListener('click', () => renderProjects(filter.dataset.filter));
}
document.addEventListener('click', event => {
  const button = event.target.closest('[data-project]');
  if (!button) return;
  const project = projects.find(entry => entry.id === button.dataset.project);
  if (!project) return;
  stopPreview();
  dialogProjects = grid.contains(button) ? visibleProjects : projects.filter(entry => entry.category === project.category);
  currentIndex = dialogProjects.findIndex(project => project.id === button.dataset.project);
  opener = button;
  dialog.showModal();
  showProject();
});

function stepProject(amount) {
  const index = currentIndex + amount;
  if (index < 0 || index >= dialogProjects.length) return;
  currentIndex = index;
  showProject();
}

previous.addEventListener('click', () => stepProject(-1));
next.addEventListener('click', () => stepProject(1));
close.addEventListener('click', () => dialog.close());
dialog.addEventListener('click', event => {
  if (event.target === dialog) dialog.close();
});
dialog.addEventListener('close', () => {
  media.querySelector('video')?.pause();
  media.replaceChildren();
  dialog.style.removeProperty('--glass-image');
  dialog.style.removeProperty('--glass-color');
  opener?.focus({ preventScroll: true });
});
dialog.addEventListener('keydown', event => {
  if (event.target.closest('video')) return;
  if (event.key === 'ArrowLeft') stepProject(-1);
  if (event.key === 'ArrowRight') stepProject(1);
});

function setMenu(open) {
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('span').textContent = open ? '−' : '+';
  nav.classList.toggle('open', open);
}
menu.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
navLinks.forEach(link => link.addEventListener('click', () => setMenu(false)));
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || menu.getAttribute('aria-expanded') !== 'true') return;
  setMenu(false);
  menu.focus();
});

if ('IntersectionObserver' in window && !reduceMotion.matches) {
  const reveals = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue;
      entry.target.classList.remove('pending');
      reveals.unobserve(entry.target);
    }
  }, { rootMargin: '0px 0px -28px', threshold: .04 });

  document.querySelectorAll('.reveal').forEach(item => {
    if (item.getBoundingClientRect().top > innerHeight) item.classList.add('pending');
    reveals.observe(item);
  });
}

const sections = navLinks.map(link => document.querySelector(link.hash));
let scheduled = false;
function updateScroll() {
  scheduled = false;
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max) : 0})`;
  header.classList.toggle('is-scrolled', scrollY > 36);
  if (!reduceMotion.matches) {
    const heroDistance = Math.min(scrollY, hero.offsetHeight);
    hero.style.setProperty('--drift', `${heroDistance * .17}px`);
    hero.style.setProperty('--portrait-drift', `${heroDistance * .105}px`);
    hero.style.setProperty('--portrait-scale', String(1 + heroDistance / 13000));
    for (const frame of grid.querySelectorAll('.card-frame')) {
      const rect = frame.getBoundingClientRect();
      if (rect.bottom <= 0 || rect.top >= innerHeight) continue;
      const offset = (rect.top + rect.height / 2 - innerHeight / 2) / innerHeight;
      frame.style.setProperty('--card-drift', `${offset * -22}px`);
    }
  }
  const active = sections.findLastIndex(section => section.getBoundingClientRect().top < innerHeight * .45);
  navLinks.forEach((link, index) => {
    if (active === index) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
function requestScrollUpdate() {
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(updateScroll);
}
addEventListener('scroll', requestScrollUpdate, { passive: true });
addEventListener('resize', requestScrollUpdate);

renderProjects('all');
updateScroll();
addDepthSurface(hero, 8);

function playIntro() {
  if (reduceMotion.matches || location.hash || scrollY > 50) return;
  const leader = document.querySelector('.film-leader');
  const skip = leader.querySelector('.leader-skip');
  const track = leader.querySelector('.leader-track');
  const regions = [header, document.querySelector('main'), document.querySelector('footer')];
  const events = new AbortController();
  const introDuration = 4000;
  const shutterDuration = 840;

  function finish(withShutter) {
    events.abort();
    document.body.classList.remove('is-intro');
    for (const region of regions) region.inert = false;
    const skipHadFocus = document.activeElement === skip;
    leader.inert = true;
    if (!withShutter || skipHadFocus) header.querySelector('.brand').focus({ preventScroll: true });
    if (withShutter) {
      leader.classList.add('capturing');
      setTimeout(() => { leader.hidden = true; }, shutterDuration);
    } else {
      leader.hidden = true;
    }
  }

  leader.style.setProperty('--intro-duration', `${introDuration}ms`);
  leader.style.setProperty('--shutter-duration', `${shutterDuration}ms`);
  leader.hidden = false;
  document.body.classList.add('is-intro');
  for (const region of regions) region.inert = true;
  skip.addEventListener('click', () => finish(false), { signal: events.signal });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape') finish(false);
  }, { signal: events.signal });
  reduceMotion.addEventListener('change', () => {
    if (reduceMotion.matches) finish(false);
  }, { signal: events.signal });
  document.addEventListener('visibilitychange', () => {
    leader.classList.toggle('is-paused', document.hidden);
  }, { signal: events.signal });
  track.addEventListener('animationend', event => {
    if (event.animationName === 'leader-progress') finish(true);
  }, { signal: events.signal });

  // Give the visible first cue and empty track a paint before starting their shared timeline.
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (!events.signal.aborted) leader.classList.add('playing');
  }));
}

playIntro();
