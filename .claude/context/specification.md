# Kit-Demo — Business Specification Memory

> Long-term business memory cho dự án. `ba-agent` và `pm-agent` đọc file này trước khi tạo SPEC/PLAN. Khung ban đầu được `/init-kit` điền từ câu trả lời setup; nội dung chi tiết bổ sung dần theo thời gian bởi BA/PM — không phải sinh 1 lần rồi bỏ.

---

## Business Context

**Dự án:** Kit-Demo
**Domain:** Hệ thống đặt chỗ sự kiện (event booking) — cho phép người dùng xem danh sách sự kiện, xem chi tiết sự kiện, và đặt chỗ tham dự. Admin quản lý danh mục sự kiện và đặt chỗ.
**Docs root:** `source/`

---

## Epics / Repos

_(đồng bộ với bảng Ecosystem trong `AGENTS.md` — không lặp lại thủ công, chỉ tham chiếu nếu cần thêm mô tả nghiệp vụ mà bảng Ecosystem không có chỗ)_

---

## Actors

_(điền qua `/init-kit`: danh sách actor/persona nghiệp vụ + repo tương ứng dùng)_

| Actor | Mô tả | Repo chính |
|---|---|---|
| End User | Người dùng cuối — xem danh sách sự kiện, xem chi tiết, đặt chỗ tham dự | vas-user |
| Admin | Quản lý sự kiện — tạo/sửa/xóa sự kiện, quản lý danh sách đặt chỗ | _(chưa có repo admin)_ |

---

## Phase Gate

_(điền bởi `pm-agent` khi có timeline/milestone thật — để trống nếu dự án không theo mô hình phase-gate)_

| Gate | Milestone | Ngày dự kiến |
|---|---|---|
| | | |

---

## Ghi chú nghiệp vụ khác

_(BA bổ sung dần: quy tắc nghiệp vụ đặc thù, integration bên ngoài liên quan trực tiếp tới nghiệp vụ, v.v. — không phải chi tiết kỹ thuật, đó là việc của `technical.md`)_
</content>
