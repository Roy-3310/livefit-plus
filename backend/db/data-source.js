const path = require("path");
const { DataSource } = require("typeorm");
const config = require("../config");

const dataSource = new DataSource({
  type: "postgres",
  host: config.get("db.host"),
  port: Number(config.get("db.port")),
  username: config.get("db.username"),
  password: config.get("db.password"),
  database: config.get("db.database"),
  synchronize: config.get("db.synchronize"),
  migrationsRun: config.get("db.migrationsRun"),
  ssl: config.get("db.ssl"),
  entities: [
    require("../entities/User"),
    require("../entities/Skill"),
    require("../entities/Coach"),
    require("../entities/CoachLinkSkill"),
    require("../entities/CourseBooking"),
    require("../entities/CreditPackage"),
    require("../entities/Course"),
    require("../entities/CreditPurchase"),
    require("../entities/Conversation"),
    require("../entities/Message"),
  ],
  migrations: [path.join(__dirname, "migrations", "*.js")],
  migrationsTableName: "migrations",
});

// 只匯出「一個」DataSource：
//  - 應用程式用 `const { dataSource } = require("../db/data-source")`
//  - TypeORM CLI 的 `-d ./db/data-source.js` 會掃描此檔並取用唯一的 DataSource
//    （多匯出同一實例會讓 CLI 報 "must contain only one export"）
module.exports = { dataSource };
