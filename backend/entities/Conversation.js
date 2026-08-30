const { EntitySchema } = require("typeorm");
module.exports = new EntitySchema({
  name: "Conversation",
  tableName: "conversations",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    user_id: { type: "uuid", nullable: false }, // 對話擁有者
    title: { type: "varchar", length: 200, nullable: false, default: "新對話" },
    created_at: { type: "timestamp", createDate: true },
    updated_at: { type: "timestamp", updateDate: true },
    deleted_at: { type: "timestamp", nullable: true, default: null }, // 軟刪除
  },
  relations: {
    user: {
      type: "many-to-one",
      target: "User",
      joinColumn: { name: "user_id" },
    },
    messages: {
      type: "one-to-many",
      target: "Message",
      inverseSide: "conversation",
    },
  },
});
