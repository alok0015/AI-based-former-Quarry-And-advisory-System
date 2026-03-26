// profile.js

function getProfile() {
  const stored = localStorage.getItem("profile");
  if (stored) return JSON.parse(stored);

  const user = JSON.parse(localStorage.getItem("user") || "null");
  return {
    name: user?.name || "Farmer",
    location: "Chuna, Uttar Pradesh",
    phone: "+91 XXXXXXXX",
    farmSize: "4 Acres",
    crops: "Wheat, Rice"
  };
}

function setProfile(profile) {
  localStorage.setItem("profile", JSON.stringify(profile));
}

function renderProfile() {
  const data = getProfile();

  const nameEl = document.getElementById("profileName");
  const subtitleEl = document.getElementById("profileSubtitle");
  const locEl = document.getElementById("profileLocation");
  const phoneEl = document.getElementById("profilePhone");
  const farmSizeEl = document.getElementById("profileFarmSize");
  const cropsEl = document.getElementById("profileCrops");

  if (nameEl) nameEl.textContent = data.name;
  if (subtitleEl) subtitleEl.textContent = `Farmer | ${data.location}`;
  if (locEl) locEl.textContent = data.location;
  if (phoneEl) phoneEl.textContent = data.phone;
  if (farmSizeEl) farmSizeEl.textContent = data.farmSize;
  if (cropsEl) cropsEl.textContent = data.crops;
}

// Open popup
const editBtn = document.getElementById("editProfileBtn");
const popup = document.getElementById("editProfilePopup");

if (editBtn && popup) {
  editBtn.onclick = () => {
    const data = getProfile();
    document.getElementById("editName").value = data.name;
    document.getElementById("editLocation").value = data.location;
    document.getElementById("editPhone").value = data.phone;
    document.getElementById("editFarmSize").value = data.farmSize;
    document.getElementById("editCrops").value = data.crops;

    popup.style.display = "flex";
  };
}

const cancelEdit = document.getElementById("cancelEdit");
if (cancelEdit && popup) {
  cancelEdit.onclick = () => {
    popup.style.display = "none";
  };
}

const saveProfileBtn = document.getElementById("saveProfile");
if (saveProfileBtn && popup) {
  saveProfileBtn.onclick = () => {
    const name = document.getElementById("editName").value.trim();
    const location = document.getElementById("editLocation").value.trim();
    const phone = document.getElementById("editPhone").value.trim();
    const farmSize = document.getElementById("editFarmSize").value.trim();
    const crops = document.getElementById("editCrops").value.trim();

    // Validation
    if (!name || !location || !phone || !farmSize || !crops) {
      alert("Please fill all fields");
      return;
    }

    // Validate phone number (basic validation - should be digits only)
    if (!/^[0-9+\-\s()]{10,}$/.test(phone)) {
      alert("Please enter a valid phone number");
      return;
    }

    const updated = { name, location, phone, farmSize, crops };
    setProfile(updated);
    renderProfile();
    popup.style.display = "none";
  };
}

// initial render
renderProfile();
