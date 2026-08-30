const { EntitySchema } = require("typeorm");
module.exports = new EntitySchema({
  name: "CourseBooking",
  tableName: "course_bookings",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    user_id: { type: "uuid", nullable: false },
    course_id: { type: "uuid", nullable: false },
    cancelled_at: { type: "timestamp", nullable: true, default: null }, // 軟刪除：有值代表已取消
    created_at: { type: "timestamp", createDate: true }, // 報名建立時間，M6 月營收依此欄位計算
  },
  relations: {
    user: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "user_id" },
    },
    course: {
      type: "many-to-one",
      target: "Course",
      joinColumn: { name: "course_id" },
    },
  },
});
