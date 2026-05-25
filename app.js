/* ==========================================================================
   AURA STUDIO - APP LOGIC & INTERACTION (UPGRADED FLASK INTEGRATION)
   ========================================================================== */

// Global State
let currentPersona = {
    name: "Kira",
    age: 21,
    location: "Bandung, Indonesia",
    niche: "Tech & Aesthetic Lifestyle",
    style: "Casual Streetwear & Minimalist Tech",
    backstory: "Seorang mahasiswi desain komunikasi visual yang terobsesi dengan setup meja minimalis, gadget estetik, dan kopi susu gula aren. Selalu mencari harmoni antara seni dan teknologi.",
    talkingStyle: "Santai, bersahabat, menggunakan campuran bahasa Indonesia-Inggris (anak Jaksel/Bandung dikit), dan sering menyisipkan emoji estetik seperti ✨, ☕, 💻, 🌿."
};

// Available Mock Topics and Responses (Offline Fallback Templates)
const fallbackCaptions = [
    "Another day, another hustle ✨ Hari ini aku lagi nyobain {topic} dan jujur langsung jatuh cinta! Cocok banget buat nemenin produktivitas seharian. Menurut kalian gimana? Let me know in the comments! ☕💻 #AestheticTech #{name}Journal",
    "Weekend vibes but still coding (or just staring at my setup) 🌿 Cobain {topic} buat workspace baru aku. Desainnya clean banget, pas sama gaya {style}. Definite 10/10! Rate my setup? 👇 #MinimalistSetup #AestheticWorkspace",
    "Living in {location} means looking for the best coffee spots while doing research. Kali ini ditemenin sama {topic}. Suka banget sama feel-nya! Aesthetic but highly functional. ✨ What's your current daily driver? #TechLifestyle #DailyTech"
];

// Wait for DOM to load
document.addEventListener("DOMContentLoaded", () => {
    // DOM Elements
    const personaForm = document.getElementById("persona-form");
    const inputName = document.getElementById("input-name");
    const inputAge = document.getElementById("input-age");
    const inputLocation = document.getElementById("input-location");
    const inputNiche = document.getElementById("input-niche");
    const inputStyle = document.getElementById("input-style");
    const inputBackstory = document.getElementById("input-backstory");
    const inputTalkingStyle = document.getElementById("input-talking-style");

    const displayName = document.getElementById("display-name");
    const displayNiche = document.getElementById("display-niche");
    const displayAge = document.getElementById("display-age");
    const displayLocation = document.getElementById("display-location");
    const influencerAvatar = document.getElementById("influencer-avatar");

    const chatInput = document.getElementById("chat-input-field");
    const btnSend = document.getElementById("btn-send-message");
    const chatMessagesArea = document.getElementById("chat-messages-area");

    const inputTopic = document.getElementById("input-topic");
    const btnGenerate = document.getElementById("btn-generate-content");
    const resultCaption = document.getElementById("result-caption");
    const resultPrompt = document.getElementById("result-prompt");
    const generatorModeText = document.getElementById("generator-mode-text");

    const copyButtons = document.querySelectorAll(".btn-copy");

    // Fetch Initial Persona from Flask server on load
    fetchPersonaFromServer();

    // 1. FETCH PERSONA FROM SERVER
    function fetchPersonaFromServer() {
        fetch('/api/persona')
            .then(response => {
                if (!response.ok) throw new Error("Gagal mengambil data server");
                return response.json();
            })
            .then(data => {
                // Map camelCase to snake_case if necessary
                currentPersona = {
                    name: data.name || "Kira",
                    age: data.age || 21,
                    location: data.location || "Bandung, Indonesia",
                    niche: data.niche || "Tech & Aesthetic Lifestyle",
                    style: data.style || "Casual Streetwear & Minimalist Tech",
                    backstory: data.backstory || "",
                    talkingStyle: data.talking_style || data.talkingStyle || ""
                };
                
                // Populate Form Fields
                inputName.value = currentPersona.name;
                inputAge.value = currentPersona.age;
                inputLocation.value = currentPersona.location;
                inputNiche.value = currentPersona.niche;
                inputStyle.value = currentPersona.style;
                inputBackstory.value = currentPersona.backstory;
                inputTalkingStyle.value = currentPersona.talkingStyle;

                // Sync Visual UI Card
                updateProfileView();
                console.log("[Aura Studio] Persona loaded from server.");
            })
            .catch(err => {
                console.warn("[Aura Studio] Berjalan dalam Mode Standalone (Offline).", err);
                updateProfileView();
            });
    }

    // 2. PERSONA FORM SUBMISSION (SAVE TO SERVER)
    personaForm.addEventListener("submit", (e) => {
        e.preventDefault();
        
        const updatedData = {
            name: inputName.value.trim(),
            age: parseInt(inputAge.value.trim()) || 21,
            location: inputLocation.value.trim(),
            niche: inputNiche.value.trim(),
            style: inputStyle.value.trim(),
            backstory: inputBackstory.value.trim(),
            talking_style: inputTalkingStyle.value.trim()  // backend uses snake_case
        };

        // Update local state first
        currentPersona = {
            name: updatedData.name,
            age: updatedData.age,
            location: updatedData.location,
            niche: updatedData.niche,
            style: updatedData.style,
            backstory: updatedData.backstory,
            talkingStyle: updatedData.talking_style
        };

        updateProfileView();

        // Send to Flask server via POST
        fetch('/api/persona', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(updatedData)
        })
        .then(res => {
            if (!res.ok) throw new Error("Gagal menyimpan ke server");
            return res.json();
        })
        .then(result => {
            showToast("Persona berhasil disimpan ke file server! 💾✨", "success");
            addSystemMessage(`Sistem sinkronisasi: Parameter kepribadian ${currentPersona.name} diperbarui secara permanen!`);
        })
        .catch(err => {
            console.error(err);
            showToast("Tersimpan secara lokal (Server offline) ✨", "info");
            addSystemMessage(`Sistem sinkronisasi lokal: Kepribadian diperbarui.`);
        });
    });

    // 3. CHAT SIMULATOR LOGIC (GEMINI API INTEGRATED)
    chatInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    btnSend.addEventListener("click", sendMessage);

    let appChatHistory = [];

    function sendMessage() {
        const text = chatInput.value.trim();
        if (!text) return;

        // Add user message
        addUserMessage(text);
        appChatHistory.push({ sender: 'user', text: text });
        
        chatInput.value = "";

        // Auto-scroll chat area
        chatMessagesArea.scrollTop = chatMessagesArea.scrollHeight;

        // Show typing indicator
        showTypingIndicator();

        // Send to Flask server for Gemini response
        fetch('/api/chat', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ message: text, history: appChatHistory })
        })
        .then(res => {
            if (!res.ok) throw new Error("Respon chat server gagal");
            return res.json();
        })
        .then(data => {
            removeTypingIndicator();
            
            // If Gemini is active, use its response. Else, fallback to local rule-based response
            if (data.reply) {
                appChatHistory.push({ sender: 'ai', text: data.reply });
                addAIMessage(data.reply);
                console.log(`[Aura Studio] Chat generated with: ${data.mode}`);
            } else {
                // Fallback to local rule-based offline simulator
                const fallbackReply = generateOfflineAIResponse(text);
                addAIMessage(fallbackReply);
            }
            chatMessagesArea.scrollTop = chatMessagesArea.scrollHeight;
        })
        .catch(err => {
            console.warn("[Aura Studio] Hubungan server terputus. Menggunakan chatbot lokal offline.", err);
            removeTypingIndicator();
            const fallbackReply = generateOfflineAIResponse(text);
            addAIMessage(fallbackReply);
            chatMessagesArea.scrollTop = chatMessagesArea.scrollHeight;
        });
    }

    function addUserMessage(message) {
        const messageDiv = document.createElement("div");
        messageDiv.className = "message outgoing";
        
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        messageDiv.innerHTML = `
            <div class="chat-avatar"><i class="fa-solid fa-user"></i></div>
            <div class="message-bubble">
                <span class="sender-name">Anda (Kreator)</span>
                <p>${escapeHTML(message)}</p>
                <span class="time-stamp">${timestamp}</span>
            </div>
        `;
        chatMessagesArea.appendChild(messageDiv);
    }

    function addAIMessage(message) {
        const messageDiv = document.createElement("div");
        messageDiv.className = "message incoming";
        
        const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        const initial = currentPersona.name.charAt(0).toUpperCase();

        messageDiv.innerHTML = `
            <div class="chat-avatar" style="background: var(--gradient-primary);">${initial}</div>
            <div class="message-bubble">
                <span class="sender-name">${currentPersona.name}</span>
                <p>${message}</p>
                <span class="time-stamp">${timestamp}</span>
            </div>
        `;
        chatMessagesArea.appendChild(messageDiv);
    }

    function addSystemMessage(text) {
        const messageDiv = document.createElement("div");
        messageDiv.className = "message system-message";
        
        messageDiv.innerHTML = `
            <span class="system-tag"><i class="fa-solid fa-gears"></i> System Sync</span>
            <p>${text}</p>
        `;
        chatMessagesArea.appendChild(messageDiv);
        chatMessagesArea.scrollTop = chatMessagesArea.scrollHeight;
    }

    function showTypingIndicator() {
        const typingDiv = document.createElement("div");
        typingDiv.className = "message incoming typing-container-indicator";
        typingDiv.id = "typing-indicator-node";
        
        const initial = currentPersona.name.charAt(0).toUpperCase();

        typingDiv.innerHTML = `
            <div class="chat-avatar">${initial}</div>
            <div class="message-bubble typing-indicator">
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
                <div class="typing-dot"></div>
            </div>
        `;
        chatMessagesArea.appendChild(typingDiv);
        chatMessagesArea.scrollTop = chatMessagesArea.scrollHeight;
    }

    function removeTypingIndicator() {
        const node = document.getElementById("typing-indicator-node");
        if (node) {
            node.remove();
        }
    }

    // Local Rule-Based Chatbot (For Offline / Fallback)
    function generateOfflineAIResponse(userText) {
        const text = userText.toLowerCase();
        const name = currentPersona.name;
        const location = currentPersona.location.split(",")[0];
        
        if (text.includes("hobi") || text.includes("suka") || text.includes("obsessi") || text.includes("favorite")) {
            return `Hmm, selain ngulik setup teknologi dan desain, aku suka banget hunting kopi susu gula aren di spot-spot estetik sekitaran ${location}. Plus, aku hobi ngoleksi keyboard custom yang mechanical gitu. Clack-clack sound-nya beneran my therapy! ⌨️☕`;
        }
        if (text.includes("siapa") || text.includes("kenalan") || text.includes("kamu siapa")) {
            return `Kenalin, nama aku ${name}! Umur aku ${currentPersona.age} tahun, dan sekarang berdomisili di ${currentPersona.location}. Fokus utama aku itu bikin konten-konten bertema ${currentPersona.niche}. Nice to meet you! ✨`;
        }
        if (text.includes("gaya") || text.includes("pakaian") || text.includes("fashion") || text.includes("style")) {
            return `Untuk gaya berpakaian, aku suka banget aliran "${currentPersona.style}". Perpaduan antara gaya streetwear kasual yang nyaman tapi tetep terlihat techy-modern. Sederhana tapi berkarakter! 🕶️✨`;
        }
        if (text.includes("halo") || text.includes("hi") || text.includes("hey") || text.includes("p")) {
            return `Halo! ✨ Lagi mikirin konsep postingan menarik apa nih hari ini? Let's make something aesthetic together! 💻🌿`;
        }
        if (text.includes("ide") || text.includes("konten") || text.includes("post")) {
            return `Oh! Kalo soal konten, aku lagi tertarik banget bikin ulasan soal setup minimalis atau review barang unik yang harganya ramah kantong. Kita coba buat ide barunya di panel 'Creative Workshop' sebelah kanan yuk! 🚀`;
        }
        if (text.includes("keren") || text.includes("bagus") || text.includes("mantap")) {
            return `Aww, thank you! 🥰 Semua ini berkat bantuan kamu juga yang udah mendesain aku sekeren ini. Let's do even better! 🌿✨`;
        }

        return `Menarik banget obrolannya! ✨ Sebagai karakter ${currentPersona.niche}, menurutku hal ini pas didekati dengan style yang minimalis dan fun. Eh iya, di ${location} cuacanya lagi enak banget nih, bikin makin semangat buat ngoding atau ngedesain! ☕💻`;
    }

    // 4. CREATIVE LAB GENERATION (INTEGRATED TO FLASK & GEMINI API)
    btnGenerate.addEventListener("click", () => {
        const topic = inputTopic.value.trim();
        if (!topic) {
            showToast("Harap masukkan topik konten terlebih dahulu!", "info");
            return;
        }

        // Show generation loading effect on button
        btnGenerate.disabled = true;
        btnGenerate.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Merancang...`;

        // POST request to server
        fetch('/api/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic: topic })
        })
        .then(res => {
            if (!res.ok) throw new Error("Gagal generate konten dari server");
            return res.json();
        })
        .then(data => {
            // Populate Results
            resultCaption.innerText = data.caption;
            resultPrompt.innerText = data.image_prompt;
            generatorModeText.innerText = data.mode || "Server Response";

            // Reactivate button
            btnGenerate.disabled = false;
            btnGenerate.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Buat Post`;

            // Flash effect to active feed item
            const activeGridItem = document.querySelector(".active-grid-item img");
            if (activeGridItem) {
                activeGridItem.style.opacity = "0.3";
                setTimeout(() => {
                    activeGridItem.style.opacity = "1";
                }, 300);
            }

            showToast("Ide konten & prompt visual berhasil dibuat! 📸✨", "success");
        })
        .catch(err => {
            console.warn("[Aura Studio] Hubungan server offline. Menggunakan generator lokal statis.", err);
            
            // Fallback generation logic
            setTimeout(() => {
                let template = fallbackCaptions[Math.floor(Math.random() * fallbackCaptions.length)];
                let caption = template
                    .replace(/{topic}/g, topic)
                    .replace(/{name}/g, currentPersona.name)
                    .replace(/{style}/g, currentPersona.style)
                    .replace(/{location}/g, currentPersona.location);
                
                let prompt = `A hyper-realistic photography of ${currentPersona.name}, a ${currentPersona.age} years old Indonesian female influencer with ${currentPersona.style}, in a modern aesthetic minimalist café in ${currentPersona.location}. She is interacting with ${topic}. Soft natural lighting, shallow depth of field, high-end commercial tech aesthetic, shot on 85mm lens, f/1.8, 8k resolution, detailed skin texture.`;

                resultCaption.innerText = caption;
                resultPrompt.innerText = prompt;
                generatorModeText.innerText = "Offline Local Generator (Fallback)";

                btnGenerate.disabled = false;
                btnGenerate.innerHTML = `<i class="fa-solid fa-wand-magic-sparkles"></i> Buat Post`;
                showToast("Ide dibuat secara lokal (Server offline) 🌿", "info");
            }, 800);
        });
    });

    // 5. COPY TO CLIPBOARD
    copyButtons.forEach(button => {
        button.addEventListener("click", () => {
            const targetId = button.getAttribute("data-target");
            const targetElement = document.getElementById(targetId);
            
            if (targetElement) {
                navigator.clipboard.writeText(targetElement.innerText)
                    .then(() => {
                        const originalIcon = button.innerHTML;
                        button.innerHTML = `<i class="fa-solid fa-check" style="color: #00ff88;"></i>`;
                        showToast("Salinan disalin ke papan klip!", "info");
                        
                        setTimeout(() => {
                            button.innerHTML = originalIcon;
                        }, 1500);
                    })
                    .catch(err => {
                        console.error("Gagal menyalin teks: ", err);
                        showToast("Gagal menyalin teks.", "error");
                    });
            }
        });
    });

    // 6. ADD TO PLANNER BUTTON
    const btnAddToFeed = document.getElementById("btn-add-to-feed");
    if (btnAddToFeed) {
        btnAddToFeed.addEventListener("click", () => {
            const activeGridItem = document.querySelector(".active-grid-item img");
            if (activeGridItem) {
                activeGridItem.style.opacity = "0.3";
                setTimeout(() => {
                    activeGridItem.style.opacity = "1";
                    showToast("Ide postingan ditambahkan ke Grid Planner! 📸", "success");
                }, 400);
            } else {
                showToast("Ide postingan ditambahkan ke Planner! 📸", "success");
            }
        });
    }

    // 7. TOAST NOTIFICATION SYSTEM
    function showToast(message, type = "info") {
        const container = document.getElementById("toast-container");
        const toast = document.createElement("div");
        toast.className = `toast toast-${type}`;
        
        let iconClass = "fa-circle-info";
        if (type === "success") iconClass = "fa-circle-check";
        if (type === "error") iconClass = "fa-triangle-exclamation";

        toast.innerHTML = `
            <i class="fa-solid ${iconClass}"></i>
            <span>${message}</span>
        `;
        
        container.appendChild(toast);

        // Auto remove toast
        setTimeout(() => {
            toast.style.animation = "toastIn 0.3s reverse forwards";
            setTimeout(() => {
                toast.remove();
            }, 300);
        }, 3000);
    }

    // Helper functions
    function updateProfileView() {
        displayName.innerText = currentPersona.name;
        displayNiche.innerHTML = `<i class="fa-solid fa-hashtag"></i> ${currentPersona.niche}`;
        displayAge.innerText = `${currentPersona.age} y.o`;
        displayLocation.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${currentPersona.location.split(",")[0]}`;
        
        // Dynamic avatar selection based on name length hashing
        const nameHash = currentPersona.name.length;
        if (nameHash % 2 === 0) {
            influencerAvatar.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?q=80&w=300&auto=format&fit=crop";
        } else {
            influencerAvatar.src = "https://images.unsplash.com/photo-1634017839464-5c339ebe3cb4?q=80&w=300&auto=format&fit=crop";
        }
    }

    function escapeHTML(str) {
        return str
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
    }
});
