function readSetting(key, fallback = '') {
  try {
    return localStorage.getItem('fun.' + key) ?? fallback
  } catch {
    return fallback
  }
}
function saveSetting(key, value) {
  try {
    localStorage.setItem('fun.' + key, value)
  } catch {}
}
const languages = ['fa', 'en', 'ru']
let lang = languages.includes(readSetting('lang')) ? readSetting('lang') : 'fa'
const copy = {
  title: ['بازی‌های جی‌اکس۳', 'JX3 Arcade', 'Игры JX3'],
  home: ['خانه', 'Home', 'Главная'],
  sound: ['صدا', 'Sound', 'Звук'],
  help: ['راهنمای بازی', 'How to play', 'Как играть'],
  heading: ['چی بازی |کنیم؟', 'What shall we |play?', 'Во что |сыграем?'],
  teams: ['نبرد تیم‌ها', 'Team Battle', 'Битва команд'],
  balls: ['توپ‌های دوقلو', 'Ball Splitter', 'Двойные шары'],
  sub1: [
    '۶ حالت، از نبرد نخ‌ها تا بمب ساعتی!',
    '6 modes, from strings to time bombs!',
    '6 режимов, от нитей до бомб!',
  ],
  sub2: [
    '۱۱ حالت، از چرخ‌دنده تا سیاه‌چاله!',
    '11 modes, from gears to black holes!',
    '11 режимов, от шестерёнок до чёрных дыр!',
  ],
  play: ['بازی', 'Play', 'Играть'],
  back: ['برگشت', 'Back', 'Назад'],
  speed: ['سرعت بازی', 'Speed', 'Скорость'],
  start: ['شروع بازی', 'Start', 'Старт'],
  pause: ['توقف', 'Pause', 'Пауза'],
  resume: ['ادامه', 'Resume', 'Продолжить'],
  replay: ['دوباره بازی کن', 'Play again', 'Ещё раз'],
  reset: ['از اول', 'Reset', 'Сначала'],
  intro: [
    'هر دو بازی خودکار اجرا می‌شن. حالت رو انتخاب کن و شروع رو بزن. با کلید فاصله بازی رو متوقف کن یا ادامه بده.',
    'Choose a mode and press Start. Both games run automatically. Press Space to pause or resume.',
    'Выберите режим и нажмите «Старт». Обе игры идут автоматически. Пробел ставит игру на паузу и возобновляет её.',
  ],
  teamHelp: [
    'روی عکس تیم بزن تا عوضش کنی. عدد کنار اسم، تعداد نخ یا سلامته. از ۱۰ واحد سلامت، هر تیر ۲ و هر بمب مستقیم ۵ واحد کم می‌کنه. آخرین تیم برنده‌ست.',
    'Tap a team icon to change it. The number shows strings or health. Teams start with 10 HP. A bullet costs 2 HP and a direct bomb hit costs 5. Last team standing wins.',
    'Нажмите на значок команды, чтобы сменить его. Рядом с именем показано число нитей или здоровье. В начале 10 очков здоровья. Пуля отнимает 2, прямое попадание бомбы — 5. Побеждает последняя команда.',
  ],
  ballHelp: [
    'تعداد هدف رو انتخاب کن. توی حالت بی‌نهایت توپ‌ها تکثیر می‌شن تا سرعت رندر برای چند لحظه افت کنه و حلقه بشکنه. رکورد هر حالت روی این دستگاه ذخیره می‌شه.',
    'Choose a target. In Endless, balls multiply until sustained slowdown breaks the ring. Each mode’s best count stays on this device.',
    'Выберите цель. В бесконечном режиме шары размножаются, пока из-за длительного падения частоты кадров не лопнет кольцо. Рекорд каждого режима сохраняется на устройстве.',
  ],
  ok: ['فهمیدم', 'Got it', 'Понятно'],
  language: ['زبان', 'Language', 'Язык'],
  mode: ['حالت بازی', 'Mode', 'Режим'],
  random: ['حالت تصادفی', 'Shuffle mode', 'Случайный режим'],
  goal: ['تعداد هدف', 'Target', 'Цель'],
  infinity: ['بی‌نهایت', 'Endless', 'Без конца'],
  best: ['رکورد', 'Best', 'Рекорд'],
  over: ['حلقه شکست!', 'Ring shattered!', 'Кольцо лопнуло!'],
  reached: ['به هدف رسیدی!', 'Target reached!', 'Цель достигнута!'],
  active: ['تیم در میدان', 'Teams left', 'Осталось команд'],
  won: ['برنده', 'Winner', 'Победитель'],
  tied: ['مساوی!', 'Draw!', 'Ничья!'],
  seconds: ['ثانیه', 's', 'с'],
  photo: ['انتخاب عکس', 'Choose photo', 'Выбрать фото'],
  name: ['نام تیم', 'Team name', 'Название команды'],
  remove: ['حذف تیم', 'Remove team', 'Удалить команду'],
  badPhoto: [
    'عکس باز نشد. یک تصویر دیگر انتخاب کن.',
    'Cannot open this photo. Try another image.',
    'Не удалось открыть фото. Выберите другое.',
  ],
  edit: [
    'برای تغییر عکس روی آیکن تیم بزن.',
    'Tap an icon to change the team photo.',
    'Нажмите на значок, чтобы сменить фото.',
  ],
  add: ['تیم جدید', 'Add team', 'Добавить команду'],
  team: ['تیم', 'Team', 'Команда'],
  countries: [
    ['ایران', 'برزیل', 'ژاپن', 'آرژانتین'],
    ['Iran', 'Brazil', 'Japan', 'Argentina'],
    ['Иран', 'Бразилия', 'Япония', 'Аргентина'],
  ],
  normal: ['معمولی', 'Normal', 'Обычная'],
}
const tr = (key) => copy[key][languages.indexOf(lang)]
const num = (n) => n.toLocaleString(lang)
const countText = (n) =>
  num(n) +
  ' ' +
  (lang === 'fa'
    ? 'توپ'
    : lang === 'en'
      ? n === 1
        ? 'ball'
        : 'balls'
      : n % 100 >= 11 && n % 100 <= 14
        ? 'шаров'
        : n % 10 === 1
          ? 'шар'
          : n % 10 >= 2 && n % 10 <= 4
            ? 'шара'
            : 'шаров')
const modeText = {
  en: [
    [
      'String Battle',
      'Walls add strings. Rivals cut them on contact. Lose your last string and you’re out.',
    ],
    [
      'Shootout',
      'Grab the gun to fire automatically. Five hits knock out a team at full health.',
    ],
    [
      'Bomb Rush',
      'Bombs chase the nearest rival. Direct hits deal 5 damage, nearby blasts just 1.',
    ],
    [
      'Time Bomb',
      'Pass the bomb by bumping a rival. The holder loses 5 HP when the timer hits zero.',
    ],
    [
      'Laser Sweep',
      'Dodge two spinning beams. Each hit costs 2 HP. Hearts restore 2.',
    ],
    [
      'Mayhem',
      'Score a star per knockout for 40 seconds. Teams respawn and drops accelerate after 20 seconds. Leaders start the elimination final with a shield. The first direct bomb per life cannot knock you out.',
    ],
    [
      'Classic',
      'The arm crushes balls against the rim. Each splits into two of a new color.',
    ],
    ['Twin Arms', 'Both ends of the bar squeeze balls against the rim.'],
    ['Triple Rotor', 'Three evenly spaced blades sweep the ring.'],
    [
      'Planetary Gear',
      'A gear rolls around the central cog and splits balls with its teeth.',
    ],
    [
      'Black Hole',
      'The center swallows each ball and releases two at the edge.',
    ],
    [
      'Spinning Gravity',
      'Gravity follows the rotating arrow, bending the paths of the balls.',
    ],
    [
      'Pendulum',
      'The arm reverses every few seconds and crushes balls on both sides.',
    ],
    ['Pinball', 'Pink bumpers launch balls toward the wall.'],
    [
      'Portals',
      'Enter one portal and fly out of the other in a new direction.',
    ],
    ['Color Rain', 'New balls keep raining from above as the arm splits them.'],
    ['Laser Cut', 'The pink laser splits every ball it sweeps over.'],
  ],
  ru: [
    [
      'Битва нитей',
      'Удар о стену добавляет нить. Соперники рвут нити при касании. Без нитей команда выбывает.',
    ],
    [
      'Перестрелка',
      'Подберите оружие для автоматической стрельбы. Пять попаданий выбивают команду с полным здоровьем.',
    ],
    [
      'Бомбардировка',
      'Бомба летит к ближайшему сопернику. Прямой удар отнимает 5 очков, взрыв рядом — 1.',
    ],
    [
      'Бомба с таймером',
      'При столкновении бомба переходит к сопернику. Когда время выйдет, владелец потеряет 5 очков здоровья.',
    ],
    [
      'Лазерный луч',
      'Два луча вращаются по кругу. Удар отнимает 2 очка здоровья, сердце восстанавливает 2.',
    ],
    [
      'Хаос',
      'За 40 секунд набирайте звёзды за нокауты. Команды возрождаются. Через 20 секунд бонусы появляются чаще. Лидеры начинают финал на выбывание со щитом. Первая бомба за жизнь не выбивает команду.',
    ],
    [
      'Классика',
      'Рычаг прижимает шар к стене. Вместо него появляются два шара нового цвета.',
    ],
    ['Два рычага', 'Оба конца рычага прижимают шары к стене.'],
    [
      'Три лопасти',
      'Три лопасти вращаются на равном расстоянии друг от друга.',
    ],
    [
      'Шестерёнка',
      'Малая шестерёнка катится по центральной и делит шары зубцами.',
    ],
    ['Чёрная дыра', 'Центр поглощает шар и выпускает два новых у края.'],
    [
      'Гравитация',
      'Сила тяжести следует за стрелкой и меняет траектории шаров.',
    ],
    [
      'Маятник',
      'Рычаг меняет направление каждые несколько секунд и давит шары с обеих сторон.',
    ],
    ['Пинбол', 'Розовые отбойники разгоняют шары к стенкам.'],
    [
      'Порталы',
      'Шар входит в один портал и вылетает из другого в новом направлении.',
    ],
    ['Цветной дождь', 'Сверху падают новые шары, а рычаг делит их надвое.'],
    ['Лазерный резак', 'Розовый луч разрезает каждый шар на два.'],
  ],
}
function currentModes() {
  if (lang === 'fa') return team ? battles : presses
  return team ? modeText[lang].slice(0, 6) : modeText[lang].slice(6)
}
