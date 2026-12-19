
document.addEventListener("DOMContentLoaded", function () {

    // ================= ELEMENTS =================

    const toggle = document.getElementById("chatbot-toggle");
    const chatWindow = document.getElementById("chat-window");
    const close = document.getElementById("chatbot-close");
    const chatContent = document.getElementById("chat-content");
    const chatForm = document.getElementById("chat-form");
    const chatInput = document.getElementById("chat-input");
    const chatSend = document.getElementById("chat-send");
    const suggestions = document.getElementById("chatbotSuggestions");

    const API_URL = "http://localhost:3000/api/chat";

    // Kiểm tra HTML
    if (!toggle || !chatWindow || !close ||
        !chatContent || !chatForm || !chatInput) {

        console.error("A9 Chatbot: Thiếu thành phần HTML!");
        return;
    }

    // Kiểm tra dữ liệu A9
    if (typeof a9Data === "undefined") {
        console.error("A9 Chatbot: Không tải được a9-data.js!");
        return;
    }

    console.log("A9 AI Assistant đã khởi động!");

    // ================= OPEN / CLOSE =================

    toggle.addEventListener("click", function () {
        chatWindow.classList.toggle("active");
    });

    close.addEventListener("click", function () {
        chatWindow.classList.remove("active");
    });

    // ================= MESSAGE =================

    function addMessage(message, sender) {

        const messageElement = document.createElement("div");
        messageElement.className = `message ${sender}-message`;

        const avatar = document.createElement("div");
        avatar.className = "message-avatar";
        avatar.textContent = sender === "bot" ? "✦" : "Bạn";

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";

        // textContent giúp tránh hiển thị HTML không an toàn
        bubble.textContent = message;

        messageElement.appendChild(avatar);
        messageElement.appendChild(bubble);

        chatContent.appendChild(messageElement);

        chatContent.scrollTop = chatContent.scrollHeight;

        return messageElement;
    }

    // ================= LOADING =================

    function showLoading() {

        const loadingElement = document.createElement("div");
        loadingElement.className = "message bot-message";
        loadingElement.id = "a9-loading";

        const avatar = document.createElement("div");
        avatar.className = "message-avatar";
        avatar.textContent = "✦";

        const bubble = document.createElement("div");
        bubble.className = "message-bubble";
        bubble.textContent = "A9 AI đang suy nghĩ...";

        loadingElement.appendChild(avatar);
        loadingElement.appendChild(bubble);

        chatContent.appendChild(loadingElement);

        chatContent.scrollTop = chatContent.scrollHeight;
    }

    function removeLoading() {
        const loading = document.getElementById("a9-loading");

        if (loading) {
            loading.remove();
        }
    }

    // ================= SEND MESSAGE TO OLLAMA =================

    async function sendMessage(question) {

        const text = question.trim();

        if (!text) return;

        // Hiển thị tin nhắn người dùng
        addMessage(text, "user");

        // Tắt nút gửi trong lúc AI trả lời
        chatInput.disabled = true;

        if (chatSend) {
            chatSend.disabled = true;
        }

        showLoading();

        try {

            const response = await fetch(API_URL, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    message: text,
                    classData: a9Data
                })
            });

            const data = await response.json();

            removeLoading();

            if (!response.ok) {
                throw new Error(
                    data.error || "Không thể nhận câu trả lời từ AI."
                );
            }

            if (!data.success || !data.reply) {
                throw new Error("AI chưa trả về câu trả lời hợp lệ.");
            }

            // Hiển thị câu trả lời của Qwen
            addMessage(data.reply, "bot");

        } catch (error) {

            removeLoading();

            console.error("A9 Chatbot Error:", error);

            addMessage(
                "Xin lỗi! Mình đang gặp sự cố kết nối với AI. " +
                "Bạn hãy thử lại sau nhé.",
                "bot"
            );

        } finally {

            // Bật lại ô nhập và nút gửi
            chatInput.disabled = false;

            if (chatSend) {
                chatSend.disabled = false;
            }

            chatInput.focus();
        }
    }

    // ================= FORM SUBMIT =================

    chatForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const question = chatInput.value.trim();

        if (!question) return;

        chatInput.value = "";

        sendMessage(question);
    });

    // ================= SUGGESTIONS =================

    if (suggestions) {

        suggestions.addEventListener("click", function (event) {

            const button = event.target.closest("[data-question]");

            if (!button) return;

            if (chatInput.disabled) return;

            sendMessage(button.dataset.question);
        });
    }

});
