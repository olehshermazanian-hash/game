const readline = require("node:readline/promises");

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

let playerName = "";
let playerHealth = 100;
const playerAttackPower = 15;
let playerGoldAmount = 0;
let gamestatus = "playing";

const rooms = ["Темна печера", "Логово монстра", "Давня скарбниця"];
let roomspassed = 0;

// Допоміжна функція для очікування натискання Enter
async function waitForEnter(message = "\nНатисніть Enter, щоб продовжити...") {
  await rl.question(message);
}

function showPlayerStats() {
  console.log("\n-- Характеристики гравця --");
  console.log(`Ім'я: ${playerName}`);
  console.log(`Здоров'я: ${playerHealth}`);
  console.log(`Сила атаки: ${playerAttackPower}`);
  console.log(`Золото: ${playerGoldAmount}`);
}

async function handleRoomEvent(roomcount) {
  switch (roomcount) {
    case 1:
      console.log("Подія: Гравець знаходить пастку!");
      playerHealth -= 15;
      if (playerHealth <= 0) {
        playerHealth = 0;
        gamestatus = "gameover";
      }
      console.log(`Ви втратили 15 здоров'я. Поточне здоров'я: ${playerHealth}`);
      break;

    case 2:
      console.log("Подія: У кімнаті на вас чекає небезпечний монстр!");
      await fightMonster();
      break;

    case 3:
      console.log("Подія: Гравець знаходить старовинну скарбницю!");
      playerGoldAmount += 100;
      console.log(`Ви отримали 100 золота! Загалом золота: ${playerGoldAmount}`);
      break;
  }
}

async function fightMonster() {
  let monsterHealth = 60;
  const monsterAttackPower = 10;
  let round = 1;

  console.log("Битва з монстром починається!");
  console.log(`Здоров'я монстра: ${monsterHealth}`);
  console.log(`Сила атаки монстра: ${monsterAttackPower}`);

  while (playerHealth > 0 && monsterHealth > 0) {
    await waitForEnter(`\nНатисніть Enter, щоб почати раунд ${round} та атакувати...`);

    console.log(`--- Раунд ${round} ---`);

    monsterHealth -= playerAttackPower;
    if (monsterHealth < 0) {
      monsterHealth = 0;
    }
    console.log(`${playerName} завдав ${playerAttackPower} шкоди монстру! Здоров'я монстра: ${monsterHealth}`);

    if (monsterHealth > 0) {
      playerHealth -= monsterAttackPower;
      if (playerHealth < 0) {
        playerHealth = 0;
      }
      console.log(`Монстр атакує у відповідь! Ваше здоров'я: ${playerHealth}`);
    }

    console.log(`Раунд ${round} завершено. Здоров'я ${playerName}: ${playerHealth}, Здоров'я монстра: ${monsterHealth}`);
    round++;
  }

  if (playerHealth > 0) {
    playerGoldAmount += 30;
    console.log("\nВи перемогли монстра та отримали 30 золота!");
  } else {
    gamestatus = "gameover";
    console.log(`\n${playerName} програв битву з монстром...`);
  }
}

function checkGameStatus() {
  console.log("\n=== Результат гри ===");
  if (playerHealth > 0 && roomspassed === rooms.length) {
    console.log("Вітаємо! Ви вижили та пройшли всі кімнати!");
    gamestatus = "gameover";
  } else if (playerHealth <= 0) {
    console.log("Ви програли гру. Ваше здоров'я досягло нуля.");
    gamestatus = "gameover";
  } else {
    console.log("Гру завершено достроково...");
  }
  console.log("Зібрано золота: " + playerGoldAmount);
}

async function main() {
  const name = await rl.question("Введіть ім'я героя: ");
  playerName = name.trim() || "Герой";

  console.log(`\nВітаємо, ${playerName}!`);
  console.log("Ваша пригода починається!");

  showPlayerStats();

  for (let i = 0; i < rooms.length; i++) {
    if (gamestatus === "gameover" || playerHealth <= 0) {
      console.log("Гра завершена.");
      break;
    }

    const roomcount = i + 1;
    await waitForEnter(`\nНатисніть Enter, щоб увійти в кімнату ${roomcount} (${rooms[i]})...`);

    console.log(`\n>>> Ви входите в кімнату ${roomcount}: ${rooms[i]} <<<`);

    await handleRoomEvent(roomcount);

    if (playerHealth > 0) {
      roomspassed++;
      showPlayerStats();
    }
  }

  await waitForEnter("\nНатисніть Enter, щоб підбити підсумки гри...");
  checkGameStatus();
}

main().finally(() => rl.close());