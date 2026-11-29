// js/app.js - Master Command Center Controller (Completo al 100% & Gestione Piani Dinamici per 26 Prodotti)

window.allProjects = [];
window.sheetPendingRestaurants = [];
window.loadMasterData = loadMasterData;

window.currentDensity = localStorage.getItem('portal_density') || 'compact';

function toggleDensity() {
    window.currentDensity = window.currentDensity === 'compact' ? 'expanded' : 'compact';
    localStorage.setItem('portal_density', window.currentDensity);
    updateDensityButtonUI();
    applyFilters();
}

function updateDensityButtonUI() {
    const btn = document.getElementById('btn-density-toggle');
    const label = document.getElementById('density-label');
    const icon = document.getElementById('density-icon');
    if (!btn || !label || !icon) return;

    if (window.currentDensity === 'compact') {
        label.innerText = "Vista Espansa";
        icon.className = "fa-solid fa-expand text-purple-400";
        btn.classList.add('border-purple-500/40', 'bg-purple-950/20');
    } else {
        label.innerText = "Vista Compatta";
        icon.className = "fa-solid fa-compress text-purple-400";
        btn.classList.remove('border-purple-500/40', 'bg-purple-950/20');
    }
}

async function loadMasterData() {
    try {
        const data = await fetchSupabaseProjects();
        window.allProjects = data || [];
        applyFilters();
        return true;
    } catch (err) {
        console.error("Errore loadMasterData:", err);
        return false;
    }
}

async function fetchPendingRestaurantsFromSheet() {
    const select = document.getElementById('c-sheet-restaurant');
    if (!select) return;
    select.innerHTML = `<option value="">Caricamento dal Foglio Google...</option>`;
    try {
        const res = await fetch('https://n8n.rmstudio.app/webhook/get-pending-restaurants');
        const data = await res.json();
        if (data.success && data.restaurants && data.restaurants.length > 0) {
            window.sheetPendingRestaurants = data.restaurants;
            let opt = `<option value="">-- Seleziona un Ristorante (${data.restaurants.length} pronti) --</option>`;
            data.restaurants.forEach((r, idx) => {
                opt += `<option value="${idx}">${r.nome || 'Senza Nome'} (${r.sito || 'Nessun Sito'})</option>`;
            });
            select.innerHTML = opt;
        } else {
            select.innerHTML = `<option value="">Nessun ristorante da elaborare nel foglio.</option>`;
        }
    } catch (err) {
        select.innerHTML = `<option value="">Errore connessione Sheet</option>`;
    }
}

function onRestaurantSelectedFromSheet() {
    const idx = document.getElementById('c-sheet-restaurant').value;
    if (idx === "" || !window.sheetPendingRestaurants[idx]) return;
    const r = window.sheetPendingRestaurants[idx];
    if (r.nome) document.getElementById('c-name').value = r.nome;
    if (r.sito) document.getElementById('c-url').value = r.sito;
    if (r.telefono) document.getElementById('c-phone').value = r.telefono;
    document.getElementById('c-title').value = "Smart Experience Page";
    document.getElementById('c-price').value = 350;
}

// 3. MATRICE PIANI & CONFIGURAZIONE UFFICIALE DEI 26 PRODOTTI
const SAAS_CONFIG = {
    radio_tv: {
        url: "https://radio.rmstudio.app/tv?locale=damare&autostart=1",
        label: "Link Smart TV Locale o Codice Slug",
        plans: [
            { id: "business", price: 79, title: "FF Radio TV • Piano Business (€79/m)", label: "Business — €79.00/mese (Bar & Ristoranti, Più Scelto)" },
            { id: "start", price: 49, title: "FF Radio TV • Piano Start (€49/m)", label: "Start — €49.00/mese (Attesa & Negozi, Zero SIAE)" },
            { id: "fitness", price: 119, title: "FF Radio TV • Piano Fitness (€119/m)", label: "Fitness — €119.00/mese (Palestre & Corsi Live)" },
            { id: "setup", price: 99, title: "FF Radio TV • Setup Chiavi in Mano", label: "Setup Una Tantum — €99.00" }
        ]
    },
    radio_spot: {
        url: "https://radio.rmstudio.app/ascolta",
        label: "Sito Web Sponsor / Spot",
        plans: [
            { id: "pro", price: 49, title: "FF Radio Live • Spot Pro H24 (€49/m)", label: "Spot Pro — €49.00/mese (~400 passaggi, Più Scelto)" },
            { id: "starter", price: 29, title: "FF Radio Live • Spot Start (~150 passaggi)", label: "Spot Start — €29.00/mese (~150 passaggi)" },
            { id: "sponsor", price: 99, title: "FF Radio Live • Main Sponsor Network (€99/m)", label: "Main Sponsor — €99.00/mese (Alta Rotazione H24)" }
        ]
    },
    superprof: {
        url: "https://superprof.rmstudio.app",
        label: "Sito Web / Piattaforma Docente (opzionale)",
        plans: [
            { id: "starter", price: 19, title: "SuperProf • Starter Prof (250 Crediti)", label: "Starter Prof — €19.00 (250 Crediti)" },
            { id: "pro", price: 49, title: "SuperProf • Anno Scolastico Pro (1.000 Crediti)", label: "Anno Scolastico Pro — €49.00 (1.000 Crediti, Consigliato)" },
            { id: "school", price: 119, title: "SuperProf • Dipartimento & Team (3.000 Crediti)", label: "Dipartimento & Team — €119.00 (3.000 Crediti Condivisibili)" }
        ]
    },
    nexus: {
        url: "https://www.azienda.it",
        label: "Sito Web Azienda (per Generazione Shadow-Proxy)",
        plans: [
            { id: "pro", price: 99, title: "NexusAI • Sales Overlay Pro (Intero Sito + Prenotazioni)", label: "Nexus Pro — €99.00/mese (Scansione Intero Sito + Prenotazioni)" },
            { id: "base", price: 49, title: "NexusAI • Starter Base (Scansione 1 Pagina)", label: "Piano Base — €49.00/mese (1 Chatbot, Scansione 1 Pagina)" }
        ]
    },
    concierge: {
        url: "https://www.hotel.it",
        label: "Sito Web Struttura Ricettiva (Hotel / B&B)",
        plans: [
            { id: "pro", price: 179, title: "Concierge24 • Giulia Voice Pro (450 min)", label: "Ricarica Pro — €179.00 (450 min, Più Scelto)" },
            { id: "base", price: 49, title: "Concierge24 • Ricarica Base (100 min)", label: "Ricarica Base — €49.00 (100 min)" },
            { id: "max", price: 349, title: "Concierge24 • Ricarica Max (1000 min)", label: "Ricarica Max — €349.00 (1000 min)" },
            { id: "setup", price: 149, title: "Concierge24 • Setup Chiavi in Mano", label: "Setup Una Tantum — €149.00" }
        ]
    },
    dentis: {
        url: "https://www.sanadent.it/",
        label: "Sito Web Studio Dentistico (per Scraping AI)",
        plans: [
            { id: "pro", price: 149, title: "Dentis AI • Serena PRO (H24 + WhatsApp)", label: "Serena PRO — €149.00/mese (Abbonamento H24 + WA)" },
            { id: "starter", price: 79, title: "Dentis AI • Serena Starter (Fuori Orario)", label: "Serena Starter — €79.00/mese (Abbonamento Fuori Orario)" },
            { id: "elite", price: 299, title: "Dentis AI • Clinic Elite (Multi-Sede)", label: "Clinic Elite — €299.00/mese (Abbonamento Multi-Sede)" },
            { id: "pack_100", price: 49, title: "Dentis AI • Ricarica Base (100 min)", label: "⚡ Ricarica Base — €49.00 una tantum (100 min, No Canone)" },
            { id: "pack_450", price: 179, title: "Dentis AI • Ricarica Pro (450 min)", label: "⚡ Ricarica Pro — €179.00 una tantum (450 min, Più Scelto)" },
            { id: "pack_1000", price: 349, title: "Dentis AI • Ricarica Max (1000 min)", label: "⚡ Ricarica Max — €349.00 una tantum (1000 min, No Canone)" }
        ]
    },
    lexis: {
        url: "https://www.studiolegale.it/",
        label: "Sito Web Studio Legale (per Scraping AI)",
        plans: [
            { id: "pro", price: 149, title: "Lexis AI • Chiara PRO (H24 Formale)", label: "Chiara PRO — €149.00/mese (Abbonamento H24 + Calendar)" },
            { id: "starter", price: 79, title: "Lexis AI • Chiara Starter (Filtro Chiamate)", label: "Chiara Starter — €79.00/mese (Abbonamento Fuori Orario)" },
            { id: "elite", price: 299, title: "Lexis AI • Studio Elite (Multi-Avvocati)", label: "Studio Elite — €299.00/mese (Abbonamento Multi-Avvocati)" },
            { id: "pack_100", price: 49, title: "Lexis AI • Ricarica Base (100 min)", label: "⚡ Ricarica Base — €49.00 una tantum (100 min, No Canone)" },
            { id: "pack_450", price: 179, title: "Lexis AI • Ricarica Pro (450 min)", label: "⚡ Ricarica Pro — €179.00 una tantum (450 min, Più Scelto)" },
            { id: "pack_1000", price: 349, title: "Lexis AI • Ricarica Max (1000 min)", label: "⚡ Ricarica Max — €349.00 una tantum (1000 min, No Canone)" }
        ]
    },
    elena: {
        url: "https://www.ristorante.it",
        label: "Sito Web del Ristorante / Pizzeria (per Scraping AI)",
        plans: [
            { id: "pro", price: 149, title: "Elena AI • Hostess PRO (H24 Sala + WhatsApp)", label: "Elena PRO — €149.00/mese (Abbonamento H24 + WA)" },
            { id: "starter", price: 79, title: "Elena AI • Hostess Starter (Fuori Orario)", label: "Elena Starter — €79.00/mese (Abbonamento Chiusure)" },
            { id: "elite", price: 299, title: "Elena AI • Ristorante Elite (Multi-Sala)", label: "Ristorante Elite — €299.00/mese (Abbonamento Multi-Locale)" },
            { id: "pack_100", price: 49, title: "Elena AI • Ricarica Base (100 min)", label: "⚡ Ricarica Base — €49.00 una tantum (100 min, No Canone)" },
            { id: "pack_450", price: 179, title: "Elena AI • Ricarica Pro (450 min)", label: "⚡ Ricarica Pro — €179.00 una tantum (450 min, Più Scelto)" },
            { id: "pack_1000", price: 349, title: "Elena AI • Ricarica Max (1000 min)", label: "⚡ Ricarica Max — €349.00 una tantum (1000 min, No Canone)" }
        ]
    },
    vittoria: {
        url: "https://www.agenzia.it",
        label: "Sito Web dell'Agenzia (per Scraping AI)",
        plans: [
            { id: "pack_450", price: 179, title: "Vittoria AI • Ricarica Pro (450 min)", label: "⚡ Ricarica Pro — €179.00 una tantum (450 min, Consigliato)" },
            { id: "pack_100", price: 49, title: "Vittoria AI • Ricarica Base (100 min)", label: "⚡ Ricarica Base — €49.00 una tantum (100 min, No Canone)" },
            { id: "pack_1000", price: 349, title: "Vittoria AI • Ricarica Max (1000 min)", label: "⚡ Ricarica Max — €349.00 una tantum (1000 min, No Canone)" },
            { id: "pro", price: 149, title: "Vittoria AI • Centralino PRO (Discovery Call H24)", label: "Vittoria PRO — €149.00/mese (Abbonamento H24)" },
            { id: "starter", price: 79, title: "Vittoria AI • Centralino Starter", label: "Vittoria Starter — €79.00/mese (Abbonamento Ufficio)" },
            { id: "elite", price: 299, title: "Vittoria AI • Agency Elite (Multi-Team)", label: "Agency Elite — €299.00/mese (Abbonamento Team)" }
        ]
    },
    locanda: {
        url: "https://www.ristorante.it",
        label: "Sito Web o Pagina Social del Locale",
        plans: [
            { id: "visual", price: 169, title: "Locanda Digitale • Living 3D Menu & Compleanni", label: "Gourmet 12 — €169.00 una tantum (12 Piatti 3D a 60 FPS)" },
            { id: "starter", price: 89, title: "Locanda Digitale • Signature 5 (Living 3D)", label: "Signature 5 — €89.00 una tantum (5 Piatti Forti 3D)" },
            { id: "allin", price: 290, title: "Locanda Digitale • Grand Carta 25+ & Marketing Suite", label: "Grand Carta — €290.00 una tantum (25+ Piatti + Bancomat Compleanni)" }
        ]
    },
    radar: {
        url: "https://www.autosalone.it",
        label: "Sito Web dell'Autosalone / Concessionario",
        plans: [
            { id: "pro", price: 179, title: "DriveMotion RADAR • PRO Regionale (5 Prov.)", label: "Radar PRO Regionale — €179.00/mese (Fino a 5 Province, Più Scelto)" },
            { id: "starter", price: 99, title: "DriveMotion RADAR • Starter Salone (1 Prov.)", label: "Starter Salone — €99.00/mese (1 Provincia)" },
            { id: "enterprise", price: 349, title: "DriveMotion RADAR • Enterprise Nazionale (107 Prov.)", label: "Enterprise Nazionale — €349.00/mese (Italia Completa)" }
        ]
    },
    forma_materia: {
        url: "https://formamateria.rmstudio.app/studio",
        label: "URL Destinazione Studio",
        plans: [
            { id: "pro", price: 249, title: "Forma & Materia • Atelier Pro 4K (20 Render)", label: "Atelier Pro 4K — €249.00 una tantum (20 Render + Note a mano)" },
            { id: "starter", price: 99, title: "Forma & Materia • Progetto Singolo (6 Render HD)", label: "Progetto Singolo — €99.00 una tantum (6 Render HD)" },
            { id: "studio", price: 590, title: "Forma & Materia • Grand Studio 4K (60 Render)", label: "Grand Studio — €590.00 una tantum (60 Render + Tavole A3)" }
        ]
    },
    aura: {
        url: "https://aura.rmstudio.app/radar.html",
        label: "URL Stanza Radar",
        plans: [
            { id: "pro_monthly", price: 19, title: "AURA • Pro Mensile (Crash Guard SOS)", label: "AURA Pro Mensile — €19.00/mese (Raggio illimitato + SOS WhatsApp)" },
            { id: "pass_viaggio", price: 4.90, title: "AURA • Pass Viaggio Singolo 24h", label: "Pass Viaggio Singolo — €4.90 (24h, fino a 10 dispositivi)" },
            { id: "studio_hub", price: 79, title: "AURA • Aziende & Vigilanza B2B (D.Lgs. 81/08)", label: "Aziende & Vigilanza — €79.00/mese (Lavoratori Isolati D.Lgs. 81/08)" }
        ]
    },
    eternia: {
        url: "https://www.onoranzefunebri.it",
        label: "Sito Web dell'Impresa Funebre",
        plans: [
            { id: "hub", price: 690, title: "ETERNIA • Hub Agenzia B2B (10 Cerimonie)", label: "Agency Hub B2B — €690.00 (10 Cerimonie, Marchio White-Label)" },
            { id: "starter", price: 79, title: "ETERNIA • Credit Starter (1 Cerimonia)", label: "Credit Starter — €79.00 (1 Memoriale attivo 1 anno)" },
            { id: "vip", price: 199, title: "ETERNIA • Servizio VIP Chiavi in Mano", label: "Servizio VIP — €199.00 (Allestimento e consegna in 2 ore)" },
            { id: "echi", price: 300, title: "ETERNIA • Add-On Echi (Brano Inedito SIAE)", label: "Add-On Echi — €300.00 (Brano d'Autore Inedito SIAE)" }
        ]
    },
    love: {
        url: "https://www.weddingplanner.it",
        label: "Sito Web Agenzia Wedding Planner",
        plans: [
            { id: "hub", price: 490, title: "LOVE • Agency Hub B2B (10 Nozze)", label: "Agency Hub B2B — €490.00 (10 Nozze, Invio WA 1-Tap)" },
            { id: "self", price: 149, title: "LOVE • Sposi Self-Service", label: "Sposi Self-Service — €149.00 una tantum" },
            { id: "vip", price: 249, title: "LOVE • Sposi VIP Chiavi in Mano", label: "Sposi Chiavi in Mano — €249.00 una tantum" }
        ]
    },
    experience: {
        url: "https://www.ristorante.it",
        label: "Sito Web Ristorante (per Scraping AI)",
        plans: [
            { id: "sblocco", price: 350, title: "Smart Experience Page • Menù & Sommelier AI", label: "Smart Experience Standard — €350.00 una tantum" },
            { id: "vip", price: 390, title: "Smart Experience Page • VIP Suite + Jingle SIAE", label: "Experience VIP Suite — €390.00 una tantum (Include Jingle SIAE)" }
        ]
    },
    html: {
        url: "https://sitengine.rmstudio.app/lead",
        label: "URL Sito Web",
        plans: [
            { id: "unlock", price: 400, title: "SiteEngine Pro • Sito Web d'Autore", label: "Sblocco Sito Completo — €400.00 una tantum (1° Anno Incluso)" },
            { id: "renewal", price: 200, title: "SiteEngine Pro • Rinnovo Annuale & Hosting", label: "Rinnovo Annuale — €200.00/anno" }
        ]
    },
    hometour: {
        url: "https://www.agenziaimmobiliare.it",
        label: "URL Immobile o Agenzia",
        plans: [
            { id: "pro", price: 59, title: "HomeTour AI • Pro Pack (10 Video Reel 3D)", label: "Pro Pack — €59.00 (10 Video Reel 3D, Più Scelto)" },
            { id: "starter", price: 14.90, title: "HomeTour AI • Starter Pack (2 Video Reel)", label: "Starter Pack — €14.90 (2 Video Reel)" },
            { id: "max", price: 129, title: "HomeTour AI • Maxi Pack (25 Video Reel)", label: "Maxi Pack — €129.00 (25 Video Reel)" }
        ]
    },
    drivemotion: {
        url: "https://www.autosalone.it",
        label: "Sito Web Concessionario / Auto",
        plans: [
            { id: "pro", price: 59, title: "DriveMotion • Pro Pack (5 Video Credits Sfondo AI)", label: "Pro Pack — €59.00 (5 Video Credits con Sfondo AI)" },
            { id: "starter", price: 14.90, title: "DriveMotion • Starter Pack (1 Video HD)", label: "Starter Pack — €14.90 (1 Video HD)" },
            { id: "max", price: 129, title: "DriveMotion • Maxi Pack (15 Video Credits)", label: "Maxi Pack — €129.00 (15 Video Credits)" }
        ]
    },
    vision: {
        url: "https://www.brand.it",
        label: "URL E-Commerce o Prodotto",
        plans: [
            { id: "pro", price: 120, title: "Vision UGC • Pro Bundle (3 Video AI Hook)", label: "Vision Pro Bundle — €120.00 (3 Video AI, Più Consigliato)" },
            { id: "starter", price: 50, title: "Vision UGC • Starter Pack (1 Video AI 15s)", label: "Starter Pack — €50.00 (1 Video AI 15s)" },
            { id: "maxi", price: 340, title: "Vision UGC • Agency Maxi Pack (10 Video AI)", label: "Agency Maxi Pack — €340.00 (10 Video AI HD)" }
        ]
    },
    ares: {
        url: "https://ares.rmstudio.app",
        label: "Sito Palestra o Personal Trainer",
        plans: [
            { id: "coach", price: 99, title: "AresAI • Coach Hub B2B (30 Atleti)", label: "Coach Hub B2B — €99.00/mese (Fino a 30 Atleti)" },
            { id: "base", price: 19, title: "AresAI • Atleta PRO Mensile", label: "Atleta PRO — €19.00/mese (Accesso Vocale H24)" },
            { id: "elite", price: 199, title: "AresAI • Gym Arena Maxischermo", label: "Gym Arena — €199.00/mese (Controllo Maxischermo Sala)" }
        ]
    },
    free_energy: {
        url: "https://free-energy.rmstudio.app",
        label: "Sito Azienda Installatrice Fotovoltaico",
        plans: [
            { id: "base", price: 199, title: "Free Energy • Start Pack 10.000 Crediti", label: "Start Pack — €199.00 (10.000 Crediti)" },
            { id: "max", price: 449, title: "Free Energy • Pro Pack 25.000 Crediti", label: "Pro Pack — €449.00 (25.000 Crediti)" }
        ]
    },
    social: {
        url: "https://social.rmstudio.app",
        label: "URL Sito Brand",
        plans: [
            { id: "pro", price: 79, title: "Carousel Engine Pro", label: "Pro Pack — €79.00" },
            { id: "starter", price: 29, title: "Carousel Engine Starter", label: "Starter Pack — €29.00" },
            { id: "agency", price: 199, title: "Carousel Engine Agency Unlimited", label: "Agency Unlimited — €199.00" }
        ]
    },
    omniastudio: {
        url: "https://omniastudio.rmstudio.app",
        label: "URL Studio Professionale",
        plans: [
            { id: "lifetime", price: 699, title: "OmniaStudio PRO • Licenza Lifetime", label: "Licenza Lifetime Offline — €699.00 una tantum" }
        ]
    },
    velomotion: {
        url: "https://velomotion.rmstudio.app",
        label: "URL Officina / Rivenditore",
        plans: [
            { id: "software", price: 290, title: "VeloMotion • Sblocco Software Bosch BES3 (32 km/h)", label: "Sblocco Software (32 km/h) — €290.00 / credito" },
            { id: "hardware", price: 320, title: "VeloMotion • Sblocco Hardware (45 km/h)", label: "Sblocco Hardware (45 km/h) — €320.00 / credito" }
        ]
    },
    ff: {
        url: "https://ff.rmstudio.app",
        label: "URL Azienda per Jingle Audio",
        plans: [
            { id: "custom", price: 300, title: "FF Edizioni • Inno / Brano Inedito d'Autore SIAE", label: "Inno / Brano Inedito d'Autore SIAE — €300.00" },
            { id: "jingle", price: 250, title: "FF Edizioni • Jingle Commerciale Radio/Social", label: "Jingle Commerciale Radio/Social — €250.00" }
        ]
    }
};

function toggleModalFields() {
    const t = document.getElementById('c-type').value;
    const planSelect = document.getElementById('c-plan');
    const urlInput = document.getElementById('c-url');
    const urlLabel = document.getElementById('c-url-label');

    const cfg = SAAS_CONFIG[t] || SAAS_CONFIG.html;

    if (urlInput) urlInput.placeholder = cfg.url;
    if (urlLabel) urlLabel.innerText = cfg.label;

    if (planSelect && cfg.plans) {
        planSelect.innerHTML = cfg.plans.map(p => 
            `<option value="${p.id}" data-price="${p.price}" data-title="${p.title}">${p.label}</option>`
        ).join('');
        onPlanSelected();
    }

    const sheetBox = document.getElementById('experience-sheet-select-box');
    if (sheetBox) sheetBox.classList.toggle('hidden', t !== 'experience');
    if (t === 'experience') fetchPendingRestaurantsFromSheet();

    const expUploadBox = document.getElementById('experience-upload-box');
    if (expUploadBox) expUploadBox.classList.toggle('hidden', t !== 'experience');

    const isFile = (t === 'video' || t === 'vision');
    const fileBox = document.getElementById('file-upload-box');
    const linkBox = document.getElementById('link-input-box');
    if (fileBox) fileBox.classList.toggle('hidden', !isFile);
    if (linkBox) linkBox.classList.toggle('hidden', isFile);
}

function onPlanSelected() {
    const planSelect = document.getElementById('c-plan');
    const titleInput = document.getElementById('c-title');
    const priceInput = document.getElementById('c-price');
    if (!planSelect || !titleInput || !priceInput) return;

    const selectedOption = planSelect.options[planSelect.selectedIndex];
    if (selectedOption) {
        const title = selectedOption.getAttribute('data-title');
        const price = selectedOption.getAttribute('data-price');
        if (title) titleInput.value = title;
        if (price) priceInput.value = price;
    }
}

function getDaysAgo(dateStr) {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "";

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfTarget = new Date(d.getFullYear(), d.getMonth(), d.getDate());
    const diffDays = Math.round((startOfToday - startOfTarget) / (1000 * 60 * 60 * 24));

    if (diffDays <= 0) return "Oggi";
    if (diffDays === 1) return "Ieri";
    return `${diffDays} gg fa`;
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const icon = document.getElementById('sidebar-icon');
    if (!sidebar) return;
    sidebar.classList.toggle('sidebar-collapsed');
    const isCol = sidebar.classList.contains('sidebar-collapsed');
    if (icon) icon.className = isCol ? 'fa-solid fa-chevron-right' : 'fa-solid fa-chevron-left';
    localStorage.setItem('sidebar_collapsed', isCol ? 'true' : 'false');
}

let _filterTimer = null;
function debouncedFilters() {
    clearTimeout(_filterTimer);
    _filterTimer = setTimeout(applyFilters, 180);
}
window.debouncedFilters = debouncedFilters;

function applyFilters() {
    const fType = document.getElementById('filter-type')?.value || 'all';
    const fName = (document.getElementById('filter-name')?.value || '').toLowerCase().trim();
    const fPaid = document.getElementById('filter-paid')?.value || 'all';

    const filtered = (window.allProjects || []).filter(p => {
        if (fType !== 'all' && p.portal_type !== fType) return false;

        const match = (p.client_name || '').toLowerCase().includes(fName) || 
                      (p.client_email || '').toLowerCase().includes(fName) || 
                      (p.title || '').toLowerCase().includes(fName);
        if (!match) return false;

        const isPaid = p.is_paid === true || p.is_paid === "true";
        if (fPaid === 'paid' && !isPaid) return false;
        if (fPaid === 'unpaid' && isPaid) return false;

        return true;
    });

    renderMasterTable(filtered);
}

async function handleViewsChange(id, value) {
    const count = parseInt(value, 10);
    const validCount = isNaN(count) || count < 0 ? 0 : count;
    const isOpened = validCount > 0;

    const proj = (window.allProjects || []).find(p => p.id === id);
    if (proj) {
        proj.views_count = validCount;
        proj.is_opened = isOpened;
    }
    applyFilters();

    try {
        await updateSupabaseField(id, 'views_count', validCount);
        await updateSupabaseField(id, 'is_opened', isOpened);
    } catch (err) {
        console.error("Errore salvataggio visite:", err);
    }
}

async function handleOutreachToggle(id, isChecked) {
    const proj = (window.allProjects || []).find(p => p.id === id);
    if (proj) {
        proj.is_whatsapp_sent = isChecked;
        proj.first_email_sent = isChecked;
    }
    applyFilters();

    try {
        await updateSupabaseField(id, 'is_whatsapp_sent', isChecked);
        await updateSupabaseField(id, 'first_email_sent', isChecked);
    } catch (err) {
        console.error("Errore salvataggio outreach:", err);
    }
}

const SAAS_BADGES = {
    radio_tv: `<span class="bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">📺 radio tv</span>`,
    radio_spot: `<span class="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">📢 radio spot</span>`,
    superprof: `<span class="bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🎓 superprof</span>`,
    concierge: `<span class="bg-orange-500/15 text-orange-300 border border-orange-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🏨 concierge</span>`,
    dentis: `<span class="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🦷 dentis</span>`,
    lexis: `<span class="bg-yellow-500/15 text-yellow-300 border border-yellow-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">⚖️ lexis</span>`,
    elena: `<span class="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🍽️ elena</span>`,
    vittoria: `<span class="bg-blue-500/15 text-blue-300 border border-blue-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🚀 vittoria</span>`,
    locanda: `<span class="bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🍕 locanda</span>`,
    radar: `<span class="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🏎️ radar</span>`,
    forma_materia: `<span class="bg-amber-500/15 text-amber-300 border border-amber-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🏛️ f&amp;m</span>`,
    aura: `<span class="bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">📡 aura</span>`,
    eternia: `<span class="bg-amber-500/10 text-amber-300 border border-amber-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🕊️ eternia</span>`,
    love: `<span class="bg-pink-500/10 text-pink-300 border border-pink-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">💍 love</span>`,
    experience: `<span class="bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🍷 experience</span>`,
    html: `<span class="bg-blue-500/15 text-blue-300 border border-blue-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🌐 siteengine</span>`,
    siteengine: `<span class="bg-blue-500/15 text-blue-300 border border-blue-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🌐 siteengine</span>`,
    hometour: `<span class="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🏠 hometour</span>`,
    drivemotion: `<span class="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🚗 drivemotion</span>`,
    vision: `<span class="bg-pink-500/15 text-pink-300 border border-pink-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🎬 vision</span>`,
    nexus: `<span class="bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🤖 nexus</span>`,
    ares: `<span class="bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🏋️ ares</span>`,
    free_energy: `<span class="bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">☀️ solar</span>`,
    social: `<span class="bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">📊 social</span>`,
    omniastudio: `<span class="bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">💼 omniastudio</span>`,
    velomotion: `<span class="bg-yellow-500/15 text-yellow-300 border border-yellow-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">⚡ velomotion</span>`,
    ff: `<span class="bg-purple-500/15 text-purple-300 border border-purple-500/30 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap inline-flex items-center gap-1">🎵 ff</span>`
};

function buildRow(p, isCompact, cellPadding) {
    const tr = document.createElement('tr');
    tr.className = `hover:bg-[#101015] border-b border-zinc-900/80 ${isCompact ? 'text-xs' : 'text-sm'}`;

    const isPaid = p.is_paid === true || p.is_paid === "true";
    const views = parseInt(p.views_count || 0, 10);
    const isOpenedFlag = p.is_opened === true || p.is_opened === "true";
    const isRead = views > 0 && isOpenedFlag;

    const emailSent = p.first_email_sent === true || p.first_email_sent === "true";
    const waSent = p.is_whatsapp_sent === true || p.is_whatsapp_sent === "true";
    const isContacted = waSent || emailSent;
    const followupSent = p.followup_sent === true || p.followup_sent === "true";
    
    const portalUrl = `https://portale.rmstudio.app/view?id=${p.id}&admin=true`;
    const targetUrl = isPaid ? (p.content_url || portalUrl) : portalUrl;

    const openDate = p.opened_at || null;
    const openDaysAgo = openDate ? getDaysAgo(openDate) : "";

    const sendDateFormatted = p.sent_at ? new Date(p.sent_at).toLocaleDateString('it-IT', { day: '2-digit', month: '2-digit' }) : null;
    const sendDaysAgo = getDaysAgo(p.sent_at);

    const typeBadge = SAAS_BADGES[p.portal_type] || `<span class="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-[9px] font-bold px-2 py-0.5 rounded-full uppercase whitespace-nowrap">${p.portal_type || 'html'}</span>`;

    let closingPitchBtn = '';
    if (isRead && !isPaid) {
        closingPitchBtn = `<button onclick="openClosingPitchModal('${p.id}')" class="bg-amber-500/20 text-amber-300 border border-amber-500/30 hover:bg-amber-500/40 px-2 py-1 rounded-lg text-xs font-black cursor-pointer" title="Pitch Chiusura Dedicato"><i class="fa-solid fa-fire"></i> VIP</button>`;
    }

    let channelIndicators = '';
    if (waSent) channelIndicators += `<i class="fa-brands fa-whatsapp text-emerald-400 text-xs" title="Inviato su WhatsApp"></i>`;
    if (emailSent) channelIndicators += `<i class="fa-solid fa-envelope text-blue-400 text-xs" title="Inviato via Email"></i>`;

    let statusHtml = '';
    if (isRead) {
        const timeTag = openDaysAgo ? `<span class="text-emerald-500 font-bold">(${openDaysAgo})</span>` : '';
        statusHtml = `
            <div class="text-emerald-400 font-extrabold text-[11px] flex items-center gap-1.5">
                <i class="fa-solid fa-eye text-emerald-400"></i> Letta (${views}v) ${timeTag}
            </div>
        `;
    } else if (followupSent) {
        statusHtml = `
            <div class="space-y-0.5">
                <div class="text-purple-400 font-black text-[11px] flex items-center gap-1.5">
                    <i class="fa-solid fa-repeat text-purple-400"></i> 2° Sollecito (7gg)
                </div>
                <div class="text-zinc-500 text-[10px] pl-4 font-medium">In attesa di apertura</div>
            </div>
        `;
    } else if (isContacted) {
        statusHtml = `
            <div class="space-y-0.5">
                <div class="text-amber-400 font-bold text-[11px]">
                    <i class="fa-solid fa-paper-plane"></i> Inviata ${sendDateFormatted || ''} 
                    <span class="text-zinc-500 font-normal">(${sendDaysAgo || 'Oggi'})</span>
                </div>
                <div class="text-zinc-500 text-[10px] font-medium pl-4">In attesa di apertura</div>
            </div>
        `;
    } else {
        statusHtml = `
            <div class="text-zinc-500 text-[11px] font-semibold flex items-center gap-1.5">
                <i class="fa-regular fa-clock text-zinc-600"></i> Non ancora inviata
            </div>
        `;
    }

    const clientCellContent = isCompact ? `
        <div class="flex items-center gap-2">
            <input type="text" value="${p.client_name || ''}" placeholder="Nome" onchange="updateSupabaseField('${p.id}', 'client_name', this.value)" class="bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-purple-500 focus:outline-none font-bold text-white text-xs w-[140px] truncate">
            <span class="text-zinc-600">•</span>
            <input type="email" value="${p.client_email || ''}" placeholder="Email" onchange="updateSupabaseField('${p.id}', 'client_email', this.value)" class="bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-purple-500 focus:outline-none text-[11px] text-zinc-400 w-[150px] truncate font-mono">
            <span class="text-zinc-600">•</span>
            <input type="text" value="${p.client_phone || ''}" placeholder="Tel" onchange="updateSupabaseField('${p.id}', 'client_phone', this.value)" class="bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-purple-500 focus:outline-none text-[11px] text-zinc-400 w-[110px] truncate font-mono">
        </div>
    ` : `
        <input type="text" value="${p.client_name || ''}" placeholder="Nome Cliente" onchange="updateSupabaseField('${p.id}', 'client_name', this.value)" class="bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-purple-500 focus:outline-none font-extrabold text-white text-sm block w-full mb-1">
        <input type="email" value="${p.client_email || ''}" placeholder="Email" onchange="updateSupabaseField('${p.id}', 'client_email', this.value)" class="bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-purple-500 focus:outline-none text-xs text-gray-400 w-full block">
        <input type="text" value="${p.client_phone || ''}" placeholder="Telefono" onchange="updateSupabaseField('${p.id}', 'client_phone', this.value)" class="bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-purple-500 focus:outline-none text-xs text-gray-400 w-full block font-mono">
    `;

    const notesCellContent = isCompact ? `
        <input type="text" value="${p.notes || ''}" placeholder="Nota CRM..." onchange="updateSupabaseField('${p.id}', 'notes', this.value)" class="bg-[#13141c] border border-zinc-800 rounded-lg p-1.5 text-xs text-zinc-300 w-full focus:border-purple-500 outline-none truncate" title="${p.notes || 'Aggiungi nota CRM'}">
    ` : `
        <textarea rows="2" placeholder="Aggiungi nota CRM..." onchange="updateSupabaseField('${p.id}', 'notes', this.value)" class="bg-[#15151a] border border-zinc-800 rounded-lg p-2 text-xs text-zinc-200 w-full focus:border-purple-500 outline-none resize-none leading-relaxed font-sans" title="Appunti e note trattativa">${p.notes || ''}</textarea>
    `;

    tr.innerHTML = `
        <td class="${cellPadding} text-center whitespace-nowrap min-w-[110px]">
            ${typeBadge}
            <span class="font-mono text-[10px] text-gray-500 block font-bold">#${p.id ? p.id.substring(0, 4).toUpperCase() : '---'}</span>
        </td>
        <td class="${cellPadding}">
            ${clientCellContent}
        </td>
        <td class="${cellPadding}">
            <input type="text" value="${p.title || ''}" placeholder="Titolo" onchange="updateSupabaseField('${p.id}', 'title', this.value)" class="bg-transparent border-b border-transparent hover:border-zinc-700 focus:border-purple-500 focus:outline-none ${isCompact ? 'text-xs' : 'text-xs font-bold'} text-gray-200 w-full truncate">
        </td>
        <td class="${cellPadding} whitespace-nowrap">
            <a href="${targetUrl}" target="_blank" class="inline-flex items-center gap-1.5 bg-zinc-900 hover:bg-zinc-800 ${isPaid ? 'text-emerald-400 border-emerald-500/30' : 'text-purple-300 border-zinc-800'} border px-2.5 py-1 rounded-lg text-xs font-bold transition truncate max-w-[130px] shadow-sm whitespace-nowrap">
                <i class="fa-solid ${isPaid ? 'fa-globe' : 'fa-eye'} text-[10px]"></i> ${isPaid ? 'Sito Live' : 'Bozza'}
            </a>
        </td>
        <td class="${cellPadding}">
            <input type="number" step="0.01" value="${p.price_euro || 0}" onchange="updateSupabaseField('${p.id}', 'price_euro', this.value)" class="w-14 bg-[#15151a] border border-zinc-800 rounded-lg p-1 text-center font-bold text-purple-400 focus:border-purple-500 text-xs font-mono">
        </td>
        <td class="${cellPadding} text-center">
            <input type="number" value="${views}" min="0" onchange="handleViewsChange('${p.id}', this.value)" class="w-11 bg-[#15151a] border border-zinc-800 rounded-lg p-1 text-center font-bold text-blue-400 focus:border-purple-500 text-xs font-mono cursor-pointer" title="Modifica visite (imposta 0 per resettare)">
        </td>
        <td class="${cellPadding} text-center whitespace-nowrap">
            <div class="flex items-center justify-center gap-1">
                <input type="checkbox" ${isContacted ? 'checked' : ''} onchange="handleOutreachToggle('${p.id}', this.checked)" class="w-3.5 h-3.5 text-purple-600 bg-zinc-900 border-zinc-800 rounded cursor-pointer" title="Segna inviato (WA o Mail)">
                ${channelIndicators}
            </div>
        </td>
        <td class="${cellPadding} text-xs whitespace-nowrap">
            ${statusHtml}
        </td>
        <td class="${cellPadding}">
            <button onclick="togglePayment('${p.id}', ${isPaid})" class="px-2 py-0.5 rounded-full text-[10px] font-bold transition cursor-pointer ${isPaid ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' : 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'}">
                ${isPaid ? '✓ Pagato' : '● Attesa'}
            </button>
        </td>
        <td class="${cellPadding} min-w-[220px]">
            ${notesCellContent}
        </td>
        <td class="${cellPadding} text-right space-x-1 whitespace-nowrap">
            ${closingPitchBtn}
            <button onclick="openClientDashboardModal('${p.client_email}')" class="bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/40 px-2 py-1 rounded-lg text-xs font-bold cursor-pointer" title="Apri Dashboard Unificata Cliente">👤 Cliente</button>
            <button onclick="openMessageModal('${p.id}', 'wa')" class="bg-green-600/20 text-green-400 border border-green-500/30 hover:bg-green-600/40 px-2 py-1 rounded-lg text-xs font-bold cursor-pointer" title="Invia WhatsApp">WA</button>
            <button onclick="openMessageModal('${p.id}', 'mail')" class="bg-purple-600/20 text-purple-300 border border-purple-500/30 hover:bg-purple-600/40 px-2 py-1 rounded-lg text-xs font-bold cursor-pointer" title="Invia Email">Mail</button>
            <button onclick="handleDelete('${p.id}')" class="text-gray-500 hover:text-red-500 p-1 rounded cursor-pointer" title="Elimina"><i class="fa-solid fa-trash-can text-xs"></i></button>
        </td>
    `;
    return tr;
}

function renderMasterTable(data) {
    let rev = 0, paidCount = 0, total = data.length;
    data.forEach(p => {
        if (p.is_paid === true || p.is_paid === "true") {
            rev += parseFloat(p.price_euro || 0);
            paidCount++;
        }
    });

    const elRev = document.getElementById('stat-revenue');
    const elTot = document.getElementById('stat-total');
    const elRat = document.getElementById('stat-ratio');
    const elCr = document.getElementById('stat-cr');

    if (elRev) elRev.innerText = `€${rev.toFixed(2)}`;
    if (elTot) elTot.innerText = total;
    if (elRat) elRat.innerText = `${paidCount} / ${total}`;
    if (elCr) elCr.innerText = total > 0 ? Math.round((paidCount / total) * 100) + '%' : '0%';

    const container = document.getElementById('master-table-body');
    if (!container) return;
    container.innerHTML = '';

    if (data.length === 0) {
        container.innerHTML = `<tr><td colspan="11" class="p-8 text-center text-gray-400 font-semibold text-base">Nessun progetto trovato con i filtri attivi.</td></tr>`;
        return;
    }

    const isCompact = window.currentDensity === 'compact';
    const cellPadding = isCompact ? 'py-1.5 px-3' : 'p-4';

    window._renderToken = (window._renderToken || 0) + 1;
    const token = window._renderToken;
    const CHUNK = 40;
    let i = 0;

    function renderChunk() {
        if (token !== window._renderToken) return;
        const fragment = document.createDocumentFragment();
        const end = Math.min(i + CHUNK, data.length);
        for (; i < end; i++) {
            fragment.appendChild(buildRow(data[i], isCompact, cellPadding));
        }
        container.appendChild(fragment);
        if (i < data.length) {
            requestAnimationFrame(renderChunk);
        } else {
            updateDensityButtonUI();
        }
    }
    requestAnimationFrame(renderChunk);
}

function openClientDashboardModal(email) {
    if (!email || email.includes('undefined')) {
        return alert("Questo progetto non ha un'email cliente valida associata.");
    }
    window.open(`client.html?email=${encodeURIComponent(email)}`, '_blank');
}

function openClosingPitchModal(projectId) {
    const project = window.allProjects.find(p => p.id === projectId);
    if (!project) return;

    const name = project.client_name || 'Titolare';
    const title = project.title || 'il vostro progetto';
    const portalUrl = `https://portale.rmstudio.app/view?id=${project.id}`;
    const phone = project.client_phone ? project.client_phone.replace(/\D/g, '') : '';

    let text = "";
    if (project.portal_type === 'radio_tv') {
        text = `Ciao ${name}! 👋\n\nHo visto che avete avuto modo di esplorare l'anteprima della Smart TV personalizzata per ${title}.\n\nVi confermiamo che il canale è già pronto e configurato con il vostro logo, meteo e card promozionali, con la possibilità di scegliere tra la modalità **100% Zero Costi SIAE/SCF** o il catalogo completo.\n\nPotete attivare il vostro abbonamento mensile senza vincoli direttamente da qui:\n${portalUrl}\n\nRestiamo a disposizione per qualsiasi supporto!`;
    } else if (project.portal_type === 'radio_spot') {
        text = `Ciao ${name}! 👋\n\nIn merito alla campagna promozionale su FF Radio Live per ${title}, vi confermiamo che possiamo mandare in onda il vostro spot audio H24 con banner a schermo su YouTube, TuneIn, Streema, myTuner, radio.net e su tutta la nostra rete Smart TV!\n\nPotete attivare la campagna direttamente da questo link:\n${portalUrl}\n\nRestiamo a disposizione!`;
    } else if (project.portal_type === 'ff') {
        const teamClean = name.replace(/^inno\s+/i, '').trim();
        text = `Ciao ${teamClean}! 👋\n\nSiamo Riccardo e Fausto di FF Edizioni (Ariano nel Polesine).\n\nIn merito alla bozza dell'Inno per la ${teamClean}, ci tenevamo a confermarvi che la proposta include la fornitura completa dei master audio WAV e MP3 in alta definizione, le basi musicali senza voce per lo stadio e la licenza d'uso ufficiale per le partite e tutti i vostri canali social senza scadenze.\n\nPotete sbloccare il pacchetto completo della squadra direttamente da qui:\n${portalUrl}\n\nRestiamo a disposizione per qualsiasi accordo o personalizzazione del testo. A presto e buon campionato!`;
    } else if (project.portal_type === 'superprof') {
        text = `Gentile ${name}, buongiorno! 👋\n\nLe scrivo da SuperProf in merito alla suite didattica per la Sua docenza: Le confermiamo che il pacchetto sblocca il generatore di PDP/PEI in 60 secondi conformi alla L. 170/2010, la correzione fotografica dei compiti con Vision AI e le verifiche parametriche anti-copia.\n\nPuò attivare la Sua dotazione di crediti da questo link protetto:\n${portalUrl}\n\nResto a Sua completa disposizione per qualsiasi supporto!`;
    } else if (project.portal_type === 'dentis') {
        text = `Ciao ${name}! 👋\n\nHo visto che avete avuto modo di verificare la scheda tecnica di Serena per ${title}.\n\nPotete attivarla anche **a minuti prepagati senza alcun abbonamento mensile** (a partire da €49 per 100 minuti) oppure in abbonamento H24 con i promemoria automatici su WhatsApp inclusi!\n\nPotete sbloccare il servizio direttamente da qui:\n${portalUrl}\n\nResto a disposizione per qualsiasi supporto!`;
    } else if (project.portal_type === 'concierge') {
        text = `Ciao ${name}! 👋\n\nHo visto che avete avuto modo di testare l'anteprima per ${title}.\n\nSe attivate Concierge24 questa settimana, **vi accreditiamo 100 minuti omaggio di conversazione AI** nel vostro portafoglio per la stagione!\n\nPotete sbloccare la proposta da qui:\n${portalUrl}\n\nResto a disposizione per qualsiasi prova!`;
    } else if (project.portal_type === 'locanda') {
        text = `Ciao ${name}! 👋\n\nHo visto che hai dato un'occhiata all'anteprima del vostro Living 3D Menu per ${title}.\n\nCi tenevo a farti sapere che sbloccando la proposta questa settimana, oltre ai piatti animati a 60 FPS vi configuriamo **INCLUSO nel pacchetto il Bancomat dei Compleanni automatico su WhatsApp e lo Scudo Recensioni a 5 stelle per Google Maps**! 🎂🍷\n\nPuoi sbloccare il progetto direttamente da qui:\n${portalUrl}\n\nResto a disposizione per qualsiasi chiarimento!`;
    } else if (project.portal_type === 'elena') {
        text = `Ciao ${name}! 👋\n\nHo visto che avete avuto modo di verificare l'anteprima dell'assistente vocale di sala per ${title}.\n\nPotete attivare Elena anche **a ricarica minuti senza canone mensile** (a partire da €49 per 100 minuti) oppure con piano H24 e promemoria automatici dei tavoli su WhatsApp!\n\nPotete sbloccare la proposta direttamente da qui:\n${portalUrl}\n\nResto a disposizione per qualsiasi prova!`;
    } else if (project.portal_type === 'vittoria') {
        text = `Ciao ${name}! 👋\n\nHo visto che avete avuto modo di esplorare l'anteprima di Vittoria per ${title}.\n\nCome richiesto, potete attivarla **a ricarica minuti senza alcun abbonamento mensile** (validità 12 mesi, così nei periodi di bassa stagione non spendete nulla) oppure in modalità mensile H24!\n\nPotete sbloccare il servizio direttamente da qui:\n${portalUrl}\n\nResto a disposizione!`;
    } else {
        text = `Ciao ${name}! 👋\n\nHo visto che hai avuto modo di esplorare l'anteprima creata per ${title}.\n\nSbloccandola questa settimana, **includiamo GRATIS un Jingle Audio d'Autore personalizzato (valore 150€)** realizzato dal nostro studio musicale FF Edizioni!\n\nPuoi rivedere l'anteprima e sbloccarla qui:\n${portalUrl}\n\nResto a disposizione!`;
    }

    document.getElementById('copy-text-area').value = text;
    const waBtn = document.getElementById('copy-wa-direct-link');
    if (phone) {
        waBtn.href = `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
        waBtn.classList.remove('hidden');
    } else {
        waBtn.classList.add('hidden');
    }

    document.getElementById('copy-modal').classList.remove('hidden');
    document.getElementById('copy-modal').classList.add('flex');
}

function quickOpenCreate(typeKey) {
    const select = document.getElementById('c-type');
    if (select) {
        select.value = typeKey;
        toggleModalFields();
    }
    openCreationModal();
}

async function togglePayment(id, current) {
    const nextVal = !current;
    const proj = (window.allProjects || []).find(p => p.id === id);
    if (proj) proj.is_paid = nextVal;
    applyFilters();

    try {
        await updateSupabaseField(id, 'is_paid', nextVal);
    } catch (err) {
        console.error("Errore salvataggio pagamento:", err);
    }
}

async function handleDelete(id) {
    if (!confirm("Eliminare definitivamente questo record dal Portale e da tutti i database?")) return;
    try {
        const proj = (window.allProjects || []).find(p => p.id === id);
        const res = await fetch('https://n8n.rmstudio.app/webhook/delete-portal-video', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                id: id,
                portal_type: proj?.portal_type || '',
                content_url: proj?.content_url || '',
                client_name: proj?.client_name || ''
            })
        });
        
        if (!res.ok) {
            await supabaseClient.from('portal_videos').delete().eq('id', id);
        }

        await loadMasterData();
    } catch (err) {
        alert("Errore cancellazione: " + err.message);
    }
}

function switchTab(tab) {
    document.getElementById('tab-master')?.classList.toggle('hidden', tab !== 'master');
    document.getElementById('tab-outreach')?.classList.toggle('hidden', tab !== 'outreach');
}

function openCreationModal() {
    const m = document.getElementById('creation-modal');
    if (m) { m.classList.remove('hidden'); m.classList.add('flex'); }
    toggleModalFields();
}

function closeCreationModal() {
    const m = document.getElementById('creation-modal');
    if (m) { m.classList.remove('flex'); m.classList.add('hidden'); }
}

async function handleCreateSubmit(e) {
    e.preventDefault();
    const btn = document.getElementById('c-btn');
    const orig = btn.innerText;
    btn.disabled = true;

    const type = document.getElementById('c-type').value;
    const selectedPlan = document.getElementById('c-plan')?.value || '';
    const clientName = document.getElementById('c-name').value.trim();
    const email = document.getElementById('c-email').value.trim();
    const phone = document.getElementById('c-phone').value.trim();
    const price = parseFloat(document.getElementById('c-price').value) || 0;
    const siteUrl = document.getElementById('c-url').value.trim();
    const titleVal = document.getElementById('c-title').value.trim();
    const slug = clientName.toLowerCase().replace(/[^a-z0-9]/g, '_').replace(/_+/g, '_').replace(/^_|_$/g, '');

    const fileInput = document.getElementById('c-file');
    const selectedFile = fileInput ? fileInput.files[0] : null;

    // 📺 FF RADIO TV (SMART TV WHITE-LABEL)
    if (type === 'radio_tv') {
        btn.innerText = "Registrazione Canale Radio TV...";
        const cleanSlug = clientName.toLowerCase().replace(/[^a-z0-9_-]/g, '').replace(/-+/g, '-');
        const tvUrl = siteUrl || `https://radio.rmstudio.app/tv?locale=${cleanSlug}&autostart=1`;
        try {
            await supabaseClient.from('portal_videos').insert([{
                client_name: clientName, client_email: email, client_phone: phone,
                title: titleVal || `FF Radio TV • ${clientName}`,
                price_euro: price || 79, portal_type: "radio_tv", content_url: tvUrl,
                is_paid: false, sent_at: new Date().toISOString(), first_email_sent: false, views_count: 0
            }]);
            alert(`✨ Canale Radio TV registrato per ${clientName}!\nLink Smart TV: ${tvUrl}`);
            closeCreationModal(); loadMasterData();
        } catch (err) { alert("⚠️ Errore salvataggio Radio TV: " + err.message); }
        finally { btn.disabled = false; btn.innerText = orig; }
        return;
    }

    // 📢 FF RADIO SPOT (NETWORK H24)
    if (type === 'radio_spot') {
        btn.innerText = "Registrazione Campagna Spot...";
        const spotUrl = siteUrl || "https://radio.rmstudio.app/ascolta";
        try {
            await supabaseClient.from('portal_videos').insert([{
                client_name: clientName, client_email: email, client_phone: phone,
                title: titleVal || `FF Radio Live • Spot ${clientName}`,
                price_euro: price || 49, portal_type: "radio_spot", content_url: spotUrl,
                is_paid: false, sent_at: new Date().toISOString(), first_email_sent: false, views_count: 0
            }]);
            alert(`✨ Campagna Spot registrata per ${clientName}!`);
            closeCreationModal(); loadMasterData();
        } catch (err) { alert("⚠️ Errore salvataggio Radio Spot: " + err.message); }
        finally { btn.disabled = false; btn.innerText = orig; }
        return;
    }

    // 🎓 SUPERPROF
    if (type === 'superprof') {
        btn.innerText = "Registrazione Docente SuperProf...";
        const cleanEmail = email || `${slug}@istruzione.it`;
        const dashboardUrl = `https://superprof.rmstudio.app/dashboard.html?email=${encodeURIComponent(cleanEmail)}`;

        try {
            await supabaseClient.from('portal_videos').insert([{
                client_name: clientName,
                client_email: cleanEmail,
                client_phone: phone,
                title: titleVal || "SuperProf • Suite Didattica",
                price_euro: price || 49,
                portal_type: "superprof",
                content_url: dashboardUrl,
                is_paid: false,
                sent_at: new Date().toISOString(),
                first_email_sent: false,
                views_count: 0
            }]);
            alert(`✨ Docente SuperProf registrato con successo!\nAccesso: ${dashboardUrl}`);
            closeCreationModal();
            loadMasterData();
        } catch (err) {
            alert("⚠️ Errore salvataggio SuperProf: " + err.message);
        } finally {
            btn.disabled = false;
            btn.innerText = orig;
        }
        return;
    }

    // 🎬 VIDEO & VISION UGC
    if ((type === 'vision' || type === 'video') && selectedFile) {
        btn.innerText = "Caricamento video su Cloudflare R2 in corso...";
        
        const formData = new FormData();
        formData.append('file', selectedFile);
        formData.append('title', titleVal || `${clientName} • Video UGC`);
        formData.append('client_name', clientName);
        
        const safeEmail = email || `${slug}@rmstudio.app`;
        formData.append('client_email', safeEmail);
        formData.append('email', safeEmail);
        formData.append('client_phone', phone);
        formData.append('phone', phone);
        formData.append('portal_type', type);
        
        const safePrice = price || (type === 'vision' ? 120 : 59);
        formData.append('price_euro', safePrice);
        formData.append('price', safePrice);

        try {
            const res = await fetch('https://n8n.rmstudio.app/webhook/admin-create-portal', {
                method: 'POST',
                body: formData
            });

            if (!res.ok) throw new Error(`Errore server HTTP ${res.status}`);
            
            alert(`✨ Video caricato con successo per ${clientName}!`);
            fileInput.value = '';
            closeCreationModal();
            loadMasterData();
        } catch (err) {
            alert("⚠️ Errore caricamento video su Cloudflare R2: " + err.message);
        } finally {
            btn.disabled = false;
            btn.innerText = orig;
        }
        return;
    }
    
    // 🤖 NEXUSAI
    if (type === 'nexus') {
        btn.innerText = "Generazione Shadow-Proxy (15s)...";
        let targetUrl = siteUrl;
        if (!/^https?:\/\//i.test(targetUrl)) targetUrl = 'https://' + targetUrl;
        const botId = 'bot_' + Math.random().toString(36).slice(2, 9);
        const nexusPlan = selectedPlan || 'pro';

        try {
            const res = await fetch('https://n8n.rmstudio.app/webhook/chatbot-creator', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    site_url: targetUrl,
                    bot_id: botId,
                    nome_struttura: clientName,
                    email: email,
                    phone: phone,
                    piano: nexusPlan,
                    is_paid: false
                })
            });
            const data = await res.json();
            const demoUrl = (data.success && data.demo_url) ? data.demo_url : `https://demo.rmstudio.app/?site=${encodeURIComponent(targetUrl)}&bot_id=${botId}`;

            await supabaseClient.from('portal_videos').insert([{
                client_name: clientName, client_email: email, client_phone: phone,
                title: titleVal || "NexusAI • Sales Overlay",
                price_euro: price || (nexusPlan === 'base' ? 49 : 99),
                portal_type: "nexus", content_url: demoUrl,
                is_paid: false, sent_at: new Date().toISOString(), first_email_sent: false, views_count: 0
            }]);

            alert(`✨ Shadow-Proxy generato per ${clientName}!`);
            closeCreationModal(); loadMasterData();
        } catch (err) {
            alert("⚠️ Errore NexusAI: " + err.message);
        } finally { btn.disabled = false; btn.innerText = orig; }
        return;
    }

    // 🏨 CONCIERGE24
    if (type === 'concierge') {
        btn.innerText = "Configurazione Giulia AI & Scraper...";
        try {
            const res = await fetch('https://n8n.rmstudio.app/webhook/nuova-registrazione', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ "Nome Agenzia": clientName, "Email": email || 'info@hotel.it', "Telefono": phone, "Piano": 'trial', "Sito Web": siteUrl, "Fonte": "Command Center Portale (Bozza Speculativa)" })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            alert(`✨ Giulia AI configurata per ${clientName}!`);
            closeCreationModal(); setTimeout(loadMasterData, 1500);
        } catch (err) { alert("⚠️ Errore Concierge24: " + err.message); } 
        finally { btn.disabled = false; btn.innerText = orig; }
        return;
    }

    // 🦷 DENTIS, ⚖️ LEXIS, 🍽️ ELENA & 🚀 VITTORIA
    if (type === 'dentis' || type === 'lexis' || type === 'elena' || type === 'vittoria') {
        btn.innerText = "Configurazione AI & Scraper...";
        
        let settore = 'odontoiatria';
        let defaultMail = 'info@studio.it';

        if (type === 'lexis') {
            settore = 'legale';
            defaultMail = 'info@studiolegale.it';
        } else if (type === 'elena') {
            settore = 'ristorazione';
            defaultMail = 'info@ristorante.it';
        } else if (type === 'vittoria') {
            settore = 'agenzia';
            defaultMail = 'info@agenzia.it';
        }

        try {
            const res = await fetch('https://n8n.rmstudio.app/webhook/studio-registrazione', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    "Nome Agenzia": clientName, 
                    "Email": email || defaultMail, 
                    "Telefono": phone || '+3904251675950', 
                    "Piano": 'trial', 
                    "PlanId": selectedPlan,
                    "Titolo": titleVal,
                    "Prezzo": price,
                    "Sito Web": siteUrl, 
                    "Settore": settore,
                    "settore": settore,
                    "Fonte": "Command Center Portale (Bozza Speculativa)" 
                })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            alert(`✨ Assistente Vocale (${settore.toUpperCase()}) registrato per ${clientName}!`);
            closeCreationModal(); 
            setTimeout(loadMasterData, 2000);
        } catch (err) { 
            alert("⚠️ Errore attivazione vocale: " + err.message); 
        } finally { 
            btn.disabled = false; 
            btn.innerText = orig; 
        }
        return;
    }

    // 🍽️ LOCANDA DIGITALE
    if (type === 'locanda') {
        btn.innerText = "Registrazione Ristorante...";
        const menuUrl = `https://locandadigitale.rmstudio.app/menu.html?slug=${slug}`;
        try {
            await supabaseClient.from('portal_videos').insert([{
                client_name: clientName, client_email: email, client_phone: phone,
                title: titleVal || "Locanda Digitale • Living 3D Menu",
                price_euro: price || 169, portal_type: "locanda", content_url: menuUrl,
                is_paid: false, sent_at: new Date().toISOString(), first_email_sent: false, views_count: 0
            }]);
            alert(`✨ Locanda Digitale registrata! Link tavolo: ${menuUrl}`);
            closeCreationModal(); loadMasterData();
        } catch (err) { alert("⚠️ Errore: " + err.message); } 
        finally { btn.disabled = false; btn.innerText = orig; }
        return;
    }

    // 🎵 FF EDIZIONI
    if (type === 'ff') {
        btn.innerText = "Registrazione Brano FF Edizioni...";
        const cleanEmail = email || `${slug}@rmstudio.app`;
        const djHubUrl = `https://ff.rmstudio.app/dj/index.html?user_email=${encodeURIComponent(cleanEmail)}`;
        
        try {
            await supabaseClient.from('portal_videos').insert([{
                client_name: clientName, 
                client_email: cleanEmail, 
                client_phone: phone,
                title: titleVal || "FF Edizioni • Inno / Brano d'Autore",
                price_euro: price || 300, 
                portal_type: "ff", 
                content_url: djHubUrl,
                is_paid: false, 
                sent_at: new Date().toISOString(), 
                first_email_sent: false, 
                views_count: 0
            }]);
            alert(`✨ Brano FF Edizioni registrato per ${clientName}!\nLink riservato d'ascolto: ${djHubUrl}`);
            closeCreationModal(); loadMasterData();
        } catch (err) { alert("⚠️ Errore FF Edizioni: " + err.message); } 
        finally { btn.disabled = false; btn.innerText = orig; }
        return;
    }

    // 🏎️ DRIVEMOTION RADAR
    if (type === 'radar') {
        btn.innerText = "Registrazione Concessionario...";
        const radarUrl = `https://drivemotion-radar.rmstudio.app/dashboard.html`;
        try {
            await supabaseClient.from('portal_videos').insert([{
                client_name: clientName, client_email: email, client_phone: phone,
                title: titleVal || "DriveMotion RADAR • Starter Salone",
                price_euro: price || 99, portal_type: "radar", content_url: radarUrl,
                is_paid: false, sent_at: new Date().toISOString(), first_email_sent: false, views_count: 0
            }]);
            alert(`✨ Concessionario registrato su DriveMotion RADAR!`);
            closeCreationModal(); loadMasterData();
        } catch (err) { alert("⚠️ Errore: " + err.message); } 
        finally { btn.disabled = false; btn.innerText = orig; }
        return;
    }

    // 🕊️ ETERNIA & 💍 LOVE
    if (type === 'eternia' || type === 'love') {
        btn.innerText = "Attivazione Hub Agenzia B2B...";
        const hubUrl = type === 'eternia' ? `https://eternia.rmstudio.app/agency/${slug}` : `https://love.rmstudio.app/agency/${slug}`;
        try {
            await supabaseClient.from('portal_videos').insert([{
                client_name: clientName, client_email: email, client_phone: phone,
                title: titleVal,
                price_euro: price || (type === 'eternia' ? 690 : 490), portal_type: type, content_url: hubUrl,
                is_paid: false, sent_at: new Date().toISOString(), first_email_sent: false, views_count: 0
            }]);
            alert(`✨ Hub Agenzia B2B generato per ${clientName}!`);
            closeCreationModal(); loadMasterData();
        } catch (err) { alert("⚠️ Errore: " + err.message); } 
        finally { btn.disabled = false; btn.innerText = orig; }
        return;
    }

    // 🍷 EXPERIENCE
    if (type === 'experience') {
        btn.innerText = "Analisi Gastronomica & OCR (25s)...";

        const menuFileInput = document.getElementById('c-exp-menu-file');
        const wineFileInput = document.getElementById('c-exp-wine-file');
        const rawNotes = document.getElementById('c-exp-notes')?.value.trim() || '';

        const toBase64 = file => new Promise((resolve) => {
            if (!file) return resolve(null);
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => resolve(null);
            reader.readAsDataURL(file);
        });

        try {
            const menuFileBase64 = menuFileInput?.files[0] ? await toBase64(menuFileInput.files[0]) : null;
            const wineFileBase64 = wineFileInput?.files[0] ? await toBase64(wineFileInput.files[0]) : null;

            const res = await fetch('https://n8n.rmstudio.app/webhook/omnia-taste-generate', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    site_url: siteUrl,
                    phone: phone,
                    nome_ristorante: clientName,
                    menu_file_base64: menuFileBase64,
                    wine_file_base64: wineFileBase64,
                    raw_notes: rawNotes
                })
            });

            const data = await res.json();
            if (data.success) {
                alert(`✨ Smart Experience Page generata con successo per ${clientName}!`);
                closeCreationModal();
                loadMasterData();
            } else {
                throw new Error(data.message || "Errore elaborazione server");
            }
        } catch (err) {
            alert("⚠️ Errore generazione Experience: " + err.message);
        } finally {
            btn.disabled = false;
            btn.innerText = orig;
        }
        return;
    }

    // TUTTI GLI ALTRI PRODOTTI
    btn.innerText = "Salvataggio Supabase...";
    try {
        const { error } = await supabaseClient.from('portal_videos').insert([{
            client_name: clientName, client_email: email, client_phone: phone,
            title: titleVal, price_euro: price,
            portal_type: type, content_url: siteUrl, is_paid: false,
            sent_at: new Date().toISOString(), first_email_sent: false, views_count: 0
        }]);
        if (error) throw error;
        alert("Progetto registrato con successo!");
        closeCreationModal(); loadMasterData();
    } catch (err) { alert("Errore salvataggio: " + err.message); } 
    finally { btn.disabled = false; btn.innerText = orig; }
}

document.addEventListener('DOMContentLoaded', () => {
    const sidebar = document.getElementById('sidebar');
    const resizer = document.getElementById('resizer');

    const fileInput = document.getElementById('c-file');
    const fileBoxText = document.querySelector('#file-upload-box span');
    if (fileInput && fileBoxText) {
        fileInput.addEventListener('change', () => {
            if (fileInput.files && fileInput.files[0]) {
                const f = fileInput.files[0];
                const sizeMb = (f.size / (1024 * 1024)).toFixed(1);
                fileBoxText.innerHTML = `✓ <b>${f.name}</b> (${sizeMb} MB pronto)`;
                fileBoxText.parentElement.parentElement.classList.add('border-emerald-500', 'bg-emerald-950/20');
            }
        });
    }
    
    if (sidebar && resizer) {
        if (localStorage.getItem('sidebar_collapsed') === 'true') {
            sidebar.classList.add('sidebar-collapsed');
        } else {
            const savedW = localStorage.getItem('sidebar_width');
            if (savedW) sidebar.style.width = `${savedW}px`;
        }
        let x = 0, w = 0;
        const onMouseMove = (e) => {
            const nw = w + (e.clientX - x);
            if (nw < 120) {
                sidebar.classList.add('sidebar-collapsed');
                localStorage.setItem('sidebar_collapsed', 'true');
            } else {
                sidebar.classList.remove('sidebar-collapsed');
                const finalW = Math.min(Math.max(nw, 220), 480);
                sidebar.style.width = `${finalW}px`;
                localStorage.setItem('sidebar_width', finalW);
                localStorage.setItem('sidebar_collapsed', 'false');
            }
        };
        const onMouseUp = () => {
            resizer.classList.remove('resizing');
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        resizer.addEventListener('mousedown', (e) => {
            x = e.clientX;
            w = sidebar.getBoundingClientRect().width;
            resizer.classList.add('resizing');
            document.addEventListener('mousemove', onMouseMove);
            document.addEventListener('mouseup', onMouseUp);
        });
    }
});
