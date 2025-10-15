// Determine backend host dynamically
// - When viewed in a browser via localhost → use localhost:8000
// - When running inside Docker network → use backend:8000
const host = window.location.hostname === "localhost" ? "localhost" : "backend";
const BACKEND_URL = `http://${host}:8000`;

// Connect to FastAPI WebSocket for real-time updates
const ws = new WebSocket(`ws://${host}:8000/ws`);

ws.onopen = () => {
    console.log("Connected to WebSocket server.");
};

ws.onerror = (error) => {
    console.error("WebSocket error:", error);
};

// Listen for messages from the server
ws.onmessage = function (event) {
    const msgDiv = document.getElementById("messages");
    const data = JSON.parse(event.data);

    // Prepend new message to the messages div
    msgDiv.innerHTML = `
        <p><b>${data.name}</b> (${data.age} / ${data.sex}) - ${data.address}: <br>
        ${data.comment}</p>
    ` + msgDiv.innerHTML;
};

// Handle form submission
document.getElementById("userForm").onsubmit = async function (e) {
    e.preventDefault();

    const form = e.target;

    // Gather form data
    const data = {
        name: form.name.value,
        age: parseInt(form.age.value),
        sex: form.sex.value,
        address: form.address.value,
        comment: form.comment.value,
    };

    try {
        // Send POST request to backend
        const response = await fetch(`${BACKEND_URL}/add_user`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
        });

        if (!response.ok) {
            throw new Error(`Server error: ${response.status}`);
        }

        const result = await response.json();
        if (result.status === "success") {
            form.reset(); // Clear the form
        } else {
            alert("Error submitting data.");
        }
    } catch (error) {
        console.error("Error:", error);
        alert("Failed to submit data to server. Please check backend connection.");
    }
};

// Fetch existing users on page load
async function loadUsers() {
    try {
        const res = await fetch(`${BACKEND_URL}/users`);
        if (!res.ok) throw new Error("Failed to load users");
        const users = await res.json();
        const msgDiv = document.getElementById("messages");
        msgDiv.innerHTML = ""; // Clear before adding
        users.reverse().forEach((data) => {
            msgDiv.innerHTML += `
                <p><b>${data.name}</b> (${data.age} / ${data.sex}) - ${data.address}: <br>
                ${data.comment}</p>
            `;
        });
    } catch (error) {
        console.error("Failed to load users:", error);
    }
}

window.onload = loadUsers;
