/* =========================================================
   Florist · EN / RU language switch
   The views render English; this layer swaps every visible
   text, placeholder and label for Russian when RU is chosen.

   How a text is matched (first hit wins):
   1. exact phrase in RU
   2. same phrase with numbers replaced by "#"
      ("12 bouquets" → "# bouquets")
   3. pattern with {x} (a name, product or address), e.g.
      "Add {x} to cart". The {x} part is translated too.
   4. dates: months, weekdays, "Today", "min ago"…
   In a Russian value, "#" takes the next number and
   "{один|два|пять}" picks the plural form for the number
   before it. People's names, emails and shop names stay as they are.
   ========================================================= */
(() => {
  const KEY = "florist.lang";
  const RU = {
    // ---------- brand, shell, navigation ----------
    "Florist": "Florist", "EN / RU": "EN / RU", "Main": "Главное меню", "Footer": "Подвал сайта",
    "Home": "Главная", "Search": "Поиск", "Custom": "Свой", "Orders": "Заказы", "Profile": "Профиль",
    "Shops & flowers": "Магазины и цветы", "Custom bouquet": "Букет на заказ", "Cart": "Корзина",
    "Favorites": "Избранное", "Chats": "Чаты", "Notifications": "Уведомления", "Sign in": "Войти", "Sign out": "Выйти",
    "About": "О нас", "Shops": "Магазины", "Help": "Помощь", "Terms": "Условия", "Privacy": "Конфиденциальность",
    "© # Florist": "© # Florist", "Search…": "Поиск…", "Search bouquets, shops, flowers…": "Букеты, магазины, цветы…",
    "Back": "Назад", "Back to Marketplace": "Назад в маркетплейс", "Seller": "Продавец", "Admin": "Админ",
    "Dashboard": "Панель", "Suborders": "Подзаказы", "Products": "Товары", "Custom requests": "Заказы на букеты",
    "Shop profile": "Профиль магазина", "Payouts": "Выплаты", "Shop": "Магазин", "Verifications": "Проверки",
    "Reports": "Жалобы", "Appeals": "Апелляции", "Categories": "Категории", "Admins & permissions": "Админы и права",
    "Audit log": "Журнал действий", "Super Admin": "Супер-админ", "This app needs JavaScript.": "Для работы приложения нужен JavaScript.",
    "Less": "Меньше", "More": "Больше", "Remove": "Удалить", "Save": "Сохранить", "Save changes": "Сохранить изменения",
    "Cancel": "Отмена", "Continue": "Продолжить", "Edit": "Изменить", "Add": "Добавить", "Send": "Отправить", "Use": "Выбрать",
    "Open": "Открыть", "Details": "Подробнее", "Dismiss": "Отклонить", "Block": "Заблокировать", "or": "или", "On": "Вкл.",
    "Not found": "Не найдено", "Not allowed": "Нет доступа", "Not allowed now": "Сейчас недоступно", "See all": "Все",
    "Language": "Язык", "Language · EN / RU": "Язык · EN / RU", "Russian translation is coming soon": "Язык переключён",
    "{x} · Florist": "{x} · Florist", "{x} · Admin": "{x} · Админ",

    // ---------- entry & sign-in ----------
    "Welcome · Florist": "Добро пожаловать · Florist", "Welcome to Florist market": "Добро пожаловать в Florist",
    "Flowers from local shops, in one order": "Цветы из местных магазинов в одном заказе",
    "Sign in or create an account. We open the right space for you.": "Войдите или создайте аккаунт — мы откроем нужный раздел.",
    "Create account": "Создать аккаунт", "Browse as guest": "Смотреть без входа", "Continue as guest": "Продолжить как гость",
    "#+ local shops": "#+ местных магазинов", "One courier for every shop": "Один курьер на все магазины", "Custom bouquets": "Букеты на заказ",
    "Welcome back": "С возвращением", "One sign-in for customers, sellers and admins.": "Один вход для покупателей, продавцов и админов.",
    "Email": "Эл. почта", "Password": "Пароль", "Show password": "Показать пароль", "Keep me signed in": "Не выходить",
    "Forgot password?": "Забыли пароль?", "New here?": "Впервые здесь?", "Create an account": "Создайте аккаунт",
    "After “Sign in”": "После входа",
    "Customers and sellers go to the marketplace (a seller opens the Seller Dashboard from Profile). Admins enter a #FA code, then the admin panel. # failed attempts lock the account for # minutes.":
      "Покупатели и продавцы попадают в маркетплейс (продавец открывает панель продавца из профиля). Админы вводят код 2FA и попадают в админ-панель. После # неудачных попыток аккаунт блокируется на # минут.",
    "Demo accounts · one per role": "Демо-аккаунты · по одному на роль", "Customer": "Покупатель", "Seller (has a shop)": "Продавец (есть магазин)",
    "Sign in · Florist": "Вход · Florist", "“Mixed two shops in one order — one courier brought everything.”": "«Два магазина в одном заказе — и один курьер привёз всё.»",
    "Anna, customer in Moscow": "Анна, покупательница из Москвы", "Admin panel": "Админ-панель",
    "Admin panel. Staff accounts are created by the Super Admin; 2FA is required.": "Админ-панель. Аккаунты сотрудников создаёт супер-админ; нужна 2FA.",
    "Work email": "Рабочая почта", "Keep the marketplace safe and fair.": "Делаем маркетплейс безопасным и честным.", "Admin panel · staff only": "Админ-панель · только для сотрудников",
    "Create your account": "Создайте аккаунт", "Create account · Florist": "Регистрация · Florist", "Full name": "Имя и фамилия",
    "Phone": "Телефон", "Delivery address (optional)": "Адрес доставки (необязательно)", "Street, house, apartment": "Улица, дом, квартира",
    "Repeat password": "Повторите пароль", "Letters and numbers, at least # characters.": "Буквы и цифры, не меньше # символов.",
    "At least # characters": "Не меньше # символов", "I accept the terms of use and the privacy policy.": "Я принимаю условия использования и политику конфиденциальности.",
    "Already have an account?": "Уже есть аккаунт?", "“Same-day peonies from the shop around the corner.”": "«Пионы в тот же день из магазина за углом.»",
    "Florist · flowers from local shops": "Florist · цветы из местных магазинов",
    "Forgot your password?": "Забыли пароль?", "Enter your email. If an account exists, we send a single-use link.": "Введите почту. Если аккаунт есть, мы пришлём одноразовую ссылку.",
    "Send reset link": "Отправить ссылку", "Remembered it?": "Вспомнили?", "Back to sign in": "Вернуться ко входу", "Check your inbox.": "Проверьте почту.",
    "If an account exists for {x}, a link is on its way. It works once and expires in # minutes.": "Если аккаунт {x} существует, ссылка уже в пути. Она работает один раз и действует # минут.",
    "Demo inbox": "Демо-почта", "In the real app this link arrives by email.": "В настоящем приложении ссылка придёт на почту.", "Open reset link": "Открыть ссылку",
    "“Forgot your password? It happens to the best of us.”": "«Забыли пароль? С кем не бывает.»", "We will send you a single-use link.": "Мы пришлём одноразовую ссылку.",
    "Reset password · Florist": "Сброс пароля · Florist", "New password · Florist": "Новый пароль · Florist", "Set a new password": "Задайте новый пароль",
    "This link works once.": "Ссылка работает один раз.", "New password": "Новый пароль", "Repeat new password": "Повторите новый пароль", "Save password": "Сохранить пароль",
    "This link doesn’t work": "Ссылка не работает", "It was already used or has expired.": "Ею уже воспользовались или срок истёк.", "Request a new link": "Запросить новую ссылку",
    "“A fresh start — and fresh flowers.”": "«Новый пароль — и свежие цветы.»",
    "Two-factor authentication · Florist": "Двухфакторная проверка · Florist", "Enter your 2FA code": "Введите код 2FA", "Enter your #FA code": "Введите код 2FA",
    "Set up two-factor authentication": "Настройте двухфакторную проверку",
    "Open your authenticator app and enter the #-digit code for {x}.": "Откройте приложение-аутентификатор и введите 6-значный код для {x}.",
    "#-digit code": "6-значный код", "Verify and sign in": "Подтвердить и войти", "First sign-in?": "Первый вход?",
    "We show a QR code to connect your authenticator app first.": "Сначала мы покажем QR-код для подключения приложения-аутентификатора.",
    "Demo:": "Демо:", "the code is": "код —", "Wrong account?": "Не тот аккаунт?", "Use another account": "Войти в другой",
    "Staff only. Accounts are created by the Super Admin.": "Только для сотрудников. Аккаунты создаёт супер-админ.",

    // ---------- become a seller ----------
    "Become a Seller": "Стать продавцом", "Become a seller": "Стать продавцом", "Become a seller · Florist": "Стать продавцом · Florist",
    "Sell on Florist": "Продавайте на Florist",
    "Open a shop with this account: add shop details, then upload documents. Your shop goes live right away; admins check documents later.":
      "Откройте магазин с этим аккаунтом: укажите данные магазина и загрузите документы. Магазин заработает сразу, админы проверят документы позже.",
    "One account, one shop. No second registration.": "Один аккаунт — один магазин. Повторная регистрация не нужна.",
    "Signed in as {x}.": "Вы вошли как {x}.", "Welcome, {x}!": "Добро пожаловать, {x}!", "Welcome, {x}": "Добро пожаловать, {x}", "Welcome back, {x}": "С возвращением, {x}", "Signed in as {x}": "Вы вошли как {x}",
    "Started from Profile → Become a Seller. Your account gets a shop; you keep shopping with it.": "Запущено из «Профиль → Стать продавцом». У аккаунта появится магазин, а покупать можно как раньше.",
    "Steps": "Шаги", "Verification": "Проверка", "Shop name": "Название магазина", "Shop address": "Адрес магазина", "Street, house": "Улица, дом",
    "Opens at": "Открывается в", "Closes at": "Закрывается в", "About your shop (optional)": "О магазине (необязательно)",
    "What makes your bouquets special?": "Чем особенны ваши букеты?", "Each seller account has exactly one shop.": "У каждого продавца ровно один магазин.",
    "Drop files or browse": "Перетащите файлы или выберите", "Business registration, ID document, shop lease · PDF or photos": "Регистрация бизнеса, паспорт, договор аренды · PDF или фото",
    "Uploaded": "Загружено", "Your shop goes live right away. Admins review documents later.": "Магазин заработает сразу. Админы проверят документы позже.",
    "I accept the seller terms, commission and privacy policy.": "Я принимаю условия продавца, комиссию и политику конфиденциальности.",
    "Open my shop": "Открыть магазин", "Become a seller · from your Profile": "Стать продавцом · из профиля",
    "“Your account gets a shop — no second registration.”": "«У вашего аккаунта появится магазин — без повторной регистрации.»",
    "“Documents are checked later — your shop is live right away.”": "«Документы проверят позже — магазин работает сразу.»",
    "Seller Dashboard": "Панель продавца", "Your shop": "Ваш магазин", "Live": "Работает", "Restricted": "Ограничен",
    "Docs under review": "Документы на проверке", "Documents verified": "Документы проверены",
    "Manage suborders, products, custom requests and payouts. You keep shopping with the same account.": "Управляйте подзаказами, товарами, заказами на букеты и выплатами. Покупать можно с того же аккаунта.",
    "# new suborder": "# новый подзаказ", "# new suborders": "# {новый подзаказ|новых подзаказа|новых подзаказов}",

    // ---------- customer: home, search, product ----------
    "Same-day · # shops near you": "В тот же день · # {магазин|магазина|магазинов} рядом", "Fresh flowers from local shops": "Свежие цветы из местных магазинов",
    "Mix bouquets from different shops in one cart. One payment, one courier, one delivery.": "Собирайте букеты из разных магазинов в одну корзину. Одна оплата, один курьер, одна доставка.",
    "Roses, peonies, a shop name…": "Розы, пионы, название магазина…", "Find flowers": "Найти цветы", "Popular near you": "Популярное рядом",
    "Describe it. A florist makes it.": "Опишите — флорист соберёт.",
    "Share colors, budget and photos. The florist replies with a price offer in a private chat.": "Укажите цвета, бюджет и фото. Флорист ответит предложением цены в личном чате.",
    "Start custom request": "Заказать свой букет", "Shops near you": "Магазины рядом", "All": "Все", "All · #": "Все · #",
    "Roses": "Розы", "Peonies": "Пионы", "Tulips": "Тюльпаны", "Lilies": "Лилии", "Mixed": "Сборные", "Seasonal": "Сезонные",
    "Roses active": "Розы — выбрано", "Peonies active": "Пионы — выбрано", "Tulips active": "Тюльпаны — выбрано", "Lilies active": "Лилии — выбрано",
    "Mixed active": "Сборные — выбрано", "Seasonal active": "Сезонные — выбрано",
    "Results for “{x}”": "Результаты по запросу «{x}»", "# bouquets": "# {букет|букета|букетов}", "Search flowers": "Искать цветы", "Search · Florist": "Поиск · Florist",
    "Sort": "Сортировка", "Nearest": "Ближайшие", "Lowest price": "Сначала дешевле", "Top rated": "С высоким рейтингом",
    "Bouquets": "Букеты", "from $#": "от $#", "from $# · -#%": "от $# · −#%", "Add {x} to cart": "Добавить «{x}» в корзину", "Save {x}": "В избранное: {x}",
    "All flowers": "Все цветы", "Size": "Размер", "Sold out": "Нет в наличии", "In stock": "В наличии", "Low": "Мало", "Out": "Нет",
    "Delivery today until #:# · or pick up at {x}": "Доставка сегодня до #:# · или самовывоз: {x}",
    "Add to cart · $#": "В корзину · $#", "Added to cart": "Добавлено в корзину", "{x} added to cart": "«{x}» в корзине", "Report this product": "Пожаловаться на товар",
    "Reviews": "Отзывы", "No reviews yet. Only customers who bought this bouquet can review it.": "Отзывов пока нет. Оставить отзыв могут только те, кто купил этот букет.",
    "Verified purchase · # Dec": "Подтверждённая покупка · # дек.", "Verified purchase · # h ago": "Подтверждённая покупка · # {час|часа|часов} назад",
    "More from {x}": "Ещё от {x}", "Your shop · {x}": "Ваш магазин · {x}", "This is your product.": "Это ваш товар.",
    "Customers see “Add to cart”. You see Edit and stock — you can’t buy or review your own item.": "Покупатели видят «В корзину». Вы видите редактирование и остатки — купить или оценить свой товар нельзя.",
    "Published": "Опубликован", "Hidden": "Скрыт", "Edit product": "Изменить товар", "Open in Seller Dashboard": "Открыть в панели продавца",
    "Stock: {x}": "Остаток: {x}", "S in · M in": "S есть · M есть", "S in · M in · L low": "S есть · M есть · L мало", "S in · M out": "S есть · M нет", "M low": "M мало",
    "Photo doesn't match the bouquet I received": "Фото не совпадает с полученным букетом", "Photo doesn't match the bouquet": "Фото не совпадает с букетом",
    "Wrong price or description": "Неверная цена или описание", "Offensive content": "Оскорбительный контент", "Other": "Другое", "Reason": "Причина",
    "Send report": "Отправить жалобу", "Thanks. Our moderators will check it.": "Спасибо! Модераторы проверят.",
    "# reviews": "# {отзыв|отзыва|отзывов}", "# · # km": "# · # км", "# · # km · #–#": "# · # км · #–#", "{x} · # km": "{x} · # км", "{x} · #★ · # km": "{x} · #★ · # км",
    "# (#) · {x} · # km · open #:#–#:#": "# (#) · {x} · # км · открыто #:#–#:#", "Open · #–#": "Открыто · #–#",
    "Prices include tax. Choose pickup at checkout to skip the delivery fee.": "Цены с налогами. Выберите самовывоз при оформлении, чтобы не платить за доставку.",
    "Sign in to save favorites": "Войдите, чтобы сохранять избранное",

    // ---------- cart, checkout, orders ----------
    "Cart · Florist": "Корзина · Florist", "Your cart is empty": "Корзина пуста", "Your cart is empty.": "Корзина пуста.",
    "Add bouquets from one or more shops. They'll arrive together.": "Добавляйте букеты из одного или нескольких магазинов — привезём вместе.",
    "Browse flowers": "Смотреть цветы", "Subtotal": "Сумма", "Delivery (one combined route)": "Доставка (один общий маршрут)", "Delivery · combined": "Доставка · общая",
    "Total": "Итого", "Total with delivery": "Итого с доставкой", "Checkout": "Оформить заказ", "Checkout · Florist": "Оформление · Florist",
    "Delivery or pickup": "Доставка или самовывоз", "Delivery": "Доставка", "Pickup": "Самовывоз", "Recipient": "Получатель",
    "Recipient name": "Имя получателя", "Recipient phone": "Телефон получателя", "Address": "Адрес", "Delivery window": "Время доставки",
    "Card message": "Текст открытки", "Card message (optional)": "Текст открытки (необязательно)", "Happy birthday!": "С днём рождения!",
    "Payment": "Оплата", "Card": "Карта", "Cash on delivery": "Наличными курьеру", "Pay the courier": "Оплата курьеру", "Visa •• #": "Visa •• #",
    "Pay $#": "Оплатить $#", "One payment for all shops.": "Одна оплата за все магазины.", "Choose a pickup time for {x}": "Выберите время самовывоза в {x}",
    "Today · #:#–#:#": "Сегодня · #:#–#:#", "Tomorrow · #:#–#:#": "Завтра · #:#–#:#", "Today · #:#": "Сегодня · #:#",
    "Order placed": "Заказ оформлен", "Order {x} placed": "Заказ {x} оформлен", "Nothing to check out": "Нечего оформлять",
    "Add a delivery address": "Добавьте адрес доставки", "Add the recipient's name": "Укажите имя получателя",
    "Orders · Florist": "Заказы · Florist", "Your orders": "Ваши заказы", "Order · Florist": "Заказ · Florist", "Order {x}": "Заказ {x}", "Order not found": "Заказ не найден",
    "# shop · # item · Delivery · # Dec, #:#": "# магазин · # товар · Доставка · # дек., #:#",
    "# shops · # items · Delivery · # Dec, #:#": "# {магазин|магазина|магазинов} · # {товар|товара|товаров} · Доставка · # дек., #:#",
    "Shops preparing · #/# ready": "Магазины собирают · готово #/#", "Courier collecting from every shop": "Курьер забирает из всех магазинов",
    "On the way to you": "Едет к вам", "Delivered": "Доставлен", "Delivering to your address": "Доставляем по вашему адресу", "Delivering to {x}": "Доставка: {x}",
    "Cancel order": "Отменить заказ", "Order cancelled": "Заказ отменён", "This order was cancelled": "Заказ отменён",
    "This order can't be cancelled any more": "Этот заказ уже нельзя отменить", "Chat with {x}": "Чат с {x}", "Your flowers are being prepared": "Ваши цветы собирают",
    "The courier is waiting for all shops to be ready": "Курьер ждёт, пока соберут во всех магазинах", "Rate": "Оценить", "Thanks for your review!": "Спасибо за отзыв!",
    "You already reviewed this": "Вы уже оставили отзыв", "Only verified buyers can review": "Отзывы оставляют только покупатели",
    "Order {x} was delivered": "Заказ {x} доставлен", "Courier is coming for {x}": "Курьер едет за {x}", "{x} is ready for pickup ({x})": "{x} готов к самовывозу ({x})",
    "{x} was cancelled": "{x} отменён", "{x} can't fulfil part of order {x}. Choose what to do.": "{x} не может выполнить часть заказа {x}. Выберите, что делать.",
    "Continuing with the other shops": "Продолжаем с остальными магазинами", "All shops are ready. A courier is collecting order {x}": "Все магазины готовы. Курьер забирает заказ {x}",
    "Card: “{x}”": "Открытка: «{x}»", "“Happy birthday, Mom!”": "«С днём рождения, мама!»", "Happy birthday, Mom!": "С днём рождения, мама!",

    // ---------- custom bouquet & chat ----------
    "Custom bouquet · Florist": "Букет на заказ · Florist",
    "Tell a florist what you want. They'll reply with a price offer in a private chat. Accepting it creates a separate order.": "Расскажите флористу, что хотите. Он ответит предложением цены в личном чате. Если вы примете его, создастся отдельный заказ.",
    "Choose a florist": "Выберите флориста", "Occasion": "Повод", "Birthday": "День рождения", "Anniversary": "Годовщина", "Thank you": "Благодарность",
    "Sympathy": "Соболезнование", "Just because": "Просто так", "Colors": "Цвета", "Red": "Красный", "White": "Белый", "Pink": "Розовый", "Yellow": "Жёлтый",
    "Violet": "Фиолетовый", "Blush": "Пудровый", "Lime": "Лаймовый", "Colors: Red, White": "Цвета: красный, белый",
    "Budget from": "Бюджет от", "Budget to": "Бюджет до", "Budget $#–$#": "Бюджет $#–$#", "Anniversary · $#–$#": "Годовщина · $#–$#",
    "Describe it": "Описание", "Soft pastel tulips and roses, no lilies, a bit of eucalyptus…": "Нежные пастельные тюльпаны и розы, без лилий, немного эвкалипта…",
    "Reference photos (optional)": "Фото-примеры (необязательно)", "Send request": "Отправить запрос", "Request sent to the florist": "Запрос отправлен флористу",
    "Describe the bouquet in a few words": "Опишите букет в нескольких словах", "Budget 'from' must be lower than 'to'": "Бюджет «от» должен быть меньше «до»",
    "Request CB-#": "Запрос CB-#", "Request not found": "Запрос не найден", "Awaiting offer": "Ждёт предложения", "waiting for your offer": "ждёт вашего предложения",
    "Chat · Florist": "Чат · Florist", "Chats · Florist": "Чаты · Florist", "No chats yet": "Чатов пока нет",
    "Chats open from an order or a custom bouquet request.": "Чаты открываются из заказа или запроса на букет.",
    "Chat not found": "Чат не найден", "This conversation is private": "Это личная переписка", "This conversation is private.": "Это личная переписка.",
    "Private chat · only the customer and {x} can read it. Admins can't.": "Личный чат · читают только покупатель и {x}. Админы — нет.",
    "Message…": "Сообщение…", "Message": "Сообщение", "Write a message": "Напишите сообщение", "Offer": "Предложение",
    "Send a price offer": "Отправить предложение цены", "Price": "Цена", "Note (optional)": "Комментарий (необязательно)", "Includes eucalyptus": "С эвкалиптом",
    "Send offer": "Отправить предложение", "Offer sent to the customer": "Предложение отправлено покупателю", "Offer for {x} accepted": "Предложение по {x} принято",
    "Offer for {x} declined": "Предложение по {x} отклонено", "No offer to answer": "Нет предложения для ответа", "This offer was already accepted": "Это предложение уже принято",
    "{x} sent a price offer: {x}": "{x} прислал предложение цены: {x}", "Custom order {x} paid": "Заказ {x} оплачен",
    "Paid. The florist is preparing your bouquet.": "Оплачено. Флорист собирает ваш букет.",
    "New custom request {x} from {x}": "Новый запрос {x} от {x}", "CB-# · Anniversary · just now": "CB-# · Годовщина · только что",
    "Big romantic bouquet for our #th anniversary. Red and white, no carnations.": "Большой романтичный букет на нашу #-ю годовщину. Красный и белый, без гвоздик.",
    "Anniversary. Big romantic bouquet for our #th anniversary. Red and white, no carnations. Colors: Red, White · Budget $#–$#": "Годовщина. Большой романтичный букет на нашу #-ю годовщину. Красный и белый, без гвоздик. Цвета: красный, белый · Бюджет $#–$#",
    "From {x} · # Dec, #:#": "От {x} · # дек., #:#",

    // ---------- notifications & profile ----------
    "All caught up": "Новых уведомлений нет", "New orders, offers and messages will show up here.": "Здесь появятся новые заказы, предложения и сообщения.",
    "Profile · Florist": "Профиль · Florist", "Personal details": "Личные данные", "Email {x} · one email, one account.": "Почта {x} · одна почта — один аккаунт.",
    "Saved addresses": "Сохранённые адреса", "No saved addresses yet.": "Сохранённых адресов пока нет.", "Label": "Название", "Address label": "Название адреса",
    "Profile saved": "Профиль сохранён", "Address added": "Адрес добавлен", "Reset demo data": "Сбросить демо-данные", "Demo data reset": "Демо-данные сброшены",
    "Home · Florist": "Главная · Florist", "Favorites · Florist": "Избранное · Florist", "Work": "Работа",

    // ---------- seller ----------
    "Today's suborders": "Подзаказы на сегодня", "# still open": "ещё # в работе", "Net payouts": "Чистые выплаты", "after #% fee": "после комиссии #%",
    "Rating": "Рейтинг", "Needs action": "Требует действий", "All suborders": "Все подзаказы", "Start preparing": "Начать сборку", "New product": "Новый товар",
    "Stock to check": "Проверить остатки", "# new": "# {новый|новых|новых}", "# new request": "# новый запрос", "New": "Новый", "Preparing": "Собирается", "Ready": "Готов", "Paid": "Оплачен",
    "Picked up": "Забран", "Handed over · #": "Передано · #", "Cancelled · #": "Отменено · #", "To review": "На проверку", "To review · #": "На проверку · #",
    "Courier · # shops": "Курьер · # {магазин|магазина|магазинов}", "Customer pickup": "Самовывоз покупателем", "Suborder": "Подзаказ", "Suborder {x}": "Подзаказ {x}",
    "Suborder not found": "Подзаказ не найден", "Part of order {x} · # Dec, #:#": "Часть заказа {x} · # дек., #:#", "Items to prepare": "Что собрать", "Items": "Товары",
    "Fulfilment": "Выполнение", "I can't fulfil this": "Не могу выполнить", "Status updated": "Статус обновлён", "Customer notified": "Покупатель уведомлён",
    "Can't change from {x} to {x}": "Нельзя сменить статус с «{x}» на «{x}»", "The courier marks delivery orders as collected": "Курьер сам отмечает, что забрал заказ",
    "One courier collects from # shops once everyone is ready. #/# other shop(s) ready.": "Один курьер заберёт из # {магазина|магазинов|магазинов}, когда всё будет готово. Готово других магазинов: #/#.",
    "No delivery for this order": "Для этого заказа нет доставки", "Chat with customer": "Чат с покупателем", "New suborder {x} · {x} item(s)": "Новый подзаказ {x} · товаров: {x}",
    "New suborder SO-# · # item(s)": "Новый подзаказ SO-# · товаров: #",
    "Product": "Товар", "Product not found": "Товар не найден", "Not your product": "Это не ваш товар", "Publish product": "Опубликовать товар",
    "Products go live right away. Admins can hide them later if they break the rules.": "Товары публикуются сразу. Админы могут скрыть их, если они нарушают правила.",
    "Bouquet name": "Название букета", "Name the bouquet": "Назовите букет", "Description": "Описание", "Category": "Категория", "Discount %": "Скидка, %",
    "Photo": "Фото", "Demo uses illustrations. The real app uploads photos to object storage.": "В демо — иллюстрации. В настоящем приложении фото загружаются в хранилище.",
    "Sizes": "Размеры", "Sizes & stock": "Размеры и остатки", "Add size": "Добавить размер", "Remove size": "Удалить размер", "Visible": "Виден", "Visible to customers": "Виден покупателям",
    "Stock is set by hand, as agreed in the SRS. Publishing is immediate.": "Остатки задаются вручную, как в SRS. Публикация — сразу.",
    "Add at least one size with a price": "Добавьте хотя бы один размер с ценой", "Enter a price": "Укажите цену", "Add a name": "Укажите название",
    "Stock updated": "Остаток обновлён", "Stock for {x}": "Остаток: {x}", "Shop saved": "Магазин сохранён", "Opens": "Открытие", "Closes": "Закрытие",
    "Your payout": "Ваша выплата", "No payouts yet": "Выплат пока нет", "They appear when the courier or customer collects a suborder.": "Они появятся, когда курьер или покупатель заберёт подзаказ.",
    "($# − $# fee)": "($# − комиссия $#)", "Cash collected": "Получено наличными",
    "Payouts are recorded for each handed-over suborder. How money is actually split and sent to florists is still TBD in the architecture.": "Выплата фиксируется за каждый переданный подзаказ. Как деньги делятся и переводятся флористам, ещё уточняется в архитектуре.",
    "Your shop is restricted. Products can't be changed until the appeal is resolved.": "Магазин ограничен. Товары нельзя менять, пока не решена апелляция.",
    "Your shop went live right after sign-up. Admins check documents afterwards.": "Магазин заработал сразу после регистрации. Админы проверят документы позже.",
    "You already have an open appeal": "У вас уже есть открытая апелляция", "Appeal sent to the admins": "Апелляция отправлена админам", "Give a reason": "Укажите причину",
    "Your shop is live!": "Ваш магазин работает!", "Your shop is live. Admins will review your documents soon.": "Магазин работает. Админы скоро проверят документы.",
    "Your shop isn't restricted": "Ваш магазин не ограничен", "Not your shop": "Это не ваш магазин", "It belongs to another shop.": "Он принадлежит другому магазину.",
    "This is your own shop. You can't buy from it.": "Это ваш магазин — покупать в нём нельзя.",
    "Florists only": "Только для флористов", "Verification documents": "Документы для проверки", "Custom request {x}": "Запрос {x}",
    "{x} S": "{x} S", "{x} M": "{x} M", "{x} L": "{x} L", "{x} S ×#": "{x} S ×#", "{x} M ×#": "{x} M ×#", "{x} L ×#": "{x} L ×#", "Size {x} · ×#": "Размер {x} · ×#", "Product {x}": "Товар {x}",

    // ---------- admin ----------
    "Florist verifications": "Проверка флористов", "Registered": "Зарегистрирован", "Documents": "Документы", "Docs": "Документы", "Status": "Статус",
    "Mark verified": "Отметить проверенным", "Documents OK": "Документы в порядке", "Verified": "Проверен", "Verified · #": "Проверено · #",
    "Shop verified": "Магазин проверен", "Restrict": "Ограничить", "Restrict shop": "Ограничить магазин", "Shop restricted": "Магазин ограничен",
    "Shop is live again": "Магазин снова работает", "Restricted florists can appeal from their dashboard.": "Ограниченные флористы могут подать апелляцию из своей панели.",
    "Shops go live right after sign-up. Check documents here and restrict a shop only if something is wrong.": "Магазины начинают работать сразу. Проверяйте документы здесь и ограничивайте магазин, только если что-то не так.",
    "Target": "Объект", "Reported by {x}": "Пожаловался: {x}", "Hide product": "Скрыть товар", "Remove review": "Удалить отзыв", "Warn florist": "Предупредить флориста",
    "Report closed": "Жалоба закрыта", "Open · #": "Открыто · #", "Closed · #": "Закрыто · #", "Review contains a phone number": "В отзыве указан номер телефона",
    "Florist asked me to pay outside the app": "Флорист попросил оплатить мимо приложения",
    "Message content is hidden. Admins can't read private chats. Shop: {x}": "Текст сообщений скрыт. Админы не читают личные чаты. Магазин: {x}",
    "Warning from moderators: keep all payments inside the app.": "Предупреждение модераторов: проводите все оплаты внутри приложения.",
    "No appeals": "Апелляций нет", "Nothing to decide": "Решать нечего", "Your appeal was {x}": "Ваша апелляция: {x}",
    "New category": "Новая категория", "New category name": "Название новой категории", "Category added": "Категория добавлена",
    "Add admin": "Добавить админа", "Only the Super Admin can add admins": "Добавлять админов может только супер-админ",
    "Only the Super Admin can change permissions": "Менять права может только супер-админ", "Only the Super Admin can do this": "Это может только супер-админ",
    "Only you can add admins and change what they can access. #FA is required for every admin.": "Только вы добавляете админов и меняете их права. 2FA обязательна для всех админов.",
    "Full access, can't be changed": "Полный доступ, изменить нельзя", "Every change is written to the audit log. After # failed logins an admin is locked out for # minutes.": "Каждое изменение пишется в журнал. После # неудачных входов админ блокируется на # минут.",
    "Name": "Имя", "Time": "Время", "When": "Когда", "Action": "Действие", "{x}: Verifications": "{x}: проверки", "{x}: Shops": "{x}: магазины",
    "{x}: Reports": "{x}: жалобы", "{x}: Appeals": "{x}: апелляции", "{x}: Categories": "{x}: категории", "verifications, shops, reports, appeals": "проверки, магазины, жалобы, апелляции",
    "Not an admin account": "Это не аккаунт админа", "You don't have permission for this": "У вас нет прав на это", "Admin · Florist": "Админ · Florist",
    "New florist registered: {x}. Documents to review.": "Новый флорист: {x}. Проверьте документы.", "New shop opened: {x}. Documents to review.": "Открыт новый магазин: {x}. Проверьте документы.",
    "Your documents were verified": "Ваши документы проверены", "Your shop is active again": "Ваш магазин снова работает",
    "Your shop was restricted: {x}. You can submit an appeal.": "Ваш магазин ограничен: {x}. Можно подать апелляцию.",
    "product": "товар", "review": "отзыв", "chat": "чат",

    // ---------- errors & validation ----------
    "Email or password is incorrect": "Неверная почта или пароль", "Enter your email and password": "Введите почту и пароль", "Enter a valid email": "Введите корректную почту",
    "Enter your name": "Введите имя", "Enter a name": "Введите имя", "Enter a name and a valid email": "Введите имя и корректную почту",
    "Passwords don't match": "Пароли не совпадают", "Use at least # characters with letters and numbers": "Нужно не меньше # символов, буквы и цифры",
    "Accept the terms to continue": "Примите условия, чтобы продолжить", "Accept the seller terms to continue": "Примите условия продавца, чтобы продолжить",
    "An account with this email already exists. One email, one account.": "Аккаунт с такой почтой уже есть. Одна почта — один аккаунт.",
    "This email already has an account. Each email can have only one role.": "На эту почту уже есть аккаунт. Одна почта — один аккаунт.",
    "This is the admin panel. Customers and sellers sign in on the Florist website.": "Это админ-панель. Покупатели и продавцы входят на сайте Florist.",
    "That code is incorrect": "Неверный код", "Session expired": "Сессия истекла", "Sign in again": "Войдите снова", "Sign in first": "Сначала войдите",
    "Too many failed attempts. This account is locked for {x} minutes.": "Слишком много неудачных попыток. Аккаунт заблокирован на {x} мин.",
    "This account is locked after too many attempts. Try again after {x}.": "Аккаунт заблокирован из-за множества попыток. Попробуйте после {x}.",
    "Password changed. Sign in with the new one.": "Пароль изменён. Войдите с новым паролем.",
    "This link is invalid or has expired. Request a new one.": "Ссылка недействительна или устарела. Запросите новую.",
    "Only a customer account can become a seller": "Стать продавцом может только аккаунт покупателя", "Only marketplace accounts can shop": "Покупать могут только аккаунты маркетплейса",
    "Enter your shop name": "Введите название магазина", "Enter the shop address": "Введите адрес магазина", "Enter the shop name and address": "Введите название и адрес магазина",
    "Closing time must be after opening time": "Время закрытия должно быть позже открытия", "Upload your verification documents": "Загрузите документы для проверки",
    "This product isn't available": "Товар недоступен", "This size is out of stock": "Этого размера нет в наличии", "Enter an address": "Введите адрес",

    // ---------- demo data: products, shops, addresses ----------
    "Pink Peony Cloud": "Розовое облако пионов", "Blush Peony Box": "Пионы в шляпной коробке", "Sunny Wild Mix": "Солнечный полевой микс",
    "Spring Mix": "Весенний микс", "Midnight Roses": "Полночные розы", "Red Classic #": "Красная классика #", "Velvet Rose Dome": "Бархатный купол из роз",
    "Rose Hill Garden": "Сад Роуз Хилл", "Coral Tulip Wrap": "Коралловые тюльпаны", "Pastel Tulips": "Пастельные тюльпаны", "Pastel Tulip Garden": "Сад пастельных тюльпанов",
    "Sunflower Jar": "Подсолнухи в банке", "White Lily Calm": "Белые лилии", "Velvet": "Бархат",
    "# pink peonies and garden roses, hand-tied and wrapped in kraft paper. Made to order on the day of delivery.": "# розовых пионов и садовых роз, собраны вручную и завёрнуты в крафт. Собираем в день доставки.",
    "Peonies arranged in a round hat box.": "Пионы в круглой шляпной коробке.", "Sunflowers, ranunculus and field flowers in a glass vase.": "Подсолнухи, ранункулюсы и полевые цветы в стеклянной вазе.",
    "A bright mix of whatever is best this week.": "Яркий микс из лучших цветов недели.", "Deep red roses in black paper with a satin ribbon.": "Тёмно-красные розы в чёрной бумаге с атласной лентой.",
    "Twenty-five long-stem red roses.": "Двадцать пять красных роз на длинном стебле.", "Fifty roses in a dome shape for big moments.": "Пятьдесят роз куполом для особых моментов.",
    "A generous mixed garden bouquet.": "Пышный садовый букет-микс.", "Fifteen coral tulips in a paper wrap.": "Пятнадцать коралловых тюльпанов в бумаге.",
    "Coral and white tulips wrapped in cream paper.": "Коралловые и белые тюльпаны в кремовой бумаге.", "Three sunflowers in a jar.": "Три подсолнуха в банке.",
    "White lilies and eucalyptus.": "Белые лилии и эвкалипт.",
    "Hand-tied seasonal bouquets. Peonies are our thing.": "Сезонные букеты ручной работы. Пионы — наша страсть.", "Classic roses and modern wraps.": "Классические розы и современная упаковка.",
    "Big statement bouquets for big days.": "Большие эффектные букеты для важных дней.", "Calm whites and greens, sustainable wraps.": "Спокойные белые и зелёные тона, экоупаковка.",
    "Stunning and fresh for a week!": "Шикарный и свежий целую неделю!", "Beautiful roses, delivery was a bit late. Call me on +# #•• for…": "Красивые розы, но доставка немного опоздала. Позвоните мне +# #•• по поводу…",
    "“Beautiful roses, delivery was a bit late. Call me on +# #•• for…”": "«Красивые розы, но доставка немного опоздала. Позвоните мне +# #•• по поводу…»",
    "Arbat St #": "ул. Арбат, #", "Lenina Ave #": "пр-т Ленина, #", "Patriarshy Ln #": "Патриарший пер., #", "Pokrovka St #": "ул. Покровка, #",
    "Tverskaya St #, apt #": "ул. Тверская, #, кв. #", "Myasnitskaya St #, office #": "ул. Мясницкая, #, офис #",
    "{x} · Today · #:#–#:#": "{x} · Сегодня · #:#–#:#", "{x} · Yesterday · #:#–#:#": "{x} · Вчера · #:#–#:#",
    "Business registration.pdf": "Регистрация бизнеса.pdf", "ID document.jpg": "Паспорт.jpg", "Shop lease.pdf": "Договор аренды.pdf",
    "Size L": "Размер L", "Size M": "Размер M", "Size M · ×#": "Размер M · ×#", "Size S · ×#": "Размер S · ×#", "Size S · $#": "Размер S · $#",
    "{x} · # item(s)": "{x} · товаров: #", "{x} · # products · # suborders": "{x} · товаров: # · подзаказов: #",
    "# products": "# {товар|товара|товаров}", "# min ago": "# {минуту|минуты|минут} назад", "# h ago": "# {час|часа|часов} назад", "just now": "только что",
    "Today · #:# · # min ago": "Сегодня · #:# · # {минуту|минуты|минут} назад", "Today · #:#–#:# · # min ago": "Сегодня · #:#–#:# · # {минуту|минуты|минут} назад",
    "# Dec": "# дек.", "# Dec, #:#": "# дек., #:#",
  };

  // ---- matcher ----
  const exact = new Map(); const byNum = new Map(); const pats = [];
  const esc = (s) => s.replace(/[.*+?^$()|[\]\\]/g, "\\$&");
  for (const [k, v] of Object.entries(RU)) {
    if (k.includes("{x}")) {
      const rx = new RegExp("^" + esc(k).replace(/\\\{x\\\}|\{x\}/g, "(.+?)").replace(/#/g, "(\\d+(?:[.,]\\d+)?)") + "$");
      const order = [...k.matchAll(/\{x\}|#/g)].map((m) => m[0]);
      pats.push({ rx, v, order, len: k.length });
    } else if (k.includes("#")) byNum.set(k, v); else exact.set(k, v);
  }
  pats.sort((a, b) => b.len - a.len);
  const plural = (n, forms) => { n = Math.abs(Math.floor(+String(n).replace(",", "."))); const [one, few, many] = forms; const m10 = n % 10, m100 = n % 100; return m10 === 1 && m100 !== 11 ? one : m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14) ? few : many; };
  const fill = (tpl, nums, xs) => {
    let ni = 0, xi = 0, last = null;
    return tpl.replace(/\{x\}|#|\{([^{}]*\|[^{}]*)\}/g, (m, forms) => {
      if (m === "#") { last = nums[ni++]; return last ?? "#"; }
      if (m === "{x}") return xs[xi++] ?? "";
      return plural(last ?? 0, forms.split("|"));
    });
  };
  const MON = { Jan: "янв.", Feb: "февр.", Mar: "мар.", Apr: "апр.", May: "мая", Jun: "июн.", Jul: "июл.", Aug: "авг.", Sep: "сент.", Oct: "окт.", Nov: "нояб.", Dec: "дек." };
  const MONTHS = { January: "января", February: "февраля", March: "марта", April: "апреля", May: "мая", June: "июня", July: "июля", August: "августа", September: "сентября", October: "октября", November: "ноября", December: "декабря" };
  const DAYS = { Monday: "понедельник", Tuesday: "вторник", Wednesday: "среда", Thursday: "четверг", Friday: "пятница", Saturday: "суббота", Sunday: "воскресенье" };
  const dates = (s) => {
    let o = s.replace(/\b(Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday) (\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December)\b/g, (_, d, n, m) => `${DAYS[d]}, ${n} ${MONTHS[m]}`)
      .replace(/\b(\d{1,2}) (Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)\b/g, (_, n, m) => `${n} ${MON[m]}`)
      .replace(/\bToday\b/g, "Сегодня").replace(/\bTomorrow\b/g, "Завтра").replace(/\bYesterday\b/g, "Вчера")
      .replace(/(\d+) min ago/g, (_, n) => `${n} ${plural(n, ["минуту", "минуты", "минут"])} назад`).replace(/(\d+) h ago/g, (_, n) => `${n} ${plural(n, ["час", "часа", "часов"])} назад`)
      .replace(/\bjust now\b/g, "только что");
    return o === s ? null : o;
  };
  const cache = new Map();
  const tr = (raw, depth = 0) => {
    const s = raw.replace(/\s+/g, " ").trim();
    if (!s || !/[A-Za-z]/.test(s)) return null;
    if (cache.has(s)) return cache.get(s);
    let out = exact.get(s) ?? null;
    if (out == null) { const nums = s.match(/\d+(?:[.,]\d+)?/g) || []; const k = s.replace(/\d+(?:[.,]\d+)?/g, "#"); const v = byNum.get(k); if (v != null) out = fill(v, nums, []); }
    if (out == null && depth < 3) {
      for (const p of pats) { const m = s.match(p.rx); if (!m) continue;
        const caps = m.slice(1); const nums = [], xs = [];
        caps.forEach((c, i) => { if (p.order[i] === "#") nums.push(c); else xs.push(tr(c, depth + 1) ?? c); });
        out = fill(p.v, nums, xs); break; }
    }
    for (const sep of [", ", " · "]) if (out == null && depth < 2 && s.includes(sep)) { const parts = s.split(sep); const t = parts.map((x) => tr(x, depth + 1)); if (t.some((x) => x != null)) out = t.map((x, i) => x ?? parts[i]).join(sep); }
    if (out == null) out = dates(s);
    cache.set(s, out);
    return out;
  };

  // ---- DOM ----
  const ATTRS = ["placeholder", "aria-label", "title", "alt", "data-title", "data-tip"];
  const SKIP = new Set(["SCRIPT", "STYLE", "TEXTAREA", "CODE"]);
  const doNode = (n) => {
    if (n.nodeType === 3) { const t = n.nodeValue.trim() === "Florist" && n.parentNode && n.parentNode.tagName === "TH" ? "Флорист" : tr(n.nodeValue); if (t != null && t !== n.nodeValue.trim()) { const lead = n.nodeValue.match(/^\s*/)[0], trail = n.nodeValue.match(/\s*$/)[0]; n.nodeValue = lead + t + trail; } return; }
    if (n.nodeType !== 1 || n.tagName === "SCRIPT" || n.tagName === "STYLE") return;
    if (n.closest && n.closest("[data-no-i18n]")) return;
    for (const a of ATTRS) { const v = n.getAttribute(a); if (v) { const t = tr(v); if (t != null && t !== v) n.setAttribute(a, t); } }
    if (n.tagName === "INPUT" && (n.type === "submit" || n.type === "button") && n.value) { const t = tr(n.value); if (t != null) n.value = t; }
    if (SKIP.has(n.tagName)) return;
    for (const c of n.childNodes) doNode(c);
  };
  let lang = (() => { try { return localStorage.getItem(KEY) || "en"; } catch { return "en"; } })();
  let obs = null;
  const start = () => {
    document.documentElement.lang = lang;
    if (lang !== "ru") { obs && obs.disconnect(); obs = null; return; }
    doNode(document.body); const setTitle = () => { const t = tr(document.title); if (t && t !== document.title) document.title = t; }; setTitle();
    if (obs) return;
    obs = new MutationObserver((list) => {
      for (const m of list) {
        if (m.type === "childList") m.addedNodes.forEach(doNode);
        else if (m.type === "attributes" && ATTRS.includes(m.attributeName)) { const v = m.target.getAttribute(m.attributeName); const t = v && !(m.target.closest && m.target.closest("[data-no-i18n]")) && tr(v); if (t && t !== v) m.target.setAttribute(m.attributeName, t); }
      }
      setTitle();
    });
    obs.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ATTRS });
    new MutationObserver(() => { if (lang === "ru") setTitle(); }).observe(document.querySelector("title") || document.head, { childList: true, subtree: true, characterData: true });
  };

  window.App = window.App || {};
  App.i18n = {
    get lang() { return lang; },
    t: (s) => (lang === "ru" ? tr(s) ?? s : s),
    set(l) { lang = l === "ru" ? "ru" : "en"; try { localStorage.setItem(KEY, lang); } catch {} start(); if (App.render) App.render(); },
    toggle() { this.set(lang === "ru" ? "en" : "ru"); },
    switcher: (cls = "") => `<button type="button" class="lang-switch ${cls}" data-act="lang" aria-label="Language: English / Русский" data-tip="${lang === "ru" ? "Язык" : "Language"}" data-no-i18n><span class="${lang === "en" ? "on" : ""}">EN</span><span class="${lang === "ru" ? "on" : ""}">RU</span></button>`,
    _tr: tr,
  };
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
