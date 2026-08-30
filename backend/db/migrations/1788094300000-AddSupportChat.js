/**
 * AI 客服：新增 conversations / messages 兩張表。
 * 不動任何既有業務表。約束命名沿用 TypeORM 慣例風格，方便日後 migration:generate 比對。
 */
module.exports = class AddSupportChat1788094300000 {
  name = "AddSupportChat1788094300000";

  async up(queryRunner) {
    await queryRunner.query(`
      CREATE TABLE "conversations" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "title" character varying(200) NOT NULL DEFAULT '新對話',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        "deleted_at" TIMESTAMP,
        CONSTRAINT "PK_conversations" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "messages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "conversation_id" uuid NOT NULL,
        "role" character varying(16) NOT NULL,
        "content" text NOT NULL,
        "model" character varying(64),
        "token_usage" integer,
        "metadata" jsonb,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_messages" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "conversations"
      ADD CONSTRAINT "FK_conversations_user"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "messages"
      ADD CONSTRAINT "FK_messages_conversation"
      FOREIGN KEY ("conversation_id") REFERENCES "conversations"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_conversations_user_updated"
      ON "conversations" ("user_id", "updated_at" DESC)
    `);
    await queryRunner.query(`
      CREATE INDEX "IDX_messages_conversation_created"
      ON "messages" ("conversation_id", "created_at")
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`DROP INDEX "IDX_messages_conversation_created"`);
    await queryRunner.query(`DROP INDEX "IDX_conversations_user_updated"`);
    await queryRunner.query(`ALTER TABLE "messages" DROP CONSTRAINT "FK_messages_conversation"`);
    await queryRunner.query(`ALTER TABLE "conversations" DROP CONSTRAINT "FK_conversations_user"`);
    await queryRunner.query(`DROP TABLE "messages"`);
    await queryRunner.query(`DROP TABLE "conversations"`);
  }
};
