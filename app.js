const categories = [
  { id: "electrician", name: "Electrician", count: "12 pros", icon: "ϟ", color: "#f7eddc" },
  { id: "plumber", name: "Plumber", count: "9 pros", icon: "◉", color: "#e5edf3" },
  { id: "carpenter", name: "Carpenter", count: "8 pros", icon: "⌁", color: "#f1e8dc" },
  { id: "tailor", name: "Tailor", count: "6 pros", icon: "✂", color: "#f1e6ed" },
  { id: "maintenance", name: "Maintenance", count: "14 pros", icon: "✳", color: "#e6eee4" },
];

const initialProviders = [
  { id: "p1", name: "Jordan Mitchell", category: "electrician", specialty: "Electrician", experience: 8, rating: 4.9, reviews: 128, price: 65, availability: "Available today", verified: true, location: "Park Slope", jobs: 128 },
  { id: "p2", name: "Avery Lewis", category: "plumber", specialty: "Plumber", experience: 6, rating: 5.0, reviews: 96, price: 55, availability: "Available today", verified: true, location: "Prospect Heights", jobs: 96 },
  { id: "p3", name: "Riley Kim", category: "carpenter", specialty: "Carpenter", experience: 11, rating: 4.8, reviews: 84, price: 75, availability: "Next slot: 2pm", verified: true, location: "Brooklyn Heights", jobs: 84 },
  { id: "p4", name: "Morgan Reyes", category: "tailor", specialty: "Tailor & alterations", experience: 9, rating: 4.9, reviews: 73, price: 35, availability: "Available today", verified: true, location: "Cobble Hill", jobs: 73 },
  { id: "p5", name: "Casey Bennett", category: "maintenance", specialty: "Home maintenance", experience: 7, rating: 4.8, reviews: 112, price: 50, availability: "Available today", verified: true, location: "Fort Greene", jobs: 112 },
  { id: "p6", name: "Sam Patel", category: "plumber", specialty: "Plumber", experience: 5, rating: 4.7, reviews: 61, price: 48, availability: "Next slot: tomorrow", verified: true, location: "Carroll Gardens", jobs: 61 },
  { id: "p7", name: "Taylor Brooks", category: "electrician", specialty: "Electrician", experience: 10, rating: 4.9, reviews: 104, price: 70, availability: "Available today", verified: true, location: "Boerum Hill", jobs: 104 },
  { id: "p8", name: "Drew Garcia", category: "carpenter", specialty: "Carpenter", experience: 4, rating: 4.6, reviews: 42, price: 58, availability: "Next slot: 4pm", verified: false, location: "Williamsburg", jobs: 42 },
];

const dateOffset = (offset) => {
  const date = new Date();
  date.setDate(date.getDate() + offset);
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
};
const initialBookings = [
  { id: "HND-2841", providerId: "p1", service: "Electrician", description: "Ceiling light installation", date: dateOffset(2), time: "10:00", location: "Brooklyn, NY", notes: "", status: "Accepted", createdAt: Date.now() - 86400000 * 2 },
  { id: "HND-2719", providerId: "p2", service: "Plumber", description: "Kitchen faucet repair", date: dateOffset(-2), time: "14:00", location: "Brooklyn, NY", notes: "", status: "Completed", createdAt: Date.now() - 86400000 * 7 },
];
const initialApplicants = [
  { id: "a1", name: "Jamie O'Neil", trade: "Electrician", experience: 6, price: 60, location: "Park Slope", bio: "Residential repairs and lighting installations.", documentName: "jamie-license.pdf", submitted: "Today" },
  { id: "a2", name: "Chris Wang", trade: "Carpenter", experience: 9, price: 72, location: "Brooklyn Heights", bio: "Custom carpentry, furniture assembly, and trim work.", documentName: "chris-trade-card.jpg", submitted: "Yesterday" },
];

const readStore = (key, fallback) => {
  try {
    const saved = localStorage.getItem(key);
    return saved ? JSON.parse(saved) : fallback;
  } catch (error) {
    console.warn(`Could not load ${key} from local storage.`, error);
    return fallback;
  }
};
let providers = readStore("handy-providers", initialProviders);
let bookings = readStore("handy-bookings", initialBookings);
let applicants = readStore("handy-applicants", initialApplicants);
let reviews = readStore("handy-reviews", []);
let disputes = readStore("handy-disputes", []);
let providerAvailable = readStore("handy-availability", true);
let activeProviderId = readStore("handy-active-provider", "p1");
let selectedCategory = "all";
let selectedFilter = "all";
let searchTerm = "";
let toastTimer;

const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
const categoryFor = (id) => categories.find((item) => item.id === id);
const providerFor = (id) => providers.find((item) => item.id === id);
const serviceKeywords = {
  electrician: ["electric", "wiring", "light", "socket", "power"],
  plumber: ["plumb", "faucet", "leak", "pipe", "drain", "tap", "water"],
  carpenter: ["carpent", "wood", "shelf", "furniture", "door"],
  tailor: ["tailor", "stitch", "alter", "hem", "clothes", "zipper"],
  maintenance: ["maintenance", "handyman", "repair", "mount", "install", "fix", "home"],
};
const formatDate = (date, time, isASAP = false) => {
  if (isASAP) return "As soon as possible";
  const parsed = new Date(`${date}T${time || "12:00"}`);
  return parsed.toLocaleString("en-US", { weekday: "short", month: "short", day: "numeric", hour: "numeric", minute: "2-digit" });
};
const save = () => {
  try {
    localStorage.setItem("handy-providers", JSON.stringify(providers));
    localStorage.setItem("handy-bookings", JSON.stringify(bookings));
    localStorage.setItem("handy-applicants", JSON.stringify(applicants));
    localStorage.setItem("handy-reviews", JSON.stringify(reviews));
    localStorage.setItem("handy-disputes", JSON.stringify(disputes));
    localStorage.setItem("handy-availability", JSON.stringify(providerAvailable));
    localStorage.setItem("handy-active-provider", JSON.stringify(activeProviderId));
  } catch (error) {
    console.warn("Could not save Handy demo data.", error);
    showToast("Your browser couldn't save this change.");
  }
};

function showToast(message) {
  const toast = $("#toast");
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove("show"), 2600);
}

function renderCategories() {
  $("#category-grid").innerHTML = categories.map((item) => `
    <button class="category-card ${selectedCategory === item.id ? "selected" : ""}" data-category="${item.id}">
      <span class="category-icon" style="background:${item.color}">${item.icon}</span>
      <strong>${item.name}</strong><small>${providers.filter((provider) => provider.category === item.id && provider.verified).length} pros</small>
    </button>`).join("");
}

function renderProviders() {
  const sort = $("#sort-select").value;
  const locationTerm = $("#location-input").value.trim().toLowerCase().split(",")[0];
  let visible = providers.filter((provider) => {
    const categoryMatch = selectedCategory === "all" || provider.category === selectedCategory;
    const filterMatch = selectedFilter !== "available" || provider.availability === "Available today";
    const verifiedMatch = selectedFilter !== "verified" || provider.verified;
    const text = `${provider.name} ${provider.specialty} ${provider.location} ${provider.category}`.toLowerCase();
    const queryWords = searchTerm.split(/\s+/).filter((word) => word.length > 2);
    const serviceMatch = !searchTerm || text.includes(searchTerm) ||
      (serviceKeywords[provider.category] || []).some((keyword) => queryWords.some((word) => keyword.includes(word) || word.includes(keyword)));
    const broadLocation = !locationTerm || ["brooklyn", "new york", "nyc"].some((city) => locationTerm.includes(city));
    const locationMatch = broadLocation || provider.location.toLowerCase().includes(locationTerm);
    return categoryMatch && filterMatch && verifiedMatch && serviceMatch && locationMatch;
  });
  if (sort === "rating") visible = visible.sort((a, b) => b.rating - a.rating || b.reviews - a.reviews);
  if (sort === "price") visible = visible.sort((a, b) => a.price - b.price);
  $("#providers-heading").textContent = selectedCategory === "all" ? "Local pros, highly rated" : `${categoryFor(selectedCategory)?.name} pros near you`;
  $("#results-count").textContent = `${visible.length} pro${visible.length === 1 ? "" : "s"} nearby`;
  $("#provider-grid").classList.toggle("hidden", visible.length === 0);
  $("#empty-providers").classList.toggle("hidden", visible.length !== 0);
  $("#provider-grid").innerHTML = visible.map((provider, index) => `
    <article class="provider-card">
      <div class="provider-cover tone-${index % 5}"><span class="provider-portrait"></span><span class="provider-specialty">${escapeHTML(provider.specialty)}</span>${provider.verified ? '<span class="verified-badge">Verified pro</span>' : ""}</div>
      <div class="provider-info">
        <div class="provider-topline"><h3 class="provider-name">${escapeHTML(provider.name)}</h3><span class="provider-rating"><span class="star">★</span> ${provider.rating.toFixed(1)} <span style="color:#9aa29c;font-weight:400">(${provider.reviews})</span></span></div>
        <p class="provider-role">${provider.experience} years experience · ${escapeHTML(provider.location)}</p>
        <div class="provider-details"><span class="availability ${provider.availability === "Available today" ? "" : "busy"}">${escapeHTML(provider.availability)}</span><strong><span class="price">$${provider.price}</span> / hr</strong></div>
        <button class="book-button" data-profile="${provider.id}">${provider.availability === "Not taking new jobs" ? "View profile · unavailable" : "View profile"} <span>→</span></button>
      </div>
    </article>`).join("");
}

function openProfile(providerId) {
  const provider = providerFor(providerId);
  if (!provider) return;
  const service = categoryFor(provider.category);
  const providerReviews = reviews.filter((review) => review.providerId === provider.id).slice(-3).reverse();
  $("#modal-content").innerHTML = `
    <p class="eyebrow">${provider.verified ? "✓ VERIFIED LOCAL PRO" : "LOCAL PROFESSIONAL"}</p>
    <h2 id="modal-title">${escapeHTML(provider.name)}</h2>
    <p class="modal-subtitle">${escapeHTML(provider.specialty)} · ${provider.experience} years experience · ${escapeHTML(provider.location)}</p>
    <div class="modal-provider"><span class="booking-icon">${service?.icon || "✳"}</span><div><strong>★ ${provider.rating.toFixed(1)} · ${provider.reviews} reviews</strong><small>${escapeHTML(provider.availability)} · $${provider.price}/hour</small></div></div>
    <p class="profile-bio">${escapeHTML(provider.bio || `Experienced ${provider.specialty.toLowerCase()} serving ${provider.location} and nearby neighborhoods.`)}</p>
    <div class="profile-reviews">${providerReviews.length ? providerReviews.map((review) => `<div class="profile-review"><strong>${"★".repeat(review.rating)}${"☆".repeat(5 - review.rating)} <span>${escapeHTML(review.author || "Handy customer")}</span></strong><p>${escapeHTML(review.comment)}</p></div>`).join("") : '<p class="form-hint">Reviews from completed jobs will show here.</p>'}</div>
    <button class="button button-dark modal-submit" id="profile-book" ${provider.verified && provider.availability !== "Not taking new jobs" ? "" : "disabled"}>${!provider.verified ? "Booking unavailable until verified" : provider.availability === "Not taking new jobs" ? "Not taking new jobs" : "Book this pro"} <span>→</span></button>`;
  $("#booking-modal").classList.remove("hidden");
    if (provider.verified && provider.availability !== "Not taking new jobs") $("#profile-book").addEventListener("click", () => openBooking(provider.id));
}

function openBooking(providerId) {
  const provider = providerFor(providerId);
  if (!provider || !provider.verified || provider.availability === "Not taking new jobs") return;
  const service = categoryFor(provider.category);
  const today = new Date();
  const dateValue = new Date(today.getTime() - today.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  $("#modal-content").innerHTML = `
    <p class="eyebrow">BOOK A LOCAL PRO</p><h2 id="modal-title">Let's get it sorted.</h2>
    <p class="modal-subtitle">Tell ${escapeHTML(provider.name.split(" ")[0])} what you need. They'll confirm your request shortly.</p>
    <div class="modal-provider"><span class="booking-icon">${service?.icon || "✳"}</span><div><strong>${escapeHTML(provider.name)}</strong><small>${escapeHTML(provider.specialty)} · ★ ${provider.rating.toFixed(1)} · ${provider.experience} yrs</small></div><span class="modal-price">$${provider.price}/hr</span></div>
    <form id="booking-form">
      <div class="form-grid">
        <div class="form-field full"><label for="job-type">Where do you need help?</label><select id="job-type" name="jobType"><option value="residential">Home / apartment</option><option value="commercial">Commercial / mall</option></select></div>
        <div class="form-field full hidden" id="facility-name-field"><label for="facility-name">Business or facility name</label><input id="facility-name" name="facilityName" maxlength="100" placeholder="e.g. Northside Mall" disabled /></div>
        <div class="form-field full"><label for="job-description">What needs doing?</label><input id="job-description" name="description" required maxlength="100" placeholder="e.g. Fix a dripping kitchen tap" /></div>
        <div class="form-field full"><label for="job-timing">When do you need help?</label><select id="job-timing" name="timing"><option value="asap">As soon as possible</option><option value="scheduled">Schedule for later</option></select></div>
        <div class="form-field scheduled-field hidden"><label for="job-date">Preferred date</label><input id="job-date" name="date" type="date" min="${dateValue}" value="${dateValue}" disabled /></div>
        <div class="form-field scheduled-field hidden"><label for="job-time">Preferred time</label><select id="job-time" name="time" disabled><option value="09:00">9:00 AM</option><option value="10:00">10:00 AM</option><option value="12:00">12:00 PM</option><option value="14:00">2:00 PM</option><option value="16:00">4:00 PM</option></select></div>
        <div class="form-field full"><label for="job-location">Service address / neighborhood</label><input id="job-location" name="location" required maxlength="100" value="${escapeHTML($("#location-input").value || "Brooklyn, NY")}" placeholder="Street address or neighborhood" /></div>
        <div class="form-field full"><label for="job-notes">Anything else? <span class="form-hint">(optional)</span></label><textarea id="job-notes" name="notes" maxlength="400" placeholder="Add a few details to help your pro prepare"></textarea></div>
      </div>
      <p class="form-hint">No payment required now. You can settle directly with your pro after the job.</p>
      <button class="button button-dark modal-submit" type="submit">Request this booking <span>→</span></button>
    </form>`;
  $("#booking-modal").classList.remove("hidden");
  $("#job-description").focus();
  $("#booking-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const isASAP = formData.get("timing") === "asap";
    let bookingId;
    do { bookingId = `HND-${Math.floor(1000 + Math.random() * 9000)}`; }
    while (bookings.some((item) => item.id === bookingId));
    const booking = {
      id: bookingId,
      providerId,
      service: service.name,
      description: String(formData.get("description")).trim(),
      date: isASAP ? dateValue : String(formData.get("date")),
      time: isASAP ? "" : String(formData.get("time")),
      isASAP,
      jobType: String(formData.get("jobType")),
      facilityName: String(formData.get("facilityName") || "").trim(),
      location: String(formData.get("location")).trim(),
      notes: String(formData.get("notes")).trim(),
      status: "Requested",
      createdAt: Date.now(),
    };
    bookings.unshift(booking);
    save();
    updateBookingCount();
    $("#modal-content").innerHTML = `<div class="confirmation"><div class="confirmation-mark">✓</div><p class="eyebrow">REQUEST SENT</p><h2 id="modal-title">You're one step closer.</h2><p>Your request <strong>${booking.id}</strong> is with ${escapeHTML(provider.name)}. They'll get back to you about your ${escapeHTML(service.name.toLowerCase())} booking for ${escapeHTML(formatDate(booking.date, booking.time, booking.isASAP))}.</p><button class="button button-dark" id="view-bookings">Track my booking <span>→</span></button></div>`;
    $("#view-bookings").addEventListener("click", () => { closeModal(); navigate("bookings"); });
  });
}

function closeModal() { $("#booking-modal").classList.add("hidden"); }
function updateBookingCount() { $("#booking-count").textContent = bookings.length; }

function statusClass(status) {
  if (status === "Completed") return "completed";
  if (status === "Requested" || status === "Assigned") return "pending";
  if (status === "Cancelled" || status === "Declined") return "inactive";
  return "";
}
const isOpenBooking = (booking) => !["Completed", "Declined", "Cancelled"].includes(booking.status);

function bookingRow(booking, mode = "client") {
  const provider = providerFor(booking.providerId);
  const category = categoryFor(provider?.category);
  const person = mode === "provider" ? "Alex Morgan" : (provider?.name || "Your Handy pro");
  const dateText = formatDate(booking.date, booking.time, booking.isASAP);
  let actions = "";
  if (mode === "client" && booking.status === "Completed" && !reviews.some((review) => review.bookingId === booking.id)) actions = `<button class="small-action" data-review="${booking.id}">Leave a review</button>`;
  if (mode === "client" && booking.status === "Requested") actions = `<button class="small-action" data-cancel="${booking.id}">Cancel request</button>`;
  if (mode === "client" && ["Accepted", "In progress", "Completed"].includes(booking.status)) actions += `<button class="small-action" data-dispute="${booking.id}">Report issue</button>`;
  if (mode === "provider" && booking.providerId === activeProviderId && booking.status === "Requested") actions = `<button class="small-action approve" data-status="${booking.id}" data-next="Accepted">Accept</button><button class="small-action" data-status="${booking.id}" data-next="Declined">Decline</button>`;
  if (mode === "provider" && booking.providerId === activeProviderId && booking.status === "Accepted") actions = `<button class="small-action approve" data-status="${booking.id}" data-next="In progress">Start job</button>`;
  if (mode === "provider" && booking.providerId === activeProviderId && booking.status === "In progress") actions = `<button class="small-action approve" data-status="${booking.id}" data-next="Completed">Complete job</button>`;
  return `<article class="booking-row">
    <div class="booking-main"><span class="booking-icon">${category?.icon || "✳"}</span><div><strong>${escapeHTML(booking.description)}</strong><small>${escapeHTML(booking.service)} · ${escapeHTML(booking.id)}${booking.jobType === "commercial" ? ` · ${escapeHTML(booking.facilityName || "Commercial")}` : ""}</small></div></div>
    <div class="booking-meta"><strong>${escapeHTML(dateText)}</strong><small>${mode === "provider" ? `Customer address: ${escapeHTML(booking.location)}` : `Pro: ${escapeHTML(person)} · ${escapeHTML(booking.location)}`}</small></div>
    <span class="status-tag ${statusClass(booking.status)}">${escapeHTML(booking.status)}</span>
    <div class="row-actions">${actions}</div>
  </article>`;
}

function renderBookings() {
  const filter = $("#booking-filter").value;
  const visible = bookings.filter((booking) => filter === "all" || (filter === "active" ? isOpenBooking(booking) : booking.status === "Completed"));
  $("#booking-list").innerHTML = visible.length ? visible.map((booking) => bookingRow(booking)).join("") : `<div class="list-empty"><strong>No bookings here yet</strong>When you book a local pro, you'll find it here.</div>`;
  const completed = bookings.filter((booking) => booking.status === "Completed").length;
  const active = bookings.filter(isOpenBooking).length;
  $("#booking-stats").innerHTML = statCards([
    ["Total bookings", bookings.length, "Since you joined Handy"],
    ["Coming up", active, "Requests & active jobs"],
    ["Jobs completed", completed, "Nice work, neighbor"],
  ]);
}

function renderProviderHub() {
  renderProviderSelector();
  const filter = $("#provider-filter").value;
  const visible = bookings.filter((booking) => booking.providerId === activeProviderId && (filter === "all" || (filter === "active" ? isOpenBooking(booking) : booking.status === "Completed")));
  $("#provider-job-list").innerHTML = visible.length ? visible.map((booking) => bookingRow(booking, "provider")).join("") : `<div class="list-empty"><strong>All caught up</strong>New service requests will show up here.</div>`;
  const providerBookings = bookings.filter((booking) => booking.providerId === activeProviderId);
  const completed = providerBookings.filter((booking) => booking.status === "Completed").length;
  const awaiting = providerBookings.filter((booking) => booking.status === "Requested").length;
  const earnings = providerBookings.filter((booking) => booking.status === "Completed").reduce((sum, booking) => sum + (providerFor(booking.providerId)?.price || 0), 0);
  $("#provider-stats").innerHTML = statCards([["Open requests", awaiting, "Ready for your response"], ["Jobs completed", completed, "Keep up the great work"], ["Demo earnings", `$${earnings}`, "Based on completed jobs"]]);
}

function renderProviderSelector() {
  const select = $("#provider-account");
  if (!select) return;
  if (!providers.some((provider) => provider.id === activeProviderId)) activeProviderId = providers[0]?.id || "";
  select.innerHTML = providers.filter((provider) => provider.verified).map((provider) => `<option value="${escapeHTML(provider.id)}">${escapeHTML(provider.name)} · ${escapeHTML(provider.specialty)}</option>`).join("");
  select.value = activeProviderId;
}

function openProviderApplication() {
  const date = new Date();
  const today = date.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  $("#modal-content").innerHTML = `
    <p class="eyebrow">JOIN THE HANDY NETWORK</p><h2 id="modal-title">Your next good customer is nearby.</h2>
    <p class="modal-subtitle">Create your service profile. An admin will review your details before your profile appears in search.</p>
    <form id="provider-application-form">
      <div class="form-grid">
        <div class="form-field"><label for="applicant-name">Full name</label><input id="applicant-name" name="name" required maxlength="80" autocomplete="name" /></div>
        <div class="form-field"><label for="applicant-trade">Service type</label><select id="applicant-trade" name="trade" required>${categories.map((item) => `<option value="${item.id}">${item.name}</option>`).join("")}</select></div>
        <div class="form-field"><label for="applicant-experience">Years of experience</label><input id="applicant-experience" name="experience" type="number" min="0" max="60" required /></div>
        <div class="form-field"><label for="applicant-price">Hourly rate ($)</label><input id="applicant-price" name="price" type="number" min="1" max="1000" required /></div>
        <div class="form-field full"><label for="applicant-location">Neighborhoods served</label><input id="applicant-location" name="location" required maxlength="100" placeholder="e.g. Park Slope, Brooklyn" /></div>
        <div class="form-field full"><label for="applicant-bio">Skills and experience</label><textarea id="applicant-bio" name="bio" required maxlength="500" placeholder="Describe the work you do and what customers can expect."></textarea></div>
        <div class="form-field full"><label for="applicant-document">Identity or skills document</label><input id="applicant-document" name="document" type="file" accept=".pdf,.png,.jpg,.jpeg" required /><span class="form-hint">Demo only: the file is checked in your browser and is not uploaded or retained.</span></div>
      </div>
      <button class="button button-dark modal-submit" type="submit">Submit for verification <span>→</span></button>
    </form>`;
  $("#booking-modal").classList.remove("hidden");
  $("#provider-application-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const file = formData.get("document");
    if (!(file instanceof File) || !file.size) { showToast("Attach an identity or skills document to continue."); return; }
    if (file.size > 5 * 1024 * 1024) { showToast("Choose a document smaller than 5 MB."); return; }
    const applicant = {
      id: `a-${Date.now()}`,
      name: String(formData.get("name")).trim(),
      trade: categoryFor(String(formData.get("trade"))).name,
      experience: Number(formData.get("experience")),
      price: Number(formData.get("price")),
      location: String(formData.get("location")).trim(),
      bio: String(formData.get("bio")).trim(),
      documentName: file.name,
      submitted: today,
    };
    applicants.unshift(applicant);
    save();
    $("#modal-content").innerHTML = `<div class="confirmation"><div class="confirmation-mark">✓</div><p class="eyebrow">APPLICATION SUBMITTED</p><h2 id="modal-title">Thanks, ${escapeHTML(applicant.name.split(" ")[0])}.</h2><p>Your profile is in the verification queue. In this demo, the document name is recorded, but the file itself is not uploaded.</p><button class="button button-dark" id="application-done">Done</button></div>`;
    $("#application-done").addEventListener("click", closeModal);
    if ($("#page-admin").classList.contains("active")) renderAdmin();
  });
}

function statCards(items) {
  return items.map(([label, value, hint]) => `<div class="stat-card"><span class="stat-label">${escapeHTML(label)}</span><strong class="stat-value">${escapeHTML(value)}</strong><span class="stat-hint">${escapeHTML(hint)}</span></div>`).join("");
}

function renderAdmin() {
  const completed = bookings.filter((booking) => booking.status === "Completed").length;
  const completionRate = bookings.length ? Math.round((completed / bookings.length) * 100) : 0;
  $("#admin-stats").innerHTML = statCards([["Registered pros", providers.length, `${providers.filter((provider) => provider.verified).length} verified in your area`], ["Service requests", bookings.length, "Across all service categories"], ["Completion rate", `${completionRate}%`, `${completed} completed jobs`]]);
  $("#queue-count").textContent = `${applicants.length} pending`;
  $("#verification-list").innerHTML = applicants.length ? applicants.map((person) => `<div class="admin-row"><div class="admin-person"><strong>${escapeHTML(person.name)}</strong><small>${escapeHTML(person.trade)} · ${escapeHTML(person.experience)} years · $${escapeHTML(person.price || 60)}/hr · ${escapeHTML(person.submitted)}</small></div><div class="admin-actions"><button class="small-action" data-review-applicant="${escapeHTML(person.id)}">Review</button><button class="small-action approve" data-approve="${escapeHTML(person.id)}">Approve</button></div></div>`).join("") : `<div class="list-empty" style="padding:25px 5px;border:0"><strong>Queue is clear</strong>No profiles need review.</div>`;
  const latest = [...bookings].sort((a, b) => b.createdAt - a.createdAt).slice(0, 4);
  $("#admin-requests").innerHTML = latest.length ? latest.map((booking) => `<div class="admin-row"><div class="admin-person"><strong>${escapeHTML(booking.description)}</strong><small>${escapeHTML(booking.service)} · ${escapeHTML(providerFor(booking.providerId)?.name || "New provider")} · ${escapeHTML(booking.id)}</small></div><span class="status-tag ${statusClass(booking.status)}">${escapeHTML(booking.status)}</span></div>`).join("") : `<div class="list-empty" style="padding:25px 5px;border:0">No service requests yet.</div>`;
  const openDisputes = disputes.filter((dispute) => dispute.status === "Open");
  $("#dispute-count").textContent = `${openDisputes.length} open`;
  $("#dispute-list").innerHTML = openDisputes.length ? openDisputes.map((dispute) => `<div class="admin-row"><div class="admin-person"><strong>${escapeHTML(dispute.reason)} · ${escapeHTML(dispute.bookingId)}</strong><small>${escapeHTML(dispute.details)}</small></div><button class="small-action approve" data-resolve-dispute="${escapeHTML(dispute.id)}">Resolve</button></div>`).join("") : `<div class="list-empty" style="padding:25px 5px;border:0"><strong>No open issues</strong>Reported issues will appear here for manual follow-up.</div>`;
}

function openReview(bookingId) {
  const booking = bookings.find((item) => item.id === bookingId);
  if (!booking || booking.status !== "Completed" || reviews.some((review) => review.bookingId === bookingId)) return;
  const provider = providerFor(booking.providerId);
  $("#modal-content").innerHTML = `
    <p class="eyebrow">SHARE YOUR EXPERIENCE</p><h2 id="modal-title">How did it go?</h2>
    <p class="modal-subtitle">Your review helps your pro grow and helps neighbors choose well.</p>
    <form id="review-form"><div class="modal-provider"><span class="booking-icon">★</span><div><strong>${escapeHTML(provider?.name || "Your pro")}</strong><small>${escapeHTML(booking.description)}</small></div></div>
      <div class="form-field"><label for="review-rating">Your rating</label><select id="review-rating" name="rating" required><option value="5">★★★★★ — Excellent</option><option value="4">★★★★☆ — Good</option><option value="3">★★★☆☆ — Okay</option><option value="2">★★☆☆☆ — Could be better</option><option value="1">★☆☆☆☆ — Poor</option></select></div>
      <div class="form-field"><label for="review-comment">Review</label><textarea id="review-comment" name="comment" required maxlength="500" placeholder="What should other neighbors know?"></textarea></div>
      <button class="button button-dark modal-submit" type="submit">Post review</button>
    </form>`;
  $("#booking-modal").classList.remove("hidden");
  $("#review-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(event.currentTarget);
    const review = { id: `r-${Date.now()}`, bookingId, providerId: booking.providerId, rating: Number(formData.get("rating")), comment: String(formData.get("comment")).trim(), author: "Alex Morgan", createdAt: Date.now() };
    reviews.push(review);
    if (provider) {
      provider.rating = Number((((provider.rating * provider.reviews) + review.rating) / (provider.reviews + 1)).toFixed(1));
      provider.reviews += 1;
    }
    save();
    closeModal();
    renderBookings();
    renderProviders();
    showToast("Thanks! Your review has been added.");
  });
}

function openDispute(bookingId) {
  const booking = bookings.find((item) => item.id === bookingId);
  if (!booking || disputes.some((dispute) => dispute.bookingId === bookingId && dispute.status === "Open")) {
    showToast("There's already an open report for this booking.");
    return;
  }
  $("#modal-content").innerHTML = `
    <p class="eyebrow">HANDY CUSTOMER SUPPORT</p><h2 id="modal-title">Tell us what happened.</h2>
    <p class="modal-subtitle">An admin will review your report and follow up. Disputes are resolved manually in this demo.</p>
    <form id="dispute-form"><div class="form-field"><label for="dispute-reason">What is the issue?</label><select id="dispute-reason" name="reason" required><option>Service quality</option><option>Provider did not arrive</option><option>Pricing concern</option><option>Safety concern</option><option>Other</option></select></div>
      <div class="form-field"><label for="dispute-details">Details</label><textarea id="dispute-details" name="details" maxlength="500" minlength="5" required placeholder="Share enough detail for the admin to review."></textarea></div>
      <button class="button button-dark modal-submit" type="submit">Submit report</button>
    </form>`;
  $("#booking-modal").classList.remove("hidden");
  $("#dispute-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    disputes.unshift({ id: `d-${Date.now()}`, bookingId, reason: String(data.get("reason")), details: String(data.get("details")).trim(), status: "Open", createdAt: Date.now() });
    save(); closeModal(); showToast("Your issue was sent for manual review.");
    if ($("#page-admin").classList.contains("active")) renderAdmin();
  });
}

function openApplicantReview(applicantId) {
  const applicant = applicants.find((person) => person.id === applicantId);
  if (!applicant) return;
  $("#modal-content").innerHTML = `
    <p class="eyebrow">PROFILE VERIFICATION REVIEW</p><h2 id="modal-title">${escapeHTML(applicant.name)}</h2>
    <p class="modal-subtitle">${escapeHTML(applicant.trade)} · ${escapeHTML(applicant.experience)} years · $${escapeHTML(applicant.price || 60)}/hour · ${escapeHTML(applicant.location || "Brooklyn")}</p>
    <p class="profile-bio">${escapeHTML(applicant.bio || "Profile details were supplied with this demo application.")}</p>
    <div class="admin-review-document"><strong>Submitted document:</strong> ${escapeHTML(applicant.documentName || "No document name on file")}<small>Demo only: uploaded document contents are not stored or available for verification.</small></div>
    <div class="row-actions"><button class="small-action" id="reject-applicant">Reject application</button><button class="button button-dark" id="approve-applicant">Approve profile</button></div>`;
  $("#booking-modal").classList.remove("hidden");
  $("#approve-applicant").addEventListener("click", () => approveApplicant(applicant.id));
  $("#reject-applicant").addEventListener("click", () => rejectApplicant(applicant.id));
}

function categoryFromTrade(trade) {
  const normalized = String(trade).toLowerCase();
  if (categories.some((item) => item.id === normalized)) return normalized;
  return categories.find((item) => normalized.includes(item.id))?.id || "maintenance";
}

function approveApplicant(applicantId) {
  const applicant = applicants.find((person) => person.id === applicantId);
  if (!applicant) return;
  const category = categoryFromTrade(applicant.trade);
  providers.push({
    id: `p-${Date.now()}`, name: applicant.name, category, specialty: categoryFor(category).name, experience: Number(applicant.experience) || 1,
    rating: 5, reviews: 0, price: Number(applicant.price) || 60, availability: "Available today", verified: true,
    location: applicant.location || "Brooklyn", bio: applicant.bio || "", jobs: 0,
  });
  applicants = applicants.filter((person) => person.id !== applicantId);
  save(); closeModal(); renderAdmin(); renderProviders(); renderProviderSelector(); showToast(`${applicant.name} is now verified.`);
}

function rejectApplicant(applicantId) {
  const applicant = applicants.find((person) => person.id === applicantId);
  if (!applicant || !window.confirm(`Reject ${applicant.name}'s provider application?`)) return;
  applicants = applicants.filter((person) => person.id !== applicantId);
  save(); closeModal(); renderAdmin(); showToast("Provider application rejected.");
}

function navigate(page) {
  $$(".page").forEach((section) => section.classList.toggle("active", section.id === `page-${page}`));
  $$(".nav-link").forEach((link) => link.classList.toggle("active", link.dataset.page === page));
  if (page === "bookings") renderBookings();
  if (page === "provider") renderProviderHub();
  if (page === "admin") renderAdmin();
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function refreshDataViews() {
  save();
  updateBookingCount();
  if ($("#page-bookings").classList.contains("active")) renderBookings();
  if ($("#page-provider").classList.contains("active")) renderProviderHub();
  if ($("#page-admin").classList.contains("active")) renderAdmin();
}

renderCategories();
renderProviders();
updateBookingCount();
$("#availability-toggle").dataset.available = String(providerAvailable);
$("#availability-label").textContent = providerAvailable ? "Available for work" : "Paused — not taking work";
$("#availability-toggle").innerHTML = `${providerAvailable ? "●" : "○"} <span id="availability-label">${providerAvailable ? "Available for work" : "Paused — not taking work"}</span>`;

document.addEventListener("click", (event) => {
  const pageButton = event.target.closest("[data-page]");
  if (pageButton) { event.preventDefault(); navigate(pageButton.dataset.page); return; }
  const categoryButton = event.target.closest("[data-category]");
  if (categoryButton) {
    selectedCategory = selectedCategory === categoryButton.dataset.category ? "all" : categoryButton.dataset.category;
    renderCategories(); renderProviders(); return;
  }
  const bookButton = event.target.closest("[data-book]");
  if (bookButton) { openBooking(bookButton.dataset.book); return; }
  const profileButton = event.target.closest("[data-profile]");
  if (profileButton) { openProfile(profileButton.dataset.profile); return; }
  const actionButton = event.target.closest("[data-action]");
  if (actionButton?.dataset.action === "join-provider") { openProviderApplication(); return; }
  const statusButton = event.target.closest("[data-status]");
  if (statusButton) {
    const booking = bookings.find((item) => item.id === statusButton.dataset.status);
    if (booking) { booking.status = statusButton.dataset.next; refreshDataViews(); showToast(`Booking ${booking.status.toLowerCase()}.`); }
    return;
  }
  const cancelButton = event.target.closest("[data-cancel]");
  if (cancelButton) {
    const booking = bookings.find((item) => item.id === cancelButton.dataset.cancel);
    if (booking && window.confirm("Cancel this service request?")) { booking.status = "Cancelled"; refreshDataViews(); showToast("Your request was cancelled."); }
    return;
  }
  const reviewButton = event.target.closest("[data-review]");
  if (reviewButton) { openReview(reviewButton.dataset.review); return; }
  const disputeButton = event.target.closest("[data-dispute]");
  if (disputeButton) { openDispute(disputeButton.dataset.dispute); return; }
  const applicantReviewButton = event.target.closest("[data-review-applicant]");
  if (applicantReviewButton) { openApplicantReview(applicantReviewButton.dataset.reviewApplicant); return; }
  const resolveDisputeButton = event.target.closest("[data-resolve-dispute]");
  if (resolveDisputeButton) {
    const dispute = disputes.find((item) => item.id === resolveDisputeButton.dataset.resolveDispute);
    if (dispute) { dispute.status = "Resolved"; save(); renderAdmin(); showToast("Issue marked as resolved."); }
    return;
  }
  const approveButton = event.target.closest("[data-approve]");
  if (approveButton) { approveApplicant(approveButton.dataset.approve); return; }
  const rejectButton = event.target.closest("[data-reject]");
  if (rejectButton) { rejectApplicant(rejectButton.dataset.reject); return; }
});

$$(".nav-link").forEach((link) => link.addEventListener("click", () => navigate(link.dataset.page)));
$("#search-button").addEventListener("click", () => {
  searchTerm = $("#search-input").value.trim().toLowerCase();
  const location = $("#location-input").value.trim();
  if (location) { $("#header-location").textContent = location; }
  selectedCategory = "all"; selectedFilter = "all";
  $$(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "all"));
  renderCategories(); renderProviders();
  $(".providers-section").scrollIntoView({ behavior: "smooth", block: "start" });
});
$("#search-input").addEventListener("keydown", (event) => { if (event.key === "Enter") $("#search-button").click(); });
$("#location-input").addEventListener("change", (event) => { $("#header-location").textContent = event.currentTarget.value || "Brooklyn, NY"; });
$("#sort-select").addEventListener("change", renderProviders);
$$(".filter-chip").forEach((chip) => chip.addEventListener("click", () => {
  selectedFilter = chip.dataset.filter;
  $$(".filter-chip").forEach((item) => item.classList.toggle("selected", item === chip));
  renderProviders();
}));
$("#clear-category").addEventListener("click", () => { selectedCategory = "all"; searchTerm = ""; $("#search-input").value = ""; renderCategories(); renderProviders(); });
$("#reset-search").addEventListener("click", () => {
  selectedCategory = "all"; selectedFilter = "all"; searchTerm = ""; $("#search-input").value = "";
  $$(".filter-chip").forEach((chip) => chip.classList.toggle("selected", chip.dataset.filter === "all"));
  renderCategories(); renderProviders();
});
$("#booking-filter").addEventListener("change", renderBookings);
$("#provider-filter").addEventListener("change", renderProviderHub);
$("#provider-account").addEventListener("change", (event) => {
  activeProviderId = event.currentTarget.value;
  const provider = providerFor(activeProviderId);
  providerAvailable = provider?.availability === "Available today";
  $("#availability-toggle").dataset.available = String(providerAvailable);
  $("#availability-toggle").innerHTML = `${providerAvailable ? "●" : "○"} <span id="availability-label">${providerAvailable ? "Available for work" : "Paused — not taking work"}</span>`;
  save();
  renderProviderHub();
});
$("#modal-close").addEventListener("click", closeModal);
document.addEventListener("change", (event) => {
  if (event.target.id === "job-type") {
    const isCommercial = event.target.value === "commercial";
    $("#facility-name-field").classList.toggle("hidden", !isCommercial);
    $("#facility-name").disabled = !isCommercial;
    $("#facility-name").required = isCommercial;
    return;
  }
  if (event.target.id !== "job-timing") return;
  const isScheduled = event.target.value === "scheduled";
  $$(".scheduled-field").forEach((field) => {
    field.classList.toggle("hidden", !isScheduled);
    const input = $("input, select", field);
    input.disabled = !isScheduled;
    input.required = isScheduled && input.id === "job-date";
  });
});
$("#booking-modal").addEventListener("click", (event) => { if (event.target === $("#booking-modal")) closeModal(); });
document.addEventListener("keydown", (event) => { if (event.key === "Escape") closeModal(); });
$("#availability-toggle").addEventListener("click", (event) => {
  const button = event.currentTarget;
  const provider = providerFor(activeProviderId);
  if (!provider) return;
  providerAvailable = !providerAvailable;
  provider.availability = providerAvailable ? "Available today" : "Not taking new jobs";
  button.dataset.available = String(providerAvailable);
  button.innerHTML = `${providerAvailable ? "●" : "○"} <span id="availability-label">${providerAvailable ? "Available for work" : "Paused — not taking work"}</span>`;
  save();
  renderProviders();
  showToast(providerAvailable ? "You're available for work." : "Availability paused.");
});
