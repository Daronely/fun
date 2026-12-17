Object.assign(copy, {
  puzzle: ['رمزِ سخت‌گیر', 'Password Panic', 'Капризный пароль'],
  tease: [
    '۵۰ گیر برای یک رمز!',
    'One password, 50 demands!',
    'Один пароль, 50 условий!',
  ],
  notice: [
    'فقط یه رمز خیالی بساز. رمز واقعی‌ت رو ننویس!',
    'Make one up. Never use a real password!',
    'Придумайте пароль для игры. Не вводите настоящий!',
  ],
  typeHere: [
    'رمز خیالی‌ت رو اینجا بنویس…',
    'Invent a password…',
    'Придумайте пароль…',
  ],
  rule: ['گیر شمارهٔ', 'Rule', 'Условие'],
  passed: ['قبول شد', 'Passed', 'Пройдено'],
  victory: [
    'باشه، تو بردی! دیگه گیری ندارم.',
    'Fine, you win! I’m out of rules.',
    'Ладно, вы победили! Условия закончились.',
  ],
  puzzleHelp: [
    'رمز خیالی بساز. هر بار یه گیر تازه رو می‌شه و قبلی‌ها هم باید درست بمونن. نوشته‌ات فقط توی همین صفحه می‌مونه و با خروج از بازی پاک می‌شه.',
    'Invent a password. New rules appear as you type. Keep all earlier ones satisfied. Your text stays on this page and clears when you leave the game.',
    'Придумайте пароль. Новые условия появляются при вводе. Предыдущие тоже должны выполняться. Текст остаётся на странице и удаляется при выходе из игры.',
  ],
  length: ['نویسه', 'characters', 'знаков'],
  insert: ['اضافه کن', 'Insert', 'Вставить'],
})
cover(
  'lockArt',
  `<path d="M94 73l44 28M84 108l40 12M366 202l42 30M359 223l22 31" stroke-width="8"/>
<g transform="rotate(-9 250 155)">
<path d="M183 150V103a67 67 0 0 1 134 0v48" fill="none" stroke-width="41"/><path d="M183 150V103a67 67 0 0 1 134 0v48" fill="none" stroke-width="32" stroke="white"/>
<rect x="141" y="118" width="226" height="151" rx="32" fill="${ink}"/><rect x="136" y="109" width="226" height="151" rx="32" fill="${yellow}" stroke-width="6"/>
<path d="M171 132l47 16M327 132l-47 16" stroke-width="10"/><circle cx="199" cy="163" r="7" fill="${ink}"/><circle cx="298" cy="163" r="7" fill="${ink}"/>
<rect x="158" y="184" width="182" height="51" rx="17"/>${[185, 227, 269, 311].map((x) => `<path d="M${x} 196v26m-11-20 22 14m0-14-22 14" stroke-width="6"/>`).join('')}</g>
<g transform="translate(357 90) rotate(12)"><circle r="41" fill="${pink}" stroke-width="5"/><path d="M-14-14l28 28m0-28-28 28" stroke-width="10"/></g>`,
)
const demands = [
  [
    (s) => [...s].length > 4,
    'بیشتر از ۴ نویسه بنویس.',
    'Use more than 4 characters.',
    'Нужно больше 4 символов.',
  ],
  [
    /\d/,
    'حداقل یه رقم می‌خوام.',
    'Give me a digit.',
    'Нужна хотя бы одна цифра.',
  ],
  [
    (s) => [...s].length > 6,
    'نظرم عوض شد. بیشتر از ۶ نویسه!',
    'Changed my mind. More than 6 characters!',
    'Передумал. Больше 6 символов!',
  ],
  [
    /\p{P}|\p{S}/u,
    'یه نماد هم بذار.',
    'Add a symbol.',
    'Добавьте специальный символ.',
  ],
  [
    (_, n) => n.length && n.every((x) => /^[1-9]\d\d$/.test(x)),
    'هر عدد باید سه‌رقمی باشه و با صفر شروع نشه.',
    'Each number needs 3 digits and no leading zero.',
    'Каждое число должно быть трёхзначным, без нуля в начале.',
  ],
  [
    (_, n) => n.reduce((a, x) => a + Number(x), 0) > 1000,
    'جمع عددها باید از ۱۰۰۰ بیشتر باشه.',
    'The numbers must add up to more than 1,000.',
    'Сумма чисел должна быть больше 1000.',
  ],
  [
    /[A-Z]/,
    'یه حرف بزرگ انگلیسی لازم داری.',
    'Include an uppercase English letter.',
    'Нужна заглавная латинская буква.',
  ],
  [
    /[a-z]/,
    'حالا یه حرف کوچک انگلیسی.',
    'Now a lowercase English letter.',
    'Теперь строчная латинская буква.',
  ],
  [/^\S+$/, 'فاصله ممنوع!', 'No spaces allowed!', 'Пробелы запрещены!'],
  [
    /^F/,
    'با F بزرگ شروع کن.',
    'Start with capital F.',
    'Начните с заглавной F.',
  ],
  [
    /^Fun/,
    'دو حرف بعدی باید un باشن.',
    'The next two letters must be un.',
    'Следом должны идти буквы un.',
  ],
  [
    /^Fun!/,
    'بعد از Fun یه ! بذار.',
    'Put ! right after Fun.',
    'После Fun поставьте !',
  ],
  [
    (_, n) => n.length === 3,
    'دقیقاً سه عدد سه‌رقمی جدا با جمع بالای ۱۰۰۰ بنویس. بینشون علامت بذار، مثلاً ۲۰۰+۴۰۰+۵۰۰.',
    'Use three separate 3-digit numbers totaling over 1,000. Try 200+400+500.',
    'Три трёхзначных числа с суммой больше 1000. Например, 200+400+500.',
  ],
  [
    (_, n) => new Set(n).size === 3,
    'عدد تکراری قبول نیست.',
    'All three numbers must differ.',
    'Все три числа должны быть разными.',
  ],
  [
    (_, n) => +n[0] < +n[1] && +n[1] < +n[2],
    'عددها رو از چپ به راست صعودی بچین.',
    'Order the numbers from smallest to largest.',
    'Расположите числа по возрастанию.',
  ],
  [
    (_, n) => +n[0] + +n[1] === +n[2],
    'جمع دو عدد اول باید برابر سومی باشه.',
    'The first two numbers must add up to the third.',
    'Сумма первых двух чисел равна третьему.',
  ],
  [
    /\d{3}\+\d{3}=\d{3}/,
    'معادله رو با + و = کامل بنویس.',
    'Write the equation with + and =.',
    'Запишите равенство со знаками + и =.',
  ],
  [
    (_, n) => n[0] === '123',
    'عدد اول باید ۱۲۳ باشه.',
    'Make the first number 123.',
    'Первое число — 123.',
  ],
  [
    (_, n) => n[1] === '456',
    'عدد دوم سه رقم بعدی در شمارش باشه.',
    'The second number uses the next three digits in order.',
    'Второе число состоит из следующих трёх цифр по порядку.',
  ],
  [
    /!123/,
    'معادله باید بلافاصله بعد از ! شروع بشه.',
    'Start the equation immediately after !',
    'Начните равенство сразу после !',
  ],
  [
    /579#/,
    'بعد از جواب معادله یه # بذار.',
    'Put # right after the answer.',
    'Сразу после ответа поставьте #',
  ],
  [
    /Moon/,
    'اسم ماه آسمون رو انگلیسی با M بزرگ بنویس.',
    'Name Earth’s natural satellite in English, starting with M.',
    'Напишите название спутника Земли по-английски с большой M.',
  ],
  [
    /#Moon/,
    'ماه رو بچسبون به #، مثل هشتگ.',
    'Turn Moon into a hashtag.',
    'Сделайте из Moon хештег.',
  ],
  [
    /@/,
    'علامت ایمیل کجاست؟',
    'Where’s the email sign?',
    'Где значок электронной почты?',
  ],
  [
    /CAT/,
    'حیوونی که میو می‌کنه رو انگلیسی با حروف بزرگ بنویس.',
    'Name the animal that meows in uppercase English.',
    'Кто мяукает? Три заглавные английские буквы.',
  ],
  [
    /Moon@CAT/,
    'علامت @ باید ماه رو به گربه وصل کنه.',
    'Link Moon and CAT with @.',
    'Соедините Moon и CAT знаком @',
  ],
  [
    /CAT_/,
    'گربه یه دم لازم داره. بعدش _ بذار.',
    'Give CAT a tail. Add _ right after it.',
    'Добавьте CAT хвостик из знака _',
  ],
  [
    /🌙/u,
    'یه هلال ماه اضافه کن.',
    'Add a crescent moon.',
    'Добавьте полумесяц.',
    '🌙',
  ],
  [
    /red/,
    'رنگ گوجهٔ رسیده، انگلیسی و کوچک.',
    'A ripe tomato’s color in lowercase English.',
    'Цвет спелого помидора по-английски строчными буквами.',
  ],
  [
    /blue/,
    'رنگ آسمون صاف هم به همون سبک.',
    'A clear sky’s color in lowercase English.',
    'Цвет ясного неба по-английски строчными буквами.',
  ],
  [
    /red.*blue/,
    'قرمز قبل از آبی باشه.',
    'Red must precede blue.',
    'Красный должен идти перед синим.',
  ],
  [
    /Saturn/,
    'سیارهٔ حلقه‌دار معروف، انگلیسی با S بزرگ.',
    'The famous ringed planet in English, starting with S.',
    'Планета с кольцами по-английски с большой S.',
  ],
  [
    /red.*Saturn.*blue/,
    'زحل رو بین دو رنگ قرار بده.',
    'Put Saturn between the two colors.',
    'Поставьте Saturn между двумя цветами.',
  ],
  [/-/, 'یه خط تیره کم داری.', 'Add a hyphen.', 'Добавьте дефис.'],
  [
    /-Saturn-/,
    'زحل باید از دو طرف خط تیره داشته باشه.',
    'Put a hyphen on both sides of Saturn.',
    'Поставьте дефисы с обеих сторон Saturn.',
  ],
  [
    /level/,
    'کلمهٔ پنج‌حرفی انگلیسی به معنی مرحله که از هر دو طرف یکیه، با حروف کوچک.',
    'A lowercase five-letter palindrome meaning a game stage.',
    'Английское слово из 5 строчных букв. Означает уровень и читается одинаково в обе стороны.',
  ],
  [
    /XYZ/,
    'سه حرف آخر الفبای انگلیسی، بزرگ و به ترتیب.',
    'The last three English letters in order, uppercase.',
    'Три последние буквы английского алфавита по порядку, заглавными.',
  ],
  [
    /level-XYZ/,
    'مرحله و سه حرف آخر رو با خط تیره وصل کن.',
    'Join the stage to XYZ with a hyphen.',
    'Соедините уровень и XYZ дефисом.',
  ],
  [
    /Q/,
    'حرف بزرگ بعد از P رو اضافه کن.',
    'Add the uppercase letter after P.',
    'Добавьте заглавную букву после P.',
  ],
  [
    /🍕/u,
    'وقت شامه. یه برش پیتزا بده!',
    'Dinner time. A slice of pizza, please!',
    'Пора ужинать. Кусочек пиццы!',
    '🍕',
  ],
  [
    /Mon/,
    'سه حرف اول دوشنبه به انگلیسی با M بزرگ.',
    'First three letters of Monday, starting with M.',
    'Первые три буквы понедельника по-английски с большой M.',
  ],
  [
    /Na/,
    'نماد شیمیایی سدیم رو پیدا کن.',
    'Add the chemical symbol for sodium.',
    'Добавьте химический символ натрия.',
  ],
  [
    /IX/,
    'عدد ۹ رو رومی بنویس، با حروف بزرگ.',
    'Write nine in uppercase Roman numerals.',
    'Запишите девять заглавными римскими цифрами.',
  ],
  [
    /Paris/,
    'شهر برج ایفل رو با P بزرگ انگلیسی بنویس.',
    'Home of the Eiffel Tower, starting with capital P.',
    'Город Эйфелевой башни по-английски с большой P.',
  ],
  [/☕/u, 'خسته شدم. قهوه بده!', 'I need a coffee!', 'Мне нужен кофе!', '☕'],
  [
    /🍕.*☕/u,
    'اول پیتزا، بعد قهوه.',
    'Pizza before coffee.',
    'Сначала пицца, потом кофе.',
  ],
  [
    /🐈/u,
    'گربهٔ واقعی هم می‌خوام!',
    'I want a real cat too!',
    'Ещё нужен настоящий кот!',
    '🐈',
  ],
  [
    (s) => (s.match(/-/g) || []).length >= 8,
    'حداقل هشت خط تیره لازم داری.',
    'Use at least eight hyphens.',
    'Нужно не менее восьми дефисов.',
  ],
  [
    /end\??$/i,
    'آخرش کلمهٔ انگلیسی پایان رو بنویس.',
    'Finish with the word end.',
    'Закончите английским словом end.',
  ],
  [
    /end\?$/,
    'شوخی کردم! بعد از end کوچک یه ? انگلیسی بذار.',
    'Kidding! Add ? after lowercase end.',
    'Шучу! После строчного end поставьте ?',
  ],
]

const field = $('guess')
let unlocked = 1
function normalizedGuess() {
  const s = field.value.replace(/[۰-۹٠-٩]/g, (d) =>
    String(d.charCodeAt(0) & 15),
  )
  return s
}
function evaluatePuzzle(){
 const s=normalizedGuess()
  const nums = s.match(/\d+/g) || []
  return demands.map(([test]) =>
    test instanceof RegExp ? test.test(s) : !!test(s, nums),
  )
}
function refreshPuzzle() {
  const valid = evaluatePuzzle(),
    bad = valid.indexOf(false)
  const count = demands.length
  unlocked = Math.max(unlocked, bad === -1 ? count : bad + 1)
  const done = valid.slice(0, unlocked).filter(Boolean).length
  $('progress').value = done
  $('score').textContent = tr('passed') + ' · ' + num(done) + ' / ' + num(count)
  $('size').textContent = num([...field.value].length) + ' ' + tr('length')
  $('task').classList.toggle('won', bad === -1)
  $('task').textContent =
    bad === -1 ? '🏆 ' + tr('victory') : tr('rule') + ' ' + num(bad + 1)
  $('demand').textContent =
    bad === -1 ? '' : demands[bad][1 + languages.indexOf(lang)]
  const nums=normalizedGuess().match(/\d+/g)||[]
  $('numeric').hidden=bad<4||bad>20
  const labels={fa:['تعداد عددها','جمع'],en:['Numbers','Sum'],ru:['Чисел','Сумма']}[lang]
  const sum=nums.reduce((a,b)=>a+Number(b),0)
  $('numeric').textContent=labels[0]+'  '+num(nums.length)+'   ·   '+labels[1]+'  '+(Number.isSafeInteger(sum)?num(sum):'—')
  $('stickers').replaceChildren()
  $('history').replaceChildren()
  for (let i = unlocked - 1; i >= 0; i--) {
    const rule = demands[i]
    if (rule[4]) {
      const btn = document.createElement('button')
      btn.textContent = rule[4]
      btn.title = tr('insert')
      btn.onclick = () => {
        field.setRangeText(
          rule[4],
          field.selectionStart,
          field.selectionEnd,
          'end',
        )
        field.focus()
        field.oninput()
      }
      $('stickers').append(btn)
    }
    if (i === bad) continue
    const row = document.createElement('div')
    row.className = valid[i] ? 'pass' : 'fail'
    row.textContent =
      (valid[i] ? '✓ ' : '✕ ') +
      num(i + 1) +
      ' · ' +
      rule[1 + languages.indexOf(lang)]
    $('history').append(row)
  }
  $('again').textContent = tr(bad === -1 ? 'replay' : 'reset')
}
function puzzleLocale() {
  $('pTitle').textContent = tr('puzzle')
  $('pBack').textContent = tr('back')
  $('warning').textContent = tr('notice')
  field.placeholder = tr('typeHere')
  field.setAttribute('aria-label', tr('typeHere'))
  $('pHelp').textContent = tr('puzzleHelp')
  $('pGuide').textContent = tr('puzzle')
  if (!$('puzzle').hidden) refreshPuzzle()
}
$('again').onclick = () => {
  field.value = ''
  unlocked = 1
  refreshPuzzle()
  field.focus()
}
field.oninput = () => {
  const before = unlocked
  refreshPuzzle()
  if (unlocked > before || $('progress').value === demands.length) {
    if (!muted && window.AudioContext && !audio) audio = new AudioContext()
    beep(330 + unlocked * 11)
  }
}
window.addEventListener('pagehide', () => {
  field.value = ''
  unlocked = 1
})
window.addEventListener('pageshow', puzzleLocale)
