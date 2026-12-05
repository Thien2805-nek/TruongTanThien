/* =====================================================
   BÀI ĐĂNG CỦA LỚP: CRUD + AI KIỂM TRA NỘI DUNG
   ===================================================== */

const CONFIG = {
    GEMINI_KEY: "",              // Dán API key Gemini vào đây (để trống = bỏ qua bước AI)
    MODEL: "gemini-2.5-flash",   // Nếu báo lỗi model, đổi sang model mới trong Google AI Studio
    POST_CODE: "28052014"              // Mật mã lớp, ai biết mới được đăng / sửa / xóa
};

const STORAGE_KEY = "classPosts";
const BANNED_WORDS = ["đm", "dm", "vcl", "vl", "cặc", "lồn", "địt", "ngu như", "đồ ngu", "chết đi"];

const form = document.getElementById("postForm");
const statusBox = document.getElementById("aiStatus");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelEdit");
const listBox = document.getElementById("postList");

let editingId = null;

/* ---------- Local Storage ---------- */

function loadPosts() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
    } catch (e) {
        return [];
    }
}

function savePosts(posts) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(posts));
        return true;
    } catch (e) {
        showStatus("bad", "Bộ nhớ trình duyệt đã đầy. Hãy xóa bớt bài cũ hoặc dùng ảnh nhỏ hơn.");
        return false;
    }
}

/* ---------- Thông báo ---------- */

function showStatus(type, text) {
    statusBox.className = "ai-status ai-" + type;
    statusBox.textContent = text;
}

/* ---------- Bước 1: lọc theo luật ---------- */

function ruleCheck(title, content) {
    if (title.length < 3) return "Tựa đề cần ít nhất 3 ký tự.";
    if (content.length < 20) return "Nội dung cần ít nhất 20 ký tự để mọi người hiểu bài viết.";

    const text = (title + " " + content).toLowerCase();
    const words = text.split(/[^\p{L}\p{N}]+/u);
    if (BANNED_WORDS.some(w => words.includes(w) || (w.includes(" ") && text.includes(w)))) {
        return "Bài viết có từ ngữ không phù hợp. Hãy sửa lại cho lịch sự.";
    }
    if (/(\+?84|0)\d{9,10}/.test(text.replace(/[\s.\-]/g, ""))) {
        return "Bài viết có vẻ chứa số điện thoại. Vui lòng bỏ thông tin cá nhân.";
    }
    if (/[\w.+-]+@[\w-]+\.[\w.]+/.test(text)) {
        return "Bài viết có địa chỉ email. Vui lòng bỏ thông tin cá nhân.";
    }
    return null;
}

/* ---------- Bước 2: AI kiểm tra (Gemini) ---------- */

async function aiCheck(title, content) {
    if (!CONFIG.GEMINI_KEY) return { skipped: true };

    const prompt =
        "Bạn là người kiểm duyệt cho website kỷ niệm của lớp 6A9, trường LSTS (học sinh lớp 6-7).\n" +
        "Kiểm tra bài đăng dưới đây có phù hợp không. Bài phù hợp khi: liên quan đến lớp, trường, bạn bè, thầy cô " +
        "hoặc kỷ niệm học đường; lịch sự, không xúc phạm hay bắt nạt; không chứa thông tin cá nhân " +
        "(số điện thoại, địa chỉ nhà, mật khẩu); không quảng cáo hay nội dung người lớn.\n" +
        'Chỉ trả lời JSON dạng {"ok": true/false, "reason": "lý do ngắn bằng tiếng Việt", "suggestion": "gợi ý sửa nếu chưa ổn, nếu ổn thì để trống"}.\n\n' +
        "Tựa đề: " + title + "\nNội dung: " + content;

    const url = "https://generativelanguage.googleapis.com/v1beta/models/" +
        CONFIG.MODEL + ":generateContent?key=" + CONFIG.GEMINI_KEY;

    const res = await fetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: { responseMimeType: "application/json", temperature: 0.2 }
        })
    });

    if (!res.ok) throw new Error("HTTP " + res.status);

    const data = await res.json();
    const raw = data.candidates[0].content.parts[0].text.replace(/```json|```/g, "").trim();
    return JSON.parse(raw);
}

/* ---------- Ảnh: thu nhỏ trước khi lưu ---------- */

function readImage(file) {
    return new Promise((resolve, reject) => {
        if (!file) return resolve("");
        const reader = new FileReader();
        reader.onerror = reject;
        reader.onload = () => {
            const img = new Image();
            img.onerror = reject;
            img.onload = () => {
                const scale = Math.min(1, 800 / img.width);
                const canvas = document.createElement("canvas");
                canvas.width = img.width * scale;
                canvas.height = img.height * scale;
                canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL("image/jpeg", 0.7));
            };
            img.src = reader.result;
        };
        reader.readAsDataURL(file);
    });
}

/* ---------- Hiển thị (Read) ---------- */

function renderPosts() {
    const posts = loadPosts();
    listBox.innerHTML = "";

    if (posts.length === 0) {
        const empty = document.createElement("p");
        empty.className = "empty";
        empty.textContent = "Chưa có bài nào. Hãy là người đầu tiên chia sẻ kỷ niệm ở bên dưới.";
        listBox.appendChild(empty);
        return;
    }

    posts.slice().reverse().forEach(post => {
        const card = document.createElement("article");
        card.className = "post-card";

        if (post.image) {
            const img = document.createElement("img");
            img.src = post.image;
            img.alt = post.title;
            card.appendChild(img);
        }

        const h3 = document.createElement("h3");
        h3.textContent = post.title;

        const p = document.createElement("p");
        p.textContent = post.content;

        const meta = document.createElement("small");
        meta.textContent = post.author + " · " + new Date(post.time).toLocaleDateString("vi-VN");

        const actions = document.createElement("div");
        actions.className = "post-actions";

        const editBtn = document.createElement("button");
        editBtn.type = "button";
        editBtn.textContent = "Sửa";
        editBtn.onclick = () => startEdit(post.id);

        const delBtn = document.createElement("button");
        delBtn.type = "button";
        delBtn.textContent = "Xóa";
        delBtn.className = "danger";
        delBtn.onclick = () => deletePost(post.id);

        actions.append(editBtn, delBtn);
        card.append(h3, p, meta, actions);
        listBox.appendChild(card);
    });
}

/* ---------- Sửa / Xóa (Update, Delete) ---------- */

function askCode() {
    const code = document.getElementById("code").value;
    if (code !== CONFIG.POST_CODE) {
        showStatus("bad", "Mật mã chưa đúng. Nhập mật mã lớp vào ô Mật mã rồi thử lại.");
        document.getElementById("code").focus();
        return false;
    }
    return true;
}

function startEdit(id) {
    const post = loadPosts().find(p => p.id === id);
    if (!post) return;
    editingId = id;
    document.getElementById("title").value = post.title;
    document.getElementById("information").value = post.content;
    submitBtn.textContent = "Lưu thay đổi";
    cancelBtn.hidden = false;
    showStatus("wait", "Đang sửa bài \"" + post.title + "\". Nhập mật mã rồi bấm Lưu thay đổi.");
    form.scrollIntoView({ behavior: "smooth", block: "center" });
}

function stopEdit() {
    editingId = null;
    form.reset();
    submitBtn.textContent = "Tạo";
    cancelBtn.hidden = true;
}

function deletePost(id) {
    const code = prompt("Nhập mật mã lớp để xóa bài:");
    if (code === null) return;
    if (code !== CONFIG.POST_CODE) {
        alert("Mật mã chưa đúng!");
        return;
    }
    if (!confirm("Xóa bài này?")) return;
    savePosts(loadPosts().filter(p => p.id !== id));
    if (editingId === id) stopEdit();
    renderPosts();
    showStatus("ok", "Đã xóa bài.");
}   

cancelBtn.onclick = () => {
    stopEdit();
    showStatus("wait", "");
};

/* ---------- Gửi form (Create + Update, có kiểm tra) ---------- */

form.addEventListener("submit", async event => {
    event.preventDefault();

    const title = document.getElementById("title").value.trim();
    const content = document.getElementById("information").value.trim();
    const file = document.getElementById("image").files[0];

    if (!askCode()) return;

    const ruleError = ruleCheck(title, content);
    if (ruleError) return showStatus("bad", ruleError);

    submitBtn.disabled = true;
    showStatus("wait", "AI đang kiểm tra bài viết...");

    let note = "";
    try {
        const result = await aiCheck(title, content);
        if (result.skipped) {
            note = " (Chưa bật AI nên bài chỉ được kiểm tra theo luật.)";
        } else if (!result.ok) {
            showStatus("bad", "AI thấy bài chưa phù hợp: " + result.reason +
                (result.suggestion ? " Gợi ý: " + result.suggestion : ""));
            submitBtn.disabled = false;
            return;
        }
    } catch (e) {
        note = " (AI đang bận nên chưa kiểm tra được, bài đã qua bộ lọc luật.)";
    }

    try {
        const posts = loadPosts();
        const image = await readImage(file);

        if (editingId) {
            const post = posts.find(p => p.id === editingId);
            post.title = title;
            post.content = content;
            if (image) post.image = image;
        } else {
            const user = JSON.parse(localStorage.getItem("currentUser") || "{}");
            posts.push({
                id: Date.now(),
                title: title,
                content: content,
                image: image,
                author: user.name || "Ẩn danh",
                time: new Date().toISOString()
            });
        }

        if (savePosts(posts)) {
            showStatus("ok", (editingId ? "Đã lưu thay đổi." : "Đã đăng bài!") + note);
            stopEdit();
            renderPosts();
        }
    } catch (e) {
        showStatus("bad", "Không đọc được ảnh. Hãy chọn file ảnh khác.");
    }

    submitBtn.disabled = false;
});

renderPosts();