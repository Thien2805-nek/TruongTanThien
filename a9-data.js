
const a9Data = {
    classInfo: {
        name: "Lớp A9",
        school: "Trường Đinh Thiện Lý",
        description:
            "A9 là tập thể lớp với nhiều hoạt động, kỷ niệm và thành tích đáng nhớ."
    },

    activities: [
        {
            name: "Halloween",
            description:
                "Hoạt động Halloween với chủ đề hóa trang và trang trí lớp học.",
            keywords: ["halloween", "hóa trang", "trang trí", "lễ hội"]
        },
        {
            name: "Hội thao học kì I",
            description:
                "Lớp A9 tham gia các hoạt động thể thao trong hội thao học kì I.",
            keywords: ["hội thao", "thể thao", "thi đấu", "học kì 1"]
        },
        {
            name: "Hoạt động tập thể",
            description:
                "Các hoạt động giúp các thành viên trong lớp gắn kết và tạo thêm kỷ niệm.",
            keywords: ["hoạt động", "tập thể", "kỷ niệm", "lớp"]
        }
    ],

    events: [
        {
            name: "Halloween",
            description:
                "Sự kiện Halloween của lớp A9, gắn liền với những hoạt động hóa trang và trang trí.",
            keywords: ["halloween", "sự kiện", "hóa trang"]
        },
        {
            name: "Hội thao HKI",
            description:
                "Sự kiện thể thao học kì I với sự tham gia của tập thể lớp.",
            keywords: ["hội thao", "hki", "giải thưởng", "thi đấu"]
        }
    ],

    achievements: [
        {
            name: "Cờ đỏ",
            description: "Lớp đạt được 1 cờ đỏ.",
            keywords: ["cờ đỏ", "thành tích", "thi đua"]
        },
        {
            name: "Cờ vàng",
            description: "Lớp đạt được 2 cờ vàng.",
            keywords: ["cờ vàng", "thành tích", "thi đua"]
        },
        {
            name: "Hội thao HKI",
            description:
                "Đạt hai giải tư và một giải ba trong Hội thao học kì I.",
            keywords: ["hội thao", "giải tư", "giải ba", "thể thao"]
        }
    ],

    website: {
        pages: [
            {
                name: "Trang chủ",
                description: "Giới thiệu chung về dự án A9."
            },
            {
                name: "Lớp 6",
                description: "Lưu giữ hình ảnh, hoạt động và kỷ niệm lớp 6."
            },
            {
                name: "Lớp 7",
                description: "Lưu giữ nội dung và hoạt động của lớp 7."
            },
            {
                name: "Khác",
                description: "Các nội dung bổ sung của website."
            }
        ],

        features: [
            "Đăng nhập và đăng ký tài khoản.",
            "Tạo bài viết mới.",
            "Đăng tải hình ảnh.",
            "Xem nội dung theo từng lớp."
        ]
    },

    chatbot: {
        name: "A9 AI Assistant",
        welcome:
            "Xin chào! Mình là trợ lý ảo A9. Bạn muốn tìm hiểu điều gì về lớp mình?",

        fallback:
            "Xin lỗi! Mình chưa tìm thấy thông tin này trong dữ liệu A9. Bạn thử hỏi về hoạt động, sự kiện hoặc thành tích của lớp nhé.",

        suggestions: [
            "Lớp A9 có những thành tích gì?",
            "Lớp mình đã tham gia hoạt động nào?",
            "Lớp có tổ chức Halloween không?",
            "Website A9 có những chức năng gì?"
        ]
    }
};
