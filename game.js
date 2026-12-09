const readline = require("node:readline/promises");


class Character {
  #health;

  constructor(name, health, damage) {
    if (new.target === Character) {
      throw new Error("Не можна створити екземпляр базового класу Character напряму.");
    }
    this.name = name;
    this.#health = health;
    this.damage = damage;
  }

  takeDamage(damage) {
    this.#health = Math.max(0, this.#health - damage);
  }

  getHealth() {
    return this.#health;
  }

  isAlive() {
    return this.#health > 0;
  }

  attack(target) {
    console.log(`${this.name} атакує зброєю!`);
    if (target) {
      target.takeDamage(this.damage);
    }
  }

  showStats() {
    console.log(`Ім'я: ${this.name}`);
    console.log(`Здоров'я: ${this.#health}`);
    console.log(`Сила атаки: ${this.damage}`);
  }
}


class Player extends Character {
  #goldAmount;

  constructor(name, health = 100, damage = 15) {
    super(name, health, damage);
    this.#goldAmount = 0;
    this.inventory = ["Меч", "Щит", "Зілля"];
  }

  #addshet() {
    console.log("Одягнув щит");
  }

  #addZbroya() {
    console.log("Достав зброю");
  }

  getGold() {
    return this.#goldAmount;
  }

  addGold(amount) {
    this.#goldAmount += amount;
  }


  attack(target) {
    this.#addshet();
    this.#addZbroya();
    console.log(`${this.name} атакує мечем!`);
    target.takeDamage(this.damage);
    console.log(`${this.name} завдав ${this.damage} шкоди монстру! Здоров'я монстра: ${target.getHealth()}`);
  }


  showStats() {
    console.log("\n-- Характеристики гравця --");
    super.showStats();
    console.log(`Золото: ${this.#goldAmount}`);
  }
}


class Monster extends Character {
  constructor(name = "Монстр", health = 60, damage = 10) {
    super(name, health, damage);
  }


  attack(target) {
    target.takeDamage(this.damage);
    console.log(`Монстр атакує у відповідь! Ваше здоров'я: ${target.getHealth()}`);
  }

  showStats() {
    console.log(`Здоров'я монстра: ${this.getHealth()}`);
    console.log(`Сила атаки монстра: ${this.damage}`);
  }
}


class Game {
  #rl;
  #player;
  #rooms;
  #roomspassed;
  #gamestatus;

  constructor() {
    this.#rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout,
    });
    this.#player = null;
    this.#rooms = ["Темна печера", "Логово монстра", "Давня скарбниця"];
    this.#roomspassed = 0;
    this.#gamestatus = "playing";
  }

  async #waitForEnter(message = "\nНатисніть Enter, щоб продовжити...") {
    await this.#rl.question(message);
  }

  async #fightMonster() {
    const monster = new Monster("Монстр", 60, 10);
    let round = 1;

    console.log("Битва з монстром починається!");
    monster.showStats();

    while (this.#player.isAlive() && monster.isAlive()) {
      await this.#waitForEnter(`\nНатисніть Enter, щоб почати раунд ${round} та атакувати...`);

      console.log(`--- Раунд ${round} ---`);

      this.#player.attack(monster);

      if (monster.isAlive()) {
        monster.attack(this.#player);
      }

      console.log(
        `Раунд ${round} завершено. Здоров'я ${this.#player.name}: ${this.#player.getHealth()}, Здоров'я монстра: ${monster.getHealth()}`
      );
      round++;
    }

    if (this.#player.isAlive()) {
      this.#player.addGold(30);
      console.log("\nВи перемогли монстра та отримали 30 золота!");
    } else {
      this.#gamestatus = "gameover";
      console.log(`\n${this.#player.name} програв битву з монстром...`);
    }
  }

  async #handleRoomEvent(roomcount) {
    switch (roomcount) {
      case 1:
        console.log("Подія: Гравець знаходить пастку!");
        this.#player.takeDamage(15);
        if (!this.#player.isAlive()) {
          this.#gamestatus = "gameover";
        }
        console.log(`Ви втратили 15 здоров'я. Поточне здоров'я: ${this.#player.getHealth()}`);
        break;

      case 2:
        console.log("Подія: У кімнаті на вас чекає небезпечний монстр!");
        await this.#fightMonster();
        break;

      case 3:
        console.log("Подія: Гравець знаходить старовинну скарбницю!");
        this.#player.addGold(100);
        console.log(`Ви отримали 100 золота! Загалом золота: ${this.#player.getGold()}`);
        break;
    }
  }

  #checkGameStatus() {
    console.log("\n=== Результат гри ===");
    if (this.#player.isAlive() && this.#roomspassed === this.#rooms.length) {
      console.log("Вітаємо! Ви вижили та пройшли всі кімнати!");
      this.#gamestatus = "gameover";
    } else if (!this.#player.isAlive()) {
      console.log("Ви програли гру. Ваше здоров'я досягло нуля.");
      this.#gamestatus = "gameover";
    } else {
      console.log("Гру завершено достроково...");
    }
    console.log("Зібрано золота: " + this.#player.getGold());
  }

  async start() {
    try {
      const name = await this.#rl.question("Введіть ім'я героя: ");
      const playerName = name.trim() || "Герой";

      this.#player = new Player(playerName, 100, 15);

      console.log(`\nВітаємо, ${this.#player.name}!`);
      console.log("Ваша пригода починається!");

      this.#player.showStats();

      for (let i = 0; i < this.#rooms.length; i++) {
        if (this.#gamestatus === "gameover" || !this.#player.isAlive()) {
          console.log("Гра завершена.");
          break;
        }

        const roomcount = i + 1;
        await this.#waitForEnter(`\nНатисніть Enter, щоб увійти в кімнату ${roomcount} (${this.#rooms[i]})...`);

        console.log(`\n>>> Ви входите в кімнату ${roomcount}: ${this.#rooms[i]} <<<`);

        await this.#handleRoomEvent(roomcount);

        if (this.#player.isAlive()) {
          this.#roomspassed++;
          this.#player.showStats();
        }
      }

      await this.#waitForEnter("\nНатисніть Enter, щоб підбити підсумки гри...");
      this.#checkGameStatus();
    } finally {
      this.#rl.close();
    }
  }
}

const game = new Game();
game.start();