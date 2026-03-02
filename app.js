/* ============================================================
   DreamTrips Honeymoon — JavaScript
   Supabase CRUD + Demo Fallback
   ============================================================
   HOW TO CONNECT TO SUPABASE:
   1. Replace YOUR_PROJECT_ID and YOUR_ANON_KEY below
   2. Run schema.sql in your Supabase SQL Editor
   3. The site will automatically switch from demo to live data
   ============================================================ */

// ── SUPABASE CONFIG ──
const SUPABASE_URL  = 'https://fppiqsbuxkvqtmjmqbwx.supabase.co';
const SUPABASE_ANON = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZwcGlxc2J1eGt2cXRtam1xYnd4Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzA2MTA3MTcsImV4cCI6MjA4NjE4NjcxN30.8VuqDOw7LGXohdGSzMoZzGSJzCbr5l2lESwba_l-owE';

// ── DEMO DATA (loads instantly, zero network calls) ──
const DESTS = [
    { id:'d1', name:'Bora Bora', country:'French Polynesia', region:'Pacific Islands', description:'Crystal-clear turquoise lagoons surrounded by lush tropical peaks. The ultimate overwater-bungalow honeymoon escape.', image_url:'https://images.unsplash.com/photo-1589197331516-4d84b72ebde3?w=800', climate:'Tropical', best_months:['May','Jun','Jul','Aug','Sep','Oct'], avg_price_pp:4500, rating:4.5, tags:['beach','luxury','romantic','island'], is_featured:true },
    { id:'d2', name:'Santorini', country:'Greece', region:'Mediterranean', description:'Iconic white-washed villages perched on volcanic cliffs with breathtaking sunset views over the Aegean Sea.', image_url:'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=800', climate:'Mediterranean', best_months:['Apr','May','Jun','Sep','Oct'], avg_price_pp:2800, rating:5.0, tags:['beach','culture','romantic','scenic'], is_featured:true },
    { id:'d3', name:'Maldives', country:'Maldives', region:'Indian Ocean', description:'Private island paradise with pristine white sand beaches and vibrant coral reefs just steps from your villa.', image_url:'https://images.unsplash.com/photo-1514282401047-d79a71a590e8?w=800', climate:'Tropical', best_months:['Nov','Dec','Jan','Feb','Mar','Apr'], avg_price_pp:5200, rating:5.0, tags:['beach','luxury','diving','island'], is_featured:true },
    { id:'d4', name:'Amalfi Coast', country:'Italy', region:'Mediterranean', description:'Dramatic coastline dotted with pastel-coloured villages, world-class cuisine, and the romance of la dolce vita.', image_url:'https://images.unsplash.com/photo-1534008897995-27a23e859048?w=800', climate:'Mediterranean', best_months:['May','Jun','Jul','Sep'], avg_price_pp:3100, rating:4.0, tags:['culture','scenic','food','romantic'], is_featured:true },
    { id:'d5', name:'Bali', country:'Indonesia', region:'South-East Asia', description:'Enchanting island blending ancient temples, emerald rice terraces, and luxurious cliff-top resorts.', image_url:'https://images.unsplash.com/photo-1537996194471-e657df975ab4?w=800', climate:'Tropical', best_months:['Apr','May','Jun','Jul','Aug','Sep'], avg_price_pp:2200, rating:5.0, tags:['culture','beach','adventure','spa'], is_featured:false },
    { id:'d6', name:'Seychelles', country:'Seychelles', region:'Indian Ocean', description:'Pristine archipelago with giant granite boulders, powder-white beaches, and lush tropical forests.', image_url:'https://images.unsplash.com/photo-1589979481223-deb893043163?w=800', climate:'Tropical', best_months:['Apr','May','Oct','Nov'], avg_price_pp:4800, rating:4.5, tags:['beach','luxury','nature','island'], is_featured:false },
    { id:'d7', name:'Kyoto', country:'Japan', region:'East Asia', description:'Ancient capital where serene bamboo groves, golden temples, and exquisite kaiseki dining create timeless romance.', image_url:'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?w=800', climate:'Temperate', best_months:['Mar','Apr','Oct','Nov'], avg_price_pp:3400, rating:4.5, tags:['culture','scenic','food','temples'], is_featured:false },
    { id:'d8', name:'Maui', country:'United States', region:'Pacific Islands', description:'Volcanic landscapes meet golden beaches — sunrise at Haleakalā to the winding Road to Hana.', image_url:'https://images.unsplash.com/photo-1542259009477-d625272157b7?w=800', climate:'Tropical', best_months:['Apr','May','Sep','Oct','Nov'], avg_price_pp:3800, rating:4.0, tags:['beach','adventure','nature','scenic'], is_featured:false }
];

const PKGS = [
    { id:'p1', did:'d1', title:'Overwater Bliss', desc:'Iconic overwater bungalow with glass floors, private deck, and lagoon access.', nights:10, price:5200, inc:['return flights','overwater bungalow','breakfast daily','sunset cruise','couples spa'] },
    { id:'p2', did:'d1', title:'Lagoon Explorer', desc:'Snorkelling, jet-skiing, and a private motu picnic.', nights:7, price:4100, inc:['return flights','beachfront villa','half-board','water sports','airport transfers'] },
    { id:'p3', did:'d2', title:'Aegean Romance', desc:'Wine-tasting, caldera sunsets, and fine dining in Oia.', nights:7, price:2900, inc:['return flights','cave hotel','breakfast daily','wine tour','sunset catamaran'] },
    { id:'p4', did:'d2', title:'Island Hopper', desc:'Santorini, Mykonos, and Crete in one trip.', nights:12, price:4200, inc:['return flights','boutique hotels','ferry transfers','guided tours','half-board'] },
    { id:'p5', did:'d3', title:'Private Island Escape', desc:'Private pool villa and personal butler.', nights:8, price:6500, inc:['seaplane transfers','pool villa','all-inclusive','diving excursion','couples spa'] },
    { id:'p6', did:'d4', title:'La Dolce Vita', desc:'Legendary coast drive with Michelin-star dining.', nights:9, price:3500, inc:['return flights','boutique hotel','convertible hire','cooking class','Capri day trip'] },
    { id:'p7', did:'d5', title:'Sacred & Serene', desc:'Ubud rice terraces, Uluwatu temples, spa retreats.', nights:10, price:2400, inc:['return flights','luxury resort','breakfast daily','temple tours','spa package'] },
    { id:'p8', did:'d7', title:'Timeless Japan', desc:'Cherry blossoms, tea ceremonies, ryokan stays.', nights:9, price:3800, inc:['return flights','ryokan stay','rail pass','tea ceremony','kaiseki dinner'] }
];

const REVS = [
    { id:'r1', name:'Sophie & James', rating:5, title:'Absolutely magical', body:'The overwater bungalow exceeded every expectation. Waking up to that turquoise lagoon each morning was a dream.', date:'2025-03-15', dest:'Bora Bora', verified:true },
    { id:'r2', name:'Emma & Liam', rating:4, title:'Paradise found', body:'Stunning scenery and incredible food. The only downside was how quickly it went by!', date:'2025-01-20', dest:'Bora Bora', verified:true },
    { id:'r3', name:'Olivia & Noah', rating:5, title:'Sunset perfection', body:'Watching the sun dip below the caldera from our private terrace was the most romantic moment of our lives.', date:'2024-09-10', dest:'Santorini', verified:true },
    { id:'r4', name:'Ava & William', rating:5, title:'Worth every penny', body:'The private island experience is unmatched. Crystal clear water, incredible snorkelling, and total seclusion.', date:'2025-02-14', dest:'Maldives', verified:true },
    { id:'r5', name:'Mia & Oliver', rating:4, title:'Stunning coastline', body:'The drive along the coast was breathtaking. Positano stole our hearts. Amazing food everywhere.', date:'2024-07-22', dest:'Amalfi Coast', verified:true },
    { id:'r6', name:'Charlotte & Harry', rating:5, title:'Spiritual and beautiful', body:'Bali offered the perfect mix of culture, relaxation, and adventure. The rice terraces were incredible.', date:'2025-04-01', dest:'Bali', verified:true }
];


// ── SUPABASE: Only load SDK if real credentials are provided ──
let sb = null;
let live = false;

if (!SUPABASE_URL.includes('YOUR_PROJECT_ID') && SUPABASE_ANON !== 'YOUR_ANON_KEY') {
    // Real credentials detected — load Supabase SDK dynamically
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js';
    script.onload = function () {
        try {
            sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON);
            live = true;
            console.log('✅ Supabase connected — using live database');
        } catch (e) {
            console.warn('Supabase init failed:', e);
        }
    };
    document.head.appendChild(script);
} else {
    console.info('%c✈ DreamTrips running in DEMO MODE — replace SUPABASE_URL & SUPABASE_ANON in app.js to connect your database.', 'color:#B8860B;font-weight:bold;font-size:14px');
}


/* ============================================================
   HELPERS
   ============================================================ */
const $ = (s) => document.querySelector(s);
const $$ = (s) => [...document.querySelectorAll(s)];
const fmt = (n) => new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'GBP' }).format(n);
const fmtD = (d) => new Date(d).toLocaleDateString('en-GB', { year: 'numeric', month: 'long' });
const stars = (r) => '★'.repeat(Math.floor(r)) + (r % 1 >= 0.5 ? '½' : '') + '☆'.repeat(5 - Math.floor(r) - (r % 1 >= 0.5 ? 1 : 0));

function toast(msg, type) {
    type = type || 'info';
    var t = document.createElement('div');
    t.className = 'toast toast--' + type;
    t.textContent = msg;
    $('#toasts').appendChild(t);
    setTimeout(function () { t.remove(); }, 4000);
}

function closeModal(id) {
    document.getElementById(id).classList.remove('active');
}


/* ============================================================
   NAVBAR
   ============================================================ */
window.addEventListener('scroll', function () {
    $('#navbar').classList.toggle('scrolled', window.scrollY > 60);
});

$('#nav-toggle').addEventListener('click', function () {
    $('#nav-links').classList.toggle('open');
});

$$('a[href^="#"]').forEach(function (a) {
    a.addEventListener('click', function (e) {
        e.preventDefault();
        var target = document.querySelector(a.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth' });
            $('#nav-links').classList.remove('open');
        }
    });
});


/* ============================================================
   DESTINATIONS — READ
   ============================================================ */
function renderDests(list) {
    $('#dest-grid').innerHTML = list.map(function (d) {
        return '<article class="dest-card fade-in" onclick="openDest(\'' + d.id + '\')">' +
            '<div class="dest-card__img">' +
                '<img src="' + d.image_url + '" alt="' + d.name + '" loading="lazy" />' +
                (d.is_featured ? '<span class="dest-card__badge">Featured</span>' : '') +
                '<span class="dest-card__price-tag">From <em>' + fmt(d.avg_price_pp) + '</em> pp</span>' +
            '</div>' +
            '<div class="dest-card__body">' +
                '<p class="dest-card__region">' + d.region + '</p>' +
                '<h3 class="dest-card__name">' + d.name + ', ' + d.country + '</h3>' +
                '<p class="dest-card__desc">' + d.description + '</p>' +
                '<div class="dest-card__meta">' +
                    '<div class="dest-card__rating"><span class="stars">' + stars(d.rating) + '</span> ' + d.rating.toFixed(1) + '</div>' +
                    '<div class="dest-card__tags">' + d.tags.slice(0, 3).map(function (t) { return '<span class="tag">' + t + '</span>'; }).join('') + '</div>' +
                '</div>' +
            '</div>' +
        '</article>';
    }).join('');
    observeFade();
}


/* ============================================================
   DESTINATION MODAL + PACKAGES — READ
   ============================================================ */
function openDest(id) {
    var d = DESTS.find(function (x) { return x.id === id; });
    if (!d) return;
    var pkgs = PKGS.filter(function (p) { return p.did === id; });

    $('#dest-modal-content').innerHTML =
        '<h2>' + d.name + '</h2>' +
        '<p class="section-label" style="margin-bottom:1rem">' + d.country + ' · ' + d.region + '</p>' +
        '<p style="color:var(--text-soft);line-height:1.7;margin-bottom:1.5rem">' + d.description + '</p>' +
        '<div style="display:flex;gap:1rem;flex-wrap:wrap;margin-bottom:1.5rem">' +
            '<span class="tag">🌡 ' + d.climate + '</span>' +
            '<span class="tag">📅 ' + d.best_months.join(', ') + '</span>' +
            '<span class="tag">⭐ ' + d.rating.toFixed(1) + '</span>' +
        '</div>' +
        '<hr class="gold-line" style="margin-bottom:1.5rem" />' +
        '<h3 style="margin-bottom:1rem">Available Packages</h3>' +
        pkgs.map(function (p) {
            return '<div style="padding:1.2rem;border:1px solid var(--border-light);border-radius:var(--radius-md);margin-bottom:1rem">' +
                '<div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.5rem">' +
                    '<h4 style="font-family:var(--ff-display)">' + p.title + '</h4>' +
                    '<span style="font-weight:700;color:var(--accent);font-size:1.1rem">' + fmt(p.price) + ' <small style="font-weight:400;color:var(--text-muted)">pp</small></span>' +
                '</div>' +
                '<p style="font-size:0.875rem;color:var(--text-soft);margin:0.5rem 0">' + p.desc + '</p>' +
                '<p style="font-size:0.775rem;color:var(--text-muted)">' + p.nights + ' nights · ' + p.inc.join(', ') + '</p>' +
                '<button class="btn btn--primary btn--sm mt-2" onclick="selectPkg(\'' + p.id + '\',\'' + p.title + '\',' + p.price + ',' + p.nights + ')">Book This Package</button>' +
            '</div>';
        }).join('');

    $('#dest-modal').classList.add('active');
}


/* ============================================================
   RECOMMENDATION ENGINE — READ (filtered)
   ============================================================ */
$('#recommend-form').addEventListener('submit', function (e) {
    e.preventDefault();
    var cl = $('#rec-climate').value;
    var bu = Number($('#rec-budget').value) || 99999;
    var interest = $('#rec-interest').value;

    var res = DESTS.filter(function (d) {
        if (cl && d.climate !== cl) return false;
        if (d.avg_price_pp > bu) return false;
        if (interest && d.tags.indexOf(interest) === -1) return false;
        return true;
    }).slice(0, 4);

    var rd = $('#rec-results');
    if (!res.length) {
        rd.innerHTML = '<div class="recommend__results-empty"><div class="icon">🔍</div><p>No matches. Try adjusting your preferences.</p></div>';
        return;
    }

    rd.innerHTML = '<div class="destinations__grid" style="grid-template-columns:repeat(auto-fill,minmax(260px,1fr))">' +
        res.map(function (d) {
            return '<article class="dest-card" onclick="openDest(\'' + d.id + '\')" style="cursor:pointer">' +
                '<div class="dest-card__img" style="height:160px"><img src="' + d.image_url + '" alt="' + d.name + '" loading="lazy" /><span class="dest-card__price-tag">From <em>' + fmt(d.avg_price_pp) + '</em></span></div>' +
                '<div class="dest-card__body"><p class="dest-card__region">' + d.region + '</p><h3 class="dest-card__name" style="font-size:1.1rem">' + d.name + '</h3><p class="dest-card__desc">' + d.description + '</p></div>' +
            '</article>';
        }).join('') + '</div>';
});


/* ============================================================
   ITINERARY PLANNER — CREATE, READ, UPDATE, DELETE
   ============================================================ */
var curItin = null;
var items = [];
var selDay = 1;

// CREATE itinerary
function createItin() {
    var title = prompt('Name your itinerary:', 'My Honeymoon Itinerary');
    if (!title) return;
    curItin = { id: crypto.randomUUID(), title: title };
    items = [];
    selDay = 1;
    renderItin();
    toast('Itinerary created!', 'success');
    if (live && sb) sb.from('itineraries').insert([{ title: title, notes: '' }]);
}

// CREATE activity
function addAct() {
    $('#act-modal').classList.add('active');
    $('#activity-form').onsubmit = function (e) {
        e.preventDefault();
        var it = {
            id: crypto.randomUUID(),
            day: selDay,
            title: $('#act-title').value,
            desc: $('#act-desc').value,
            time: $('#act-time').value,
            loc: $('#act-location').value,
            cat: $('#act-category').value,
            ord: items.filter(function (i) { return i.day === selDay; }).length
        };
        items.push(it);
        // Supabase CREATE
        if (live && sb) {
            sb.from('itinerary_items').insert([{
                itinerary_id: curItin.id, day_number: it.day, title: it.title,
                description: it.desc, time_slot: it.time, location: it.loc,
                category: it.cat, sort_order: it.ord
            }]);
        }
        closeModal('act-modal');
        $('#activity-form').reset();
        renderItin();
        toast('Activity added!', 'success');
    };
}

// UPDATE activity
function editAct(id) {
    var it = items.find(function (i) { return i.id === id; });
    if (!it) return;
    $('#act-title').value = it.title || '';
    $('#act-desc').value = it.desc || '';
    $('#act-time').value = it.time || '';
    $('#act-location').value = it.loc || '';
    $('#act-category').value = it.cat || 'activity';
    $('#act-modal').classList.add('active');
    $('#activity-form').onsubmit = function (e) {
        e.preventDefault();
        it.title = $('#act-title').value;
        it.desc = $('#act-desc').value;
        it.time = $('#act-time').value;
        it.loc = $('#act-location').value;
        it.cat = $('#act-category').value;
        // Supabase UPDATE
        if (live && sb) {
            sb.from('itinerary_items').update({
                title: it.title, description: it.desc, time_slot: it.time,
                location: it.loc, category: it.cat
            }).eq('id', id);
        }
        closeModal('act-modal');
        $('#activity-form').reset();
        renderItin();
        toast('Updated!', 'success');
    };
}

// DELETE activity
function delAct(id) {
    if (!confirm('Remove this activity?')) return;
    items = items.filter(function (i) { return i.id !== id; });
    // Supabase DELETE
    if (live && sb) sb.from('itinerary_items').delete().eq('id', id);
    renderItin();
    toast('Removed', 'info');
}

function selectDay(d) { selDay = d; renderItin(); }

function addNewDay() {
    selDay = Math.max(selDay, items.reduce(function (m, i) { return Math.max(m, i.day); }, 0)) + 1;
    renderItin();
}

// Render itinerary
function renderItin() {
    var panel = $('#itin-panel');
    var sidebar = $('#day-list');

    if (!curItin) {
        panel.innerHTML = '<div style="text-align:center;padding:4rem 2rem">' +
            '<p style="font-size:3rem;margin-bottom:1rem;opacity:0.3">✈️</p>' +
            '<h3 style="margin-bottom:0.5rem">Start Planning Your Honeymoon</h3>' +
            '<p style="color:var(--text-muted);margin-bottom:1.5rem">Create an itinerary to begin adding activities.</p>' +
            '<button class="btn btn--primary" onclick="createItin()">Create Itinerary</button></div>';
        sidebar.innerHTML = '';
        return;
    }

    var mx = Math.max(selDay, items.reduce(function (m, i) { return Math.max(m, i.day); }, 1));
    var days = [];
    for (var d = 1; d <= mx; d++) days.push(d);

    sidebar.innerHTML = days.map(function (d) {
        var count = items.filter(function (i) { return i.day === d; }).length;
        return '<li><button class="itinerary__day-btn ' + (d === selDay ? 'active' : '') + '" onclick="selectDay(' + d + ')">Day ' + d +
            '<small style="display:block;font-weight:400;font-size:0.7rem;opacity:0.7">' + count + ' activities</small></button></li>';
    }).join('');

    var dayItems = items.filter(function (i) { return i.day === selDay; }).sort(function (a, b) { return a.ord - b.ord; });

    panel.innerHTML = '<div class="itinerary__panel-header"><div><h3>' + curItin.title + '</h3><p style="font-size:0.875rem;color:var(--text-muted)">Day ' + selDay + '</p></div><button class="btn btn--primary btn--sm" onclick="addAct()">+ Add Activity</button></div>' +
        (dayItems.length ? dayItems.map(function (i) {
            return '<div class="activity-item">' +
                '<div class="activity-item__time"><span>' + (i.time || '—') + '</span></div>' +
                '<div class="activity-item__dot"></div>' +
                '<div class="activity-item__content">' +
                    '<h4 class="activity-item__title">' + i.title + '</h4>' +
                    '<p class="activity-item__desc">' + (i.desc || '') + '</p>' +
                    (i.loc ? '<p style="font-size:0.775rem;color:var(--text-muted);margin-top:0.25rem">📍 ' + i.loc + '</p>' : '') +
                    '<span class="activity-item__cat cat-' + i.cat + '">' + i.cat + '</span>' +
                '</div>' +
                '<div class="activity-item__actions">' +
                    '<button onclick="editAct(\'' + i.id + '\')" title="Edit">✎</button>' +
                    '<button class="del" onclick="delAct(\'' + i.id + '\')" title="Delete">✕</button>' +
                '</div></div>';
        }).join('') : '<div style="text-align:center;padding:3rem;color:var(--text-muted)"><p style="font-size:2rem;margin-bottom:0.5rem;opacity:0.3">📋</p><p>No activities for Day ' + selDay + ' yet.</p></div>');
}


/* ============================================================
   REVIEWS — READ + CREATE
   ============================================================ */
function renderRevs() {
    $('#reviews-grid').innerHTML = REVS.map(function (r) {
        return '<div class="review-card fade-in">' +
            '<div class="review-card__header"><div>' +
                '<p class="review-card__author">' + r.name + '</p>' +
                '<p class="review-card__date">' + fmtD(r.date) + ' · ' + r.dest + '</p>' +
            '</div><div class="review-card__stars">' + '★'.repeat(r.rating) + '☆'.repeat(5 - r.rating) + '</div></div>' +
            (r.title ? '<p class="review-card__title">"' + r.title + '"</p>' : '') +
            '<p class="review-card__body">' + r.body + '</p>' +
            (r.verified ? '<p class="review-card__verified">✓ Verified Trip</p>' : '') +
        '</div>';
    }).join('');
    observeFade();
}

// Star rating input
var selRating = 0;
$$('#star-input button').forEach(function (b) {
    b.addEventListener('click', function () {
        selRating = Number(b.dataset.value);
        $$('#star-input button').forEach(function (x) {
            x.classList.toggle('active', Number(x.dataset.value) <= selRating);
        });
    });
});

// Submit review — CREATE
$('#review-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!selRating) { toast('Please select a rating', 'error'); return; }

    var destId = $('#rev-destination').value;
    var destObj = DESTS.find(function (d) { return d.id === destId; });

    var rev = {
        id: crypto.randomUUID(),
        name: $('#rev-name').value,
        rating: selRating,
        title: $('#rev-title').value,
        body: $('#rev-body').value,
        date: $('#rev-date').value || new Date().toISOString().split('T')[0],
        dest: destObj ? destObj.name : '',
        verified: false
    };
    REVS.unshift(rev);

    // Supabase CREATE
    if (live && sb) {
        sb.from('reviews').insert([{
            reviewer_name: rev.name, destination_id: destId || null,
            rating: rev.rating, title: rev.title, body: rev.body,
            travel_date: $('#rev-date').value || null
        }]);
    }

    renderRevs();
    $('#review-form').reset();
    selRating = 0;
    $$('#star-input button').forEach(function (b) { b.classList.remove('active'); });
    toast('Thanks for your review!', 'success');
});


/* ============================================================
   BOOKING — CREATE
   ============================================================ */
var selectedPkg = null;

function selectPkg(id, title, price, nights) {
    selectedPkg = { id: id, title: title, price: price, nights: nights };
    closeModal('dest-modal');
    document.getElementById('booking').scrollIntoView({ behavior: 'smooth' });
    updSum();
    toast('Selected: ' + title, 'info');
}

function updSum() {
    var s = $('#booking-summary');
    var g = Number($('#book-guests').value) || 2;
    if (!selectedPkg) {
        s.innerHTML = '<p style="color:var(--text-muted);text-align:center;font-size:0.875rem">Select a package from our destinations above.</p>';
        return;
    }
    var total = selectedPkg.price * g;
    s.innerHTML =
        '<div class="booking__summary-row"><span>Package</span><span>' + selectedPkg.title + '</span></div>' +
        '<div class="booking__summary-row"><span>Duration</span><span>' + selectedPkg.nights + ' nights</span></div>' +
        '<div class="booking__summary-row"><span>Per person</span><span>' + fmt(selectedPkg.price) + '</span></div>' +
        '<div class="booking__summary-row"><span>Guests</span><span>' + g + '</span></div>' +
        '<div class="booking__summary-row total"><span>Total</span><span>' + fmt(total) + '</span></div>';
}

$('#book-guests').addEventListener('change', updSum);

$('#booking-form').addEventListener('submit', function (e) {
    e.preventDefault();
    if (!selectedPkg) { toast('Select a package first', 'error'); return; }
    var g = Number($('#book-guests').value) || 2;

    // Supabase CREATE
    if (live && sb) {
        sb.from('bookings').insert([{
            package_id: selectedPkg.id,
            guest_name: $('#book-name').value,
            guest_email: $('#book-email').value,
            travel_date: $('#book-date').value,
            num_guests: g,
            special_requests: $('#book-requests').value,
            total_price: selectedPkg.price * g,
            status: 'pending'
        }]);
    }

    toast('Booking confirmed! Check your email for details.', 'success');
    $('#booking-form').reset();
    selectedPkg = null;
    updSum();
});


/* ============================================================
   ENQUIRY — CREATE
   ============================================================ */
$('#enquiry-form').addEventListener('submit', function (e) {
    e.preventDefault();

    // Supabase CREATE
    if (live && sb) {
        sb.from('enquiries').insert([{
            name: $('#enq-name').value,
            email: $('#enq-email').value,
            phone: $('#enq-phone').value,
            message: $('#enq-message').value,
            destination_id: $('#enq-destination').value || null
        }]);
    }

    toast("Enquiry sent! We'll be in touch.", 'success');
    $('#enquiry-form').reset();
});


/* ============================================================
   POPULATE DESTINATION SELECTS
   ============================================================ */
$$('.dest-select').forEach(function (sel) {
    DESTS.forEach(function (d) {
        var o = document.createElement('option');
        o.value = d.id;
        o.textContent = d.name;
        sel.appendChild(o);
    });
});


/* ============================================================
   SCROLL FADE-IN OBSERVER
   ============================================================ */
function observeFade() {
    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });
    $$('.fade-in:not(.visible)').forEach(function (el) { observer.observe(el); });
}


/* ============================================================
   INIT — Everything renders immediately from demo data
   ============================================================ */
renderDests(DESTS);
renderRevs();
renderItin();
updSum();
observeFade();
