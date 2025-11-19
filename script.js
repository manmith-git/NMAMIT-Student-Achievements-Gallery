/* script.js */

/**
 * DOM references
 */
const GALLERY = document.getElementById('gallery');
const FILTER_BTNS = Array.from(document.querySelectorAll('.filter-btn'));
const SEARCH = document.getElementById('searchInput');

const modal = document.getElementById('modal');
const modalImg = document.getElementById('modalImg');
const modalTitle = document.getElementById('modalTitle');
const modalStudent = document.getElementById('modalStudent');
const modalCategory = document.getElementById('modalCategory');
const modalYear = document.getElementById('modalYear');
const modalDesc = document.getElementById('modalDesc');
const modalClose = document.getElementById('modalClose');

/**
 * State
 */
let achievements = []; // loaded JSON or fallback
let activeCategory = 'All';
let query = '';

/**
 * Inline fallback data (used if fetch fails)
 */
const FALLBACK = [
  {
    id: 1,
    title: 'Intercollege Football Champion',
    student: 'NNm24CS347',
    category: 'Sports',
    year: 2025,
    description: 'Captain of the football team that won the intercollege tournament.',
    image: null
  },
  {
    id: 2,
    title: 'AI Research Paper Published',
    student: 'NNm24CS348',
    category: 'Research',
    year: 2025,
    description: 'Published a paper on optimizing transformer inference for edge devices.',
    image: null
  },
  {
    id: 3,
    title: 'Top of Semester (CGPA 9.6)',
    student: 'NNm24CS349',
    category: 'Academics',
    year: 2025,
    description: 'Secured top marks in semester end examinations.',
    image: null
  },
  {
    id: 4,
    title: 'Robotics Workshop Winner',
    student: 'NNM24CS350',
    category: 'Research',
    year: 2025,
    description: 'Won best automation project in robotics workshop.',
    image: null
  },
  {
    id: 5,
    title: 'State-level Chess Runner-up',
    student: 'NNM24CS351',
    category: 'Sports',
    year: 2024,
    description: 'Runner-up at the state-level chess tournament.',
    image: null
  },
  {
    id: 6,
    title: 'Coding Contest Top 10',
    student: 'NNM24CS352',
    category: 'Academics',
    year: 2024,
    description: 'Ranked in top 10 at national coding contest.',
    image: null
  }
];

/**
 * Attempt to fetch data.json, fallback to inline data
 */
async function loadData() {
  try {
    const res = await fetch('data.json');

    if (!res.ok) {
      throw new Error('No external JSON or server error');
    }

    const data = await res.json();
    achievements = data;
  } catch (err) {
    console.warn('Falling back to inline data:', err);
    achievements = FALLBACK;
  }

  renderGallery();
}

/**
 * Render cards into gallery based on activeCategory and query
 */
function renderGallery() {
  const lowerQuery = query.trim().toLowerCase();

  const filtered = achievements.filter((a) => {
    const matchCategory = activeCategory === 'All' || a.category === activeCategory;

    const matchQuery =
      !lowerQuery ||
      ((a.title && a.title.toLowerCase().includes(lowerQuery)) ||
        (a.student && a.student.toLowerCase().includes(lowerQuery)) ||
        (a.year && String(a.year).includes(lowerQuery)));

    return matchCategory && matchQuery;
  });

  GALLERY.innerHTML = '';

  if (filtered.length === 0) {
    GALLERY.innerHTML = `<div class="empty">No results. Try another filter or search.</div>`;
    return;
  }

  filtered.forEach((item) => {
    const card = document.createElement('article');
    card.className = 'card';
    card.tabIndex = 0;
    card.setAttribute('role', 'button');
    card.setAttribute('aria-label', `${item.title} by ${item.student}`);

    card.innerHTML = `
      <img class="thumb" src="${escapeImage(item.image)}" alt="${escapeHtml(item.title)} thumbnail">
      <div>
        <h3>${escapeHtml(item.title)}</h3>
        <p class="meta"><span class="cat">${escapeHtml(item.category)}</span> • ${escapeHtml(
      item.year
    )}</p>
        <p class="meta">Student: ${escapeHtml(item.student)}</p>
      </div>
    `;

    card.addEventListener('click', () => openModal(item));
    card.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') openModal(item);
    });

    GALLERY.appendChild(card);
  });
}

/**
 * Escape HTML to avoid injection
 */
function escapeHtml(s) {
  if (!s && s !== 0) return '';
  return String(s).replace(/[&<>"']/g, (c) =>
    ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])
  );
}

/**
 * If image path missing, use a generated placeholder data URI (SVG)
 */
function escapeImage(imgPath) {
  if (!imgPath) {
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' width='800' height='500'>
      <rect width='100%' height='100%' fill='#eef6ff'/>
      <text x='50%' y='50%' dominant-baseline='middle' text-anchor='middle'
            font-family='Arial' font-size='28' fill='#1f6feb'>Achievement</text>
    </svg>`;
    return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
  }
  return imgPath;
}

/**
 * Modal open / close handlers
 */
function openModal(item) {
  modalImg.src = escapeImage(item.image);
  modalImg.alt = `${item.title} image`;
  modalTitle.textContent = item.title || '';
  modalStudent.textContent = item.student || '';
  modalCategory.textContent = item.category || '';
  modalYear.textContent = item.year || '';
  modalDesc.textContent = item.description || '';

  modal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

modalClose.addEventListener('click', closeModal);

modal.addEventListener('click', (e) => {
  if (e.target === modal) closeModal();
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
});

/**
 * Filter button clicks
 */
FILTER_BTNS.forEach((btn) => {
  btn.addEventListener('click', () => {
    FILTER_BTNS.forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');

    activeCategory = btn.dataset.category;
    renderGallery();
  });
});

/**
 * Search input
 */
SEARCH.addEventListener('input', (e) => {
  query = e.target.value;
  renderGallery();
});

/* initialize */
loadData();
