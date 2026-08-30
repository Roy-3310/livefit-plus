/**
 * 初始 schema：對應目前 8 個 entities（由 synchronize 產生的結構）。
 * 約束命名沿用 TypeORM 自動產生的名稱，之後 `migration:generate` 才不會誤判成差異。
 *
 * 若資料庫已由 synchronize 建好表（既有開發環境），不要直接跑這支，
 * 改為「標記為已執行」：
 *   INSERT INTO migrations (timestamp, name)
 *   VALUES (1788094100000, 'InitSchema1788094100000');
 */
module.exports = class InitSchema1788094100000 {
  name = "InitSchema1788094100000";

  async up(queryRunner) {
    await queryRunner.query(`CREATE EXTENSION IF NOT EXISTS "uuid-ossp"`);

    await queryRunner.query(`
      CREATE TABLE "users" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(50) NOT NULL,
        "email" character varying(320) NOT NULL,
        "password" character varying(255) NOT NULL,
        "role" character varying(20) NOT NULL DEFAULT 'USER',
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_97672ac88f789774dd47f7c8be3" UNIQUE ("email"),
        CONSTRAINT "PK_a3ffb1c0c8416b9fc6f907b7433" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "skills" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(50) NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_81f05095507fd84aa2769b4a522" UNIQUE ("name"),
        CONSTRAINT "PK_0d3212120f4ecedf90864d7e298" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "coaches" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "experience_years" integer NOT NULL DEFAULT 0,
        "description" text,
        "profile_image_url" character varying(2048),
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_bd9923ac72efde2d5895e118fa8" UNIQUE ("user_id"),
        CONSTRAINT "PK_eddaece1a1f1b197fa39e6864a1" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "coach_link_skill" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "coach_id" uuid NOT NULL,
        "skill_id" uuid NOT NULL,
        CONSTRAINT "UQ_coach_link_skill" UNIQUE ("coach_id", "skill_id"),
        CONSTRAINT "PK_bc8d3b7b5252f4cfde063d08cd1" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "credit_packages" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "name" character varying(100) NOT NULL,
        "credit_amount" integer NOT NULL,
        "price" integer NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "UQ_131f34314d8d9d4ae371324b8c0" UNIQUE ("name"),
        CONSTRAINT "PK_c10750b5b0638b06330b0c09bfd" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "courses" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "skill_id" uuid NOT NULL,
        "name" character varying(100) NOT NULL,
        "description" text NOT NULL,
        "start_at" TIMESTAMP NOT NULL,
        "end_at" TIMESTAMP NOT NULL,
        "max_participants" integer NOT NULL,
        "meeting_url" character varying(2048) NOT NULL,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        "updated_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_3f70a487cc718ad8eda4e6d58c9" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "course_bookings" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "course_id" uuid NOT NULL,
        "cancelled_at" TIMESTAMP,
        "created_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_d8f8109ef28a5fb4bbda2e5d562" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      CREATE TABLE "credit_purchases" (
        "id" uuid NOT NULL DEFAULT uuid_generate_v4(),
        "user_id" uuid NOT NULL,
        "credit_package_id" uuid NOT NULL,
        "purchased_credits" integer NOT NULL,
        "price_paid" integer NOT NULL,
        "purchase_at" TIMESTAMP NOT NULL DEFAULT now(),
        CONSTRAINT "PK_89d96f2901d625d5879c1bc6f47" PRIMARY KEY ("id")
      )
    `);

    await queryRunner.query(`
      ALTER TABLE "coaches"
      ADD CONSTRAINT "FK_bd9923ac72efde2d5895e118fa8"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "coach_link_skill"
      ADD CONSTRAINT "FK_d4b119e6be1c3c93cff70c464f9"
      FOREIGN KEY ("coach_id") REFERENCES "coaches"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "coach_link_skill"
      ADD CONSTRAINT "FK_03c74fb9417eb9cc0305eea69ad"
      FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE CASCADE ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "courses"
      ADD CONSTRAINT "FK_a4396a5235f159ab156a6f8b603"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "courses"
      ADD CONSTRAINT "FK_35e285c3f9c377580f69b01e917"
      FOREIGN KEY ("skill_id") REFERENCES "skills"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "course_bookings"
      ADD CONSTRAINT "FK_db356d30e68c23856ea0a6cd79d"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "course_bookings"
      ADD CONSTRAINT "FK_0fa3cabc0a327c50557f304c181"
      FOREIGN KEY ("course_id") REFERENCES "courses"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "credit_purchases"
      ADD CONSTRAINT "FK_e4b42966827f8e07f9880e78310"
      FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
    await queryRunner.query(`
      ALTER TABLE "credit_purchases"
      ADD CONSTRAINT "FK_903582a75a65e42a45ee791d84f"
      FOREIGN KEY ("credit_package_id") REFERENCES "credit_packages"("id") ON DELETE NO ACTION ON UPDATE NO ACTION
    `);
  }

  async down(queryRunner) {
    await queryRunner.query(`ALTER TABLE "credit_purchases" DROP CONSTRAINT "FK_903582a75a65e42a45ee791d84f"`);
    await queryRunner.query(`ALTER TABLE "credit_purchases" DROP CONSTRAINT "FK_e4b42966827f8e07f9880e78310"`);
    await queryRunner.query(`ALTER TABLE "course_bookings" DROP CONSTRAINT "FK_0fa3cabc0a327c50557f304c181"`);
    await queryRunner.query(`ALTER TABLE "course_bookings" DROP CONSTRAINT "FK_db356d30e68c23856ea0a6cd79d"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP CONSTRAINT "FK_35e285c3f9c377580f69b01e917"`);
    await queryRunner.query(`ALTER TABLE "courses" DROP CONSTRAINT "FK_a4396a5235f159ab156a6f8b603"`);
    await queryRunner.query(`ALTER TABLE "coach_link_skill" DROP CONSTRAINT "FK_03c74fb9417eb9cc0305eea69ad"`);
    await queryRunner.query(`ALTER TABLE "coach_link_skill" DROP CONSTRAINT "FK_d4b119e6be1c3c93cff70c464f9"`);
    await queryRunner.query(`ALTER TABLE "coaches" DROP CONSTRAINT "FK_bd9923ac72efde2d5895e118fa8"`);

    await queryRunner.query(`DROP TABLE "credit_purchases"`);
    await queryRunner.query(`DROP TABLE "course_bookings"`);
    await queryRunner.query(`DROP TABLE "courses"`);
    await queryRunner.query(`DROP TABLE "credit_packages"`);
    await queryRunner.query(`DROP TABLE "coach_link_skill"`);
    await queryRunner.query(`DROP TABLE "coaches"`);
    await queryRunner.query(`DROP TABLE "skills"`);
    await queryRunner.query(`DROP TABLE "users"`);
  }
};
