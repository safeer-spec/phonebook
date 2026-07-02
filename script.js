
const API_URL = "contacts.json"; 
let contacts = [];               

const listEl = document.getElementById("contact-list")
const formEl = document.getElementById("contact-form")
const nameInput = document.getElementById("name")
const phoneInput = document.getElementById("phone")
const searchInput = document.getElementById("search")
const messageEl = document.getElementById("message")
const editIdInput = document.getElementById("edit")


async function loadContacts() {
  try {
    const saved = localStorage.getItem("contacts")

    if (saved) {
      contacts = JSON.parse(saved)
    } else {
      const response = await fetch(API_URL)
      if (!response.ok) {
        throw new Error("Failed to load contacts (status " + response.status + ")")
      }
      contacts = await response.json();
      saveContacts();
    }

    renderContacts(contacts);
  } catch (error) {
    showMessage("Error loading contacts: " + error.message, true)
  }
}


function saveContacts() {
  localStorage.setItem("contacts", JSON.stringify(contacts))
}


function renderContacts(list) {
  listEl.innerHTML = ""

  if (list.length === 0) {
    listEl.innerHTML = "<li>No contacts found.</li>"
    return;
  }

  list.forEach((contact) => {
    const li = document.createElement("li");
    li.innerHTML = `
      <span><strong>${contact.name}</strong> — ${contact.phone}</span>
      <button onclick="editContact('${contact.id}')">Edit</button>
      <button onclick="deleteContact('${contact.id}')">Delete</button>
    `;
    listEl.appendChild(li);
  });
}


formEl.addEventListener("submit", async (e) => {
  e.preventDefault()

  const name = nameInput.value.trim()
  const phone = phoneInput.value.trim()
  const edit = editIdInput.value.trim()

  if (!name || !phone) {
    showMessage("Please enter both a name and phone number.")
    return
  }

  try {
    if (edit) {
     
      const contact = contacts.find((c) => c.id === edit)
      contact.name = name
      contact.phone = phone
      showMessage("Contact updated.")
    } else {
  
      const newContact = {
        id: Date.now().toString(), 
        name,
        phone,
      };
      contacts.push(newContact)
      showMessage("Contact added.")
    }

    saveContacts()
    renderContacts(contacts)
    formEl.reset()
    editIdInput.value = ""
  } catch (error) {
    showMessage("Error saving contact: " + error.message)
  }
});


function editContact(id) {
  const contact = contacts.find((c) => c.id === id);
  if (!contact) return;

  nameInput.value = contact.name
  phoneInput.value = contact.phone
  editIdInput.value = contact.id
}

function deleteContact(id) {
  const con = confirm("Delete this contact?")
  if (!con) return;

  contacts = contacts.filter((c) => c.id!== id)
  saveContacts()
  renderContacts(contacts)
  showMessage("Contact deleted.")
}

searchInput.addEventListener("input", () => {
  const query = searchInput.value.trim().toLowerCase()

  const filtered = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(query) ||
      c.phone.toLowerCase().includes(query)
  );

  renderContacts(filtered);
});

function showMessage(text, isError = false) {
  messageEl.textContent = text
  messageEl.style.color = isError ? "red" : "green"
  setTimeout(() => {
    messageEl.textContent = ""
  }, 3000);
}
loadContacts()