
document.addEventListener("DOMContentLoaded", function () {

    const container = document.getElementById("movesContainer");
    const addButton = document.getElementById("addMoveButton");
    const resetButton = document.getElementById("resetMovesButton");
    const saveButton = document.getElementById("saveSettingsButton");
    const moveCount = document.getElementById("moveCount");
    const errorMessage = document.getElementById("settingsError");
    const settingsForm = document.getElementById("settingsForm");
    const modal = document.getElementById("settingsModal");

    if (!container) {
        return;
    }

    let draggedRow = null;

    const randomNames = [
        "Fire", "Ice", "Dragon", "Phoenix",
        "Osiris", "Borg", "Thunder", "Storm",
        "Shadow", "Titan", "Loki", "Moon",
        "Hydra", "Venom", "Nova"
    ];

    const savedRows = container.innerHTML;

    // Generate a random move name
    function generateRandomName() {

        const existingNames = Array.from(
            container.querySelectorAll(".move-input")
        ).map(input => input.value.trim().toLowerCase());

        const availableNames = randomNames.filter(
            name => !existingNames.includes(name.toLowerCase())
        );

        if (availableNames.length > 0) {

            const index = Math.floor(
                Math.random() * availableNames.length
            );

            return availableNames[index];
        }

        let number = 1;

        while (existingNames.includes("nova " + number)) {
            number++;
        }

        return "Nova " + number;
    }

    // Validate and update settings
    function updateSettings() {

        const rows = container.querySelectorAll(".move-row");
        const count = rows.length;

        moveCount.textContent = count;

        rows.forEach((row, index) => {

            row.querySelector(".move-number").textContent =
                index + 1;

            row.querySelector(".remove-move").disabled =
                count <= 3;
        });

        const names = Array.from(
            container.querySelectorAll(".move-input")
        ).map(input => input.value.trim().toLowerCase());

        let error = "";

        if (count < 3 || count % 2 === 0) {
            error = "The number of moves must be odd and at least 3.";
        }
        else if (names.some(name => name === "")) {
            error = "Move names cannot be empty.";
        }
        else if (new Set(names).size !== names.length) {
            error = "Move names must be unique.";
        }

        errorMessage.textContent = error;
        saveButton.disabled = error !== "";
    }

    // Add a new move
    addButton.addEventListener("click", function () {

        const row = document.createElement("div");

        row.className = "input-group mb-3 move-row";

        row.innerHTML = `
            <span class="input-group-text drag-handle"
                  draggable="true"
                  title="Drag to reorder">
                &#8942;&#8942;
            </span>

            <span class="input-group-text move-number"></span>

            <input type="text"
                   name="newMoves"
                   class="form-control move-input"
                   required />

            <button type="button"
                    class="btn btn-outline-danger remove-move">
                Remove
            </button>
        `;

        row.querySelector(".move-input").value =
            generateRandomName();

        container.appendChild(row);

        updateSettings();
    });


    // Reset to default moves
    resetButton.addEventListener("click", function () {

        const defaultMoves = ["Rock", "Paper", "Scissors"];

        draggedRow = null;

        container.innerHTML = "";

        defaultMoves.forEach(move => {

            const row = document.createElement("div");

            row.className = "input-group mb-3 move-row";

            row.innerHTML = `
            <span class="input-group-text drag-handle"
                  draggable="true"
                  title="Drag to reorder">
                &#8942;&#8942;
            </span>

            <span class="input-group-text move-number"></span>

            <input type="text"
                   name="newMoves"
                   class="form-control move-input"
                   required />

            <button type="button"
                    class="btn btn-outline-danger remove-move">
                Remove
            </button>
        `;

            row.querySelector(".move-input").value = move;

            container.appendChild(row);
        });

        updateSettings();
    });


    // Remove a move
    container.addEventListener("click", function (event) {

        const button = event.target.closest(".remove-move");

        if (button) {

            const count =
                container.querySelectorAll(".move-row").length;

            if (count > 3) {

                button.closest(".move-row").remove();

                updateSettings();
            }
        }
    });

    // Start dragging
    container.addEventListener("dragstart", function (event) {

        const handle = event.target.closest(".drag-handle");

        if (!handle) {
            event.preventDefault();
            return;
        }

        draggedRow = handle.closest(".move-row");

        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", "move");

        draggedRow.classList.add("dragging");
    });

    // Drag over another row
    container.addEventListener("dragover", function (event) {

        if (!draggedRow) {
            return;
        }

        event.preventDefault();

        event.dataTransfer.dropEffect = "move";

        const targetRow = event.target.closest(".move-row");

        if (!targetRow || targetRow === draggedRow) {
            return;
        }

        const rectangle = targetRow.getBoundingClientRect();

        const middle =
            rectangle.top + rectangle.height / 2;

        if (event.clientY < middle) {

            container.insertBefore(draggedRow, targetRow);
        }
        else {

            container.insertBefore(
                draggedRow,
                targetRow.nextElementSibling
            );
        }

        updateSettings();
    });

    // Drop the row
    container.addEventListener("drop", function (event) {

        event.preventDefault();

        updateSettings();
    });

    // Finish dragging
    container.addEventListener("dragend", function () {

        if (draggedRow) {

            draggedRow.classList.remove("dragging");

            draggedRow = null;
        }

        updateSettings();
    });

    // Validate names when editing
    container.addEventListener("input", updateSettings);

    // Validate before submitting
    settingsForm.addEventListener("submit", function (event) {

        updateSettings();

        if (saveButton.disabled) {
            event.preventDefault();
        }
    });

    // Cancel unsaved changes
    modal.addEventListener("hidden.bs.modal", function () {

        draggedRow = null;

        container.innerHTML = savedRows;

        updateSettings();
    });

    updateSettings();
});


document.addEventListener("DOMContentLoaded", function () {

    const verifyButton =
        document.getElementById("verifyButton");

    if (!verifyButton) {
        return;
    }

    verifyButton.addEventListener("click", async function () {

        const key = document
            .getElementById("revealedKey")
            .textContent.trim();

        const move = document
            .getElementById("revealedMove")
            .textContent.trim();

        const originalHmac = document
            .getElementById("originalHmac")
            .textContent.trim().toLowerCase();

        const result =
            document.getElementById("verificationResult");

        try {

            // Convert HEX key to bytes
            const keyBytes = Uint8Array.from(
                key.match(/.{2}/g),
                byte => parseInt(byte, 16)
            );

            // Convert move to UTF-8 bytes
            const messageBytes =
                new TextEncoder().encode(move);

            // Import the secret key
            const cryptoKey =
                await crypto.subtle.importKey(
                    "raw",
                    keyBytes,
                    {
                        name: "HMAC",
                        hash: "SHA-256"
                    },
                    false,
                    ["sign"]
                );

            // Calculate HMAC
            const signature =
                await crypto.subtle.sign(
                    "HMAC",
                    cryptoKey,
                    messageBytes
                );

            // Convert result to HEX
            const calculatedHmac = Array.from(
                new Uint8Array(signature)
            ).map(
                byte => byte.toString(16).padStart(2, "0")
            ).join("");

            // Compare HMAC values
            if (calculatedHmac === originalHmac) {

                result.className = "alert alert-success mt-3";

                result.textContent =
                    "Verification successful! HMAC matches.";

            } else {

                result.className = "alert alert-danger mt-3";

                result.textContent =
                    "Verification failed! HMAC does not match.";

            }

        } catch (error) {

            result.className = "alert alert-danger mt-3";

            result.textContent =
                "Unable to verify HMAC.";

            console.error(error);
        }
    });
});


document.addEventListener("DOMContentLoaded", function () {

    const aiForm = document.getElementById("aiForm");
    const aiChat = document.getElementById("aiChat");
    const aiQuestion = document.getElementById("aiQuestion");
    const aiSendButton = document.getElementById("aiSendButton");

    if (!aiForm || !aiChat || !aiQuestion || !aiSendButton) {
        return;
    }

    function addMessage(author, message, type) {

        const messageDiv = document.createElement("div");

        messageDiv.className = "ai-message " + type;

        const authorSpan = document.createElement("span");

        authorSpan.className = "message-author";
        authorSpan.textContent = author;

        const messageText = document.createElement("div");

        messageText.textContent = message;

        messageDiv.appendChild(authorSpan);
        messageDiv.appendChild(messageText);

        aiChat.appendChild(messageDiv);

        aiChat.scrollTop = aiChat.scrollHeight;

        return messageDiv;
    }

    aiForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const question = aiQuestion.value.trim();

        if (!question || aiSendButton.disabled) {
            return;
        }

        addMessage("You", question, "user-message");

        aiQuestion.value = "";

        aiSendButton.disabled = true;
        aiQuestion.disabled = true;
        aiSendButton.textContent = "Wait...";

        const loadingMessage = addMessage(
            "AI Assistant",
            "Thinking...",
            "assistant-message"
        );

        try {

            const token = aiForm.querySelector(
                'input[name="__RequestVerificationToken"]'
            ).value;

            const response = await fetch("/?handler=AskAi", {

                method: "POST",

                headers: {
                    "Content-Type": "application/json",
                    "RequestVerificationToken": token
                },

                body: JSON.stringify({
                    question: question
                })

            });


            if (response.status === 429) {

                loadingMessage.remove();

                addMessage(
                    "AI Assistant",
                    "You've reached the request limit. Please wait a moment and try again.",
                    "assistant-message"
                );

                return;
            }

            if (!response.ok) {
                throw new Error("Request failed");
            }


            const data = await response.json();

            loadingMessage.remove();

            addMessage(
                "AI Assistant",
                data.answer,
                "assistant-message"
            );

        } catch (error) {

            loadingMessage.remove();

            addMessage(
                "AI Assistant",
                "Something went wrong. Please try again.",
                "assistant-message"
            );

        } finally {

            aiSendButton.disabled = false;
            aiQuestion.disabled = false;
            aiSendButton.textContent = "Send";

            aiQuestion.focus();
        }

    });

});

