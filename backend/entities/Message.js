const { EntitySchema } = require("typeorm");
module.exports = new EntitySchema({
  name: "Message",
  tableName: "messages",
  columns: {
    id: { type: "uuid", primary: true, generated: "uuid" },
    conversation_id: { type: "uuid", nullable: false },
    role: { type: "varchar", length: 16, nullable: false }, // user | assistant | system | (未來) tool
    content: { type: "text", nullable: false },
    model: { type: "varchar", length: 64, nullable: true }, // assistant 才有，例 gpt-4o-mini
    token_usage: { type: "integer", nullable: true }, // 該則 assistant 回覆耗用 total_tokens
    metadata: { type: "jsonb", nullable: true }, // 未來：tool_calls / sources / finish_reason
    created_at: { type: "timestamp", createDate: true },
  },
  relations: {
    conversation: {
      type: "many-to-one",
      target: "Conversation",
      joinColumn: { name: "conversation_id" },
      onDelete: "CASCADE",
    },
  },
});
